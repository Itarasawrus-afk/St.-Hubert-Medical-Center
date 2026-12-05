# Deployment Overview

## Current deployment boundary

The repository contains a GitHub Actions workflow named **Deploy paid site** at `.github/workflows/paid-site.yml`. The workflow prepares a bounded static-site package from the frontend build output and runs the configured static-site deployment process.

**This workflow does not deploy the FastAPI backend.** Backend hosting, Python runtime, API networking, database connectivity, secrets, and model-artifact availability must be configured and deployed separately. See [Backend Deployment Handoff](backend/DEPLOYMENT_HANDOFF.md).

## Frontend static-site build

The committed build script is `deploy/build.sh`. It:

1. Installs frontend dependencies using `npm ci` from the lockfile.
2. Runs `npm run build` in `frontend/`.
3. Copies the Vite production output from `frontend/dist/` into `deploy/site/`.

To build locally:

```bash
bash deploy/build.sh
```

The expected static entry point is `deploy/site/index.html`. Only files intended to be publicly served should be placed in the deployment site directory. Do not put `.env` files, credentials, database files, private datasets, or patient-level exports in the static build output.

## Frontend API configuration

The frontend reads `VITE_API_BASE_URL`. The checked-in example is:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Set the production API base URL in the frontend build environment before generating the production bundle. The value must point to the deployed FastAPI service and include the `/api/v1` prefix. Do not publish an example or placeholder hostname as a real endpoint.

The backend CORS allowlist currently contains only the local Vite origins `http://localhost:5173` and `http://127.0.0.1:5173`. The production frontend origin must be reviewed and explicitly configured before browser-based production access is expected to work.

## Backend deployment is separate

The FastAPI application is in `backend/`. It requires:

- The documented Python runtime and pinned dependencies in `backend/requirements.txt`.
- Secure production database environment variables.
- The required MySQL schema and authorized data.
- The portable XGBoost model artifacts under `backend/model_artifacts/xgboost_portable/`.
- A production process manager, network configuration, HTTPS, logging, monitoring, and CORS configuration.

The repository does not provide a complete backend hosting configuration in the static-site workflow. Do not infer that a successful frontend deployment means the API, database, or model service is deployed.

## Database migrations

The workflow also contains a migration-validation stage for numbered SQL migration pairs under `deploy/migrations/`. Each migration is expected to have a matching verification file. This is a separate schema-change mechanism; it is not a substitute for the project's database setup, data-loading process, or backend deployment. Review the workflow and migration files before introducing a production schema change.

## UST empty-data preview

For a fresh preview, apply `database/deployment/empty_preview_schema.sql` to the existing project schema after confirming it contains zero objects and taking a schema-only backup. This file creates the analytics tables and views and loads zero records. The project runtime uses a separate read-only MySQL account over verified TLS.

Install `backend/requirements-preview.txt`, set `STHUBERT_EMPTY_PREVIEW=1`, and point `STHUBERT_DB_CONFIG` at the private runtime JSON with `host`, `port`, `database`, `user`, and `password`. The host provides the RDS CA at `/etc/sthubertmc/rds-ca.pem`. Run FastAPI from `backend/` on the project’s loopback port and proxy `/api/v1/` from the frontend origin.

The public preview serves the empty dashboard and pauses if it detects records. Patient details, writes, and research predictions require a separate rollout. Put the public API back into maintenance mode before an approved data import and verify appropriate access before publishing data.

## Deployment verification

After the frontend is published, verify:

- The static site serves its expected `index.html` and assets.
- The production frontend build uses the confirmed API base URL.
- The browser can reach the API from the production origin after CORS is configured.
- The backend `GET /health` endpoint reports database connectivity.
- The model status endpoint reports successful loading in the deployed backend environment.
- Prediction endpoints are tested only with synthetic or otherwise approved non-identifying research/demo inputs.

For detailed backend responsibilities and checks, use [Backend Deployment Handoff](backend/DEPLOYMENT_HANDOFF.md).

## Safety and data handling

Do not deploy patient-level data, private exports, credentials, local environment files, or unapproved research artifacts as public static assets. Predictive models remain research/demo only and are not approved for clinical decisions, operational alerts, or patient-care workflows.


## St. Hubert public dashboard snapshot

The production frontend uses the public aggregate dashboard and a fictional-data
demo for the patient and clinical modules. A reviewed operator export reads
the St. Hubert schema over verified TLS and writes seven static JSON responses under
a versioned directory on EC2. The public Nginx allowlist serves those responses
directly. Other API routes retain the maintenance response.

The snapshot contains overall counts, eligible monthly trends, and rounded summary
statistics. It suppresses small and dominant contributor groups. Patient and visit
records, individual clinical outcomes, inventory history, and vendor payments stay
outside the public release. Repository artifacts contain the export code and synthetic
tests. Production JSON is generated separately on EC2.

The public login role picker demonstrates navigation. Patient Directory and Patient
Record Detail use read-only fictional records bundled in the frontend. Clinical
Risk shows research outputs from the project's XGBoost models for fixed fictional
scenarios. It does not submit inputs to an inference API. To regenerate the examples
after a model update, install `backend/requirements.txt` and run
`python backend/generate_demo_predictions.py` from the repository root without
database credentials. Review the generated `frontend/src/demoPredictions.json`
before committing it.

The scripts in deploy/public-dashboard expect the existing backend Python runtime,
the private /etc/sthubertmc/mysql.json configuration, and /etc/sthubertmc/rds-ca.pem.
Export into a fresh directory with export_snapshot.py, review the output, then run
install_snapshot.py as root on EC2 for the first publication. The installer backs up
the St. Hubert Nginx config and verifies both HTTPS hostnames. Keep this host change
separate from the static frontend workflow and use the backed-up Nginx config to
return the API to maintenance if required.
