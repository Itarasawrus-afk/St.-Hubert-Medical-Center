#!/usr/bin/env python3
"""Replace the public aggregate allowlist with the full synthetic-data API proxy.

Run this only on the St. Hubert EC2 API host after deploying the full FastAPI
backend, setting STHUBERT_EMPTY_PREVIEW=0, and verifying the configured MySQL
database is the approved synthetic project database.
"""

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
from urllib.parse import urlparse


ROOT = Path("/srv/sthubertmc-api")
CONF = Path("/etc/nginx/sites-available/ust-sthubertmc-pending")
ENABLED = Path("/etc/nginx/sites-enabled/ust-sthubertmc-pending")
HOSTNAMES = ("sthubertmc.com", "www.sthubertmc.com")
SNAPSHOT_MARKER = "# St. Hubert public aggregate snapshot"
FULL_API_MARKER = "# St. Hubert full synthetic-data API"
MAINTENANCE_HEADER = "X-StHubert-Data-Maintenance active always;"
LOCATION_PATTERN = re.compile(
    r"(?ms)^(?P<indent>[ \\t]*)location \\^~ /api/v1/ \\{\\n"
    r"(?P<body>.*?)^(?P=indent)\\}"
)


def atomic_write(path: Path, data: bytes, mode: int) -> None:
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        stream.write(data)
        pending = Path(stream.name)
    try:
        pending.chmod(mode)
        pending.replace(path)
    finally:
        pending.unlink(missing_ok=True)


def validate_backend_url(value: str) -> str:
    parsed = urlparse(value)
    if (
        parsed.scheme != "http"
        or parsed.hostname not in {"127.0.0.1", "localhost", "::1"}
        or parsed.path not in {"", "/"}
        or parsed.query
        or parsed.fragment
        or parsed.username
        or parsed.password
    ):
        raise ValueError("Backend URL must be a loopback HTTP address, for example http://127.0.0.1:8000")
    return value.rstrip("/")


def full_api_location(indent: str, backend_url: str) -> str:
    lines = [
        f"{indent}location ^~ /api/v1/ {{",
        f"{indent}    # {FULL_API_MARKER}",
        f"{indent}    proxy_pass {backend_url};",
        f"{indent}    proxy_http_version 1.1;",
        f'{indent}    proxy_set_header Host $host;',
        f'{indent}    proxy_set_header X-Real-IP $remote_addr;',
        f'{indent}    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;',
        f'{indent}    proxy_set_header X-Forwarded-Proto $scheme;',
        f'{indent}    proxy_connect_timeout 5s;',
        f'{indent}    proxy_read_timeout 60s;',
        f'{indent}    client_max_body_size 1m;',
        f'{indent}    add_header Cache-Control "no-store" always;',
        f'{indent}    add_header X-Content-Type-Options nosniff always;',
        f"{indent}}}",
    ]
    return "\\n".join(lines)


def revise_config(config: str, backend_url: str) -> str:
    if config.count(SNAPSHOT_MARKER) > 1 or config.count(FULL_API_MARKER) > 1:
        raise RuntimeError("Unexpected duplicate St. Hubert API markers")

    matches = list(LOCATION_PATTERN.finditer(config))
    if len(matches) != 1:
        raise RuntimeError("Expected exactly one protected /api/v1/ Nginx location")

    match = matches[0]
    if FULL_API_MARKER in match.group("body") and "proxy_pass" in match.group("body"):
        return config

    if SNAPSHOT_MARKER in config:
        marker_start = config.index(SNAPSHOT_MARKER)
        if marker_start >= match.start():
            raise RuntimeError("The public snapshot marker is outside the expected API location")
        # The aggregate installer inserts all exact-match snapshot aliases
        # between this marker and the original protected API fallback.
        config = config[:marker_start] + config[match.start():]
        matches = list(LOCATION_PATTERN.finditer(config))
        if len(matches) != 1:
            raise RuntimeError("Could not isolate the protected API fallback after removing snapshot aliases")
        match = matches[0]

    if MAINTENANCE_HEADER not in match.group("body"):
        raise RuntimeError("The existing API fallback is not the expected maintenance location")

    replacement = full_api_location(match.group("indent"), backend_url)
    revised = config[:match.start()] + replacement + config[match.end():]

    if SNAPSHOT_MARKER in revised or "public-current/" in revised:
        raise RuntimeError("Public aggregate snapshot locations remain after configuration update")
    if revised.count(FULL_API_MARKER) != 1:
        raise RuntimeError("Full API proxy marker was not installed exactly once")
    return revised


def nginx_reload() -> None:
    subprocess.run(["nginx", "-t"], check=True, timeout=15)
    subprocess.run(["systemctl", "reload", "nginx"], check=True, timeout=20)


def request(host: str, path: str) -> tuple[bytes, bytes]:
    command = [
        "curl", "--noproxy", "*", "--silent", "--show-error", "--max-time", "8",
        "--resolve", f"{host}:443:127.0.0.1",
        "--write-out", "\\n%{http_code}",
        f"https://{host}{path}",
    ]
    response = subprocess.check_output(command, timeout=10)
    return response.rsplit(b"\\n", 1)


def verify_full_api() -> None:
    for host in HOSTNAMES:
        health_payload, health_status = request(host, "/api/v1/health")
        if health_status != b"200":
            raise RuntimeError(f"Full API health check failed for {host}: HTTP {health_status.decode()}")
        health = json.loads(health_payload)
        if (
            health.get("publication_mode") != "full_api"
            or health.get("database_status") != "connected"
            or health.get("read_only") is not False
        ):
            raise RuntimeError(f"{host} is not reporting a writable full API connected to its configured database")

        patient_payload, patient_status = request(
            host, "/api/v1/patients/directory?page=1&page_size=1&status=active"
        )
        if patient_status != b"200":
            raise RuntimeError(f"Synthetic patient directory check failed for {host}: HTTP {patient_status.decode()}")
        patients = json.loads(patient_payload)
        pagination = patients.get("pagination") or {}
        if patients.get("success") is not True or not isinstance(patients.get("data"), list):
            raise RuntimeError(f"{host} did not return the expected patient-directory response")
        if int(pagination.get("total_records") or 0) < 1:
            raise RuntimeError(f"{host} patient directory returned no records")

        for path in ("/api/v1/overview", "/api/v1/workforce/summary", "/api/v1/inventory/summary"):
            payload, status = request(host, path)
            if status != b"200" or json.loads(payload).get("success") is not True:
                raise RuntimeError(f"API route verification failed for {host}{path}: HTTP {status.decode()}")


def activate(backend_url: str) -> None:
    if os.geteuid() != 0:
        raise RuntimeError("Run this script as root on the EC2 API host")
    if CONF.resolve(strict=True) != ENABLED.resolve(strict=True) or CONF.stat().st_uid != 0:
        raise RuntimeError("Unexpected Nginx config symlink or owner")
    if ROOT.resolve(strict=True) != ROOT or ROOT.stat().st_uid != 0:
        raise RuntimeError("Unexpected St. Hubert backend directory or owner")

    original = CONF.read_bytes()
    revised = revise_config(original.decode("utf-8"), backend_url).encode("utf-8")
    if revised == original:
        nginx_reload()
        verify_full_api()
        print("FULL_API_ALREADY_ACTIVE", flush=True)
        return

    mode = stat.S_IMODE(CONF.stat().st_mode)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backup = Path("/var/backups") / f"sthubertmc-before-full-api-{stamp}"
    backup.mkdir(mode=0o700)
    shutil.copy2(CONF, backup / CONF.name)

    try:
        atomic_write(CONF, revised, mode)
        nginx_reload()
        for attempt in range(8):
            try:
                verify_full_api()
                break
            except (RuntimeError, ValueError, subprocess.SubprocessError, json.JSONDecodeError):
                if attempt == 7:
                    raise
                time.sleep(1)
    except BaseException:
        atomic_write(CONF, original, mode)
        nginx_reload()
        raise

    print("FULL_API_ACTIVE", stamp, flush=True)
    print("NGINX_CONFIG_BACKUP", backup, flush=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--backend-url",
        default="http://127.0.0.1:8000",
        help="Loopback FastAPI URL (default: http://127.0.0.1:8000)",
    )
    args = parser.parse_args()

    try:
        backend_url = validate_backend_url(args.backend_url)
        activate(backend_url)
    except Exception as error:
        print(f"Full API activation failed ({type(error).__name__}): {error}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
