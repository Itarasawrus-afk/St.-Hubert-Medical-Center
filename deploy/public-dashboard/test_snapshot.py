from datetime import date, datetime, timezone
from decimal import Decimal
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import MagicMock

from export_snapshot import collect, make_payloads, summarize_months, synthetic_aggregates, write_snapshot


class SnapshotTest(unittest.TestCase):
    def setUp(self):
        self.generated = datetime(2025, 6, 1, tzinfo=timezone.utc)
        self.enough = (1 << 25) - 1

    def test_complementary_suppression(self):
        total, rows = summarize_months(
            [(None, 1, 1), (202501, 30, self.enough), (202502, 40, self.enough)],
            "month",
            "count",
        )
        self.assertEqual(total, 71)
        self.assertEqual(rows, [{"month": "2025-02", "count": 40}])

    def test_many_records_from_small_cohort_stay_private(self):
        total, rows = summarize_months([(202501, 2000, 1)], "month", "count")
        self.assertIsNone(total)
        self.assertEqual(rows, [])

    def test_large_withheld_complement_preserves_safe_month(self):
        total, rows = summarize_months(
            [(None, 100, self.enough), (202502, 40, self.enough)], "month", "count"
        )
        self.assertEqual(total, 140)
        self.assertEqual(rows, [{"month": "2025-02", "count": 40}])

    def test_public_contract(self):
        documents = make_payloads(synthetic_aggregates(), self.generated)
        flow = documents["patient-flow.json"]["data"]
        self.assertEqual(flow, [{"flow_date": "2025-05", "visit_entries": 29, "distinct_patients_entered": None}])
        self.assertEqual(flow, documents["overview-trends.json"]["data"]["patient_flow"])
        self.assertEqual(documents["overview.json"]["data"]["total_visits"], 75)
        los = documents["los-summary.json"]["data"]
        self.assertEqual(los["total_visits"], 75)
        self.assertEqual(los["average_los_days"], 3.3)
        self.assertIsNone(los["maximum_los_days"])
        self.assertEqual(documents["billing-summary.json"]["data"]["total_billed_amount"], 34000)
        self.assertIsNone(documents["billing-trends.json"]["data"][0]["total_billed_amount"])
        self.assertEqual(documents["health.json"]["data"]["publication_mode"], "public_aggregate")

    def test_dominant_amounts_and_empty_counts_are_withheld(self):
        patients, visits, appointments, bills, los, bill_amounts = synthetic_aggregates()
        amounts = (*bill_amounts[:2], Decimal("10000"), bill_amounts[3])
        duration = (*los[:2], Decimal("100"), los[3])
        values = (0, visits, appointments, bills, duration, amounts)
        documents = make_payloads(values, self.generated)
        self.assertIsNone(documents["overview.json"]["data"]["total_patients"])
        self.assertIsNone(documents["billing-summary.json"]["data"]["total_billed_amount"])
        self.assertIsNone(documents["los-summary.json"]["data"]["average_los_days"])

    def test_empty_source_has_valid_shapes(self):
        values = (0, [], (0, 0), [], (None, None, None, 0), (None, None, None, 0))
        documents = make_payloads(values, self.generated)
        self.assertEqual(documents["patient-flow.json"]["data"], [])
        self.assertEqual(documents["billing-trends.json"]["data"], [])
        self.assertIsNone(documents["billing-summary.json"]["data"]["total_billing_records"])
        self.assertIsNone(documents["los-summary.json"]["data"]["average_los_days"])

    def test_single_connection_reads_aggregate_only(self):
        db = MagicMock()
        cursor = db.cursor.return_value.__enter__.return_value
        cursor.fetchone.side_effect = [
            (40,),
            (202504,),
            (202503,),
            (38, self.enough),
            (Decimal("2.0"), Decimal("80.0"), Decimal("10.0"), 25),
            (Decimal("7000"), Decimal("7000"), Decimal("700"), 25),
        ]
        cursor.fetchall.side_effect = [
            [(202504, 40, self.enough)],
            [(202503, 35, self.enough)],
        ]
        source = collect(db, date(2025, 6, 1))
        self.assertEqual(source[0], 40)
        db.cursor.assert_called_once()
        statements = [call.args[0].strip() for call in cursor.execute.call_args_list]
        self.assertEqual(statements[3], "START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY")
        self.assertEqual(len(statements), 12)
        self.assertTrue(all(stmt.startswith("SELECT ") for stmt in statements[4:]))
        visit_month_query_parameters = cursor.execute.call_args_list[6].args[1]
        self.assertEqual(visit_month_query_parameters, (date(2024, 3, 1), date(2025, 5, 1)))

    def test_writes_only_contract_files_and_refuses_overwrite(self):
        documents = make_payloads(synthetic_aggregates(), self.generated, synthetic=True)
        with tempfile.TemporaryDirectory() as parent:
            output = Path(parent) / "snapshot"
            write_snapshot(documents, output)
            self.assertEqual(set(path.name for path in output.iterdir()), documents.keys())
            with (output / "health.json").open(encoding="utf-8") as handle:
                self.assertEqual(json.load(handle)["database_status"], "synthetic")
            with self.assertRaises(FileExistsError):
                write_snapshot(documents, output)


if __name__ == "__main__":
    unittest.main()
