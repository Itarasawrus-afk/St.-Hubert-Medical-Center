import Billing from "./pages/Billing";
import Login from "./pages/Login";
import { useEffect, useState } from "react";
import { checkApiReadiness } from "./api";
import {
  Link,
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
  CalendarDays,
  BedDouble,
  ClipboardList,
  FileText,
  Pill,
  UserPlus,
  PhoneCall,
  Wallet,
  Package,
  Briefcase,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import PatientFlow from "./pages/PatientFlow";
import ClinicalRisk from "./pages/ClinicalRisk";
import Patients from "./pages/Patients";
import PatientDetail from "./pages/PatientDetail";
import {
  Schedules,
  BedManagement,
  DocumentsPolicies,
  DepartmentDirectory,
  Formulary,
  PatientIntake,
  PagerHub,
  HrPayroll,
  Workforce,
  Inventory,
} from "./pages/OperationalPages";
import { ErrorState, Loading } from "./components/State";
import { NotFoundPage, ProjectInfo } from "./pages/SystemPages";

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
  Administrator: [
    "/", "/flow", "/beds", "/risk", "/patients", "/intake", "/billing",
    "/schedules", "/documents", "/departments", "/formulary", "/pager",
    "/workforce", "/inventory", "/hr", "/project-info",
  ],
  "Hospital Staff": [
    "/", "/flow", "/beds", "/risk", "/patients", "/intake", "/schedules",
    "/documents", "/departments", "/formulary", "/pager", "/hr", "/project-info",
  ],
  Management: [
    "/", "/flow", "/beds", "/risk", "/billing", "/schedules", "/documents",
    "/departments", "/pager", "/workforce", "/inventory", "/hr", "/project-info",
  ],
};

const PUBLIC_AGGREGATE_BUILD = import.meta.env.VITE_PUBLIC_AGGREGATE === "1";
const PUBLIC_AGGREGATE_ROUTES = ["/", "/flow", "/billing"];

// ============================================================
// NAVIGATION ITEMS
// ============================================================

const NAVIGATION_GROUPS = [
  {
    label: "OVERVIEW",
    items: [
      { label: "Executive Dashboard", path: "/", icon: LayoutDashboard },
      { label: "Billing BI", path: "/billing", icon: ReceiptText },
    ],
  },
  {
    label: "CLINICAL OPERATIONS",
    items: [
      { label: "Patient Flow & LOS", path: "/flow", icon: Activity },
      { label: "Bed Management", path: "/beds", icon: BedDouble },
      { label: "Clinical Risk & Workflow", path: "/risk", icon: Brain },
      { label: "Patient Directory", path: "/patients", icon: Users },
      { label: "Patient Intake", path: "/intake", icon: UserPlus },
    ],
  },
  {
    label: "PEOPLE & DEPARTMENTS",
    items: [
      { label: "Physician & Shift Schedules", path: "/schedules", icon: CalendarDays },
      { label: "Department Directory", path: "/departments", icon: Building2 },
      { label: "On-call Pager Hub", path: "/pager", icon: PhoneCall },
      { label: "Workforce Management", path: "/workforce", icon: Briefcase },
      { label: "HR & Payroll Self-Service", path: "/hr", icon: Wallet },
    ],
  },
  {
    label: "SUPPLY & GOVERNANCE",
    items: [
      { label: "Inventory Management", path: "/inventory", icon: Package },
      { label: "Documents & Policies", path: "/documents", icon: FileText },
      { label: "Drug & Treatment Formulary", path: "/formulary", icon: Pill },
    ],
  },
];

// ============================================================
// PAGE TITLES
// ============================================================

const PAGE_TITLES = {
  "/": "Executive BI Dashboard",
  "/flow": "Patient Flow & LOS",
  "/beds": "Patient Flow & Bed Management",
  "/risk": "Clinical Risk & Workflow",
  "/patients": "Patient Directory",
  "/intake": "Patient Intake",
  "/billing": "Billing BI",
  "/schedules": "Physician & Shift Schedules",
  "/documents": "Documents & Policies",
  "/departments": "Department Directory",
  "/formulary": "Drug & Treatment Formulary",
  "/pager": "Staff & On-call Pager Hub",
  "/workforce": "Workforce Management",
  "/inventory": "Inventory Management",
  "/hr": "HR & Payroll Self-Service",
  "/project-info": "Project Information & Privacy Statement",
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const checking = apiStatus === null;
  const publicAggregate = PUBLIC_AGGREGATE_BUILD || apiStatus?.publicAggregate === true;
  const readOnly = publicAggregate || (apiStatus?.readOnly ?? import.meta.env.PROD);
  const ready = apiStatus?.ready === true && (!publicAggregate || apiStatus.publicAggregate);
  const readyStatus = readOnly && !publicAggregate ? "Read-only preview · No records" : "System connected";
  const dataStatus = checking
    ? "Checking dashboard data"
    : ready ? readyStatus : "Dashboard data pending";

  const currentTitle = location.pathname === "/login"
    ? "Sign in"
    : PAGE_TITLES[location.pathname] ||
      (location.pathname.startsWith("/patients/")
        ? "Patient Record Detail"
        : "Page not found");

  useEffect(() => {
    document.title = `${currentTitle} | St. Hubert Medical Center`;
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute(
        "content",
        `${currentTitle} in the St. Hubert Medical Center academic business intelligence portal.`
      );
    }
  }, [currentTitle]);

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

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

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

  return (
    <div className={`app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>

      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""} ${sidebarCollapsed ? "sidebar-is-collapsed" : ""}`}>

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

        <nav aria-label="Primary navigation">
          {NAVIGATION_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) => canAccess(item.path));
            if (!visibleItems.length) return null;

            return (
              <div className="sidebar-nav-section" key={group.label}>
                <p className="sidebar-nav-heading">{group.label}</p>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      title={sidebarCollapsed ? item.label : undefined}
                      end={item.path === "/"}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                      }
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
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

      {mobileMenuOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ==================================================
          MAIN AREA
      ================================================== */}

      <div className="main-area">

        {/* TOP NAVIGATION */}

        <header className="topbar">

          <div className="topbar-heading">
            <button
              type="button"
              className="sidebar-toggle"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!sidebarCollapsed}
              onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            >
              {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
            <div className="topbar-title-group">
              <span className="topbar-kicker">
                ST. HUBERT MEDICAL CENTER
              </span>
              <strong className="topbar-title">
                {currentTitle}
              </strong>
            </div>
          </div>

          <div className="topbar-controls">
            <div className="role-display" aria-label={`Demo role: ${role}`}>
              <UserCircle size={19} color="#548675" />
              <div>
                <span className="role-display-label">CURRENT ROLE</span>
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
            <ErrorState message="Dashboard data is unavailable." />
          ) : (
            <Routes>

              {/* EXECUTIVE DASHBOARD */}

              <Route
                path="/"
                element={<Dashboard publicAggregate={publicAggregate} />}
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

              {/* BED MANAGEMENT */}

              <Route
                path="/beds"
                element={
                  canAccess("/beds")
                    ? <BedManagement />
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

              {/* PATIENT INTAKE */}

              <Route
                path="/intake"
                element={
                  canAccess("/intake")
                    ? <PatientIntake publicAggregate={publicAggregate} />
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

              {/* WORKFORCE & ADMINISTRATIVE MODULES */}

              <Route path="/schedules" element={canAccess("/schedules") ? <Schedules role={role} /> : <Navigate to="/" replace />} />
              <Route path="/documents" element={canAccess("/documents") ? <DocumentsPolicies /> : <Navigate to="/" replace />} />
              <Route path="/departments" element={canAccess("/departments") ? <DepartmentDirectory /> : <Navigate to="/" replace />} />
              <Route path="/formulary" element={canAccess("/formulary") ? <Formulary /> : <Navigate to="/" replace />} />
              <Route path="/pager" element={canAccess("/pager") ? <PagerHub role={role} /> : <Navigate to="/" replace />} />
              <Route path="/workforce" element={canAccess("/workforce") ? <Workforce publicAggregate={publicAggregate} /> : <Navigate to="/" replace />} />
              <Route path="/inventory" element={canAccess("/inventory") ? <Inventory /> : <Navigate to="/" replace />} />
              <Route path="/hr" element={canAccess("/hr") ? <HrPayroll /> : <Navigate to="/" replace />} />

              {/* PROJECT INFORMATION */}

              <Route
                path="/project-info"
                element={canAccess("/project-info") ? <ProjectInfo /> : <Navigate to="/" replace />}
              />

              {/* UNKNOWN ROUTES */}

              <Route
                path="*"
                element={<NotFoundPage />}
              />

            </Routes>
          )}

          <footer className="site-footer">
            <span>© {new Date().getFullYear()} St. Hubert Medical Center BI Project</span>
            <Link to="/project-info">Project Information & Privacy Statement</Link>
          </footer>
        </main>

      </div>

    </div>
  );
}
