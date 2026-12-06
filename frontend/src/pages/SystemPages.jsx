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
            The public website is configured to publish a limited set of
            aggregated reporting responses. Patient-level API routes and
            operational write endpoints are not exposed by the current public
            deployment.
          </li>
          <li>
            The public Patient Directory currently uses a small set of
            non-identifying reference profiles packaged with the frontend;
            it is not the complete hospital patient directory. Full patient
            records require a separately approved, authenticated backend
            deployment and an authorized data-access process.
          </li>
          <li>
            Workforce, inventory, bed, schedule, on-call, policy, formulary,
            and employee-service views may include locally maintained
            reference information where the corresponding live data service
            is not connected.
          </li>
          <li>
            Do not interpret aggregate counts, reference profiles, or
            locally maintained entries as live hospital census, staffing,
            stock, bed occupancy, payroll, or patient-care information.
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
            The role selector provides front-end role-specific navigation. It is not an authenticated user
            identity and does not enforce authorization at the API or
            database layer.
          </li>
          <li>
            Bed-register edits, shift-swap requests, pager availability
            changes, inventory edits and movements, document metadata,
            acknowledgments, and leave-request entries currently update
            browser-session state only. They are not written to the hospital
            database or sent to an operational system.
          </li>
          <li>
            The document picker records file metadata in the current browser
            session. File contents are not transferred to a document
            management server.
          </li>
          <li>
            Patient intake currently validates and previews the supplied
            details. It does not create a patient record, admission, or bed
            assignment in the current public deployment.
          </li>
          <li>
            The available billing API returns aggregate summaries and trends.
            Patient-level bill lookup, bill adjustment, and payment collection
            are not connected.
          </li>
        </ul>
      </section>

      <section id="portal-terms" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>4. Portal Use Terms</h2>
        </div>
        <ul>
          <li>Use the portal only for authorized academic review, project evaluation, or demonstrations approved by the project owner.</li>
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
          This publicly accessible academic portal is not an approved
          environment for protected health information or confidential
          hospital records. Do not enter real patient names, dates of birth,
          contact details, medical record numbers, credentials, payroll
          information, or other confidential personal information.
        </p>
        <p>
          Some interactive entries are held in browser session storage to
          support page-to-page interactions and are cleared when the
          browser session ends. This does not constitute secure record
          storage, access control, audit logging, or a hospital records
          retention process.
        </p>
        <p>
          The role picker does not verify a person's identity. Do not use
          it as a substitute for institutional account provisioning,
          authentication, authorization, or approval to access hospital data.
          A production deployment would require approved identity management,
          server-side access controls, secure API configuration, audit
          logging, and institutional privacy/security review.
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
