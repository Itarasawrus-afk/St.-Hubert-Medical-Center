from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import tempfile
import time

ROOT = Path("/srv/sthubertmc-api")
CONF = Path("/etc/nginx/sites-available/ust-sthubertmc-pending")
ENABLED = Path("/etc/nginx/sites-enabled/ust-sthubertmc-pending")
HOSTNAMES = ("sthubertmc.com", "www.sthubertmc.com")
ROUTES = {
    "health": "health.json",
    "overview": "overview.json",
    "overview/trends": "overview-trends.json",
    "visits/los-summary": "los-summary.json",
    "visits/patient-flow": "patient-flow.json",
    "billing/summary": "billing-summary.json",
    "billing/trends": "billing-trends.json",
}
MARKER = "# St. Hubert public aggregate snapshot"
FULL_API_MARKER = "# St. Hubert full synthetic-data API"


def atomic_write(path, data, mode):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        stream.write(data)
        pending = Path(stream.name)
    try:
        pending.chmod(mode)
        pending.replace(path)
    finally:
        pending.unlink(missing_ok=True)


def read_snapshot(directory):
    if {path.name for path in directory.iterdir()} != set(ROUTES.values()):
        raise RuntimeError("Unexpected files in the public snapshot")
    result = {}
    for name in ROUTES.values():
        file = directory / name
        if file.is_symlink() or not file.is_file() or not 1 <= file.stat().st_size <= 64 * 1024:
            raise RuntimeError("Unexpected snapshot file")
        result[name] = file.read_bytes()
        if re.search(rb'(?i)"(pat_id|patient_id|name|birth_date|contact|email|phone|address|national_id|visit_id|vendor_id)"\s*:', result[name]):
            raise RuntimeError("Unexpected identifier field in public snapshot")
        if not isinstance(json.loads(result[name]), dict):
            raise RuntimeError("Invalid public snapshot document")
    overview = json.loads(result["overview.json"])
    health = json.loads(result["health.json"])
    counts = overview.get("data", {})
    for key in ("total_patients", "total_visits", "total_appointments", "total_billing_records"):
        if type(counts.get(key)) is not int or counts[key] < 20:
            raise RuntimeError("Expected nonempty public overview totals")
    if health.get("publication_mode") != "public_aggregate" and health.get("data", {}).get("publication_mode") != "public_aggregate":
        raise RuntimeError("Missing public mode health signal")
    return result


def with_locations(config):
    if FULL_API_MARKER in config:
        raise RuntimeError("Full synthetic-data API mode is active; refusing to reinstall aggregate routes")
    if MARKER in config:
        raise RuntimeError("Public routes already exist")
    needle = re.compile(r"(?m)^([ \t]*)location \^~ /api/v1/ \{")
    matches = list(needle.finditer(config))
    if len(matches) != 1 or "X-StHubert-Data-Maintenance active always;" not in config:
        raise RuntimeError("Expected protected St. Hubert API fallback")
    match = matches[0]
    indent = match[1]
    lines = [indent + MARKER]
    for route, name in ROUTES.items():
        lines.extend([
            f"{indent}location = /api/v1/{route}/ {{",
            f"{indent}    rewrite ^ /api/v1/{route} last;",
            f"{indent}}}",
            f"{indent}location = /api/v1/{route} {{",
            f"{indent}    alias {ROOT}/public-current/{name};",
            f"{indent}    default_type application/json;",
            f'{indent}    add_header Cache-Control "no-store" always;',
            f"{indent}    add_header X-Content-Type-Options nosniff always;",
            f"{indent}    limit_except GET {{ deny all; }}",
            f"{indent}}}",
            "",
        ])
    return config[:match.start()] + "\n".join(lines) + config[match.start():]


def nginx_reload():
    subprocess.run(["nginx", "-t"], check=True, timeout=12)
    subprocess.run(["systemctl", "reload", "nginx"], check=True, timeout=18)


def request(host, route):
    cmd = ["curl", "--noproxy", "*", "--silent", "--show-error", "--max-time", "4",
           "--resolve", f"{host}:443:127.0.0.1", "--write-out", "\n%{http_code}",
           f"https://{host}{route}"]
    response = subprocess.check_output(cmd, timeout=6)
    return response.rsplit(b"\n", 1)


def verify_snapshot(result):
    for host in HOSTNAMES:
        for path, snapshot_file in ROUTES.items():
            for slash in ("", "/"):
                payload, status = request(host, f"/api/v1/{path}{slash}")
                if status != b"200" or json.loads(payload) != json.loads(result[snapshot_file]):
                    raise RuntimeError(f"Public aggregate route failed for {host}/{path}{slash}: HTTP {status.decode()}")
        for path in ("patients", "patients/", "visits", "visits/filters", "clinical-risk", "model/status"):
            _, status = request(host, f"/api/v1/{path}")
            if status not in (b"403", b"404", b"503"):
                raise RuntimeError(f"Protected route unexpectedly available for {host}/{path}")
        if request(host, "/")[1] != b"200":
            raise RuntimeError(f"Frontend health check failed for {host}")


def activate(source):
    if os.geteuid() != 0 or ENABLED.resolve(strict=True) != CONF or CONF.stat().st_uid != 0:
        raise RuntimeError("Unexpected Nginx config or process owner")
    if ROOT.resolve(strict=True) != ROOT or ROOT.stat().st_uid != 0:
        raise RuntimeError("Unexpected St. Hubert backend directory")
    snapshot = read_snapshot(source)
    original = CONF.read_bytes()
    revised = with_locations(original.decode()).encode()
    mode = stat.S_IMODE(CONF.stat().st_mode)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backup = Path("/var/backups") / f"sthubertmc-before-public-snapshot-{stamp}"
    backup.mkdir(mode=0o700)
    shutil.copy2(CONF, backup / CONF.name)
    parent = ROOT / "public-snapshots"
    parent.mkdir(mode=0o755, exist_ok=True)
    if parent.is_symlink() or parent.stat().st_uid != 0:
        raise RuntimeError("Unexpected public snapshot directory owner")
    parent.chmod(0o755)
    version = parent / stamp
    version.mkdir(mode=0o755)
    version.chmod(0o755)
    for name, data in snapshot.items():
        atomic_write(version / name, data, 0o644)
    current = ROOT / "public-current"
    if current.exists() or current.is_symlink():
        raise RuntimeError("Public release pointer already exists")
    current.symlink_to(version.relative_to(ROOT), target_is_directory=True)
    try:
        atomic_write(CONF, revised, mode)
        nginx_reload()
        for retry in range(8):
            try:
                verify_snapshot(snapshot)
                break
            except (RuntimeError, ValueError, subprocess.SubprocessError):
                if retry == 7:
                    raise
                time.sleep(0.5)
    except BaseException:
        atomic_write(CONF, original, mode)
        nginx_reload()
        current.unlink(missing_ok=True)
        raise
    print("STH_PUBLIC_SNAPSHOT_ACTIVE", stamp, len(ROUTES), flush=True)
    print("STH_CONFIG_BACKUP", backup, flush=True)


def main():
    args = argparse.ArgumentParser()
    args.add_argument("snapshot", type=Path)
    args = args.parse_args()
    activate(args.snapshot)


if __name__ == "__main__":
    main()
