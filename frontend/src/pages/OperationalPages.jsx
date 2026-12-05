import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardList,
  Clock3,
  FileText,
  Filter,
  HeartPulse,
  Hospital,
  Package,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
  Warehouse,
} from "lucide-react";
import Panel from "../components/Panel";
import MetricCard from "../components/MetricCard";
import {
  DEMO_NOTICE,
  demoBeds,
  demoDepartments,
  demoDocuments,
  demoFormulary,
  demoInventory,
  demoInventoryMovements,
  demoVendors,
  demoLeaveRequests,
  demoShifts,
  demoStaff,
} from "../demoOperations";

function PageIntro({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-header ops-page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function DemoNotice({ children = DEMO_NOTICE }) {
  return (
    <div className="ops-demo-notice">
      <ShieldCheck size={15} />
      <span>{children}</span>
    </div>
  );
}

function StatusTag({ children, tone }) {
  const value = tone || String(children).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return <span className={`ops-status ops-status-${value}`}>{children}</span>;
}

function EmptySearch({ label = "No matching records found." }) {
  return <div className="ops-empty"><Search size={20} /><span>{label}</span></div>;
}

function formatCount(value) {
  return Number(value || 0).toLocaleString("en-US");
}

export function Schedules() {
  const [department, setDepartment] = useState("All departments");
  const [shift, setShift] = useState("All shifts");
  const [swapOpen, setSwapOpen] = useState(false);
  const [swapSent, setSwapSent] = useState(false);
  const [swapReason, setSwapReason] = useState("");

  const rows = demoShifts.filter((row) =>
    (department === "All departments" || row.department === department) &&
    (shift === "All shifts" || row.shift === shift)
  );

  function submitSwap(event) {
    event.preventDefault();
    setSwapSent(true);
    setSwapOpen(false);
    setSwapReason("");
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro
        eyebrow="HUMAN CAPITAL · STAFFING"
        title="Physician & shift schedules"
        subtitle="Review day and night coverage, department assignments, and shift-swap requests."
        action={<button className="primary-button" onClick={() => { setSwapOpen((value) => !value); setSwapSent(false); }}><CalendarDays size={15} /> Request shift swap</button>}
      />
      <DemoNotice />
      <div className="metric-grid four">
        <MetricCard label="Scheduled staff" value="48" detail="Across 8 departments" />
        <MetricCard label="Day-shift coverage" value="26" detail="Illustrative roster" />
        <MetricCard label="Night-shift coverage" value="22" detail="Illustrative roster" />
        <MetricCard label="Pending swaps" value="2" detail="Demo requests" />
      </div>

      <Panel title="Schedule overview" subtitle="Sample assignments for December 5–6, 2026">
        <div className="ops-filter-row">
          <label>Department
            <select value={department} onChange={(event) => setDepartment(event.target.value)}>
              <option>All departments</option>
              {demoDepartments.map((item) => <option key={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label>Shift
            <select value={shift} onChange={(event) => setShift(event.target.value)}>
              <option>All shifts</option><option>Day</option><option>Night</option>
            </select>
          </label>
          <span className="ops-result-count">{rows.length} sample assignments</span>
        </div>
        {rows.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Date</th><th>Staff member</th><th>Role</th><th>Department</th><th>Hours</th><th>Shift</th><th>Status</th></tr></thead>
              <tbody>{rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.date}</td><td><strong>{row.staff}</strong></td><td>{row.role}</td><td>{row.department}</td>
                  <td>{row.start}–{row.end}</td><td><StatusTag tone={row.shift === "Night" ? "night" : "day"}>{row.shift}</StatusTag></td><td><StatusTag>{row.status}</StatusTag></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <EmptySearch />}
      </Panel>

      <div className="ops-two-column">
        <Panel title="On call today" subtitle="Illustrative physician coverage">
          <div className="ops-list">
            {demoStaff.filter((person) => person.status === "On call").slice(0, 4).map((person) => (
              <div className="ops-list-item" key={person.id}>
                <span className="ops-avatar">{person.name.split(" ").map((v) => v[0]).join("")}</span>
                <div className="ops-list-main"><strong>{person.name}</strong><small>{person.title} · {person.department}</small></div>
                <div className="ops-contact"><strong>{person.pager}</strong><small>Pager</small></div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Shift swap requests" subtitle="Local demonstration workflow">
          <div className="ops-list">
            <div className="ops-list-item"><span className="ops-icon-box"><CalendarDays size={17} /></span><div className="ops-list-main"><strong>Ari Bennett</strong><small>Night shift · Cardiology · Dec 6</small></div><StatusTag tone="warning">Pending</StatusTag></div>
            <div className="ops-list-item"><span className="ops-icon-box"><CalendarDays size={17} /></span><div className="ops-list-main"><strong>Sam Rivera</strong><small>Day shift · Internal Medicine · Dec 7</small></div><StatusTag tone="warning">Pending</StatusTag></div>
          </div>
          {swapSent && <p className="ops-inline-success"><Check size={15} /> Demo shift-swap request recorded locally. No roster was changed.</p>}
          {swapOpen && (
            <form className="ops-inline-form" onSubmit={submitSwap}>
              <label>Reason for request<textarea required value={swapReason} onChange={(event) => setSwapReason(event.target.value)} placeholder="Enter a short reason..." /></label>
              <div className="ops-form-actions"><button type="button" className="quiet-button" onClick={() => setSwapOpen(false)}>Cancel</button><button className="primary-button" type="submit">Submit demo request</button></div>
            </form>
          )}
        </Panel>
      </div>
    </div>
  );
}

export function BedManagement() {
  const [unit, setUnit] = useState("All units");
  const beds = demoBeds.filter((bed) => unit === "All units" || bed.unit === unit);
  const occupied = beds.filter((bed) => bed.status === "Occupied").length;
  const ready = beds.filter((bed) => bed.status === "Ready").length;
  const cleaning = beds.filter((bed) => bed.status === "Cleaning").length;
  const reserved = beds.filter((bed) => bed.status === "Reserved").length;
  const funnel = [
    { label:"Admission decision", value:18, time:"Average wait 24 min" },
    { label:"Bed assigned", value:13, time:"Average wait 41 min" },
    { label:"EVS sanitation", value:9, time:"Average turnaround 83 min" },
    { label:"Inpatient transfer", value:7, time:"Average transfer 28 min" },
  ];
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="OPERATIONS · CAPACITY" title="Patient flow & bed management" subtitle="View a sample bed-state grid, admission placement funnel, and environmental-services turnaround signals." />
      <DemoNotice />
      <div className="metric-grid four">
        <MetricCard label="Occupied beds" value={occupied} detail="Of displayed sample beds" />
        <MetricCard label="Ready for placement" value={ready} detail="Sanitized and available" />
        <MetricCard label="EVS cleaning" value={cleaning} detail="Awaiting turnover" />
        <MetricCard label="Reserved" value={reserved} detail="Illustrative predicted placement" />
      </div>
      <Panel title="Dynamic bed-state grid" subtitle="Select a unit to inspect individual room and bed status">
        <div className="ops-filter-row">
          <label>Clinical unit
            <select value={unit} onChange={(event) => setUnit(event.target.value)}>
              <option>All units</option>
              {[...new Set(demoBeds.map((bed) => bed.unit))].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <span className="ops-result-count">{beds.length} sample beds shown</span>
        </div>
        <div className="ops-bed-legend">
          {["Occupied","Ready","Cleaning","Reserved"].map((status) => <span key={status}><i className={`bed-dot bed-dot-${status.toLowerCase()}`} />{status}</span>)}
        </div>
        <div className="ops-bed-grid">
          {beds.map((bed) => (
            <article className={`ops-bed-card bed-card-${bed.status.toLowerCase()}`} key={bed.id}>
              <div className="ops-bed-top"><strong>{bed.room} · Bed {bed.bed}</strong><StatusTag>{bed.status}</StatusTag></div>
              <span className="ops-bed-patient">{bed.patient || (bed.status === "Cleaning" ? "EVS turnover" : bed.status === "Reserved" ? "Placement reserved" : "Available")}</span>
              <small>{bed.note}</small>
              <small className="ops-muted">{bed.unit}</small>
            </article>
          ))}
        </div>
      </Panel>
      <div className="ops-two-column">
        <Panel title="ED boarding & placement funnel" subtitle="Illustrative volume at each workflow stage">
          <div className="ops-funnel">
            {funnel.map((item, index) => (
              <div className="ops-funnel-row" key={item.label}>
                <div className="ops-funnel-label"><strong>{item.label}</strong><b>{item.value}</b></div>
                <div className="ops-funnel-track"><span style={{width:`${item.value / 18 * 100}%`}} /></div>
                <small>{item.time}</small>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="EVS turnaround & discharge delay" subtitle="Sample average delay by unit">
          <div className="ops-bars">
            {[["Internal Medicine",83,76],["Cardiology",58,54],["Surgery",49,41],["Pediatrics",35,28]].map(([label, evs, delay]) => (
              <div className="ops-bar-row" key={label}>
                <div className="ops-bar-heading"><strong>{label}</strong><span>{evs} min EVS · {delay} min delay</span></div>
                <div className="ops-bar-track"><span style={{width:`${evs / 100 * 100}%`}} /></div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="notice">All bed assignments, patient names, counts, and durations on this page are fictional examples. They do not represent live occupancy or actual patient placement.</div>
    </div>
  );
}

export function DocumentsPolicies() {
  const [query, setQuery] = useState("");
  const [acknowledged, setAcknowledged] = useState(["POL-002"]);
  const [category, setCategory] = useState("All categories");
  const rows = demoDocuments.filter((doc) =>
    (category === "All categories" || doc.category === category) &&
    `${doc.title} ${doc.owner} ${doc.category}`.toLowerCase().includes(query.toLowerCase())
  );
  function toggle(id) {
    setAcknowledged((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="GOVERNANCE · COMPLIANCE" title="Documents & policies" subtitle="Browse institutional procedures and track acknowledgment requirements in this demonstration library." />
      <DemoNotice />
      <div className="metric-grid three">
        <MetricCard label="Library documents" value={demoDocuments.length} detail="Sample policy records" />
        <MetricCard label="Acknowledgments required" value={demoDocuments.filter((d) => d.required).length} detail="Selected personnel groups" />
        <MetricCard label="Acknowledged in this session" value={acknowledged.length} detail="Browser-only demo state" />
      </div>
      <Panel title="Policy library" subtitle="Search by title, owner, or category">
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents..." /></label>
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{[...new Set(demoDocuments.map((d) => d.category))].map((value) => <option key={value}>{value}</option>)}</select></label>
        </div>
        {rows.length ? <div className="table-scroll"><table><thead><tr><th>Document</th><th>Owner</th><th>Last updated</th><th>Audience</th><th>Requirement</th><th>My status</th></tr></thead><tbody>{rows.map((doc) => {
          const done = acknowledged.includes(doc.id);
          return <tr key={doc.id}><td><div className="ops-document-cell"><FileText size={17}/><strong>{doc.title}</strong></div><small>{doc.category}</small></td><td>{doc.owner}</td><td>{doc.updated}</td><td>{doc.audience}</td><td>{doc.required ? <StatusTag tone="warning">Required</StatusTag> : <StatusTag tone="neutral">Reference</StatusTag>}</td><td><button className={done ? "quiet-button ops-ack-done" : "quiet-button"} onClick={() => toggle(doc.id)}>{done ? <><Check size={14}/> Acknowledged</> : "Mark read"}</button></td></tr>;
        })}</tbody></table></div> : <EmptySearch />}
      </Panel>
      <div className="notice">Acknowledgment changes are held in browser memory for this session only. No actual policy files, employee compliance records, or legal acknowledgments are stored.</div>
    </div>
  );
}

export function DepartmentDirectory() {
  const [query, setQuery] = useState("");
  const rows = demoDepartments.filter((department) =>
    `${department.name} ${department.location} ${department.head}`.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="HOSPITAL DIRECTORY" title="Department directory" subtitle="Find department leads, internal extensions, locations, and quick links to operational resources." />
      <DemoNotice />
      <label className="ops-search-field ops-search-wide"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search departments, locations, or department leads..." /></label>
      <div className="ops-department-grid">
        {rows.map((department) => (
          <article className="ops-department-card" key={department.id}>
            <div className="ops-dept-card-top"><span className="ops-icon-box"><Hospital size={18}/></span><StatusTag tone="neutral">{department.id}</StatusTag></div>
            <h2>{department.name}</h2>
            <p>{department.location}</p>
            <div className="ops-dept-head"><span>Department lead</span><strong>{department.head}</strong></div>
            <div className="ops-contact-grid"><div><small>Extension</small><strong>{department.extension}</strong></div><div><small>Pager</small><strong>{department.pager}</strong></div></div>
            <div className="ops-card-links"><Link to="/schedules">View schedules</Link><Link to="/pager">On-call roster</Link></div>
          </article>
        ))}
      </div>
      {!rows.length && <EmptySearch />}
    </div>
  );
}

export function Formulary() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const rows = demoFormulary.filter((item) =>
    (status === "All statuses" || item.status === status) &&
    `${item.name} ${item.category} ${item.protocol} ${item.code}`.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="CLINICAL REFERENCE" title="Drug & treatment formulary" subtitle="Browse sample medication classifications, formulary status, and Pharmacy & Therapeutics review references." />
      <DemoNotice />
      <div className="ops-reference-callout"><BookOpen size={18}/><span>This is a reference interface demonstration, not prescribing guidance. Verify all medication decisions against approved clinical resources.</span></div>
      <div className="metric-grid three">
        <MetricCard label="Formulary entries" value={demoFormulary.length} detail="Illustrative medications" />
        <MetricCard label="Approved" value={demoFormulary.filter((x) => x.status === "Approved").length} detail="Sample status only" />
        <MetricCard label="Under review / restricted" value={demoFormulary.filter((x) => x.status !== "Approved").length} detail="Requires committee review" />
      </div>
      <Panel title="Medication directory" subtitle="Search by medication, class, or protocol reference">
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search formulary..." /></label>
          <label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>Approved</option><option>Under review</option><option>Restricted</option></select></label>
        </div>
        {rows.length ? <div className="table-scroll"><table><thead><tr><th>Medication</th><th>Strength & form</th><th>Class</th><th>Protocol reference</th><th>Status</th><th>Last review</th></tr></thead><tbody>{rows.map((item) => <tr key={item.code}><td><strong>{item.name}</strong><small>{item.code}</small></td><td>{item.strength} · {item.form}</td><td>{item.category}</td><td><span className="ops-code">{item.protocol}</span></td><td><StatusTag tone={item.status === "Approved" ? "success" : item.status === "Restricted" ? "danger" : "warning"}>{item.status}</StatusTag></td><td>{item.review}</td></tr>)}</tbody></table></div> : <EmptySearch />}
      </Panel>
    </div>
  );
}

export function PatientIntake() {
  const [form, setForm] = useState({ firstName:"", lastName:"", birthDate:"", language:"English", emergencyContact:"", triage:"Routine", department:"Emergency" });
  const [submitted, setSubmitted] = useState(false);
  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setSubmitted(false);
  }
  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
  }
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="PATIENT SERVICES · REGISTRATION" title="Patient intake" subtitle="Explore a sample registration and initial admission workflow. Form submissions are not saved to the hospital database." />
      <DemoNotice />
      <div className="ops-two-column ops-intake-layout">
        <Panel title="Registration details" subtitle="Fictional sample intake form">
          <form className="ops-form-grid" onSubmit={submit}>
            <label>First name<input name="firstName" required value={form.firstName} onChange={update} placeholder="Enter first name" /></label>
            <label>Last name<input name="lastName" required value={form.lastName} onChange={update} placeholder="Enter last name" /></label>
            <label>Date of birth<input name="birthDate" required type="date" value={form.birthDate} onChange={update} /></label>
            <label>Preferred language<select name="language" value={form.language} onChange={update}><option>English</option><option>Filipino</option><option>Other</option></select></label>
            <label className="ops-form-full">Emergency contact<input name="emergencyContact" value={form.emergencyContact} onChange={update} placeholder="Name and contact number" /></label>
            <label>Triage priority<select name="triage" value={form.triage} onChange={update}><option>Routine</option><option>Urgent</option><option>Emergency</option></select></label>
            <label>Initial department<select name="department" value={form.department} onChange={update}>{demoDepartments.slice(0,5).map((d) => <option key={d.id}>{d.name}</option>)}</select></label>
            <div className="ops-form-full ops-form-actions"><button className="primary-button" type="submit"><Check size={15}/> Complete demo intake</button></div>
          </form>
          {submitted && <p className="ops-inline-success"><Check size={15}/> Demo intake preview created for {form.firstName} {form.lastName}. This record exists only in this page session and has not been saved.</p>}
        </Panel>
        <div className="page-stack">
          <Panel title="Admission summary" subtitle="Illustrative pre-assignment">
            <div className="ops-summary-list">
              <div><span>Verification status</span><StatusTag tone="success">Demo verified</StatusTag></div>
              <div><span>Admitting physician</span><strong>Dr. Elena Park</strong></div>
              <div><span>Preliminary placement</span><strong>C-312 · Bed A</strong></div>
              <div><span>Location</span><strong>East Pavilion · Cardiology</strong></div>
              <div><span>Expected triage review</span><strong>Within 15 minutes</strong></div>
            </div>
          </Panel>
          <div className="ops-reference-callout"><ShieldCheck size={18}/><span>Do not enter real patient details. This public academic form is not connected to patient registration, identity verification, or bed assignment services.</span></div>
        </div>
      </div>
    </div>
  );
}

export function PagerHub() {
  const [department, setDepartment] = useState("All departments");
  const [query, setQuery] = useState("");
  const rows = demoStaff.filter((person) =>
    (department === "All departments" || person.department === department) &&
    `${person.name} ${person.title} ${person.department}`.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="STAFF COMMUNICATIONS" title="Staff & on-call pager hub" subtitle="Find sample on-call personnel and department contact channels." />
      <DemoNotice />
      <div className="metric-grid three">
        <MetricCard label="Staff in roster" value={demoStaff.length} detail="Fictional directory entries" />
        <MetricCard label="Available now" value={demoStaff.filter((x) => x.status === "Available").length} detail="Illustrative status" />
        <MetricCard label="On call" value={demoStaff.filter((x) => x.status === "On call").length} detail="Illustrative coverage" />
      </div>
      <Panel title="On-call roster" subtitle="Filter by department or staff member">
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search staff..." /></label>
          <label>Department<select value={department} onChange={(event) => setDepartment(event.target.value)}><option>All departments</option>{demoDepartments.map((d) => <option key={d.id}>{d.name}</option>)}</select></label>
        </div>
        <div className="ops-staff-grid">
          {rows.map((person) => <article className="ops-staff-card" key={person.id}>
            <div className="ops-staff-card-head"><span className="ops-avatar">{person.name.split(" ").map((v) => v[0]).join("")}</span><StatusTag tone={person.status === "On call" ? "success" : "neutral"}>{person.status}</StatusTag></div>
            <strong>{person.name}</strong><small>{person.title}</small><span className="ops-muted">{person.department} · {person.shift} shift</span>
            <div className="ops-contact-grid"><div><small>Extension</small><strong>{person.extension}</strong></div><div><small>Pager</small><strong>{person.pager}</strong></div></div>
          </article>)}
        </div>
        {!rows.length && <EmptySearch />}
      </Panel>
      <div className="notice">All personnel, extensions, pager numbers, and availability statuses are fictional examples. The pager hub does not send real alerts or contact actual staff.</div>
    </div>
  );
}

export function HrPayroll() {
  const [requests, setRequests] = useState(demoLeaveRequests);
  const [leaveType, setLeaveType] = useState("Vacation leave");
  const [leaveDate, setLeaveDate] = useState("");
  const [leaveDays, setLeaveDays] = useState("1");
  const [message, setMessage] = useState("");
  function submit(event) {
    event.preventDefault();
    setRequests((current) => [{ id:`LEAVE-${Date.now()}`, type:leaveType, dates:leaveDate, days:Number(leaveDays), status:"Pending manager review" }, ...current]);
    setMessage("Demo leave request added to this page session. No HR system was updated.");
    setLeaveDate("");
    setLeaveDays("1");
  }
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="HUMAN CAPITAL · EMPLOYEE SERVICES" title="HR & payroll self-service" subtitle="Review a sample employee leave balance, payroll calendar, and request workflow." />
      <DemoNotice />
      <div className="metric-grid four">
        <MetricCard label="Vacation balance" value="12.5 days" detail="Fictional employee profile" />
        <MetricCard label="Sick leave balance" value="8 days" detail="Sample balance" />
        <MetricCard label="Next pay period" value="Dec 1–15" detail="Illustrative calendar" />
        <MetricCard label="Benefits enrollment" value="Open" detail="Sample enrollment window" />
      </div>
      <div className="ops-two-column">
        <Panel title="Submit time-off request" subtitle="Local demonstration workflow">
          <form className="ops-form-stack" onSubmit={submit}>
            <label>Leave type<select value={leaveType} onChange={(event) => setLeaveType(event.target.value)}><option>Vacation leave</option><option>Sick leave</option><option>Personal leave</option></select></label>
            <label>Requested date<input type="date" required value={leaveDate} onChange={(event) => setLeaveDate(event.target.value)} /></label>
            <label>Number of days<input type="number" min="0.5" max="10" step="0.5" value={leaveDays} onChange={(event) => setLeaveDays(event.target.value)} /></label>
            <button className="primary-button" type="submit">Submit demo request</button>
          </form>
          {message && <p className="ops-inline-success"><Check size={15}/>{message}</p>}
        </Panel>
        <Panel title="Payroll & benefits" subtitle="Sample employee self-service details">
          <div className="ops-summary-list">
            <div><span>Pay schedule</span><strong>Twice monthly</strong></div>
            <div><span>Next pay date</span><strong>December 15, 2026</strong></div>
            <div><span>Benefits enrollment</span><StatusTag tone="success">Open</StatusTag></div>
            <div><span>Medical plan</span><strong>Demo plan · Tier 1</strong></div>
            <div><span>Retirement plan</span><strong>Enrollment available</strong></div>
          </div>
        </Panel>
      </div>
      <Panel title="Leave request history" subtitle="Sample records, including requests added above">
        <div className="table-scroll"><table><thead><tr><th>Request</th><th>Leave type</th><th>Dates</th><th>Days</th><th>Status</th></tr></thead><tbody>{requests.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.type}</td><td>{item.dates}</td><td>{item.days}</td><td><StatusTag tone={item.status === "Approved" ? "success" : "warning"}>{item.status}</StatusTag></td></tr>)}</tbody></table></div>
      </Panel>
      <div className="notice">This page does not contain actual employee payroll, benefits, or leave records. Form submissions are stored only in temporary page state.</div>
    </div>
  );
}

export function Workforce() {
  const departmentStaff = [...demoDepartments].sort((a,b) => b.staff - a.staff);
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="HUMAN CAPITAL · ANALYTICS" title="Workforce management" subtitle="Monitor illustrative staffing levels, department distribution, shift coverage, and workforce assignments." />
      <DemoNotice />
      <div className="metric-grid four">
        <MetricCard label="Staff directory entries" value="163" detail="Fictional demonstration total" />
        <MetricCard label="Departments" value={demoDepartments.length} detail="Sample organizational units" />
        <MetricCard label="Day / night coverage" value="26 / 22" detail="Sample shift roster" />
        <MetricCard label="On-call personnel" value={demoStaff.filter((x) => x.status === "On call").length} detail="From demo roster" />
      </div>
      <div className="ops-two-column">
        <Panel title="Department staffing distribution" subtitle="Illustrative headcount by department">
          <div className="ops-bars">
            {departmentStaff.map((item) => <div className="ops-bar-row" key={item.id}>
              <div className="ops-bar-heading"><strong>{item.name}</strong><span>{item.staff} staff</span></div>
              <div className="ops-bar-track"><span style={{width:`${item.staff / 32 * 100}%`}} /></div>
            </div>)}
          </div>
        </Panel>
        <Panel title="Workforce indicators" subtitle="Sample management view">
          <div className="ops-summary-list">
            <div><span>Scheduled in current sample</span><strong>48 staff</strong></div>
            <div><span>Day shift</span><strong>26 staff</strong></div>
            <div><span>Night shift</span><strong>22 staff</strong></div>
            <div><span>On-call coverage</span><strong>4 staff</strong></div>
            <div><span>Pending shift swaps</span><StatusTag tone="warning">2 requests</StatusTag></div>
          </div>
        </Panel>
      </div>
      <Panel title="Department directory" subtitle="Department hierarchy and staffing totals">
        <div className="table-scroll"><table><thead><tr><th>Department</th><th>Department lead</th><th>Location</th><th>Staff count</th><th>Roster</th></tr></thead><tbody>{departmentStaff.map((item) => <tr key={item.id}><td><strong>{item.name}</strong></td><td>{item.head}</td><td>{item.location}</td><td>{item.staff}</td><td><Link to="/schedules">View shifts</Link></td></tr>)}</tbody></table></div>
      </Panel>

      <Panel title="Staff directory" subtitle="Sample personnel roster · fictional names and assignments">
        <div className="table-scroll"><table><thead><tr><th>Staff member</th><th>Role</th><th>Department</th><th>Shift</th><th>Availability</th></tr></thead><tbody>{demoStaff.map((person) => <tr key={person.id}><td><strong>{person.name}</strong><small>{person.id}</small></td><td>{person.title}</td><td>{person.department}</td><td><StatusTag tone={person.shift === "Night" ? "night" : "day"}>{person.shift}</StatusTag></td><td><StatusTag tone={person.status === "On call" ? "success" : "neutral"}>{person.status}</StatusTag></td></tr>)}</tbody></table></div>
      </Panel>
      <div className="ops-quick-links"><Link to="/schedules"><CalendarDays size={15}/> Shift schedules</Link><Link to="/pager"><Phone size={15}/> On-call pager hub</Link><Link to="/hr"><Users size={15}/> HR self-service</Link></div>
    </div>
  );
}

export function Inventory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [requested, setRequested] = useState([]);
  const rows = demoInventory.filter((item) =>
    (category === "All categories" || item.category === category) &&
    `${item.sku} ${item.item} ${item.location}`.toLowerCase().includes(query.toLowerCase())
  );
  const lowStock = demoInventory.filter((item) => item.stock <= item.reorder);
  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="LOGISTICS · SUPPLY CHAIN" title="Inventory management" subtitle="Review sample medical supplies, equipment availability, replenishment signals, and inventory movements." />
      <DemoNotice />
      <div className="metric-grid four">
        <MetricCard label="Tracked items" value={demoInventory.length} detail="Fictional stock records" />
        <MetricCard label="Low-stock alerts" value={lowStock.length} detail="At or below reorder level" />
        <MetricCard label="Received today" value="60" detail="Sample units" />
        <MetricCard label="Issued today" value="44" detail="Sample units" />
      </div>
      <Panel title="Stock overview" subtitle="Filter by item, SKU, category, or storage location">
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory..." /></label>
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{[...new Set(demoInventory.map((x) => x.category))].map((value) => <option key={value}>{value}</option>)}</select></label>
        </div>
        <div className="table-scroll"><table><thead><tr><th>Item / SKU</th><th>Category</th><th>Location</th><th>On hand</th><th>Reorder level</th><th>Status</th><th>Action</th></tr></thead><tbody>{rows.map((item) => {
          const low = item.stock <= item.reorder;
          const sent = requested.includes(item.sku);
          return <tr key={item.sku}><td><strong>{item.item}</strong><small>{item.sku}</small></td><td>{item.category}</td><td>{item.location}</td><td>{item.stock} {item.unit}</td><td>{item.reorder} {item.unit}</td><td><StatusTag tone={low ? "warning" : "success"}>{low ? "Low stock" : "In stock"}</StatusTag></td><td><button className="quiet-button" disabled={sent} onClick={() => setRequested((current) => [...current, item.sku])}>{sent ? <><Check size={14}/> Requested</> : "Request restock"}</button></td></tr>;
        })}</tbody></table></div>
        {!rows.length && <EmptySearch />}
      </Panel>
      <Panel title="Recent inventory movements" subtitle="Sample receipts and issues">
        <div className="table-scroll"><table><thead><tr><th>Date</th><th>Item</th><th>SKU</th><th>Movement</th><th>Quantity</th><th>Location</th></tr></thead><tbody>{demoInventoryMovements.map((movement,index) => <tr key={index}><td>{movement.date}</td><td>{movement.item}</td><td>{movement.sku}</td><td><StatusTag tone={movement.movement === "Received" ? "success" : "neutral"}>{movement.movement}</StatusTag></td><td>{movement.quantity}</td><td>{movement.location}</td></tr>)}</tbody></table></div>
      </Panel>

      <Panel title="Supplier & vendor directory" subtitle="Sample approved suppliers and review states">
        <div className="table-scroll"><table><thead><tr><th>Vendor</th><th>Category</th><th>Contact</th><th>Last delivery</th><th>Status</th></tr></thead><tbody>{demoVendors.map((vendor) => <tr key={vendor.id}><td><strong>{vendor.name}</strong><small>{vendor.id}</small></td><td>{vendor.category}</td><td>{vendor.contact}</td><td>{vendor.lastDelivery}</td><td><StatusTag tone={vendor.status === "Approved" ? "success" : "warning"}>{vendor.status}</StatusTag></td></tr>)}</tbody></table></div>
      </Panel>
      <div className="notice">Stock quantities, SKUs, locations, vendors, and movements are fictional. Restock actions change only the local demonstration view and do not create purchase orders or update a warehouse system.</div>
    </div>
  );
}
