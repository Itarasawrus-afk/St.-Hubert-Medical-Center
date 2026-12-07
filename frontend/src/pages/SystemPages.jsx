import { Link } from "react-router-dom";
import { ArrowLeft, Building2, ShieldCheck } from "lucide-react";

export function NotFoundPage() {
  return (
    <section className="system-page not-found-page" aria-labelledby="not-found-title">
      <div className="system-page-mark">404</div>
      <p className="eyebrow">Page Not Found</p>
      <h1 id="not-found-title">We Couldn't Find That Page.</h1>
      <p className="page-subtitle">
        The address may have changed, or the page may not be available for the
        role selected at sign-in.
      </p>
      <Link className="primary-button system-page-action" to="/">
        <ArrowLeft size={15} /> Return to Dashboard
      </Link>
    </section>
  );
}

export function ProjectInfo() {
  return (
    <div className="page-stack system-page project-info-page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">St. Hubert Medical Center</p>
          <h1>Project Information & Privacy Statement</h1>
          <p className="page-subtitle">
            Portal capabilities, data sources, access controls, and information handling.
          </p>
        </div>
      </div>

      <section className="panel system-info-panel toc-panel" aria-labelledby="toc-heading">
        <h2 id="toc-heading">Table of Contents</h2>
        <nav aria-label="Project information contents" className="project-toc">
          <a href="#about-portal">1. Portal Overview</a>
          <a href="#data-publication">2. Data Sources & Publication Controls</a>
          <a href="#session-actions">3. Module Functionality & Data Persistence</a>
          <a href="#portal-terms">4. Access & Responsible Use</a>
          <a href="#privacy-statement">5. Privacy Statement</a>
          <a href="#predictive-analytics">6. Research Models & Limitations</a>
          <a href="#copyright">7. Governance & Copyright</a>
        </nav>
      </section>

      <section id="about-portal" className="panel system-info-panel">
        <div className="system-info-heading">
          <Building2 size={19} />
          <h2>1. Portal Overview</h2>
        </div>
        <p>
          The St. Hubert Medical Center Business Intelligence portal brings
          together executive performance reporting, patient-flow and length-of-stay
          analysis, billing trends, predictive-model outputs, workforce summaries,
          and operational workflows. Each module's connected services and
          transaction capabilities are described in this statement.
        </p>
      </section>

      <section id="data-publication" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>2. Data Sources & Publication Controls</h2>
        </div>
        <ul>
          <li>
            Patient directory and patient record pages retrieve data through the
            FastAPI service and its configured MySQL database. Patient records
            are returned according to the API's search, status, and pagination
            filters.
          </li>
          <li>
            The public deployment is intended to use the approved synthetic
            project dataset. The database connection must remain pointed at that
            approved dataset. Do not connect this publicly accessible site to
            live hospital records or databases containing real patient information.
          </li>
          <li>
            Dashboard, patient-flow, billing, workforce, and predictive-model
            outputs depend on the data and services configured for the deployed
            backend. A successful page load does not independently validate the
            accuracy, completeness, or operational suitability of its source data.
          </li>
          <li>
            Operational reference collections, including department, schedule,
            pager, bed, inventory, formulary, and document information, have
            different persistence levels. Their current behavior is described
            in the next section.
          </li>
        </ul>
      </section>

      <section id="session-actions" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>3. Module Functionality & Data Persistence</h2>
        </div>
        <ul>
          <li>
            Patient directory, patient record detail, and patient create/update
            operations use the configured patient API and MySQL database when
            the API is connected and writable. Those supported database
            operations persist beyond the browser session.
          </li>
          <li>
            Executive reporting, patient-flow reporting, billing summaries and
            trends, workforce aggregates, and model inference use available
            backend read or prediction endpoints. Billing currently does not
            provide patient-level bill lookup, bill adjustment, or payment posting.
          </li>
          <li>
            Bed-register edits, shift-swap requests, pager availability,
            inventory create/edit/remove actions, document metadata and
            acknowledgments, and leave requests currently use browser-session
            storage. They are not saved to a hospital operational database or HR
            system.
          </li>
          <li>
            The document picker records the selected file's metadata in the
            browser session. It does not transfer the file contents to a
            document-management server.
          </li>
          <li>
            Patient intake validates and reviews entered details but does not
            yet create a patient, admission, or bed-assignment record.
          </li>
          <li>
            The formulary and department directory display configured reference
            collections. Their displayed entries should not be treated as a
            verified, authoritative hospital master register.
          </li>
        </ul>
      </section>

      <section id="portal-terms" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>4. Access & Responsible Use</h2>
        </div>
        <ul>
          <li>Use the portal only for purposes authorized by the project owner and the relevant institution.</li>
          <li>Do not attempt to access restricted records, bypass navigation controls, inspect private services, or use another person's credentials.</li>
          <li>Do not enter protected health information, confidential employee data, payment information, or other sensitive personal information.</li>
          <li>Do not use reported metrics or model outputs to make clinical, staffing, financial, or patient-care decisions.</li>
          <li>Do not treat browser-session changes as submitted transactions, approved requests, or official hospital records.</li>
          <li>Hospital policies, approved agreements, and applicable privacy and security requirements take precedence over this portal-level guidance.</li>
        </ul>
      </section>

      <section id="privacy-statement" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>5. Privacy Statement</h2>
        </div>
        <p>
          This portal is publicly accessible and is intended to use the approved
          synthetic project dataset only. Do not enter real patient names, dates
          of birth, contact details, medical record numbers, protected health
          information, credentials, payroll information, or other confidential
          personal information.
        </p>
        <p>
          Some module entries are held in browser session storage to support
          interactions during the current browser session. These entries are
          not secure hospital records, are not a substitute for an approved
          records-retention process, and are not submitted to the hospital's
          operational systems.
        </p>
        <p>
          The role selector changes the portal's client-side navigation; it
          does not verify identity or provide server-side authentication.
          Backend API endpoints in the current deployment do not enforce
          per-user permissions. A person who can reach a publicly exposed API
          may be able to read or modify the configured dataset through
          available endpoints. Keep this deployment connected only to the
          approved synthetic dataset.
        </p>
        <p>
          Any deployment that handles real hospital information requires
          institutional privacy and security approval, server-side identity
          management, authorization, audit logging, secure network controls,
          appropriate retention and backup procedures, and operational
          incident-response processes before use.
        </p>
      </section>

      <section id="predictive-analytics" className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>6. Research Models & Limitations</h2>
        </div>
        <p>
          The integrated XGBoost models are research components. The 30-day
          subsequent-visit outcome is a proxy and is not equivalent to a
          confirmed hospital readmission. Model outputs are not approved for
          diagnosis, treatment, patient-level risk decisions, staffing actions,
          or operational alerts.
        </p>
      </section>

      <section id="copyright" className="panel system-info-panel">
        <h2>7. Governance & Copyright</h2>
        <p>
          © {new Date().getFullYear()} St. Hubert Medical Center BI Project.
          Hospital-wide adoption requires designated system ownership,
          technical and operational acceptance testing, staff training,
          security and privacy review, and approval from the appropriate
          institutional authorities. Third-party names, trademarks, software,
          and technologies remain the property of their respective owners.
        </p>
      </section>

      <p className="system-info-back">
        <Link to="/">Return to Dashboard</Link>
      </p>
    </div>
  );
}
