import { useState } from "react";
import { ArrowRight, HeartPulse, ShieldCheck } from "lucide-react";

const ROLE_DESCRIPTIONS = {
  Administrator: "Access all available administration, clinical, finance, and support modules.",
  "Hospital Staff": "Access patient care, clinical operations, schedules, and staff services.",
  Management: "Access executive reporting, finance, workforce, and operational oversight.",
};

export default function Login({ onDemoAccess, publicAggregate }) {
  const [selectedRole, setSelectedRole] = useState("Administrator");

  return (
    <main className="login-page">
      <section className="login-showcase" aria-label="St. Hubert Medical Center">
        <div className="login-showcase-glow" aria-hidden="true" />

        <div className="login-brand">
          <img src="/logo-option-a-mark.jpg" alt="" />
          <div className="login-brand-wordmark">
            <strong>St. Hubert</strong>
            <span>MEDICAL CENTER</span>
            <span className="login-brand-divider" aria-hidden="true" />
            <em>BI PORTAL</em>
          </div>
        </div>

        <div className="login-showcase-copy">
          <p className="login-overline">BUSINESS INTELLIGENCE PORTAL</p>
          <h1>Better visibility.<br /><span className="login-coordination-line">Better coordination.</span><br /><em>Better care.</em></h1>
          <p className="login-showcase-description">
            An integrated view of hospital performance, patient flow, workforce,
            and inventory to support informed decisions across the medical center.
          </p>
        </div>

        <div className="login-illustration" aria-hidden="true">
          <svg viewBox="0 0 680 410" role="presentation" focusable="false">
            <defs>
              <linearGradient id="hospitalGlass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e1f2e8" stopOpacity=".36" />
                <stop offset="1" stopColor="#a6cbbb" stopOpacity=".08" />
              </linearGradient>
              <linearGradient id="hospitalGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#d9eadf" stopOpacity=".3" />
                <stop offset="1" stopColor="#d9eadf" stopOpacity="0" />
              </linearGradient>
            </defs>

            <circle cx="510" cy="92" r="128" fill="url(#hospitalGlow)" />
            <path d="M0 350 C120 318 190 335 286 322 C430 302 530 329 680 292 L680 410 L0 410Z" fill="#082d26" opacity=".5" />

            <g stroke="#b7d8c8" strokeOpacity=".58" strokeWidth="2">
              <path d="M88 340V155L205 120L322 155V340" fill="url(#hospitalGlass)" />
              <path d="M205 120V340" />
              <path d="M88 190H322M88 232H322M88 274H322M88 316H322" />
              <path d="M115 155V340M151 144V340M258 143V340M294 155V340" />
            </g>

            <g fill="#cce5d8" fillOpacity=".22">
              <rect x="103" y="204" width="24" height="18" rx="2" />
              <rect x="139" y="204" width="24" height="18" rx="2" />
              <rect x="174" y="204" width="24" height="18" rx="2" />
              <rect x="222" y="204" width="24" height="18" rx="2" />
              <rect x="270" y="204" width="24" height="18" rx="2" />
              <rect x="103" y="247" width="24" height="18" rx="2" />
              <rect x="139" y="247" width="24" height="18" rx="2" />
              <rect x="174" y="247" width="24" height="18" rx="2" />
              <rect x="222" y="247" width="24" height="18" rx="2" />
              <rect x="270" y="247" width="24" height="18" rx="2" />
            </g>

            <g stroke="#d7eadf" strokeWidth="2" strokeOpacity=".7" fill="none">
              <path d="M322 340V92H478V340" />
              <path d="M322 143H478M322 194H478M322 245H478M322 296H478" />
              <path d="M365 92V340M408 92V340M451 92V340" />
            </g>

            <g fill="#d8ece0" fillOpacity=".25">
              <rect x="337" y="106" width="16" height="25" rx="2" />
              <rect x="380" y="106" width="16" height="25" rx="2" />
              <rect x="423" y="106" width="16" height="25" rx="2" />
              <rect x="337" y="157" width="16" height="25" rx="2" />
              <rect x="380" y="157" width="16" height="25" rx="2" />
              <rect x="423" y="157" width="16" height="25" rx="2" />
            </g>

            <g transform="translate(387 16)">
              <rect x="0" y="0" width="27" height="27" rx="5" fill="#e5b94b" />
              <path d="M13.5 5V22M5 13.5H22" stroke="#173f34" strokeWidth="3" strokeLinecap="round" />
            </g>

            <g fill="#a9cdb9" fillOpacity=".62">
              <circle cx="535" cy="284" r="39" />
              <circle cx="583" cy="301" r="27" />
              <circle cx="545" cy="335" r="29" />
              <circle cx="625" cy="340" r="35" />
            </g>
            <g stroke="#a9cdb9" strokeOpacity=".5" strokeWidth="3">
              <path d="M535 284V382M583 301V390M545 335V395M625 340V400" />
            </g>
            <path d="M0 382H680" stroke="#c9dfd3" strokeOpacity=".45" strokeWidth="2" />
          </svg>
        </div>

        <div className="login-showcase-footer">
          <span><HeartPulse size={15} /> Connected insights for better hospital operations</span>
          <span>ST. HUBERT MEDICAL CENTER</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-panel-top">
          <span className="login-mobile-brand">
            <img src="/logo-option-a-mark.jpg" alt="" />
            <span className="login-mobile-brand-name">St. Hubert<br />Medical Center</span>
          </span>
          <span className="login-demo-label"><span /> Portal Access</span>
        </div>

        <div className="login-card">
          <div className="login-card-icon">
            <ShieldCheck size={23} strokeWidth={1.8} />
          </div>
          <h2>Welcome to St. Hubert Medical Center!</h2>
          <p className="login-card-description">
            Access the hospital's integrated intelligence and management&nbsp;portal.
          </p>

          <div className="login-access-box">
            <div className="login-access-heading">
              <div>
                <strong>Select Your Role</strong>
                <span>Choose the access level for this&nbsp;session.</span>
              </div>
              <span className="login-access-status">Access</span>
            </div>

            <div className="login-role-field">
              <label htmlFor="login-demo-role">Access Role</label>
              <select
                id="login-demo-role"
                value={selectedRole}
                onChange={(event) => setSelectedRole(event.target.value)}
              >
                <option value="Administrator">Administrator</option>
                <option value="Hospital Staff">Hospital Staff</option>
                <option value="Management">Management</option>
              </select>
              <p>{ROLE_DESCRIPTIONS[selectedRole]}</p>
            </div>

            <button
              className="login-demo-button"
              type="button"
              onClick={() => onDemoAccess(selectedRole)}
            >
              <span>Continue to Portal</span>
              <span className="login-demo-button-icon"><ArrowRight size={19} /></span>
            </button>

            <p className="login-access-note">
              Select a role to continue. Access is limited to the permissions assigned to that role.
            </p>
          </div>

          <div className="login-info-note">
            <ShieldCheck size={17} />
            <p>
              Your selected role remains active for this session. To change roles,
              log out and sign in again.
            </p>
          </div>
        </div>

        <footer className="login-panel-footer">
          <span>© {new Date().getFullYear()} St. Hubert Medical Center</span>
          <span>Business Intelligence Portal</span>
        </footer>
      </section>
    </main>
  );
}
