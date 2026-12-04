"""Build a fixed, aggregate-only public dashboard snapshot."""

import argparse
from datetime import date, datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from importlib.metadata import version
import json
from pathlib import Path
import shutil
import ssl
import sys
import tempfile
from zoneinfo import ZoneInfo


MIN_PATIENTS = 20
MONTH_LIMIT = 14
QUERY_TIMEOUT_MS = 30_000
# Equal IDs under the schema collation have equal weights. Collisions merge
# patients, so the number of occupied slots is a conservative lower bound.
PATIENT_SLOT = "MOD(CRC32(WEIGHT_STRING(PAT_ID)), 64)"
PATIENT_MASK = f"CAST(1 AS UNSIGNED) << ({PATIENT_SLOT})"


def month_shift(start, count):
    year, index = divmod(start.year * 12 + start.month - 1 + count, 12)
    return date(year, index + 1, 1)


def monthly_groups(cursor, table, timestamp, current_month):
    # The database returns only a year-month key and bounded aggregate rows.
    # The NULL group holds all records outside the historical chart window.
    cursor.execute(
        f"SELECT EXTRACT(YEAR_MONTH FROM MAX({timestamp})) "
        f"FROM {table} WHERE {timestamp} < %s",
        (current_month,),
    )
    latest = cursor.fetchone()[0]
    if latest:
        year, month = divmod(int(latest), 100)
        if month and year >= 1002:
            anchor = date(year, month, 1)
            start = month_shift(anchor, 1 - MONTH_LIMIT)
            end = month_shift(anchor, 1)
        else:
            start = end = current_month
    else:
        start = end = current_month

    cursor.execute(
        f"""
        SELECT CASE WHEN {timestamp} >= %s AND {timestamp} < %s
                    THEN EXTRACT(YEAR_MONTH FROM {timestamp}) END AS month_key,
               COUNT(*), BIT_OR({PATIENT_MASK})
        FROM {table}
        GROUP BY month_key
        ORDER BY month_key
        """,
        (start, end),
    )
    rows = cursor.fetchall()
    if len(rows) > MONTH_LIMIT + 1:
        raise ValueError("Unexpected number of month groups")
    return rows


def collect(connection, current_month):
    with connection.cursor() as cursor:
        cursor.execute(f"SET SESSION max_execution_time = {QUERY_TIMEOUT_MS}")
        cursor.execute("SET SESSION lock_wait_timeout = 5")
        cursor.execute("SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ")
        cursor.execute("START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY")

        cursor.execute("SELECT COUNT(*) FROM patn")
        patients = cursor.fetchone()[0]

        visits = monthly_groups(cursor, "vist", "VIS_EN", current_month)
        bills = monthly_groups(cursor, "bill", "BILL_DATE", current_month)

        cursor.execute(f"SELECT COUNT(*), BIT_OR({PATIENT_MASK}) FROM appt")
        appointments = cursor.fetchone()

        cursor.execute(
            f"""
            SELECT SUM(slot_days) / SUM(slot_count), SUM(slot_days), MAX(slot_days), COUNT(*)
            FROM (
                SELECT SUM(ROUND(TIMESTAMPDIFF(SECOND, VIS_EN, VIS_EX) / 86400, 4)) AS slot_days,
                       COUNT(*) AS slot_count
                FROM vist
                WHERE VIS_EN IS NOT NULL AND VIS_EX >= VIS_EN AND PAT_ID IS NOT NULL
                GROUP BY {PATIENT_SLOT}
            ) AS los_slots
            """
        )
        los = cursor.fetchone()

        # Return whole-dataset aggregates only. A large absolute contribution
        # in one hash slot could represent one biller, so withhold those amounts.
        cursor.execute(
            f"""
            SELECT SUM(slot_net), SUM(slot_absolute), MAX(slot_absolute), COUNT(*)
            FROM (
                SELECT SUM(BILL_AMT) AS slot_net, SUM(ABS(BILL_AMT)) AS slot_absolute
                FROM bill
                WHERE BILL_AMT <> 0 AND PAT_ID IS NOT NULL
                GROUP BY {PATIENT_SLOT}
            ) AS bill_amount_slots
            """
        )
        bill_amounts = cursor.fetchone()

    return patients, visits, appointments, bills, los, bill_amounts


def summarize_months(rows, period_key, count_key):
    total = sum(count for _, count, _ in rows)
    eligible = []
    total_mask = withheld_mask = 0
    withheld_count = 0
    for month, count, mask in rows:
        mask = int(mask)
        total_mask |= mask
        if month is not None and mask.bit_count() >= MIN_PATIENTS:
            eligible.append((month, count))
        else:
            withheld_mask |= mask
            withheld_count += count

    public_total = total if total_mask.bit_count() >= MIN_PATIENTS else None
    # An exact total cannot reveal a residual supported by a small cohort.
    if public_total is not None and withheld_count and withheld_mask.bit_count() < MIN_PATIENTS:
        if eligible:
            eligible.pop(0)

    return public_total, [
        {period_key: f"{month // 100:04d}-{month % 100:02d}", count_key: count}
        for month, count in eligible
    ]


def round_to(value, increment):
    unit = Decimal(increment)
    return (Decimal(value) / unit).quantize(Decimal("1"), rounding=ROUND_HALF_UP) * unit


def response(data, message):
    return {"success": True, "data": data, "message": message}


def make_payloads(aggregates, generated_at, synthetic=False):
    patients, visits, appointments, bills, los, bill_amounts = aggregates
    visit_total, flow = summarize_months(visits, "flow_date", "visit_entries")
    for row in flow:
        row["distinct_patients_entered"] = None

    bill_total, billing = summarize_months(bills, "billing_date", "bill_count")
    for row in billing:
        row.update(total_billed_amount=None, average_bill_amount=None)

    appointment_count, appointment_mask = appointments
    average_los, los_total, largest_los_slot, los_slots = los
    publish_los = los_slots >= MIN_PATIENTS and largest_los_slot * 5 <= los_total
    billed_net, billed_absolute, largest_slot, occupied_slots = bill_amounts
    publish_amounts = (
        bill_total is not None
        and occupied_slots >= MIN_PATIENTS
        and largest_slot * 5 <= billed_absolute
    )
    overview = {
        "total_patients": patients if patients >= MIN_PATIENTS else None,
        "total_visits": visit_total,
        "total_appointments": appointment_count if appointment_mask.bit_count() >= MIN_PATIENTS else None,
        "total_billing_records": bill_total,
    }
    los_summary = {
        "total_visits": visit_total,
        "average_los_days": float(round_to(average_los, "0.1")) if publish_los else None,
        "minimum_los_days": None,
        "maximum_los_days": None,
        "stays_over_30_days": None,
        "stays_over_90_days": None,
        "interpretation_note": "Average source-derived duration for visits with valid timestamps, rounded to a tenth of a day.",
    }
    billing_summary = {
        "total_billing_records": bill_total,
        "patient_billing_group_count": None,
        "total_billed_amount": int(round_to(billed_net, "1000")) if publish_amounts else None,
        "average_bill_amount": int(round_to(billed_net / bill_total, "100")) if publish_amounts else None,
    }
    health = {
        "database_status": "synthetic" if synthetic else "connected",
        "publication_mode": "dry_run" if synthetic else "public_aggregate",
        "generated_at": generated_at.isoformat(timespec="seconds"),
        "read_only": True,
    }
    return {
        "health.json": {**response(health, "Public aggregate snapshot is available."), **health},
        "overview.json": response(overview, "Historical overview aggregates."),
        "overview-trends.json": response(
            {"patient_flow": flow, "visit_exits": [], "appointment_trends": []},
            "Historical monthly visit entries.",
        ),
        "los-summary.json": response(los_summary, "Historical length-of-stay aggregate."),
        "patient-flow.json": response(flow, "Historical monthly visit entries."),
        "billing-summary.json": response(billing_summary, "Historical billing aggregates."),
        "billing-trends.json": response(billing, "Historical monthly billing counts."),
    }


def write_snapshot(payloads, output):
    if output.exists() or output.is_symlink():
        raise FileExistsError("Output directory already exists")
    staging = Path(tempfile.mkdtemp(prefix=".snapshot-", dir=output.parent))
    try:
        for filename, payload in payloads.items():
            path = staging / filename
            with path.open("x", encoding="utf-8") as handle:
                json.dump(payload, handle, allow_nan=False, separators=(",", ":"))
                handle.write("\n")
            path.chmod(0o644)
        staging.chmod(0o755)
        staging.rename(output)
    finally:
        if staging.exists():
            shutil.rmtree(staging)


def connect(config_path, ca_path):
    # PyMySQL 1.2.4 requires TLS when an SSL context is supplied.
    if version("PyMySQL") != "1.2.4":
        raise RuntimeError("PyMySQL 1.2.4 is required")
    import pymysql

    with config_path.open(encoding="utf-8") as handle:
        config = json.load(handle)
    if config["database"] != "2026_3dsa_5_sthubertmc":
        raise RuntimeError("Unexpected St. Hubert database")
    if config["host"] != "ust-capstone-shared-db.cwgvyg2y4v4o.us-east-1.rds.amazonaws.com":
        raise RuntimeError("Unexpected St. Hubert database host")
    context = ssl.create_default_context(cafile=ca_path)
    context.minimum_version = ssl.TLSVersion.TLSv1_2
    return pymysql.connect(
        host=config["host"],
        port=int(config["port"]),
        database=config["database"],
        user=config["user"],
        password=config["password"],
        ssl=context,
        autocommit=True,
        local_infile=False,
        connect_timeout=5,
        read_timeout=QUERY_TIMEOUT_MS // 1_000 + 5,
        write_timeout=5,
    )


def synthetic_aggregates():
    enough = (1 << 26) - 1
    small = (1 << 4) - 1
    return (
        70,
        [(202503, 42, enough), (202504, 4, small), (202505, 29, enough)],
        (35, enough),
        [(202504, 27, enough), (202505, 30, enough)],
        (Decimal("3.345"), Decimal("250.875"), Decimal("20"), 26),
        (Decimal("34000"), Decimal("35000"), Decimal("3000"), 26),
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path)
    parser.add_argument("--ssl-ca", type=Path)
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--dry-run", action="store_true", help="Use synthetic aggregates without opening a database connection")
    args = parser.parse_args()
    if not args.dry_run and (args.config is None or args.ssl_ca is None):
        parser.error("--config and --ssl-ca are required")
    if args.dry_run and (args.config is not None or args.ssl_ca is not None):
        parser.error("--dry-run uses synthetic data and accepts no connection options")

    generated_at = datetime.now(timezone.utc)
    try:
        if args.output_dir.exists() or args.output_dir.is_symlink():
            raise FileExistsError("Output directory already exists")
        if args.dry_run:
            aggregates = synthetic_aggregates()
        else:
            current_month = generated_at.astimezone(ZoneInfo("Asia/Manila")).date().replace(day=1)
            with connect(args.config, args.ssl_ca) as connection:
                aggregates = collect(connection, current_month)
        payloads = make_payloads(aggregates, generated_at, synthetic=args.dry_run)
        write_snapshot(payloads, args.output_dir)
    except Exception as error:
        code = error.args[0] if error.args and type(error.args[0]) is int else None
        suffix = f", code {code}" if code is not None else ""
        print(f"Snapshot export failed ({type(error).__name__}{suffix}).", file=sys.stderr)
        return 1

    for filename in payloads:
        print(filename)
    return 0


if __name__ == "__main__":
    sys.exit(main())
