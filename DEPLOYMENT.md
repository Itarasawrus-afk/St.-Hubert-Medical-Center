# Deployment Overview

## Deployment Layout

The St. Hubert BI application runs as a static React/Vite frontend and a separate FastAPI backend connected to the project's MySQL dataset.

The frontend build now targets **full API mode**, not the public aggregate snapshot. The browser expects GET /api/v1/health to return publication_mode = full_api, database_status = connected, and read_only = false.

If the API is still serving the old aggregate snapshot or empty preview, the application reports the data service as unavailable and does not treat the snapshot as a full API connection.

The GitHub Actions workflow deploys the static frontend only. It does not deploy or restart FastAPI, change the EC2 environment, or edit Nginx. Those backend and server steps remain separate.

## Frontend Build

Run:

~~~bash
bash deploy/build.sh
~~~

The script installs locked frontend dependencies, sets VITE_PUBLIC_AGGREGATE=0, builds the application, and copies the output to deploy/site/.

The frontend API base defaults to same-origin /api/v1 in production. Nginx must proxy that prefix to FastAPI on the EC2 loopback interface.

## Full Synthetic-Data API Configuration

**Only point the API at the approved synthetic project database. Do not connect this public site to a live hospital database or a database containing real patient information.** The API exposes patient-level routes in full mode.

On the EC2 backend host:

1. Deploy the reviewed backend/ code and the matching backend/model_artifacts/ directory.
2. Install the pinned full backend requirements from backend/requirements.txt. Do not use requirements-preview.txt for full mode.
3. Configure the FastAPI service environment:
   - STHUBERT_EMPTY_PREVIEW=0
   - STHUBERT_DB_CONFIG=/etc/sthubertmc/mysql.json
4. Confirm that the private JSON config points to the synthetic MySQL database. It must contain the expected host, port, database, user, and password keys. Keep it outside the repository and do not print or commit its contents.
5. Keep the configured database CA at /etc/sthubertmc/rds-ca.pem. The connection uses TLS.
6. Restart the existing FastAPI service using the service name and process manager configured on that host. Confirm it is listening on loopback, normally 127.0.0.1:8000.
7. Check GET http://127.0.0.1:8000/api/v1/health locally. It must report publication_mode=full_api, database_status=connected, and read_only=false.

The environment variable STHUBERT_EMPTY_PREVIEW=1 intentionally activates the old empty, read-only preview middleware. It blocks writes and non-preview routes. The full frontend will not consider that state a healthy full API.

## Switch the Public Nginx API Route

After FastAPI is running in full mode and the synthetic database is confirmed, run the guarded activation script as root on the EC2 host from the reviewed repository checkout:

~~~bash
sudo python3 deploy/public-dashboard/enable_full_api.py
~~~

The script:
- verifies the expected St. Hubert Nginx config and symlink;
- removes the exact-match static aggregate snapshot locations installed by the old snapshot installer;
- replaces the maintenance-only /api/v1/ location with a reverse proxy to http://127.0.0.1:8000;
- backs up the Nginx config before changing it;
- runs nginx -t before reloading Nginx;
- checks both public hostnames, the full API health signal, a patient-directory response, overview, workforce, and inventory endpoints;
- restores the prior Nginx config automatically if validation fails.

For a different loopback API port, pass --backend-url http://127.0.0.1:PORT. The script intentionally rejects non-loopback backend targets.

The script must be run only after the backend environment has been switched to STHUBERT_EMPTY_PREVIEW=0. It does not edit secrets, database config, systemd environment, Python dependencies, or the FastAPI service.

## Authentication and Public Exposure

The current sign-in role selector controls frontend navigation; it is not server-side authentication. The FastAPI routes currently do not enforce user identity or role permissions. In full API mode, anyone who can reach the public API may be able to read or modify the configured dataset through the exposed endpoints.

That is acceptable only while the connected dataset is synthetic and contains no real patient, employee, financial, or other confidential information. Do not use this public configuration for live hospital records. Before any real hospital use, implement and test server-side authentication, authorization, audit logging, rate limiting, and institutional security/privacy approval.

## Legacy Aggregate Snapshot Tools

deploy/public-dashboard/export_snapshot.py and install_snapshot.py are retained as legacy aggregate-only tooling. They are not part of the full API release path. Do not run install_snapshot.py after activating full API mode; it reinstalls the aggregate allowlist and maintenance fallback.

The exporter's normal database mode connects to the fixed RDS host and database named in export_snapshot.py and produces aggregate-only JSON with suppression rules. Its --dry-run path generates small hard-coded synthetic aggregate examples; it does not export the complete synthetic patient dataset. The repository's exporter does not independently establish the provenance of the RDS contents. Before full-mode activation, verify that STHUBERT_DB_CONFIG points to the synthetic database the project owner intends to publish. Neither snapshot-export path replaces the full FastAPI/database connection described above.

## Other Functional-Module Persistence

Patient directory, patient records, and patient create/update operations use the existing patient API when full mode is available. Overview, patient flow/LOS, billing summaries/trends, workforce summaries, inventory summary/movement reads, and XGBoost inference use the backend endpoints already present in the repository.

Bed-register edits, shift-swap requests, pager availability, inventory create/edit/remove workflows, document metadata, and HR leave requests currently use browser-session state because corresponding backend write endpoints are not implemented. Patient intake currently validates and previews input; it is not yet wired to the patient-create endpoint. Billing remains aggregate read-only; patient bill editing and payment posting are not implemented.

## Deployment Verification

After publishing the frontend and enabling the full API, verify:
- the static site loads from both https://sthubertmc.com and https://www.sthubertmc.com;
- GET /api/v1/health reports full API mode, a connected database, and read_only=false;
- GET /api/v1/patients/directory?page=1&page_size=1 returns the expected synthetic patient directory response;
- overview, visit, billing, workforce, and inventory GET endpoints return successful responses;
- GET /api/v1/models/xgboost/status reports both models loaded before testing predictions;
- prediction inputs use only non-identifying synthetic test features;
- no secrets, real patient information, or private database exports are placed in the static build.

A successful static frontend deployment does not prove the backend, database, or model service is running. The backend activation steps above must be completed separately.

## Data Handling and Research Limitations

Keep credentials, database config JSON, CA files, populated database dumps, and private exports out of the Git repository and static-site output. The XGBoost models remain research components. Their outputs are not approved for clinical decisions or operational alerts, and the 30-day subsequent-visit target is a proxy rather than confirmed readmission.
