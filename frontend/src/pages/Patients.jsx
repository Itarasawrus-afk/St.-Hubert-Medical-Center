
import { useEffect, useState } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Filter,
  X,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { getDemoDirectory } from "../demoPatients";
import Panel from "../components/Panel";
import { Loading, ErrorState } from "../components/State";

const PAGE_SIZE = 20;
const DEMO_PAGE_SIZE = 20;

const DEFAULT_FILTERS = {
  sortBy: "patient_id",
  sortOrder: "asc",
  gender: "",
  status: "all",
};

export default function Patients({ role, readOnly, demo = false }) {
  return (
    <PatientDirectory
      key={demo ? "demo" : "live"}
      role={role}
      readOnly={readOnly}
      demo={demo}
    />
  );
}

function PatientDirectory({ role, readOnly, demo }) {
  const canManagePatients =
    (role === "Administrator" || role === "Hospital Staff") &&
    (demo || !readOnly);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [appliedDemoSearch, setAppliedDemoSearch] = useState(null);

  // ==========================================================
  // LOAD PATIENT DIRECTORY
  // ==========================================================

  async function load(
    search = query,
    requestedPage = 1,
    selectedFilters = filters
  ) {
    setError("");

    if (demo) {
      const directory = getDemoDirectory(search, requestedPage, DEMO_PAGE_SIZE, selectedFilters);
      let savedEdits = {};
      try {
        savedEdits = JSON.parse(window.sessionStorage.getItem("st-hubert-patient-edits") || "{}");
      } catch {
        savedEdits = {};
      }
      directory.data = directory.data.map((patient) => ({
        ...patient,
        ...(savedEdits[patient.PAT_ID] || {}),
      }));
      setResult(directory);
      setAppliedDemoSearch({ search, filters: selectedFilters });
      setPage(requestedPage);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await api.patientDirectory(
        search,
        requestedPage,
        PAGE_SIZE,
        { force: true },
        selectedFilters
      );

      setResult(response);
      setPage(requestedPage);
    } catch (e) {
      setError(e.message || "Unable to load patient records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load("", 1, DEFAULT_FILTERS);
  }, []);

  // ==========================================================
  // SEARCH AND FILTERS
  // ==========================================================

  function getFullName(patient) {
    return [
      patient.F_NAME,
      patient.M_NAME,
      patient.L_NAME,
    ]
      .filter(Boolean)
      .join(" ");
  }

  function handleSearch(event) {
    event.preventDefault();
    load(query, 1);
  }

  function changePage(nextPage) {
    if (demo && appliedDemoSearch) {
      load(appliedDemoSearch.search, nextPage, appliedDemoSearch.filters);
      return;
    }
    load(query, nextPage);
  }

  function updateFilter(name, value) {
    setFilters((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function applyFilters() {
    load(query, 1, filters);
    setShowFilters(false);
  }

  function resetFilters() {
    setQuery("");
    setFilters(DEFAULT_FILTERS);
    load("", 1, DEFAULT_FILTERS);
  }

  // ==========================================================
  // PAGINATION DATA
  // ==========================================================

  const pagination = result?.pagination || {};
  const records = result?.data || [];
  const totalPages = pagination.total_pages || 1;
  const totalRecords = pagination.total_records || 0;

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="page-stack">

      {demo && (
        <div className="ops-reference-callout">
          <ShieldCheck size={18}/>
          <span>Patient-level database records are not published on this public website. This directory currently contains 8 reference profiles. Complete patient-directory access requires an approved, authenticated backend connection.</span>
        </div>
      )}

      {/* PATIENT SEARCH */}

      <Panel
        title="Patient Search"
        subtitle="Search by patient ID or name"
      >
        <form
          className="search-row"
          onSubmit={handleSearch}
        >
          <div className="search-input">
            <Search size={17} />

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter patient ID or name"
            />
          </div>

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            Search
          </button>

          <button
            type="button"
            className={`filter-toggle-button ${
              showFilters ? "active" : ""
            }`}
            onClick={() =>
              setShowFilters((current) => !current)
            }
            aria-label={
              showFilters ? "Hide filters" : "Show filters"
            }
            aria-expanded={showFilters}
            title={
              showFilters ? "Hide filters" : "Show filters"
            }
          >
            {showFilters ? (
              <X size={18} />
            ) : (
              <Filter size={18} />
            )}
            <span>Filters</span>
          </button>
        </form>

        {/* FILTERS */}

        {showFilters && (
          <>
            <div className="directory-filters">

              <label>
                Sort By
                <select
                  value={filters.sortBy}
                  onChange={(e) =>
                    updateFilter("sortBy", e.target.value)
                  }
                >
                  <option value="patient_id">Patient ID</option>
                  <option value="name">Patient name</option>
                  <option value="date_of_birth">Date Of Birth</option>
                </select>
              </label>

              <label>
                Sort Order
                <select
                  value={filters.sortOrder}
                  onChange={(e) =>
                    updateFilter("sortOrder", e.target.value)
                  }
                >
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </label>

              <label>
                Gender
                <select
                  value={filters.gender}
                  onChange={(e) =>
                    updateFilter("gender", e.target.value)
                  }
                >
                  <option value="">All genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                Record Status
                <select
                  value={filters.status}
                  onChange={(e) =>
                    updateFilter("status", e.target.value)
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="all">All records</option>
                </select>
              </label>

            </div>

            <div className="directory-filter-actions">
              <button
                type="button"
                className="primary-button"
                onClick={applyFilters}
                disabled={loading}
              >
                Apply Filters
              </button>

              <button
                type="button"
                className="quiet-button"
                onClick={resetFilters}
                disabled={loading}
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
          </>
        )}

        {/* PATIENT TABLE */}

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Gender</th>
                    <th>Date of Birth</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((patient) => (
                    <tr key={patient.PAT_ID}>
                      <td>{patient.PAT_ID}</td>
                      <td>{getFullName(patient)}</td>
                      <td>{patient.GEN_DES || "—"}</td>
                      <td>{patient.DT_BRT || "—"}</td>
                      <td>
                        {Number(patient.IS_ACTIVE) === 1
                          ? "Active"
                          : "Inactive"}
                      </td>
                      <td>
                        <div className="patient-row-actions">
                          <Link
                            className="table-link"
                            to={`/patients/${encodeURIComponent(patient.PAT_ID)}`}
                          >
                            View Record
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!records.length && (
                <p className="empty-inline">
                  No matching patient records.
                </p>
              )}
            </div>

            {/* RECORD COUNT */}

            {result?.pagination && (
              <p className="page-subtitle">
                Showing {records.length} of{" "}
                {totalRecords.toLocaleString()} matching patient records
              </p>
            )}

            {/* PAGINATION */}

            {totalRecords > 0 && (
              <div className="pagination">
                <span>
                  Page {page} of {totalPages}
                </span>

                <div className="pagination-actions">
                  <button
                    type="button"
                    className="quiet-button"
                    disabled={page <= 1 || loading}
                    onClick={() => changePage(page - 1)}
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>

                  <button
                    type="button"
                    className="quiet-button"
                    disabled={page >= totalPages || loading}
                    onClick={() => changePage(page + 1)}
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Panel>
    </div>
  );
}
