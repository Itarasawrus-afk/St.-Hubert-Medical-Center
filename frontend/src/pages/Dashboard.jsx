
import { useEffect, useState, useCallback } from "react";
import {
  Activity,
  Users,
  CalendarDays,
  ReceiptText,
  BedDouble,
  RefreshCw
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { api } from "../api";
import MetricCard from "../components/MetricCard";
import Panel from "../components/Panel";
import { Loading, ErrorState, EmptyState } from "../components/State";
import { groupPatientFlow } from "../utils/analytics";
import { demoBeds } from "../demoOperations";


export default function Dashboard({ publicAggregate = false }) {
  const [data, setData] = useState(null);
  const [trends, setTrends] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [chartRange, setChartRange] = useState("monthly");
  const [bedRegister] = useState(() => {
    try {
      const stored = window.sessionStorage.getItem("st-hubert-bed-register");
      return stored ? JSON.parse(stored) : demoBeds;
    } catch {
      return demoBeds;
    }
  });

  const load = useCallback(async (force = false) => {
    if (force) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    const options = force ? { force: true } : {};

    try {
      const [overview, trendData, los] = await Promise.all([
        api.overview(options),
        api.trends(null, null, options),
        api.losSummary(options)
      ]);

      if (
        !overview.success ||
        !trendData.success ||
        !los.success
      ) {
        throw new Error("One or more dashboard requests returned an unsuccessful response.");
      }

      setData({
        ...overview.data,
        los: los.data
      });

      setTrends(trendData.data);

    } catch (e) {
      console.error("Dashboard loading error:", e);

      if (!data) {
        setError(e.message || "Unable to load dashboard data.");
      } else {
        setError(
          "Unable to refresh some dashboard data. Previously loaded information is still displayed."
        );
      }

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [data]);

  useEffect(() => {
    load();
  }, []);

  if (loading && !data) {
    return <Loading />;
  }

  if (error && !data) {
    return <ErrorState message={error} />;
  }

  const flow = (trends?.patient_flow || []).map((item) => ({
    date: item.flow_date,
    visits: item.visit_entries == null ? null : Number(item.visit_entries),
    distinctPatients: item.distinct_patients_entered == null
      ? null
      : Number(item.distinct_patients_entered),
  }));
  const chartData = groupPatientFlow(flow, chartRange);

  const fmt = (value) =>
    publicAggregate && value == null ? "—" : Number(value || 0).toLocaleString();

  const los = data?.los || {};
  const bedCounts = {
    occupied: bedRegister.filter((bed) => bed.status === "Occupied").length,
    ready: bedRegister.filter((bed) => bed.status === "Ready").length,
    cleaning: bedRegister.filter((bed) => bed.status === "Cleaning").length,
    reserved: bedRegister.filter((bed) => bed.status === "Reserved").length,
    total: bedRegister.length,
  };
  const bedUnits = [...new Set(bedRegister.map((bed) => bed.unit))].map((name) => {
    const unitBeds = bedRegister.filter((bed) => bed.unit === name);
    return {
      name,
      occupied: unitBeds.filter((bed) => bed.status === "Occupied").length,
      ready: unitBeds.filter((bed) => bed.status === "Ready").length,
      cleaning: unitBeds.filter((bed) => bed.status === "Cleaning").length,
      reserved: unitBeds.filter((bed) => bed.status === "Reserved").length,
      total: unitBeds.length,
    };
  });

  return (
    <div className="page-stack">

      {/* PAGE HEADER */}

      <div className="page-title-row">
        <div>
          <p className="eyebrow">Overview</p>

          <h1>Executive Dashboard</h1>

          <p className="page-subtitle">
            Historical hospital activity and operational indicators from the analytics database.
          </p>
        </div>

        {!publicAggregate && (
            <button
              className="quiet-button"
              onClick={() => load(true)}
              disabled={refreshing}
            >
              <RefreshCw size={15} className={refreshing ? "spin" : ""} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          )}
      </div>

      {/* REFRESH ERROR */}

      {error && data && (
        <div className="notice">
          <span>{error}</span>
        </div>
      )}

      {/* KPI CARDS */}

      <div className="metric-grid">

        <MetricCard
          label="Total Patient Records"
          value={<>{fmt(data.total_patients)} <span className="metric-unit">patient records</span></>}
          icon={Users}
        />

        <MetricCard
          label="Total Visit Records"
          value={<>{fmt(data.total_visits)} <span className="metric-unit">visit records</span></>}
          icon={Activity}
        />

        <MetricCard
          label="Total Appointment Records"
          value={<>{fmt(data.total_appointments)} <span className="metric-unit">appointments</span></>}
          icon={CalendarDays}
        />

        <MetricCard
          label="Total Billing Records"
          value={<>{fmt(data.total_billing_records)} <span className="metric-unit">billing records</span></>}
          icon={ReceiptText}
        />

      </div>

      {/* CHARTS AND LOS */}

      <div className="two-column">

        <div className="page-stack dashboard-chart-column">
          <div className="chart-range-control">
            <label htmlFor="dashboard-flow-range">Patient Flow Range</label>
            <select
              id="dashboard-flow-range"
              value={chartRange}
              onChange={(event) => setChartRange(event.target.value)}
            >
              <option value="weekly">Weekly · Last 12 Weeks</option>
              <option value="monthly">Monthly · Last 12 Months</option>
              <option value="6months">Last 6 Months</option>
              <option value="1year">Last 1 Year</option>
              <option value="5years">Last 5 Years</option>
              <option value="10years">Last 10 Years</option>
              <option value="all">All Available Data</option>
            </select>
          </div>
          <Panel
          title="Patient Flow"
          subtitle={publicAggregate
            ? "Monthly visit entries · Latest 14 Available Months"
            : "Patient-flow entries grouped by the selected reporting period."}
        >
          {chartData.length > 0 ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={chartData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="date" />

                  <YAxis />

                  <Tooltip />

                  <Bar
                    dataKey="visits"
                    name="Visit entries"
                    fill="#2d7964"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No patient-flow trend records returned." />
          )}
        </Panel>
        </div>

        <Panel
          title="Length of Stay"
          subtitle="Source-derived visit duration"
        >

          <div className="los-highlight">
            <span>Average LOS</span>

            <strong>
              {los.average_los_days != null
                ? Math.round(Number(los.average_los_days))
                : "—"}

              {los.average_los_days != null && <small> days</small>}
            </strong>
          </div>

          <div className="mini-stats">
            <div>
              <span>Minimum LOS</span>
              <b>{los.minimum_los_days != null ? `${Math.round(Number(los.minimum_los_days))} days` : "—"}</b>
            </div>
            <div>
              <span>Maximum LOS</span>
              <b>{los.maximum_los_days != null ? `${Math.round(Number(los.maximum_los_days))} days` : "—"}</b>
            </div>
            <div>
              <span>Visits Over 30 Days</span>
              <b>{los.stays_over_30_days != null ? <>{fmt(los.stays_over_30_days)} visits</> : "—"}</b>
            </div>
            <div>
              <span>Visits Over 90 Days</span>
              <b>{los.stays_over_90_days != null ? <>{fmt(los.stays_over_90_days)} visits</> : "—"}</b>
            </div>
          </div>

          {los.interpretation_note && (
            <p className="note">
              {los.interpretation_note}
            </p>
          )}

        </Panel>

      </div>


      {/* BED MANAGEMENT · SYNTHETIC DEMONSTRATION DATA */}
      {!publicAggregate && (
        <Panel
          title="Bed Management"
          subtitle="Demonstration bed-status summary from the Bed Management register."
        >
          <div className="notice" role="note">
            <BedDouble size={17} />
            <span>
              <strong>Synthetic demonstration data:</strong> These bed records,
              room assignments, statuses, and unit counts are manually created
              sample data. They are not contained in the original dataset, are
              not sourced from the hospital EHR, and do not represent live bed
              availability. Do not use them for actual patient placement or
              operational decisions.
            </span>
          </div>
          <div className="metric-grid four">
            <MetricCard label="Occupied Beds" value={bedCounts.occupied} detail="Synthetic sample records" />
            <MetricCard label="Ready for Placement" value={bedCounts.ready} detail="Synthetic sample records" />
            <MetricCard label="Cleaning" value={bedCounts.cleaning} detail="Synthetic sample records" />
            <MetricCard label="Reserved" value={bedCounts.reserved} detail="Synthetic sample records" />
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>Clinical Unit</th><th>Occupied</th><th>Ready</th><th>Cleaning</th><th>Reserved</th><th>Total Beds</th></tr>
              </thead>
              <tbody>
                {bedUnits.map((item) => (
                  <tr key={item.name}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.occupied}</td><td>{item.ready}</td><td>{item.cleaning}</td>
                    <td>{item.reserved}</td><td>{item.total}</td>
                  </tr>
                ))}
                <tr>
                  <td><strong>Total</strong></td>
                  <td>{bedCounts.occupied}</td><td>{bedCounts.ready}</td><td>{bedCounts.cleaning}</td>
                  <td>{bedCounts.reserved}</td><td>{bedCounts.total}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* DATA LIMITATION NOTICE */}

      {!publicAggregate && (
        <div className="notice">
          <BedDouble size={17} />

          <span>
            Bed occupancy and live bed availability are not displayed
            because the current database contains room capacity
            references, not current bed-status records.
          </span>
        </div>
      )}

    </div>
  );
}
