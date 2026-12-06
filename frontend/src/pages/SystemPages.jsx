import { Link } from "react-router-dom";
import { ArrowLeft, Building2, ShieldCheck } from "lucide-react";

export function NotFoundPage() {
  return (
    <section className="system-page not-found-page" aria-labelledby="not-found-title">
      <div className="system-page-mark">404</div>
      <p className="eyebrow">PAGE NOT FOUND</p>
      <h1 id="not-found-title">We couldn't find that page.</h1>
      <p className="page-subtitle">
        The address may have changed, or the page may not be available for your
        selected demonstration role.
      </p>
      <Link className="primary-button system-page-action" to="/">
        <ArrowLeft size={15} /> Return to dashboard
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
          <h1>Project information & data use</h1>
          <p className="page-subtitle">
            Scope, demonstration data, and responsible use of the academic BI portal.
          </p>
        </div>
      </div>

      <div className="ops-demo-notice">
        <ShieldCheck size={15} />
        <span>Academic business intelligence demonstration</span>
      </div>

      <section className="panel system-info-panel">
        <div className="system-info-heading">
          <Building2 size={19} />
          <h2>About this portal</h2>
        </div>
        <p>
          The St. Hubert Medical Center BI portal is an academic project
          demonstrating hospital performance reporting, patient-flow analysis,
          workforce and inventory views, and research-oriented predictive
          analytics.
        </p>
      </section>

      <section className="panel system-info-panel">
        <div className="system-info-heading">
          <ShieldCheck size={19} />
          <h2>Data use and limitations</h2>
        </div>
        <ul>
          <li>
            Some operational, workforce, inventory, patient, schedule, policy,
            and formulary screens use fictional records prepared for demonstration.
          </li>
          <li>
            Certain dashboard views may use aggregate historical data. They do
            not provide a live operational view of the hospital.
          </li>
          <li>
            Demonstration forms and buttons may update only the current page
            or browser session. They do not necessarily create records in a
            hospital information system.
          </li>
          <li>
            Predictive model outputs are research demonstrations and must not
            be used to make clinical decisions or guide patient treatment.
          </li>
          <li>
            Do not enter real patient information, credentials, or other
            confidential personal information into this public demonstration.
          </li>
        </ul>
      </section>

      <section className="panel system-info-panel">
        <h2>Copyright and academic use</h2>
        <p>
          © {new Date().getFullYear()} St. Hubert Medical Center BI Project.
          Interface content and demonstration materials are presented for
          academic evaluation. Third-party names and technologies remain the
          property of their respective owners.
        </p>
      </section>

      <p className="system-info-back">
        <Link to="/">Return to the dashboard</Link>
      </p>
    </div>
  );
}
