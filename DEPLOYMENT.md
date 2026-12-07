# Deployment Overview

## Deployment Layout

The St. Hubert BI application consists of a static React/Vite frontend, a FastAPI backend, and the project's MySQL database.

The frontend uses the existing same-origin `/api/v1` service. The public aggregate snapshot mode is not part of the frontend release path. Frontend API readiness is determined from the API health response: the database must be connected and the API must not report itself as read-only. The frontend does not require a special `publication_mode` field.

The currently deployed backend and Nginx/API routing are managed separately from this repository's static frontend workflow. This project branch does not need an Nginx rewrite or a manual API activation script. Do not change the professor-managed server configuration as part of a frontend deployment.

The GitHub Actions workflow deploys the static frontend only. It does not deploy or restart FastAPI, change EC2 environment variables, or edit Nginx.

## Frontend Build

Run:

~~~bash
bash deploy/build.sh
~~~

The script installs locked frontend dependencies, builds the application, and copies the output to `deploy/site/`.

The frontend API base defaults to same-origin `/api/v1` in production. The deployed server must continue routing this prefix to the existing FastAPI service.

## Existing Backend and Database

The existing FastAPI service and its reverse-proxy configuration should remain as configured by the project owner and deployment administrator. Do not run the removed `enable_full_api.py` script, and do not manually replace Nginx locations to change API publication mode.

The application is intended to use the approved synthetic project dataset only. Keep database credentials and connection files outside the repository. Do not connect the public application to a live hospital database or any database containing real patient information.

The backend has a separate optional empty-preview safeguard controlled by `STHUBERT_EMPTY_PREVIEW`. That safeguard is distinct from the former public aggregate snapshot mode. Do not change the deployed environment setting unless the project owner or server administrator directs the change.

## Authentication and Public Exposure

The current sign-in role selector controls frontend navigation; it is not server-side authentication. The FastAPI routes in this repository do not enforce user identity or role permissions. Anyone who can reach a publicly exposed API endpoint may be able to read or modify data through the available endpoints.

Keep the connected dataset synthetic and free of real patient, employee, financial, or other confidential information. Before any real hospital use, implement and test server-side authentication, authorization, audit logging, rate limiting, and institutional security/privacy approval.

## Legacy Aggregate Snapshot Tools

`deploy/public-dashboard/export_snapshot.py` and `install_snapshot.py` are legacy aggregate-only utilities. They are not part of the current frontend build or deployment path. Do not run the legacy snapshot installer against the deployed site; it can recreate static aggregate routes.

The exporter's normal database mode connects to a fixed RDS host/database and produces aggregate-only JSON with suppression rules. Its `--dry-run` path generates small hard-coded synthetic aggregate examples; it does not export the complete synthetic patient dataset. The exporter does not independently establish the provenance of the RDS contents.

## Other Functional-Module Persistence

Patient directory, patient records, and patient create/update operations use the existing patient API when it is available. Overview, patient flow/LOS, billing summaries/trends, workforce summaries, inventory summary/movement reads, and XGBoost inference use backend endpoints already present in the repository.

Bed-register edits, shift-swap requests, pager availability, inventory create/edit/remove workflows, document metadata, and HR leave requests currently use browser-session state because corresponding backend write endpoints are not implemented. Patient intake currently validates and previews input; it is not yet wired to the patient-create endpoint. Billing remains aggregate read-only; patient bill editing and payment posting are not implemented.

## Deployment Verification

After publishing the static frontend, verify:

- The site loads from both `https://sthubertmc.com` and `https://www.sthubertmc.com`.
- `GET /api/v1/health` reports `database_status=connected` and does not report `read_only=true`.
- `GET /api/v1/patients/directory?page=1&page_size=1` returns the expected synthetic patient directory response.
- Overview, visit, billing, workforce, and inventory GET endpoints return successful responses.
- `GET /api/v1/models/xgboost/status` reports both models loaded before testing predictions.
- Prediction inputs use only non-identifying synthetic test features.
- No secrets, real patient information, or private database exports are placed in the static build.

A successful static frontend deployment does not prove the backend, database, or model service is running. Confirm backend status with the project owner or deployment administrator.

## Data Handling and Research Limitations

Keep credentials, database config JSON, CA files, populated database dumps, and private exports out of the Git repository and static-site output. The XGBoost models remain research components. Their outputs are not approved for clinical decisions or operational alerts, and the 30-day subsequent-visit target is a proxy rather than confirmed readmission.
