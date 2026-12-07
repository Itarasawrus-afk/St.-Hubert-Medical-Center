import { useEffect, useState } from "react";
import { api } from "../api";
import Panel from "../components/Panel";

const INITIAL_FEATURES = {
  AGE_AT_VISIT: "45",
  GENDER: "Female",
  VISIT_TYPE: "Diagnosis",
  ADMISSION_MONTH: "6",
  ADMISSION_WEEKDAY: "2",
  ADMISSION_HOUR: "10:00",
  PRIOR_VISIT_COUNT: "1",
};

const NUMERIC_RULES = {
  AGE_AT_VISIT: { label: "Age at Visit", min: 0, max: 120 },
  ADMISSION_MONTH: { label: "Admission Month", min: 1, max: 12 },
  ADMISSION_WEEKDAY: { label: "Admission Weekday", min: 0, max: 6 },
  PRIOR_VISIT_COUNT: { label: "Prior Visit Count", min: 0 },
};

function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString() : "—";
}

function formatWholeDays(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number).toLocaleString() : "—";
}

function formatPercent(value) {
  const number = Number(value);
  return Number.isFinite(number) ? `${(number * 100).toFixed(2)}%` : "—";
}

function formatDecision(value) {
  const decision = Number(value);
  if (decision === 1) return "1 · Subsequent Visit";
  if (decision === 0) return "0 · No Subsequent Visit";
  return "—";
}

function toNumberOrNull(value) {
  return value === "" ? null : Number(value);
}

export default function ClinicalRisk() {
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [modelStatus, setModelStatus] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [features, setFeatures] = useState(INITIAL_FEATURES);
  const [losResult, setLosResult] = useState(null);
  const [subsequentResult, setSubsequentResult] = useState(null);
  const [predictionError, setPredictionError] = useState("");
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    let active = true;

    api.patientSummary()
      .then((response) => {
        if (!response.success) {
          throw new Error("Unable to retrieve patient summary.");
        }
        if (active) {
          setSummary(response.data || {});
          setSummaryError("");
        }
      })
      .catch((error) => {
        if (active) {
          setSummaryError(error.message || "Patient summary is unavailable.");
        }
      });

    api.xgboostStatus({ force: true })
      .then((response) => {
        if (active) {
          setModelStatus(response);
          setStatusError("");
        }
      })
      .catch((error) => {
        if (active) {
          setStatusError(error.message || "Prediction service is unavailable.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const modelsLoaded =
    modelStatus?.success === true && modelStatus.status === "loaded";
  const inferenceFormatLabel =
    modelStatus?.format?.toLowerCase() === "ubj"
      ? "UBJSON"
      : (modelStatus?.format || "UBJSON").toUpperCase();

  function updateFeature(event) {
    const { name } = event.target;
    let { value } = event.target;
    if (name === "AGE_AT_VISIT") {
      value = value.replace(/\\D/g, "");
      if (value !== "" && Number(value) > 120) value = "120";
    }
    if (name === "ADMISSION_HOUR" && value) {
      const hour = value.split(":")[0];
      value = `${hour.padStart(2, "0")}:00`;
    }
    setFeatures((current) => ({ ...current, [name]: value }));
    setLosResult(null);
    setSubsequentResult(null);
    setPredictionError("");
  }

  async function runPredictions(event) {
    event.preventDefault();
    setPredictionError("");
    setLosResult(null);
    setSubsequentResult(null);

    for (const [field, rule] of Object.entries(NUMERIC_RULES)) {
      const rawValue = features[field];
      if (rawValue === "") continue;

      const value = Number(rawValue);
      const isOutOfRange =
        !Number.isFinite(value) ||
        value < rule.min ||
        (rule.max !== undefined && value > rule.max) ||
        !Number.isInteger(value);

      if (isOutOfRange) {
        setPredictionError(
          `${rule.label} must be a whole number between ${rule.min} and ${rule.max ?? "the allowed maximum"}.`
        );
        return;
      }
    }

    const payload = {
      AGE_AT_VISIT: toNumberOrNull(features.AGE_AT_VISIT),
      GENDER: features.GENDER || null,
      VISIT_TYPE: features.VISIT_TYPE || null,
      ADMISSION_MONTH: toNumberOrNull(features.ADMISSION_MONTH),
      ADMISSION_WEEKDAY: toNumberOrNull(features.ADMISSION_WEEKDAY),
      ADMISSION_HOUR: features.ADMISSION_HOUR ? Number(features.ADMISSION_HOUR.split(":")[0]) : null,
      PRIOR_VISIT_COUNT: toNumberOrNull(features.PRIOR_VISIT_COUNT),
    };

    setPredicting(true);
    try {
      const [los, subsequent] = await Promise.all([
        api.predictXgboostLos(payload),
        api.predictXgboostSubsequentVisit(payload),
      ]);

      if (!los?.success || !subsequent?.success) {
        throw new Error("The prediction service returned an incomplete result.");
      }

      setLosResult(los);
      setSubsequentResult(subsequent);
    } catch (error) {
      setPredictionError(
        error.message || "Unable to run the model predictions."
      );
    } finally {
      setPredicting(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Predictive Analytics</p>
          <h1>Clinical Risk & Prediction</h1>
          <p className="page-subtitle">
            Explore length-of-stay estimates and 30-day subsequent-visit model outputs.
          </p>
        </div>
      </div>

      {summary && (
        <div className="metric-grid three">
          <div className="metric-card">
            <span className="metric-label">Eligible Completed Visits</span>
            <div className="metric-value">
              {formatNumber(summary.total_eligible_visits)}
            </div>
          </div>
          <div className="metric-card">
            <span className="metric-label">
              Visits Followed by Another Visit Within 30 Days
            </span>
            <div className="metric-value">
              {formatNumber(summary.total_subsequent_visits)}
            </div>
          </div>
          <div className="metric-card">
            <span className="metric-label">Overall Subsequent-Visit Rate</span>
            <div className="metric-value">
              {Number.isFinite(Number(summary.overall_visit_subsequent_rate))
                ? `${Number(summary.overall_visit_subsequent_rate).toFixed(2)}%`
                : "—"}
            </div>
          </div>
        </div>
      )}

      {summaryError && (
        <div className="notice">
          Historical summary metrics are unavailable. Prediction inputs remain available.
          <span className="muted"> {summaryError}</span>
        </div>
      )}

      <Panel
        title="XGBoost Model Status"
        subtitle="Availability of the prediction service"
      >
        {modelsLoaded ? (
          <div className="notice">
            Both XGBoost models are loaded. Inference Format:{" "}
            <strong>{inferenceFormatLabel}</strong>.
          </div>
        ) : (
          <div className="notice warning">
            {statusError || "The service has not yet confirmed that both models are loaded."}
          </div>
        )}

        <div className="empty-model">
          <div className="model-mark">LOS</div>
          <div>
            <strong>Length-of-Stay XGBoost Regression</strong>
            <p>
              Estimates visit duration in days using the supplied visit features.
              The result is rounded to a whole day for display.
            </p>
          </div>
        </div>

        <div className="empty-model">
          <div className="model-mark">30D</div>
          <div>
            <strong>Subsequent-Visit XGBoost Classification</strong>
            <p>
              Estimates the probability of a subsequent visit within 30 days.
              The outcome is a subsequent-visit proxy, not confirmed readmission.
            </p>
          </div>
        </div>
      </Panel>

      <Panel
        title="Prediction Inputs"
        subtitle="Edit the visit features, then submit them to both model endpoints."
      >
        <form className="prediction-form" onSubmit={runPredictions}>
          <div className="filter-grid prediction-input-grid">
            <label className="filter-field">
              <span>Age at Visit</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                name="AGE_AT_VISIT"
                min="0"
                max="120"
                maxLength={3}
                value={features.AGE_AT_VISIT}
                onChange={updateFeature}
              />
            </label>

            <label className="filter-field">
              <span>Gender</span>
              <select name="GENDER" value={features.GENDER} onChange={updateFeature}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="filter-field">
              <span>Visit Type</span>
              <select name="VISIT_TYPE" value={features.VISIT_TYPE} onChange={updateFeature}>
                <option value="">Missing</option>
                <option value="Diagnosis">Diagnosis</option>
                <option value="Treatment">Treatment</option>
              </select>
            </label>

            <label className="filter-field">
              <span>Month of Admission</span>
              <select
                name="ADMISSION_MONTH"
                value={features.ADMISSION_MONTH}
                onChange={updateFeature}
              >
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5">May</option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </select>
            </label>

            <label className="filter-field">
              <span>Day of Admission</span>
              <select
                name="ADMISSION_WEEKDAY"
                value={features.ADMISSION_WEEKDAY}
                onChange={updateFeature}
              >
                <option value="6">Sunday</option>
                <option value="0">Monday</option>
                <option value="1">Tuesday</option>
                <option value="2">Wednesday</option>
                <option value="3">Thursday</option>
                <option value="4">Friday</option>
                <option value="5">Saturday</option>
              </select>
            </label>

            <label className="filter-field">
              <span>Time of Admission</span>
              <input
                type="time"
                name="ADMISSION_HOUR"
                step="3600"
                value={features.ADMISSION_HOUR}
                onChange={updateFeature}
                aria-label="Time of Admission (hour only)"
              />
            </label>

            <label className="filter-field">
              <span>Prior Visit Count</span>
              <input
                type="number"
                name="PRIOR_VISIT_COUNT"
                min="0"
                step="1"
                value={features.PRIOR_VISIT_COUNT}
                onChange={updateFeature}
              />
            </label>
          </div>

          <div className="prediction-actions">
            <button type="submit" disabled={predicting}>
              {predicting ? "Running Predictions..." : "Run Prediction"}
            </button>
            <button
              className="quiet-button"
              type="button"
              disabled={predicting}
              onClick={() => {
                setFeatures(INITIAL_FEATURES);
                setLosResult(null);
                setSubsequentResult(null);
                setPredictionError("");
              }}
            >
              Reset Inputs
            </button>
            {!modelsLoaded && (
              <span className="muted">
                Inputs remain editable. The API will report an error if the model service is unavailable.
              </span>
            )}
          </div>
        </form>

        {predictionError && (
          <div className="notice warning" role="alert" style={{ marginTop: "16px" }}>
            {predictionError}
          </div>
        )}

        {(losResult || subsequentResult) && (
          <>
            <div className="metric-grid two prediction-results">
              {losResult && (
                <div className="metric-card">
                  <span className="metric-label">Predicted Length of Stay</span>
                  <div className="metric-value">
                    {formatWholeDays(losResult.prediction)}
                    <span className="metric-unit">days</span>
                  </div>
                </div>
              )}

              {subsequentResult && (
                <div className="metric-card">
                  <span className="metric-label">30-Day Subsequent-Visit Probability</span>
                  <div className="metric-value">
                    {formatPercent(subsequentResult.positive_class_probability)}
                  </div>
                  <p>
                    Standard Model Decision:{" "}
                    <strong>{formatDecision(subsequentResult.standard_decision)}</strong>
                  </p>
                  <p>
                    Frozen Experimental Threshold:{" "}
                    <strong>{formatPercent(subsequentResult.frozen_experimental_threshold)}</strong>
                  </p>
                  <p>
                    Experimental Threshold Decision:{" "}
                    <strong>{formatDecision(subsequentResult.frozen_threshold_decision)}</strong>
                  </p>
                </div>
              )}
            </div>

            <div className="prediction-explanations">
              {losResult && (
                <p>
                  <strong>Predicted Length of Stay:</strong> the model-estimated
                  duration from admission to discharge. The result is displayed
                  as the nearest whole number of days.
                </p>
              )}
              {subsequentResult && (
                <>
                  <p>
                    <strong>30-Day Subsequent-Visit Probability:</strong> the
                    estimated probability for the positive class (class 1), which
                    represents a subsequent visit within 30 days. This target is
                    not equivalent to confirmed hospital readmission.
                  </p>
                  <p>
                    <strong>Standard Model Decision:</strong> the class selected
                    by the model's standard prediction rule. Class 1 means a
                    subsequent visit is predicted; class 0 means it is not.
                  </p>
                  <p>
                    <strong>Frozen Experimental Threshold:</strong> the fixed
                    probability cutoff stored with the model for an experimental
                    comparison. It is not a validated clinical threshold.
                  </p>
                  <p>
                    <strong>Experimental Threshold Decision:</strong> the class
                    produced by applying the frozen cutoff. The model returns
                    class 1 when the positive-class probability is at or above
                    the cutoff, and class 0 when it is below the cutoff.
                  </p>
                  <p>
                    <strong>Outcome Definition:</strong>{" "}
                    {subsequentResult.outcome_definition ||
                      "A subsequent visit recorded within 30 days; not confirmed readmission."}
                  </p>
                </>
              )}
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
