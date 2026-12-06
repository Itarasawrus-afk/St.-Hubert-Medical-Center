import { useEffect, useState } from "react";
import { api } from "../api";
import Panel from "../components/Panel";
import { Loading, ErrorState } from "../components/State";
import demoPredictions from "../demoPredictions.json";

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

const INITIAL_FEATURES = {
  AGE_AT_VISIT: "45",
  GENDER: "Female",
  VISIT_TYPE: "Diagnosis",
  ADMISSION_MONTH: "6",
  ADMISSION_WEEKDAY: "2",
  ADMISSION_HOUR: "10",
  PRIOR_VISIT_COUNT: "1"
};

function toNumberOrNull(value) {
  return value === "" ? null : Number(value);
}

export default function ClinicalRisk({ demo }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [modelStatus, setModelStatus] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [features, setFeatures] = useState(INITIAL_FEATURES);
  const [losResult, setLosResult] = useState(null);
  const [subsequentResult, setSubsequentResult] = useState(null);
  const [predictionError, setPredictionError] = useState("");
  const [predicting, setPredicting] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState(demoPredictions[0].id);
  const [featuresEdited, setFeaturesEdited] = useState(false);
  const demoCase = demoPredictions.find(({ id }) => id === selectedCaseId);
  const shownFeatures = features;

  useEffect(() => {
    let active = true;

    if (!demo) {
      api.patientSummary()
        .then((response) => {
          if (!response.success) {
            throw new Error("Unable to retrieve patient summary.");
          }
          if (active) setSummary(response.data);
        })
        .catch((err) => {
          if (active) setError(err.message || "Unable to load clinical risk data.");
        });
    }

    api.xgboostStatus({ force: true })
      .then((response) => {
        if (active) {
          setModelStatus(response);
          setStatusError("");
        }
      })
      .catch((err) => {
        if (active) setStatusError(err.message || "Prediction service is unavailable.");
      });

    return () => {
      active = false;
    };
  }, [demo]);

  function updateFeature(event) {
    const { name, value } = event.target;
    setFeatures((current) => ({ ...current, [name]: value }));
    setFeaturesEdited(true);
    setLosResult(null);
    setSubsequentResult(null);
  }

  async function runPredictions(event) {
    event.preventDefault();
    setPredictionError("");
    if (demo && !featuresEdited) {
      setLosResult(demoCase.los);
      setSubsequentResult(demoCase.subsequentVisit);
      setPredictionError("");
      return;
    }
    setLosResult(null);
    setSubsequentResult(null);
    setPredicting(true);

    const payload = {
      AGE_AT_VISIT: toNumberOrNull(features.AGE_AT_VISIT),
      GENDER: features.GENDER || null,
      VISIT_TYPE: features.VISIT_TYPE || null,
      ADMISSION_MONTH: toNumberOrNull(features.ADMISSION_MONTH),
      ADMISSION_WEEKDAY: toNumberOrNull(features.ADMISSION_WEEKDAY),
      ADMISSION_HOUR: toNumberOrNull(features.ADMISSION_HOUR),
      PRIOR_VISIT_COUNT: toNumberOrNull(features.PRIOR_VISIT_COUNT)
    };

    try {
      const [los, subsequent] = await Promise.all([
        api.predictXgboostLos(payload),
        api.predictXgboostSubsequentVisit(payload)
      ]);
      setLosResult(los);
      setSubsequentResult(subsequent);
    } catch (err) {
      setPredictionError(err.message || "Unable to run research predictions.");
    } finally {
      setPredicting(false);
    }
  }

  if (!demo && error) return <ErrorState message={error} />;
  if (!demo && !summary) return <Loading />;

  const modelsLoaded = modelStatus?.success === true && modelStatus.status === "loaded";

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">PREDICTIVE ANALYTICS</p>
          <h1>Clinical Risk & Prediction</h1>
          <p className="page-subtitle">
            Explore length-of-stay estimates and 30-day subsequent-visit patterns from the project models.
          </p>
        </div>
      </div>

      {!demo && <div className="metric-grid three">
        <div className="metric-card">
          <span className="metric-label">Eligible completed visits</span>
          <div className="metric-value">
            {formatNumber(summary.total_eligible_visits)}
          </div>
        </div>
        <div className="metric-card">
          <span className="metric-label">
            Visits followed by another visit within 30 days
          </span>
          <div className="metric-value">
            {formatNumber(summary.total_subsequent_visits)}
          </div>
        </div>
        <div className="metric-card">
          <span className="metric-label">Overall subsequent-visit rate</span>
          <div className="metric-value">
            {Number(summary.overall_visit_subsequent_rate || 0).toFixed(2)}%
          </div>
        </div>
      </div>}

      <Panel
        title="XGBoost Model Status"
        subtitle="Availability of the deployed inference service"
      >
        {demo ? (
          <div className="notice">
            These research examples use precomputed outputs from the project’s two XGBoost models.
          </div>
        ) : modelsLoaded ? (
          <div className="notice">
            Both XGBoost models are loaded. Inference Format:{" "}
            <strong>{modelStatus.format?.toUpperCase() || "UBJSON"}</strong>.
            Research-only restrictions remain active.
          </div>
        ) : (
          <div className="notice warning">
            {statusError || "The model status endpoint has not confirmed that both models are loaded."}
          </div>
        )}
        <div className="empty-model">
          <div className="model-mark">LOS</div>
          <div>
            <strong>Length-of-stay XGBoost regression</strong>
            <p>
              The API returns a predicted length of stay in days. The
              previously reported Random Forest MAE was 49.03 days;
              this is a separate model evaluation result and does not
              establish acceptable predictive performance.
            </p>
          </div>
        </div>
        <div className="empty-model">
          <div className="model-mark">30D</div>
          <div>
            <strong>Subsequent-visit XGBoost classification</strong>
            <p>
              The probability represents the model's estimated likelihood of a subsequent visit within 30 days, not a confirmed readmission.
            </p>
          </div>
        </div>
      </Panel>

      <Panel
        title="Prediction Inputs"
        subtitle="Enter test features to request a model prediction."
      >
          {demo && (
          <label className="filter-field">
            <span>Reference Scenario</span>
            <select
              value={selectedCaseId}
              onChange={(event) => {
                const nextId = event.target.value;
                const nextCase = demoPredictions.find(({ id }) => id === nextId);
                setSelectedCaseId(nextId);
                setFeatures(nextCase?.features || INITIAL_FEATURES);
                setFeaturesEdited(false);
                setLosResult(null);
                setSubsequentResult(null);
                setPredictionError("");
              }}
            >
              {demoPredictions.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        )}
        <form onSubmit={runPredictions}>
          <fieldset className="filter-grid" style={{ border: 0, padding: 0, margin: 0 }}>
            <label className="filter-field">
              <span>Age At Visit</span>
              <input
                type="number"
                name="AGE_AT_VISIT"
                min="0"
                max="120"
                value={shownFeatures.AGE_AT_VISIT}
                onChange={updateFeature}
              />
            </label>
            <label className="filter-field">
              <span>Gender</span>
              <select name="GENDER" value={shownFeatures.GENDER} onChange={updateFeature}>
                <option value="">Missing</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="filter-field">
              <span>Visit Type</span>
              <select name="VISIT_TYPE" value={shownFeatures.VISIT_TYPE} onChange={updateFeature}>
                <option value="">Missing</option>
                <option value="Diagnosis">Diagnosis</option>
                <option value="Treatment">Treatment</option>
              </select>
            </label>
            <label className="filter-field">
              <span>Admission Month (1–12)</span>
              <input
                type="number"
                name="ADMISSION_MONTH"
                min="1"
                max="12"
                value={shownFeatures.ADMISSION_MONTH}
                onChange={updateFeature}
              />
            </label>
            <label className="filter-field">
              <span>Admission Weekday (0–6)</span>
              <input
                type="number"
                name="ADMISSION_WEEKDAY"
                min="0"
                max="6"
                value={shownFeatures.ADMISSION_WEEKDAY}
                onChange={updateFeature}
              />
            </label>
            <label className="filter-field">
              <span>Admission Hour (0–23)</span>
              <input
                type="number"
                name="ADMISSION_HOUR"
                min="0"
                max="23"
                value={shownFeatures.ADMISSION_HOUR}
                onChange={updateFeature}
              />
            </label>
            <label className="filter-field">
              <span>Prior Visit Count</span>
              <input
                type="number"
                name="PRIOR_VISIT_COUNT"
                min="0"
                value={shownFeatures.PRIOR_VISIT_COUNT}
                onChange={updateFeature}
              />
            </label>
          </fieldset>

          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", marginTop: "16px" }}>
            <button type="submit" disabled={predicting || (!demo && !modelsLoaded)}>
              {predicting
                ? "Running Predictions..."
                : demo && !featuresEdited
                  ? "View Existing Results"
                  : "Run Prediction"}
            </button>
            {demo && featuresEdited && (
              <span className="muted">
                Edited inputs require the deployed inference service. New model predictions are not available through the current public release.
              </span>
            )}
            {!demo && !modelsLoaded && (
              <span className="muted">
                Prediction is available when both models report loaded.
              </span>
            )}
          </div>
        </form>

        {predictionError && (
          <div className="notice warning" style={{ marginTop: "16px" }}>
            {predictionError}
          </div>
        )}

        {(losResult || subsequentResult) && (
          <>
          <div className="metric-grid two" style={{ marginTop: "20px" }}>
            {losResult && (
              <div className="metric-card">
                <span className="metric-label">Predicted Length of Stay</span>
                <div className="metric-value">
                  {Math.round(Number(losResult.prediction))} days
                </div>
                <p>Inference Format: {losResult.inference_format}</p>
                <p>Research Only: {String(losResult.research_only)}</p>
              </div>
            )}
            {subsequentResult && (
              <div className="metric-card">
                <span className="metric-label">30-Day Subsequent-Visit Probability</span>
                <div className="metric-value">
                  {(Number(subsequentResult.positive_class_probability) * 100).toFixed(2)}%
                </div>
                <p>
                  Standard model decision:{" "}
                  <strong>{subsequentResult.standard_decision}</strong>
                </p>
                <p>
                  Frozen experimental threshold:{" "}
                  <strong>{Number(subsequentResult.frozen_experimental_threshold).toFixed(5)}</strong>
                </p>
                <p>
                  Experimental threshold decision:{" "}
                  <strong>{subsequentResult.frozen_threshold_decision}</strong>
                </p>
                <p>{subsequentResult.outcome_definition}</p>
              </div>
            )}
          </div>
          <div className="prediction-explanations">
            {losResult && (
              <p><strong>Predicted Length of Stay:</strong> the model's estimated duration from admission to discharge, expressed in days.</p>
            )}
            {subsequentResult && (
              <p><strong>30-Day Subsequent-Visit Probability:</strong> the model's estimated probability that another visit occurs within 30 days. This is a subsequent-visit proxy, not a confirmed readmission.</p>
            )}
          </div>
          </>
        )}
      </Panel>

      {!demo && <div className="notice">
        Historical evaluation metrics and live API inference responses
        are different forms of evidence. Successful model loading and API
        responses establish technical integration, not predictive validity.
        No clinical deployment, automated alerts, or patient-level care
        decisions are supported.
      </div>}
    </div>
  );
}
