import Billing from "./pages/Billing";
import Login from "./pages/Login";
import { useEffect, useState } from "react";
import { checkApiReadiness } from "./api";
import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Activity,
  Brain,
  LayoutDashboard,
  Users,
  Building2,
  UserCircle,
  ReceiptText,
  LogOut,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import PatientFlow from "./pages/PatientFlow";
import ClinicalRisk from "./pages/ClinicalRisk";
import Patients from "./pages/Patients";
import PatientDetail from "./pages/PatientDetail";
import { ErrorState, Loading } from "./components/State";

// ============================================================
// DEMONSTRATION SESSION
// ============================================================

const DEMO_SESSION_KEY = "st-hubert-demo-access";
const DEMO_ROLE_KEY = "st-hubert-demo-role";

function hasDemoSession() {
  try {
    return window.sessionStorage.getItem(DEMO_SESSION_KEY) === "active";
  } catch {
    return false;
  }
}

function getSavedDemoRole() {
  try {
    const savedRole = window.sessionStorage.getItem(DEMO_ROLE_KEY);
    return Object.prototype.hasOwnProperty.call(ROLE_PERMISSIONS, savedRole)
      ? savedRole
      : "Administrator";
  } catch {
    return "Administrator";
  }
}

// ============================================================
// ROLE PERMISSIONS
// ============================================================

const ROLE_PERMISSIONS = {
  Administrator: ["/", "/flow", "/risk", "/patients", "/billing"],
  "Hospital Staff": ["/", "/flow", "/risk", "/patients"],
  Management: ["/", "/flow", "/risk", "/billing"],
};

const PUBLIC_AGGREGATE_BUILD = import.meta.env.VITE_PUBLIC_AGGREGATE === "1";
const PUBLIC_AGGREGATE_ROUTES = ["/", "/flow", "/billing"];

// ============================================================
// NAVIGATION ITEMS
// ============================================================

const NAVIGATION = [
  {
    label: "Executive Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
  label: "Billing BI",
  path: "/billing",
  icon: ReceiptText,
  },
  {
    label: "Patient Flow & LOS",
    path: "/flow",
    icon: Activity,
  },
  {
    label: "Clinical Risk & Prediction",
    path: "/risk",
    icon: Brain,
  },
  {
    label: "Patient Directory",
    path: "/patients",
    icon: Users,
  },
];

// ============================================================
// PAGE TITLES
// ============================================================

const PAGE_TITLES = {
  "/": "Executive BI Dashboard",
  "/flow": "Patient Flow & LOS",
  "/risk": "Clinical Risk & Prediction",
  "/patients": "Patient Directory",
  "/billing": "Billing BI",
};

// ============================================================
// PROTECTED PATIENT DETAIL
// ============================================================

function ProtectedPatientDetail({ role, demo }) {
  const canViewPatients =
    role === "Administrator" ||
    role === "Hospital Staff";

  if (!canViewPatients) {
    return <Navigate to="/" replace />;
  }

  return <PatientDetail demo={demo} />;
}

// ============================================================
// MAIN APPLICATION
// ============================================================

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [hasDemoAccess, setHasDemoAccess] = useState(hasDemoSession);
  const [role, setRole] = useState(getSavedDemoRole);
  const [apiStatus, setApiStatus] = useState(null);
  const checking = apiStatus === null;
  const publicAggregate = PUBLIC_AGGREGATE_BUILD || apiStatus?.publicAggregate === true;
  const readOnly = publicAggregate || (apiStatus?.readOnly ?? import.meta.env.PROD);
  const ready = apiStatus?.ready === true && (!publicAggregate || apiStatus.publicAggregate);
  const readyStatus = publicAggregate
    ? "Public aggregate snapshot"
    : readOnly ? "Read-only preview · No records" : "System connected";
  const dataStatus = checking
    ? "Checking dashboard data"
    : ready ? readyStatus : "Dashboard data pending";

  useEffect(() => {
    if (!hasDemoAccess) return undefined;

    const controller = new AbortController();
    checkApiReadiness(controller.signal)
      .then((status) => {
        if (!controller.signal.aborted) setApiStatus(status);
      })
      .catch(() => {
        if (!controller.signal.aborted) setApiStatus({ ready: false });
      });
    return () => controller.abort();
  }, [hasDemoAccess]);

  function handleDemoAccess(selectedRole) {
    const nextRole = Object.prototype.hasOwnProperty.call(
      ROLE_PERMISSIONS,
      selectedRole
    )
      ? selectedRole
      : "Administrator";

    try {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, "active");
      window.sessionStorage.setItem(DEMO_ROLE_KEY, nextRole);
    } catch {
      // Keep the current tab usable even when browser storage is unavailable.
    }

    setRole(nextRole);
    setHasDemoAccess(true);
    navigate("/", { replace: true });
  }

  function handleLogout() {
    try {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      window.sessionStorage.removeItem(DEMO_ROLE_KEY);
    } catch {
      // The in-memory state is still cleared below.
    }
    setHasDemoAccess(false);
    setRole("Administrator");
    setApiStatus(null);
    navigate("/login", { replace: true });
  }

  if (!hasDemoAccess) {
    return (
      <Routes>
        <Route
          path="/login"
          element={<Login onDemoAccess={handleDemoAccess} publicAggregate={PUBLIC_AGGREGATE_BUILD} />}
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (location.pathname === "/login") {
    return <Navigate to="/" replace />;
  }

  const allowedRoutes = checking
    ? PUBLIC_AGGREGATE_ROUTES
    : ROLE_PERMISSIONS[role] || [];

  function canAccess(path) {
    return allowedRoutes.includes(path);
  }

  const currentTitle = PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith("/patients/")
      ? "Patient Record Detail"
      : "St. Hubert Medical Center");

  return (
    <div className="app-shell">

      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside className="sidebar">

        {/* BRAND */}

        <div className="brand">
          <div className="brand-icon">
            <Building2 size={21} />
          </div>

          <div>
            <strong>ST. HUBERT</strong>
            <span>MEDICAL CENTER</span>
          </div>
        </div>

        {/* NAVIGATION LABEL */}

        <p className="side-caption">
          BUSINESS INTELLIGENCE
        </p>

        {/* NAVIGATION LINKS */}

        <nav>
          {NAVIGATION
            .filter((item) => canAccess(item.path))
            .map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
        </nav>

        {/* SIDEBAR FOOTER */}

        <div className="sidebar-bottom">
          <div aria-live="polite">
            <span
              className={ready ? "status-dot" : "status-dot status-dot-pending"}
            />
            {dataStatus}
          </div>

          <small>St. Hubert BI Platform</small>
        </div>

      </aside>

      {/* ==================================================
          MAIN AREA
      ================================================== */}

      <div className="main-area">

        {/* TOP NAVIGATION */}

        <header className="topbar">

          <div>
            <span className="topbar-kicker">
              ST. HUBERT MEDICAL CENTER
            </span>

            <strong className="topbar-title">
              {currentTitle}
            </strong>
          </div>

          <div className="topbar-controls">
            <div className="role-display" aria-label={`Demo role: ${role}`}>
              <UserCircle size={19} color="#548675" />
              <div>
                <span className="role-display-label">DEMO ROLE</span>
                <strong>{role}</strong>
              </div>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
              aria-label="Log out of demonstration access"
              title="End demonstration session"
            >
              <LogOut size={16} />
              <span>Log out</span>
            </button>
          </div>

        </header>

        {/* PAGE CONTENT */}

        <main className="content">

          {checking ? <Loading /> : publicAggregate && !ready ? (
            <ErrorState message="The public aggregate snapshot is unavailable." />
          ) : (
            <Routes>

              {/* EXECUTIVE DASHBOARD */}

              <Route
                path="/"
                element={
                  <Dashboard
                    publicAggregate={publicAggregate}
                    generatedAt={apiStatus?.generatedAt}
                  />
                }
              />

              {/* PATIENT FLOW */}

              <Route
                path="/flow"
                element={
                  canAccess("/flow")
                    ? <PatientFlow publicAggregate={publicAggregate} />
                    : <Navigate to="/" replace />
                }
              />

              {/* CLINICAL RISK */}

              <Route
                path="/risk"
                element={
                  canAccess("/risk")
                    ? <ClinicalRisk demo={publicAggregate} />
                    : <Navigate to="/" replace />
                }
              />

              {/* PATIENT DIRECTORY */}

              <Route
                path="/patients"
                element={
                  canAccess("/patients")
                    ? <Patients role={role} readOnly={readOnly} demo={publicAggregate} />
                    : <Navigate to="/" replace />
                }
              />

              {/* PATIENT RECORD DETAIL */}

              <Route
                path="/patients/:patientId"
                element={
                  canAccess("/patients")
                    ? <ProtectedPatientDetail role={role} demo={publicAggregate} />
                    : <Navigate to="/" replace />
                }
              />

              {/* BILLING */}

              <Route
                path="/billing"
                element={
                  canAccess("/billing")
                    ? <Billing publicAggregate={publicAggregate} />
                    : <Navigate to="/" replace />
                }
              />

              {/* UNKNOWN ROUTES */}

              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />

            </Routes>
          )}

        </main>

      </div>

    </div>
  );
}
