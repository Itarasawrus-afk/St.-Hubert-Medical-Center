from datetime import date
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text

from app.database.connection import engine

router = APIRouter()


@router.get("/summary")
def get_billing_summary(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None)
):
    # Query the source table directly. The reporting view is only created by
    # the optional empty-preview schema and is not guaranteed to exist in the
    # populated project database.
    query = text("""
        SELECT
            COUNT(*) AS total_billing_records,
            COUNT(DISTINCT PAT_ID) AS patient_billing_group_count,
            COALESCE(SUM(BILL_AMT), 0) AS total_billed_amount,
            COALESCE(AVG(BILL_AMT), 0) AS average_bill_amount
        FROM bill
        WHERE (:start_date IS NULL OR BILL_DATE >= :start_date)
          AND (:end_date IS NULL OR BILL_DATE < DATE_ADD(:end_date, INTERVAL 1 DAY))
    """)

    try:
        with engine.connect() as connection:
            result = connection.execute(
                query,
                {
                    "start_date": start_date,
                    "end_date": end_date
                }
            ).mappings().one()

        return {
            "success": True,
            "data": {
                "total_billing_records": result["total_billing_records"] or 0,
                "patient_billing_group_count": result["patient_billing_group_count"] or 0,
                "total_billed_amount": float(result["total_billed_amount"] or 0),
                "average_bill_amount": float(result["average_bill_amount"] or 0)
            },
            "message": "Billing summary retrieved successfully."
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve billing summary from the billing table."
        )


@router.get("/trends")
def get_billing_trends(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None)
):
    query = text("""
        SELECT
            BILL_DATE,
            COUNT(*) AS bill_count,
            COALESCE(SUM(BILL_AMT), 0) AS total_billed_amount,
            COALESCE(AVG(BILL_AMT), 0) AS average_bill_amount
        FROM bill
        WHERE (:start_date IS NULL OR BILL_DATE >= :start_date)
          AND (:end_date IS NULL OR BILL_DATE < DATE_ADD(:end_date, INTERVAL 1 DAY))
        GROUP BY BILL_DATE
        ORDER BY BILL_DATE
    """)

    try:
        with engine.connect() as connection:
            results = connection.execute(
                query,
                {
                    "start_date": start_date,
                    "end_date": end_date
                }
            ).mappings().all()

        return {
            "success": True,
            "data": [
                {
                    "billing_date": row["BILL_DATE"].isoformat(),
                    "bill_count": row["bill_count"],
                    "total_billed_amount": float(row["total_billed_amount"] or 0),
                    "average_bill_amount": float(row["average_bill_amount"] or 0)
                }
                for row in results
            ],
            "message": "Billing trends retrieved successfully."
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve billing trends from the billing table."
        )
