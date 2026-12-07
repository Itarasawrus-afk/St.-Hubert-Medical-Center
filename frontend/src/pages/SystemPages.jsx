import { Link } from "react-router-dom";
import { ArrowLeft, Building2, ShieldCheck } from "lucide-react";

export function NotFoundPage() {
  return (
    <section className="system-page not-found-page" aria-labelledby="not-found-title">
      <div className="system-page-mark">404</div>
      <p className="eyebrow">PAGE NOT FOUND</p>
      <h1 id="not-found-title">We Couldn't Find That Page.</h1>
      <p className="page-subtitle">
        The address may have changed, or the page may not be available for the
        role selected at sign-in.
      </p>
      <Link className="primary-button system-page-action" to="/">
        <ArrowLeft size={15} /> Return To Dashboard
      </Link>
    </section>
  );
}

export function ProjectInfo() {
  return (
    <div className="page-stack system-page project-info-page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">ST. HUBERT MEDICAL CENTER</p>
          <h1>Project Information & Privacy Statement</h1>
          <p className="page-subtitle">
            Portal scope, data sources, access boundaries, and responsible use.
          </p>
        </div>
      </div>

      <section className="panel system-info-panel toc-panel" aria-labelledby="toc-heading">
        <h2 id="toc-heading">Table of Contents</h2>
        <nav aria-label="Project information contents" className="project-toc">
          <a href="#about-portal">1. About This Portal</a>
          <a href="#data-publication">2. Data Sources & Publication Boundaries</a>
          <a href="#session-actions">3. Portal Actions & Data Persistence</a>
          <a href="#portal-terms">4. Portal Use Terms</a>
          <a href="#privacy-statement">5. Privacy Statement</a>
          <a href="#predictive-analytics">6. Predictive Analytics</a>
          <a href="#copyright">7. Copyright & Academic Use</a>
        </nav>
      </section>

      <section id="about-portal" className="panel system-info-panel">
        <div className="system-info-heading">
          <Building2 size={19} />
          <h2>1. About This Portal</h2>
        </div>
        <p>
          The St. Hubert Medical Center Business Intelligence portal brings
          together hospital performance reporting, patient-flow analysis,
          billing trends, clinical research outputs, workforce summaries, and
          operational interface workflows. The portal is an academic project
          and is not currently approved or configured as a production hospital
          information system.
        </p>
      </section>

      <section id="data-publication" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>2. Data Sources & Publication Boundaries</h2>
        </div>
        <ul>
          <li>
            The application is configured for the full FastAPI data service,
            not the aggregate-only snapshot. Patient directory and patient
            record pages request data from the configured MySQL database.
          </li>
          <li>
            The project owner identifies the intended source dataset as
            synthetic. The backend connection must remain pointed at that
            approved synthetic database. Do not point this public site at live
            hospital records or data containing real patient information.
          </li>
          <li>
            The configured API returns all records allowed by its endpoint
            filters and pagination. This includes patient-level rows, rather
            than the small reference list used in the old aggregate build.
          </li>
          <li>
            Workforce, bed, schedule, pager, inventory, policy, formulary,
            and employee-service screens may still use browser-session
            records where a corresponding backend write/read service has not
            been implemented.
          </li>
        </ul>
      </section>

      <section id="session-actions" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>3. Portal Actions & Data Persistence</h2>
        </div>
        <ul>
          <li>
            Patient directory, patient record detail, and the existing
            patient create/update API use the configured MySQL database when
            the full API is healthy. Those database changes persist.
          </li>
          <li>
            Bed-register edits, shift-swap requests, pager availability,
            inventory create/edit/remove, document metadata, acknowledgments,
            and leave requests currently use browser-session state. They are
            not saved to a hospital database or operational system.
          </li>
          <li>
            The document picker records file metadata in the browser
            session. It does not upload the selected file bytes to a document
            management server.
          </li>
          <li>
            Patient intake currently validates and previews details. It is
            not yet connected to patient creation, admission, or bed
            assignment.
          </li>
          <li>
            Billing BI currently reads aggregate summaries and trends.
            Patient-level bill lookup, bill adjustment, and payment posting
            are not implemented.
          </li>
        </ul>
      </section>

      <section id="portal-terms" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>4. Portal Use Terms</h2>
        </div>
        <ul>
          <li>Use the portal only for authorized academic review, project evaluation, or testing approved by the project owner.</li>
          <li>Do not attempt to access restricted records, bypass role-based navigation, inspect private services, or use another person's credentials.</li>
          <li>Do not enter protected health information, confidential employee data, payment information, or other sensitive personal information.</li>
          <li>Do not use reported metrics or model outputs to make clinical, staffing, financial, or patient-care decisions.</li>
          <li>Do not treat local browser changes as submitted transactions or official hospital records.</li>
          <li>Institutional policies and approved agreements take precedence over this project-level usage guidance.</li>
        </ul>
        <p className="ops-field-help">These project use terms are informational and require institutional review before any production or hospital-wide use.</p>
      </section>

      <section id="privacy-statement" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>5. Privacy Statement</h2>
        </div>
        <p>
          This publicly accessible portal is intended to use synthetic
          project records only. Do not connect it to a live hospital database
          or enter real patient names, dates of birth, contact details,
          medical record numbers, credentials, payroll information, or other
          confidential personal information.
        </p>
        <p>
          Some interactive entries are held in browser session storage to
          support page-to-page interactions and are cleared when the
          browser session ends. This does not constitute secure record
          storage, access control, audit logging, or a hospital records
          retention process.
        </p>
        <p>
          The role picker does not verify a person's identity and does not
          enforce permissions at the API or database layer. In full API mode,
          anyone who can reach the public API may be able to read or modify
          the configured synthetic dataset. Do not use this configuration
          with real hospital information. Any future live-hospital deployment
          requires server-side identity management, authorization, audit
          logging, secure network controls, and institutional privacy/security
          approval.
        </p>
      </section>

      <section id="predictive-analytics" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>6. Predictive Analytics</h2>
        </div>
        <p>
          The integrated XGBoost models are experimental research components.
          The 30-day subsequent-visit outcome is a proxy and is not the same
          as a confirmed hospital readmission. Model outputs are not approved
          for diagnosis, treatment, patient-level risk decisions, staffing
          actions, or operational alerts.
        </p>
      </section>

      <section id="copyright" className="panel system-info-panel">
        <h2>7. Copyright & Academic Use</h2>
        <p>
          © {new Date().getFullYear()} St. Hubert Medical Center BI Project.
          This portal is provided for academic evaluation and research
          demonstration. Third-party names, trademarks, software, and
          technologies remain the property of their respective owners.
        </p>
      </section>

      <p className="system-info-back">
        <Link to="/">Return To Dashboard</Link>
      </p>
    </div>
  );
}
