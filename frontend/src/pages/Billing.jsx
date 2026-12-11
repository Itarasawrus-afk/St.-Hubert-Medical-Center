
import { useEffect, useState } from "react";
import {
  ReceiptText,
  Users,
  Calculator,
  FileText,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { api } from "../api";
import Panel from "../components/Panel";
import { Loading, ErrorState } from "../components/State";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PAGE_SIZE = 20;

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-PH", {
    maximumFractionDigits: 2,
  });
}

function formatAmount(value) {
  return Number(value || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function Billing({ publicAggregate = false }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");

  async function loadBilling(
    start = startDate,
    end = endDate
  ) {
    if (start && end && start > end) {
      setFilterError("Start Date cannot be later than end date.");
      return;
    }

    setLoading(true);
    setError("");
    setFilterError("");

    try {
      const [summaryResponse, trendsResponse] = await Promise.all([
        api.billingSummary(start, end, { force: true }),
        api.billingTrends(start, end, { force: true }),
      ]);

      if (!summaryResponse?.success || !trendsResponse?.success) {
        throw new Error("The billing service returned an unsuccessful response.");
      }
      if (!Array.isArray(trendsResponse.data)) {
        throw new Error("The billing trends response has an unexpected format.");
      }
      if (
        summaryResponse.data !== null &&
        summaryResponse.data !== undefined &&
        (typeof summaryResponse.data !== "object" || Array.isArray(summaryResponse.data))
      ) {
        throw new Error("The billing summary response has an unexpected format.");
      }

      setSummary(summaryResponse.data || {});
      setTrends(trendsResponse.data);
      setCurrentPage(1);
    } catch (e) {
      setError(e.message || "Unable to load billing information.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBilling("", "");
  }, []);

  function handleApplyFilters(event) {
    event.preventDefault();
    loadBilling(startDate, endDate);
  }

  function handleResetFilters() {
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
    loadBilling("", "");
  }

  // ----------------------------------------------------------
  // BILLING TRENDS PAGINATION
  // ----------------------------------------------------------

  const totalRecords = trends.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / PAGE_SIZE));

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalRecords);

  const paginatedTrends = trends.slice(startIndex, endIndex);

  function goToPreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function goToNextPage() {
    setCurrentPage((page) => Math.min(totalPages, page + 1));
  }

  const displayNumber = (value) =>
    publicAggregate && value == null ? "—" : formatNumber(value);
  const displayAmount = (value) =>
    publicAggregate && value == null ? "—" : formatAmount(value);

  const billingChartData = trends.map((item) => ({
    period: item.billing_date,
    billingRecords: item.bill_count == null ? null : Number(item.bill_count),
    billedAmount: item.total_billed_amount == null ? null : Number(item.total_billed_amount),
  }));

  const metrics = [
    {
      label: "Total Billed Amount",
      value: displayAmount(summary?.total_billed_amount),
      description: "Sum of recorded billed amounts",
      icon: ReceiptText,
    },
    {
      label: "Billing Records",
      value: displayNumber(summary?.total_billing_records),
      description: "Number of billing records",
      icon: FileText,
    },
    {
      label: "Patients Billed",
      value: formatNumber(summary?.patient_billing_group_count),
      description: "Distinct patient billing groups",
      icon: Users,
      privateOnly: true,
    },
    {
      label: "Average Bill Amount",
      value: displayAmount(summary?.average_bill_amount),
      description: "Average amount per billing record",
      icon: Calculator,
    },
  ];

  return (
    <div className="page-stack">

      {/* PAGE HEADER */}

      <div className="page-title-row">
        <div>
          <p className="eyebrow">Financial Performance</p>
          <h1>Billing BI</h1>
          <p className="page-subtitle">
            Monitor recorded billing amounts and billing activity.
          </p>
        </div>
      </div>

      {/* DATE FILTERS */}

      {!publicAggregate && (
        <Panel
          title="Billing Filters"
          subtitle="Filter billing records by billing date."
        >
          <form
            className="directory-filters"
            onSubmit={handleApplyFilters}
          >
            <label>
              Start Date
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                max={endDate || undefined}
              />
            </label>

            <label>
              End Date
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate || undefined}
              />
            </label>

            <div className="directory-filter-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                Apply Filters
              </button>

              <button
                type="button"
                className="quiet-button"
                onClick={handleResetFilters}
                disabled={loading}
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
          </form>

          {filterError && (
            <p className="error-message">{filterError}</p>
          )}
        </Panel>
      )}

      {/* LOADING AND ERROR */}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <>
          {/* BILLING METRICS */}

          <div
            className="metric-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "16px",
            }}
          >
            {metrics.filter((metric) => !publicAggregate || !metric.privateOnly).map((metric) => {
              const Icon = metric.icon;

              return (
                <div className="metric-card" key={metric.label}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "12px",
                    }}
                  >
                    <span className="metric-label">
                      {metric.label}
                    </span>

                    <Icon size={19} color="#548675" />
                  </div>

                  <div
                    className="metric-value compact"
                    style={{ overflowWrap: "anywhere" }}
                  >
                    {metric.value}
                  </div>

                  <p className="page-subtitle">
                    {metric.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* BILLING ANALYTICS CHART */}

          <Panel
            title="Billing Activity"
            subtitle={publicAggregate
              ? "Monthly billing records in the published aggregate snapshot."
              : "Recorded billed amount by billing date for the selected period."}
          >
            {billingChartData.length ? (
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={290}>
                  <BarChart data={billingChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      formatter={(value) => publicAggregate
                        ? [formatNumber(value), "Billing Records"]
                        : [formatAmount(value), "Total Billed Amount"]}
                    />
                    <Bar
                      dataKey={publicAggregate ? "billingRecords" : "billedAmount"}
                      name={publicAggregate ? "Billing Records" : "Total Billed Amount"}
                      fill="#2d7964"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="empty-inline">No billing trend data is available for this reporting period.</p>
            )}
          </Panel>
          <div className="ops-reference-callout">
            <ShieldCheck size={18}/>
            <span>Patient-level bill lookup, bill adjustments, and payment posting are not connected. The available billing service provides read-only summary and trend data.</span>
          </div>


          {/* BILLING TRENDS */}

          <Panel
            title="Billing Trends"
            subtitle={publicAggregate
              ? "Monthly billing activity."
              : "Daily billing activity for the selected date range."}
          >
            {totalRecords > 0 ? (
              <>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>{publicAggregate ? "Billing Month" : "Billing Date"}</th>
                        <th>Billing Records</th>
                        {!publicAggregate && (
                          <>
                            <th>Total Billed Amount</th>
                            <th>Average Bill Amount</th>
                          </>
                        )}
                      </tr>
                    </thead>

                    <tbody>
                      {paginatedTrends.map((item) => (
                        <tr key={item.billing_date}>
                          <td>{item.billing_date}</td>
                          <td>{displayNumber(item.bill_count)}</td>
                          {!publicAggregate && (
                            <>
                              <td>{displayAmount(item.total_billed_amount)}</td>
                              <td>{displayAmount(item.average_bill_amount)}</td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION CONTROLS */}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginTop: "18px",
                  }}
                >
                  <p className="page-subtitle" style={{ margin: 0 }}>
                    Showing{" "}
                    {startIndex + 1}–{endIndex} of{" "}
                    {totalRecords.toLocaleString()} {publicAggregate ? "billing months" : "billing dates"}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <button
                      type="button"
                      className="quiet-button"
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft size={15} />
                      Previous
                    </button>

                    <span
                      style={{
                        fontSize: "13px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Page {currentPage} of {totalPages}
                    </span>

                    <button
                      type="button"
                      className="quiet-button"
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="empty-inline">
                {publicAggregate
                  ? "No monthly billing records are available."
                  : "No billing trend records are available for this date range."}
              </p>
            )}
          </Panel>

          {/* DATA DEFINITIONS */}

          <Panel
            title="Metric Definitions"
            subtitle="Interpretation of the available billing measures."
          >
            <div className="mini-stats">
              <div>
                <span>Total Billed Amount</span>
                <b>
                  {publicAggregate
                    ? "Total recorded billed amount."
                    : "Sum of total billed amounts in the billing summary view."}
                </b>
              </div>

              <div>
                <span>Billing Records</span>
                <b>
                  {publicAggregate
                    ? "Number of billing records."
                    : "Sum of billing record counts in the selected date range."}
                </b>
              </div>

              {!publicAggregate && (
                <div>
                  <span>Patients Billed</span>
                  <b>Sum of distinct patients billed as reported by the view.</b>
                </div>
              )}

              <div>
                <span>Average Bill Amount</span>
                <b>
                  Total Billed Amount divided by the number of billing records.
                </b>
              </div>
            </div>

            <p className="page-subtitle" style={{ marginTop: "16px" }}>
              Amounts are displayed in database units. The current billing
              endpoint does not specify a currency or provide payment
              collection and outstanding-balance data.
            </p>
          </Panel>
        </>
      )}
    </div>
  );
}
