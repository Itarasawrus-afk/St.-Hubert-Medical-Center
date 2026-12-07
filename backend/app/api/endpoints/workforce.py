from decimal import Decimal

from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import SessionLocal

router = APIRouter()


def convert_decimals(record):
    """Convert Decimal values to JSON-compatible floats."""
    if record is None:
        return None

    return {
        key: float(value) if isinstance(value, Decimal) else value
        for key, value in record.items()
    }


@router.get("/summary")
def get_workforce_summary():
    db = SessionLocal()

    try:
        # Use the populated source tables directly. vw_department_workforce
        # is defined in the optional empty-preview schema, not as a required
        # deployment migration for the project's populated database.
        query = text("""
            SELECT
                COUNT(*) AS total_departments,
                COALESCE(SUM(department_staff.staff_records), 0)
                    AS total_staff_records,
                COALESCE(SUM(department_staff.distinct_staff_members), 0)
                    AS total_department_staff_members,
                COALESCE(SUM(department_staff.sum_recorded_annual_salary), 0)
                    AS total_recorded_annual_salary,
                COALESCE(SUM(department_staff.sum_recorded_monthly_salary), 0)
                    AS total_recorded_monthly_salary
            FROM (
                SELECT
                    d.DEP_ID,
                    COUNT(DISTINCT s.STF_ID) AS distinct_staff_members,
                    COUNT(s.STAFF_RECORD_ID) AS staff_records,
                    SUM(COALESCE(s.SAL_YR, 0)) AS sum_recorded_annual_salary,
                    SUM(COALESCE(s.SAL_MN, 0)) AS sum_recorded_monthly_salary
                FROM dpmt d
                LEFT JOIN stff s ON s.DEP_ID = d.DEP_ID
                GROUP BY d.DEP_ID
            ) AS department_staff
        """)

        result = db.execute(query).mappings().one()

        return {
            "success": True,
            "data": convert_decimals(dict(result)),
            "message": "Workforce summary retrieved successfully."
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve workforce summary from the department and staff tables."
        )

    finally:
        db.close()


@router.get("/departments")
def get_workforce_departments():
    db = SessionLocal()

    try:
        query = text("""
            SELECT
                d.DEP_ID,
                d.DEP_NAME,
                d.DEP_LOC,
                COUNT(DISTINCT s.STF_ID) AS distinct_staff_members,
                COUNT(s.STAFF_RECORD_ID) AS staff_records,
                COALESCE(SUM(COALESCE(s.SAL_YR, 0)), 0)
                    AS sum_recorded_annual_salary,
                COALESCE(SUM(COALESCE(s.SAL_MN, 0)), 0)
                    AS sum_recorded_monthly_salary
            FROM dpmt d
            LEFT JOIN stff s ON s.DEP_ID = d.DEP_ID
            GROUP BY d.DEP_ID, d.DEP_NAME, d.DEP_LOC
            ORDER BY distinct_staff_members DESC, d.DEP_NAME
        """)

        results = db.execute(query).mappings().all()
        departments = [
            convert_decimals(dict(row))
            for row in results
        ]

        return {
            "success": True,
            "data": departments,
            "message": "Department workforce records retrieved successfully."
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve department workforce records from the department and staff tables."
        )

    finally:
        db.close()
