"""Generate public research examples from fictional features and committed models."""

import json
from pathlib import Path

from app.api.endpoints.models import (
    PredictionInput,
    predict_los,
    predict_subsequent_visit,
)


EXAMPLES = [
    ("diagnosis", "First diagnosis visit", PredictionInput(
        AGE_AT_VISIT=28, GENDER="Female", VISIT_TYPE="Diagnosis",
        ADMISSION_MONTH=3, ADMISSION_WEEKDAY=0, ADMISSION_HOUR=9,
        PRIOR_VISIT_COUNT=0,
    )),
    ("follow-up", "Diagnosis follow-up", PredictionInput(
        AGE_AT_VISIT=45, GENDER="Female", VISIT_TYPE="Diagnosis",
        ADMISSION_MONTH=6, ADMISSION_WEEKDAY=2, ADMISSION_HOUR=10,
        PRIOR_VISIT_COUNT=1,
    )),
    ("treatment", "Return treatment visit", PredictionInput(
        AGE_AT_VISIT=63, GENDER="Male", VISIT_TYPE="Treatment",
        ADMISSION_MONTH=10, ADMISSION_WEEKDAY=4, ADMISSION_HOUR=14,
        PRIOR_VISIT_COUNT=3,
    )),
]


def main():
    rows = [
        {
            "id": key,
            "label": label,
            "features": features.model_dump(),
            "los": predict_los(features),
            "subsequentVisit": predict_subsequent_visit(features),
        }
        for key, label, features in EXAMPLES
    ]
    destination = Path(__file__).resolve().parents[1] / "frontend/src/demoPredictions.json"
    destination.write_text(
        json.dumps(rows, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
