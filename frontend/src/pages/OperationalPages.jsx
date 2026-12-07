import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  BedDouble,
  CalendarDays,
  Check,
  FileText,
  Hospital,
  Phone,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import Panel from "../components/Panel";
import { ErrorState, Loading } from "../components/State";
import MetricCard from "../components/MetricCard";
import { api } from "../api";
import {
  demoBeds,
  demoDepartments,
  demoDocuments,
  demoFormulary,
  demoInventory,
  demoInventoryMovements,
  demoVendors,
  demoShifts,
  demoStaff,
} from "../demoOperations";


function useSessionState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.sessionStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // The current view remains usable when browser storage is unavailable.
    }
  }, [key, value]);

  return [value, setValue];
}

const initialSwapRequests = [
  {
    id: "SWAP-001",
    requester: "Ari Bennett",
    requestedWith: "Omar Reed",
    department: "Cardiology",
    shift: "Night",
    date: "2026-12-06",
    reason: "Personal schedule conflict",
    status: "Pending",
  },
  {
    id: "SWAP-002",
    requester: "Sam Rivera",
    requestedWith: "Nia Santos",
    department: "Internal Medicine",
    shift: "Day",
    date: "2026-12-07",
    reason: "Coverage adjustment",
    status: "Pending",
  },
];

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

export function Schedules({ role = "Administrator" }) {
  const [searchParams] = useSearchParams();
  const [department, setDepartment] = useState(searchParams.get("department") || "All departments");
  const [shift, setShift] = useState("All shifts");
  const [shifts] = useSessionState("st-hubert-schedule-assignments", demoShifts);
  const [requests, setRequests] = useSessionState("st-hubert-shift-swap-requests", initialSwapRequests);
  const [swapOpen, setSwapOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [swapForm, setSwapForm] = useState({
    requester: demoStaff[0]?.name || "",
    requestedWith: demoStaff[1]?.name || "",
    department: "Cardiology",
    shift: "Day",
    date: "",
    reason: "",
  });
  const canReviewRequests = role === "Administrator" || role === "Management";
  const rows = shifts.filter((row) =>
    (department === "All departments" || row.department === department) &&
    (shift === "All shifts" || row.shift === shift)
  );
  const pendingCount = requests.filter((request) => request.status === "Pending").length;
  const scheduledStaff = new Set(rows.map((row) => row.staff)).size;
  const acceptedCount = requests.filter((request) => request.status === "Accepted").length;
  const rejectedCount = requests.filter((request) => request.status === "Rejected").length;

  function submitSwap(event) {
    event.preventDefault();
    if (swapForm.requester === swapForm.requestedWith) return;
    setRequests((current) => [{
      id: `SWAP-${Date.now()}`,
      ...swapForm,
      status: "Pending",
    }, ...current]);
    setRequestMessage("Shift-swap request added with Pending status.");
    setSwapOpen(false);
    setSwapForm((current) => ({ ...current, date: "", reason: "" }));
  }

  function updateRequestStatus(id, status) {
    if (!canReviewRequests) return;
    setRequests((current) => current.map((request) =>
      request.id === id ? { ...request, status } : request
    ));
    setRequestMessage(`Shift-swap request status changed to ${status}.`);
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro
        eyebrow="Human Capital · Staffing"
        title="Physician & Shift Schedules"
        subtitle="Review department coverage, shift assignments, and shift-swap requests."
      />
      <div className="metric-grid four">
        <MetricCard label="Scheduled Staff" value={scheduledStaff} detail="Unique staff in the selected roster" />
        <MetricCard label="Pending Swap Requests" value={pendingCount} detail="Awaiting a decision" />
        <MetricCard label="Accepted Swap Requests" value={acceptedCount} detail="Approved by an authorized role" />
        <MetricCard label="Rejected Swap Requests" value={rejectedCount} detail="Declined by an authorized role" />
      </div>

      <Panel title="Schedule Overview" subtitle="Filter assignments by department and shift.">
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
          <span className="ops-result-count">{rows.length} schedule assignments</span>
        </div>
        {rows.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Date</th><th>Staff Member</th><th>Role</th><th>Department</th><th>Hours</th><th>Shift</th><th>Status</th></tr></thead>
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

      <Panel title="Shift Swap Requests" subtitle="Submit a request or review pending requests when your role allows it.">
        <div className="ops-panel-action-row">
          <button className="primary-button" type="button" onClick={() => setSwapOpen((open) => !open)}>
            {swapOpen ? "Close Request Form" : "Request Shift Swap"}
          </button>
        </div>
        {swapOpen && (
          <form className="ops-form-grid ops-shift-swap-form" onSubmit={submitSwap}>
            <label>Requesting Staff Member
              <select value={swapForm.requester} onChange={(event) => setSwapForm((current) => ({ ...current, requester: event.target.value }))}>
                {demoStaff.map((person) => <option key={person.id} value={person.name}>{person.name}</option>)}
              </select>
            </label>
            <label>Swap With
              <select value={swapForm.requestedWith} onChange={(event) => setSwapForm((current) => ({ ...current, requestedWith: event.target.value }))}>
                {demoStaff.filter((person) => person.name !== swapForm.requester).map((person) => <option key={person.id} value={person.name}>{person.name}</option>)}
              </select>
            </label>
            <label>Department
              <select value={swapForm.department} onChange={(event) => setSwapForm((current) => ({ ...current, department: event.target.value }))}>
                {demoDepartments.map((item) => <option key={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>Shift
              <select value={swapForm.shift} onChange={(event) => setSwapForm((current) => ({ ...current, shift: event.target.value }))}>
                <option>Day</option><option>Night</option>
              </select>
            </label>
            <label>Requested Date
              <input type="date" min={new Date().toISOString().slice(0,10)} required value={swapForm.date} onChange={(event) => setSwapForm((current) => ({ ...current, date: event.target.value }))} />
            </label>
            <label>Reason
              <input maxLength={180} required value={swapForm.reason} onChange={(event) => setSwapForm((current) => ({ ...current, reason: event.target.value }))} />
            </label>
            <div className="ops-form-full ops-form-actions">
              <button className="primary-button" type="submit" disabled={swapForm.requester === swapForm.requestedWith}>Submit Request</button>
              <button className="quiet-button" type="button" onClick={() => setSwapOpen(false)}>Cancel</button>
            </div>
          </form>
        )}
        {requestMessage && <p className="ops-inline-success" role="status"><Check size={15}/>{requestMessage}</p>}
        {requests.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Requesting Staff</th><th>Swap With</th><th>Department</th><th>Shift</th><th>Date</th><th>Reason</th><th>Status</th></tr></thead>
              <tbody>{requests.map((request) => (
                <tr key={request.id}>
                  <td><strong>{request.requester}</strong></td><td>{request.requestedWith}</td><td>{request.department}</td><td>{request.shift}</td><td>{request.date}</td><td>{request.reason}</td>
                  <td>
                    {canReviewRequests && request.status === "Pending" ? (
                      <select aria-label={`Update request status for ${request.requester}`} value={request.status} onChange={(event) => updateRequestStatus(request.id, event.target.value)}>
                        <option>Pending</option><option>Accepted</option><option>Rejected</option>
                      </select>
                    ) : <StatusTag tone={request.status === "Accepted" ? "success" : request.status === "Rejected" ? "danger" : "warning"}>{request.status}</StatusTag>}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <EmptySearch label="There are no shift-swap requests." />}
      </Panel>
    </div>
  );
}
export function BedManagement() {
  const [beds, setBeds] = useSessionState("st-hubert-bed-register", demoBeds);
  const [unit, setUnit] = useState("All units");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    unit: demoBeds[0]?.unit || "",
    room: "",
    bed: "A",
    patient: "",
    status: "Ready",
    note: "",
  });

  const rows = beds.filter((bed) => unit === "All units" || bed.unit === unit);
  const occupied = rows.filter((bed) => bed.status === "Occupied").length;
  const ready = rows.filter((bed) => bed.status === "Ready").length;
  const cleaning = rows.filter((bed) => bed.status === "Cleaning").length;
  const reserved = rows.filter((bed) => bed.status === "Reserved").length;
  const unitOptions = [...new Set([...beds.map((bed) => bed.unit), ...demoDepartments.map((item) => `${item.name} · ${item.id}`)])];
  const unitSummary = [...new Set(beds.map((bed) => bed.unit))].map((name) => ({
    name,
    occupied: beds.filter((bed) => bed.unit === name && bed.status === "Occupied").length,
    ready: beds.filter((bed) => bed.unit === name && bed.status === "Ready").length,
    cleaning: beds.filter((bed) => bed.unit === name && bed.status === "Cleaning").length,
    reserved: beds.filter((bed) => bed.unit === name && bed.status === "Reserved").length,
  }));

  function resetForm() {
    setForm({ unit: demoBeds[0]?.unit || "", room: "", bed: "A", patient: "", status: "Ready", note: "" });
    setEditingId(null);
    setFormOpen(false);
  }

  function startEdit(bed) {
    setEditingId(bed.id);
    setForm({
      unit: bed.unit,
      room: bed.room,
      bed: bed.bed,
      patient: bed.patient || "",
      status: bed.status,
      note: bed.note || "",
    });
    setMessage("");
    setFormOpen(true);
  }

  function saveBed(event) {
    event.preventDefault();
    setMessage("");
    const room = form.room.trim();
    const bedLabel = form.bed.trim();
    if (!room || !bedLabel) return;
    if (editingId) {
      setBeds((current) => current.map((item) =>
        item.id === editingId ? { ...item, ...form, room, bed: bedLabel } : item
      ));
      setMessage("Bed details updated for this working session.");
    } else {
      const id = `BED-${Date.now()}`;
      setBeds((current) => [{ id, ...form, room, bed: bedLabel }, ...current]);
      setMessage("Bed added to the current bed register.");
    }
    resetForm();
  }

  function removeBed(bed) {
    if (!window.confirm(`Remove ${bed.room} · Bed ${bed.bed} from this register?`)) return;
    setBeds((current) => current.filter((item) => item.id !== bed.id));
    setMessage("Bed removed from the current bed register.");
  }

  function changeBedStatus(bed, status) {
    setBeds((current) => current.map((item) =>
      item.id === bed.id ? { ...item, status } : item
    ));
    setMessage(`${bed.room} · Bed ${bed.bed} status updated to ${status}.`);
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro
        eyebrow="Operations · Capacity"
        title="Bed Management"
        subtitle="Maintain room assignments and monitor current bed-status distribution."
        action={<button className="primary-button" type="button" onClick={() => { setEditingId(null); setForm({ unit: demoBeds[0]?.unit || "", room: "", bed: "A", patient: "", status: "Ready", note: "" }); setFormOpen((open) => !open); }}>{formOpen ? "Close Form" : "Add Bed"}</button>}
      />
      <div className="notice" role="note">
        <BedDouble size={17} />
        <span>
          <strong>Synthetic demonstration data:</strong> All bed records,
          room assignments, patient labels, statuses, and unit counts on this
          page are manually created sample data. They are not contained in the
          original dataset, are not sourced from the hospital EHR, and do not
          represent live bed availability. Do not use them for actual patient
          placement or operational decisions.
        </span>
      </div>
      <div className="metric-grid four">
        <MetricCard label="Occupied Beds" value={occupied} detail="Beds currently marked occupied" />
        <MetricCard label="Ready For Placement" value={ready} detail="Beds marked ready" />
        <MetricCard label="Cleaning" value={cleaning} detail="Beds awaiting cleaning" />
        <MetricCard label="Reserved" value={reserved} detail="Beds held for placement" />
      </div>
      {message && <p className="ops-inline-success" role="status"><Check size={15}/>{message}</p>}

      {formOpen && (
        <Panel title={editingId ? "Edit Bed Details" : "Add Bed"} subtitle="Update the bed register fields below.">
          <form className="ops-form-grid" onSubmit={saveBed}>
            <label>Clinical Unit
              <select value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))}>
                {unitOptions.map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label>Room Number<input required maxLength={20} value={form.room} onChange={(event) => setForm((current) => ({ ...current, room: event.target.value }))}/></label>
            <label>Bed Identifier<input required maxLength={10} value={form.bed} onChange={(event) => setForm((current) => ({ ...current, bed: event.target.value }))}/></label>
            <label>Assigned Patient / Placement<input maxLength={80} value={form.patient} onChange={(event) => setForm((current) => ({ ...current, patient: event.target.value }))}/></label>
            <label>Status
              <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
                <option>Occupied</option><option>Ready</option><option>Cleaning</option><option>Reserved</option>
              </select>
            </label>
            <label>Notes<input maxLength={160} value={form.note} onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}/></label>
            <div className="ops-form-full ops-form-actions">
              <button className="primary-button" type="submit">{editingId ? "Save Changes" : "Add Bed"}</button>
              <button className="quiet-button" type="button" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </Panel>
      )}

      <Panel title="Bed Register" subtitle="Select a unit, edit a bed, or update its status.">
        <div className="ops-filter-row">
          <label>Clinical Unit
            <select value={unit} onChange={(event) => setUnit(event.target.value)}>
              <option>All units</option>
              {unitOptions.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <span className="ops-result-count">{rows.length} beds</span>
        </div>
        <div className="ops-bed-legend">
          {["Occupied","Ready","Cleaning","Reserved"].map((status) => <span key={status}><i className={`bed-dot bed-dot-${status.toLowerCase()}`} />{status}</span>)}
        </div>
        <div className="ops-bed-grid">
          {rows.map((bed) => (
            <article className={`ops-bed-card bed-card-${bed.status.toLowerCase()}`} key={bed.id}>
              <div className="ops-bed-top"><strong>{bed.room} · Bed {bed.bed}</strong><StatusTag>{bed.status}</StatusTag></div>
              <span className="ops-bed-patient">{bed.patient || (bed.status === "Cleaning" ? "Cleaning In Progress" : bed.status === "Reserved" ? "Placement Reserved" : "Available")}</span>
              <small>{bed.note}</small>
              <small className="ops-muted">{bed.unit}</small>
              <div className="ops-bed-actions">
                <label className="ops-bed-status-control">Status
                  <select value={bed.status} onChange={(event) => changeBedStatus(bed, event.target.value)}>
                    <option>Occupied</option><option>Ready</option><option>Cleaning</option><option>Reserved</option>
                  </select>
                </label>
                <button className="quiet-button" type="button" onClick={() => startEdit(bed)}>Edit</button>
                <button className="quiet-button ops-delete-button" type="button" onClick={() => removeBed(bed)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
        {!rows.length && <EmptySearch label="No beds match the selected unit." />}
      </Panel>

      <Panel title="Unit Bed Distribution" subtitle="Status counts are recalculated from the current bed register.">
        <div className="table-scroll">
          <table>
            <thead><tr><th>Unit</th><th>Occupied</th><th>Ready</th><th>Cleaning</th><th>Reserved</th><th>Total Beds</th></tr></thead>
            <tbody>{unitSummary.map((item) => <tr key={item.name}><td><strong>{item.name}</strong></td><td>{item.occupied}</td><td>{item.ready}</td><td>{item.cleaning}</td><td>{item.reserved}</td><td>{item.occupied + item.ready + item.cleaning + item.reserved}</td></tr>)}</tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
export function DocumentsPolicies() {
  const fileInput = useRef(null);
  const [documents, setDocuments] = useSessionState("st-hubert-document-register", demoDocuments);
  const [acknowledged, setAcknowledged] = useSessionState("st-hubert-document-acknowledgments", ["POL-002"]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadForm, setUploadForm] = useState({
    title: "", category: "Clinical Operations", owner: "", audience: "All staff", required: false,
  });

  const rows = documents.filter((doc) =>
    (category === "All categories" || doc.category === category) &&
    `${doc.title} ${doc.owner} ${doc.category}`.toLowerCase().includes(query.toLowerCase())
  );

  function toggle(id) {
    setAcknowledged((current) => current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id]
    );
  }

  function handleFileSelected(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile({
      name: file.name,
      size: file.size,
      type: file.type || "Unknown file type",
    });
    setUploadForm((current) => ({ ...current, title: file.name.replace(/\.[^.]+$/, "") }));
    setUploadOpen(true);
    setMessage("");
    event.target.value = "";
  }

  function saveDocumentDetails(event) {
    event.preventDefault();
    if (!selectedFile || !uploadForm.title.trim()) return;

    const record = {
      id: `DOC-${Date.now()}`,
      title: uploadForm.title.trim(),
      category: uploadForm.category,
      owner: uploadForm.owner.trim() || "Not assigned",
      updated: new Date().toISOString().slice(0, 10),
      audience: uploadForm.audience,
      required: uploadForm.required,
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      fileType: selectedFile.type,
      status: "File selected",
    };
    setDocuments((current) => [record, ...current]);
    setMessage(`Document details for “${record.title}” were added to this browser session. The file itself was not transferred to a document server.`);
    setSelectedFile(null);
    setUploadOpen(false);
    setUploadForm({ title: "", category: "Clinical Operations", owner: "", audience: "All staff", required: false });
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro
        eyebrow="Governance · Compliance"
        title="Documents & Policies"
        subtitle="Browse the policy register, record acknowledgments, and prepare document metadata."
        action={<button type="button" className="primary-button" onClick={() => fileInput.current?.click()}><FileText size={15}/> Add Document</button>}
      />
      <input
        ref={fileInput}
        type="file"
        className="visually-hidden-file-input"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
        onChange={handleFileSelected}
      />
      <div className="metric-grid three">
        <MetricCard label="Registered Documents" value={documents.length} detail="Items in the current register" />
        <MetricCard label="Acknowledgments Required" value={documents.filter((doc) => doc.required).length} detail="Marked as required" />
        <MetricCard label="Acknowledged" value={acknowledged.length} detail="Current browser session" />
      </div>
      {message && <p className="ops-inline-success" role="status"><Check size={15}/>{message}</p>}

      {uploadOpen && selectedFile && (
        <div className="ops-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setUploadOpen(false); setSelectedFile(null); } }}>
          <section className="ops-modal" role="dialog" aria-modal="true" aria-labelledby="document-upload-title">
            <div className="ops-modal-heading">
              <div><p className="eyebrow">Document Register</p><h2 id="document-upload-title">Document Details</h2></div>
              <button type="button" className="quiet-button" onClick={() => { setUploadOpen(false); setSelectedFile(null); }}>Close</button>
            </div>
            <div className="ops-selected-file">
              <FileText size={19}/>
              <div><strong>{selectedFile.name}</strong><small>{selectedFile.type} · {(selectedFile.size / 1024).toFixed(1)} KB</small></div>
            </div>
            <form className="ops-form-grid" onSubmit={saveDocumentDetails}>
              <label>Document Title<input required maxLength={140} value={uploadForm.title} onChange={(event) => setUploadForm((current) => ({ ...current, title: event.target.value }))}/></label>
              <label>Category<select value={uploadForm.category} onChange={(event) => setUploadForm((current) => ({ ...current, category: event.target.value }))}><option>Clinical Operations</option><option>Emergency Procedures</option><option>Medication Safety</option><option>Patient Safety</option><option>Administration</option><option>Human Resources</option><option>Finance</option><option>Other</option></select></label>
              <label>Document Owner<input maxLength={100} value={uploadForm.owner} onChange={(event) => setUploadForm((current) => ({ ...current, owner: event.target.value }))}/></label>
              <label>Audience<input maxLength={120} value={uploadForm.audience} onChange={(event) => setUploadForm((current) => ({ ...current, audience: event.target.value }))}/></label>
              <label className="ops-checkbox-label"><input type="checkbox" checked={uploadForm.required} onChange={(event) => setUploadForm((current) => ({ ...current, required: event.target.checked }))}/> Acknowledgment Required</label>
              <div className="ops-form-full ops-form-actions">
                <button type="submit" className="primary-button">Add To Register</button>
                <button type="button" className="quiet-button" onClick={() => { setUploadOpen(false); setSelectedFile(null); }}>Cancel</button>
              </div>
            </form>
            <p className="ops-modal-note">This adds file metadata to the current browser register. No file bytes are uploaded because a document-storage service is not connected.</p>
          </section>
        </div>
      )}

      <Panel title="Policy & Document Register" subtitle="Search by title, owner, or category.">
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents..." /></label>
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{[...new Set(documents.map((doc) => doc.category))].map((value) => <option key={value}>{value}</option>)}</select></label>
        </div>
        {rows.length ? (
          <div className="table-scroll"><table>
            <thead><tr><th>Document</th><th>Owner</th><th>Last Updated</th><th>Audience</th><th>Requirement</th><th>Status</th></tr></thead>
            <tbody>{rows.map((doc) => {
              const done = acknowledged.includes(doc.id);
              return <tr key={doc.id}>
                <td><div className="ops-document-cell"><FileText size={17}/><div><strong>{doc.title}</strong><small>{doc.fileName || doc.category}</small></div></div></td>
                <td>{doc.owner}</td><td>{doc.updated}</td><td>{doc.audience}</td>
                <td>{doc.required ? <StatusTag tone="warning">Required</StatusTag> : <StatusTag tone="neutral">Reference</StatusTag>}</td>
                <td>{doc.fileName ? <StatusTag tone="neutral">Metadata Added</StatusTag> : <button type="button" className={done ? "quiet-button ops-ack-done" : "quiet-button"} onClick={() => toggle(doc.id)}>{done ? "Acknowledged" : "Mark Read"}</button>}</td>
              </tr>;
            })}</tbody>
          </table></div>
        ) : <EmptySearch />}
      </Panel>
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
      <PageIntro
        eyebrow="Hospital Directory"
        title="Department Directory"
        subtitle="Find department leads, internal extensions, locations, and related team schedules."
      />
      <label className="ops-search-field ops-search-wide"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search departments, locations, or department leads..." /></label>
      <div className="ops-department-grid">
        {rows.map((department) => {
          const departmentParam = encodeURIComponent(department.name);
          return (
            <article className="ops-department-card" key={department.id}>
              <div className="ops-dept-card-top"><span className="ops-icon-box"><Hospital size={18}/></span><StatusTag tone="neutral">{department.id}</StatusTag></div>
              <h2>{department.name}</h2>
              <p>{department.location}</p>
              <div className="ops-dept-head"><span>Department Lead</span><strong>{department.head}</strong></div>
              <div className="ops-contact-grid">
                <div><small>Extension</small><strong>{department.extension}</strong></div>
                <div><small>Pager</small><strong>{department.pager}</strong></div>
              </div>
              <div className="ops-card-links">
                <Link to={`/schedules?department=${departmentParam}`}>View Schedules</Link>
                <Link to={`/pager?department=${departmentParam}`}>On-Call Roster</Link>
              </div>
            </article>
          );
        })}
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
      <PageIntro eyebrow="Clinical Reference" title="Drug & Treatment Formulary" subtitle="Browse medication classifications, formulary status, and Pharmacy & Therapeutics review references." />
      <div className="ops-reference-callout"><BookOpen size={18}/><span>This catalog is a reference only and is not prescribing guidance. Verify medication decisions against approved clinical resources.</span></div>
      <div className="metric-grid three">
        <MetricCard label="Formulary Entries" value={demoFormulary.length} detail="Catalog entries" />
        <MetricCard label="Approved" value={demoFormulary.filter((x) => x.status === "Approved").length} detail="Current register status" />
        <MetricCard label="Under Review / Restricted" value={demoFormulary.filter((x) => x.status !== "Approved").length} detail="Requires committee review" />
      </div>
      <Panel title="Medication Directory" subtitle="Search by medication, formulary code, class, or protocol reference.">
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search formulary..." /></label>
          <label>Formulary Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="All statuses">All Statuses</option><option value="Approved">Approved</option><option value="Under review">Under Review</option><option value="Restricted">Restricted</option></select></label>
        </div>
        {rows.length ? <div className="table-scroll"><table><thead><tr><th>Medication</th><th>Formulary Code</th><th>Strength & Form</th><th>Class</th><th>Protocol Reference</th><th>Status</th><th>Last Review</th></tr></thead><tbody>{rows.map((item) => <tr key={item.code}><td><strong>{item.name}</strong></td><td><span className="ops-code">{item.code}</span></td><td>{item.strength} · {item.form}</td><td>{item.category}</td><td><span className="ops-code">{item.protocol}</span></td><td><StatusTag tone={item.status === "Approved" ? "success" : item.status === "Restricted" ? "danger" : "warning"}>{item.status}</StatusTag></td><td>{item.review}</td></tr>)}</tbody></table></div> : <EmptySearch />}
      </Panel>
    </div>
  );
}

export function PatientIntake() {
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  const earliestBirth = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate());
  const earliestBirthString = `${earliestBirth.getFullYear()}-${String(earliestBirth.getMonth()+1).padStart(2,"0")}-${String(earliestBirth.getDate()).padStart(2,"0")}`;
  const [form, setForm] = useState({
    firstName: "", middleName: "", lastName: "", birthDate: "",
    gender: "", contactNumber: "", emailAddress: "",
    emergencyFirstName: "", emergencyLastName: "", emergencyContactNumber: "",
  });
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function update(event) {
    const { name, value } = event.target;
    const nameFields = new Set(["firstName", "middleName", "lastName", "emergencyFirstName", "emergencyLastName"]);
    const nextValue = nameFields.has(name)
      ? value.replace(/[^\\p{L} .'-]/gu, "").slice(0, 50)
      : value;
    setForm((current) => ({ ...current, [name]: nextValue }));
    setSubmitted(false);
    setError("");
    setSuccessMessage("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    const requiredNames = [form.firstName, form.lastName];
    if (requiredNames.some((value) => !/^[\\p{L}][\\p{L} .'-]{0,49}$/u.test(value.trim()))) {
      setError("First and last names must contain letters only, with spaces, periods, apostrophes, or hyphens allowed.");
      return;
    }
    if ([form.middleName, form.emergencyFirstName, form.emergencyLastName].some(
      (value) => value && !/^[\\p{L}][\\p{L} .'-]{0,49}$/u.test(value.trim())
    )) {
      setError("Names must contain letters only, with spaces, periods, apostrophes, or hyphens allowed.");
      return;
    }
    if (!form.birthDate || form.birthDate < earliestBirthString || form.birthDate > todayString) {
      setError("Date of birth must be within the last 100 years and cannot be in the future.");
      return;
    }
    if (form.contactNumber && !/^[0-9+()\\- ]{7,30}$/.test(form.contactNumber)) {
      setError("Enter a valid contact number using 7 to 30 digits or permitted phone characters.");
      return;
    }
    if (form.emergencyContactNumber && !/^[0-9+()\\- ]{7,30}$/.test(form.emergencyContactNumber)) {
      setError("Enter a valid emergency contact number using 7 to 30 digits or permitted phone characters.");
      return;
    }
    if (form.emailAddress && (form.emailAddress.length > 150 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(form.emailAddress))) {
      setError("Enter a valid email address (maximum 150 characters).");
      return;
    }
    if (Boolean(form.emergencyFirstName || form.emergencyLastName) !== Boolean(form.emergencyContactNumber)) {
      setError("Enter an emergency contact name and number together, or leave all emergency contact fields blank.");
      return;
    }
    if (Boolean(form.emergencyFirstName) !== Boolean(form.emergencyLastName)) {
      setError("Enter both the emergency contact first and last name.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        first_name: form.firstName.trim(),
        middle_name: form.middleName.trim() || null,
        last_name: form.lastName.trim(),
        date_of_birth: form.birthDate,
        gender_code: form.gender === "" ? null : Number(form.gender),
        contact_number: form.contactNumber.trim() || null,
        email_address: form.emailAddress.trim() || null,
        emergency_first_name: form.emergencyFirstName.trim() || null,
        emergency_last_name: form.emergencyLastName.trim() || null,
        emergency_contact_number: form.emergencyContactNumber.trim() || null,
      };
      const response = await api.createPatient(payload);
      const patientId = response?.data?.patient_id;
      setSubmitted(true);
      setSuccessMessage(patientId
        ? `Patient registered successfully. Patient ID: ${patientId}`
        : "Patient registered successfully.");
      setForm({
        firstName: "", middleName: "", lastName: "", birthDate: "",
        gender: "", contactNumber: "", emailAddress: "",
        emergencyFirstName: "", emergencyLastName: "", emergencyContactNumber: "",
      });
    } catch (requestError) {
      setError(requestError.message || "Patient registration failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="Patient Services · Registration" title="Patient Intake" subtitle="Enter patient demographic details to register a new patient record in the connected database." />
      <div className="ops-two-column ops-intake-layout">
        <Panel title="Registration Details" subtitle="Required fields are marked. Name fields accept letters only.">
          <form className="ops-form-grid" onSubmit={submit}>
            <label>First Name *
              <input name="firstName" required maxLength={50} pattern="[\\p{L}][\\p{L} .'-]{0,49}" title="Letters, spaces, periods, apostrophes, and hyphens only." autoComplete="given-name" value={form.firstName} onChange={update}/>
            </label>
            <label>Middle Name
              <input name="middleName" maxLength={50} pattern="[\\p{L}][\\p{L} .'-]{0,49}" title="Letters, spaces, periods, apostrophes, and hyphens only." autoComplete="additional-name" value={form.middleName} onChange={update}/>
            </label>
            <label>Last Name *
              <input name="lastName" required maxLength={50} pattern="[\\p{L}][\\p{L} .'-]{0,49}" title="Letters, spaces, periods, apostrophes, and hyphens only." autoComplete="family-name" value={form.lastName} onChange={update}/>
            </label>
            <label>Date of Birth *
              <input name="birthDate" required type="date" min={earliestBirthString} max={todayString} value={form.birthDate} onChange={update}/>
              <small className="ops-field-help">Future dates are not allowed.</small>
            </label>
            <label>Gender
              <select name="gender" value={form.gender} onChange={update}>
                <option value="">Not specified</option><option value="0">Male</option><option value="1">Female</option><option value="2">Other</option>
              </select>
            </label>
            <label>Contact Number
              <input name="contactNumber" type="tel" minLength={7} maxLength={30} pattern="[0-9+()\\- ]{7,30}" autoComplete="tel" value={form.contactNumber} onChange={update}/>
            </label>
            <label>Email Address
              <input name="emailAddress" type="email" maxLength={150} autoComplete="email" value={form.emailAddress} onChange={update}/>
            </label>
            <label>Emergency Contact First Name
              <input name="emergencyFirstName" maxLength={50} pattern="[\\p{L}][\\p{L} .'-]{0,49}" title="Letters, spaces, periods, apostrophes, and hyphens only." value={form.emergencyFirstName} onChange={update}/>
            </label>
            <label>Emergency Contact Last Name
              <input name="emergencyLastName" maxLength={50} pattern="[\\p{L}][\\p{L} .'-]{0,49}" title="Letters, spaces, periods, apostrophes, and hyphens only." value={form.emergencyLastName} onChange={update}/>
            </label>
            <label>Emergency Contact Number
              <input name="emergencyContactNumber" type="tel" minLength={7} maxLength={30} pattern="[0-9+()\\- ]{7,30}" value={form.emergencyContactNumber} onChange={update}/>
            </label>
            {error && <p className="error-message ops-form-full" role="alert">{error}</p>}
            <div className="ops-form-full ops-form-actions">
              <button className="primary-button" type="submit" disabled={saving}>{saving ? "Registering Patient…" : <><Check size={15}/> Register Patient</>}</button>
            </div>
          </form>
          {successMessage && <p className="ops-inline-success" role="status"><Check size={15}/>{successMessage}</p>}
          {submitted && <p className="ops-field-help" role="status">The patient record was saved by the Patient API.</p>}
        </Panel>
        <div className="page-stack">
          <Panel title="Intake Summary" subtitle="Review the information entered above.">
            <div className="ops-summary-list">
              <div><span>Patient Name</span><strong>{[form.firstName, form.middleName, form.lastName].filter(Boolean).join(" ") || "Not Entered"}</strong></div>
              <div><span>Date of Birth</span><strong>{form.birthDate || "Not Entered"}</strong></div>
              <div><span>Gender</span><strong>{form.gender === "" ? "Not Specified" : ["Male", "Female", "Other"][Number(form.gender)]}</strong></div>
              <div><span>Contact Number</span><strong>{form.contactNumber || "Not Provided"}</strong></div>
              <div><span>Email Address</span><strong>{form.emailAddress || "Not Provided"}</strong></div>
              <div><span>Emergency Contact</span><strong>{[form.emergencyFirstName, form.emergencyLastName].filter(Boolean).join(" ") || "Not Provided"}</strong></div>
              <div><span>Emergency Number</span><strong>{form.emergencyContactNumber || "Not Provided"}</strong></div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function PagerHub({ role = "Hospital Staff" }) {
  const [searchParams] = useSearchParams();
  const [department, setDepartment] = useState(searchParams.get("department") || "All departments");
  const [query, setQuery] = useState("");
  const [staff, setStaff] = useSessionState("st-hubert-pager-roster", demoStaff);
  const [statusMessage, setStatusMessage] = useState("");
  const canManageAvailability = role === "Administrator" || role === "Management";
  const rows = staff.filter((person) =>
    (department === "All departments" || person.department === department) &&
    `${person.name} ${person.title} ${person.department}`.toLowerCase().includes(query.toLowerCase())
  );
  const availableCount = rows.filter((person) => person.status === "Available").length;
  const onCallCount = rows.filter((person) => person.status === "On call").length;
  const unavailableCount = rows.filter((person) => person.status === "Unavailable").length;

  function updateStatus(id, status) {
    if (!canManageAvailability) return;
    setStaff((current) => current.map((person) => person.id === id ? { ...person, status } : person));
    setStatusMessage("Staff availability updated for this browser session.");
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="Staff Communications" title="Staff & On-Call Pager Hub" subtitle="Find staff contacts and review current availability." />
      <div className="metric-grid four">
        <MetricCard label="Staff In Roster" value={rows.length} detail="Personnel in the selected view" />
        <MetricCard label="Available" value={availableCount} detail="Marked available" />
        <MetricCard label="On Call" value={onCallCount} detail="Providing on-call coverage" />
        <MetricCard label="Unavailable" value={unavailableCount} detail="Not available for assignment" />
      </div>
      <Panel title="On-Call Roster" subtitle="Search personnel and update availability when authorized.">
        {statusMessage && <p className="ops-inline-success" role="status"><Check size={15}/>{statusMessage}</p>}
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search staff..." /></label>
          <label>Department
            <select value={department} onChange={(event) => setDepartment(event.target.value)}>
              <option>All departments</option>
              {demoDepartments.map((item) => <option key={item.id}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <div className="ops-staff-grid">
          {rows.map((person) => <article className="ops-staff-card" key={person.id}>
            <div className="ops-staff-card-head"><span className="ops-avatar">{person.name.split(" ").map((v) => v[0]).join("")}</span><StatusTag tone={person.status === "On call" ? "success" : person.status === "Unavailable" ? "danger" : "neutral"}>{person.status}</StatusTag></div>
            <strong>{person.name}</strong><small>{person.title}</small><span className="ops-muted">{person.department} · {person.shift} shift</span>
            <div className="ops-contact-grid"><div><small>Extension</small><strong>{person.extension}</strong></div><div><small>Pager</small><strong>{person.pager}</strong></div></div>
            <label className="ops-staff-status">Availability
              <select
                value={person.status}
                disabled={!canManageAvailability}
                onChange={(event) => updateStatus(person.id, event.target.value)}
              >
                <option>Available</option><option>On call</option><option>Unavailable</option>
              </select>
            </label>
          </article>)}
        </div>
        {!rows.length && <EmptySearch />}
      </Panel>
    </div>
  );
}


export function HrPayroll() {
  const today = new Date();
  const toDateString = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  const minDate = toDateString(today);
  const targetMonth = new Date(today.getFullYear(), today.getMonth() + 6, 1);
  const targetMonthLastDay = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
  const maxDateObject = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), Math.min(today.getDate(), targetMonthLastDay));
  const maxDate = toDateString(maxDateObject);
  const [requests, setRequests] = useSessionState("st-hubert-hr-leave-requests-v2", []);
  const [leaveType, setLeaveType] = useState("Vacation leave");
  const [leaveDate, setLeaveDate] = useState("");
  const [leaveDays, setLeaveDays] = useState("1");
  const [message, setMessage] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!leaveDate || leaveDate < minDate || leaveDate > maxDate) {
      setMessage("Choose a requested date from today through the next six months.");
      return;
    }
    setRequests((current) => [{
      id: `LEAVE-${Date.now()}`,
      type: leaveType,
      dates: leaveDate,
      days: Number(leaveDays),
      status: "Pending manager review",
    }, ...current]);
    setMessage("Leave request saved in this browser session. It has not been submitted to an HR system.");
    setLeaveDate("");
    setLeaveDays("1");
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="Human Capital · Employee Services" title="HR & Payroll Self-Service" subtitle="Review employee leave balances, payroll information, and time-off request status." />
      <div className="metric-grid four">
        <MetricCard label="Vacation Balance" value="Not Available" detail="HR data service is not connected" />
        <MetricCard label="Sick Leave Balance" value="Not Available" detail="HR data service is not connected" />
        <MetricCard label="Next Pay Period" value="Not Available" detail="Payroll data service is not connected" />
        <MetricCard label="Benefits Enrollment" value="Not Available" detail="Benefits data service is not connected" />
      </div>
      <div className="ops-two-column">
        <Panel title="Submit Time-Off Request" subtitle="Choose a leave type, date, and duration.">
          <form className="ops-form-stack" onSubmit={submit}>
            <label>Leave Type<select value={leaveType} onChange={(event) => setLeaveType(event.target.value)}><option>Vacation leave</option><option>Sick leave</option><option>Personal leave</option></select></label>
            <label>Requested Date
              <input type="date" required min={minDate} max={maxDate} value={leaveDate} onChange={(event) => setLeaveDate(event.target.value)}/>
              <small className="ops-field-help">Requests may be submitted up to six months ahead.</small>
            </label>
            <label>Number of Days<input type="number" min="0.5" max="10" step="0.5" value={leaveDays} onChange={(event) => setLeaveDays(event.target.value)}/></label>
            <button className="primary-button" type="submit">Submit Request</button>
          </form>
          {message && <p className="ops-inline-success" role="status">{message}</p>}
        </Panel>
        <Panel title="Payroll & Benefits" subtitle="Payroll and enrollment information requires an HR service connection.">
          <div className="ops-summary-list">
            <div><span>Pay Schedule</span><strong>Not Connected</strong></div>
            <div><span>Next Pay Date</span><strong>Not Connected</strong></div>
            <div><span>Benefits Enrollment</span><StatusTag tone="neutral">Not Connected</StatusTag></div>
            <div><span>Medical Plan</span><strong>Not Connected</strong></div>
            <div><span>Retirement Plan</span><strong>Not Connected</strong></div>
          </div>
        </Panel>
      </div>
      <Panel title="Leave Request History" subtitle="Review leave requests entered during this session.">
        {requests.length ? (
          <div className="table-scroll"><table><thead><tr><th>Request</th><th>Leave Type</th><th>Dates</th><th>Days</th><th>Status</th></tr></thead><tbody>{requests.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.type}</td><td>{item.dates}</td><td>{item.days}</td><td><StatusTag tone={item.status === "Approved" ? "success" : "warning"}>{item.status}</StatusTag></td></tr>)}</tbody></table></div>
        ) : <EmptySearch label="No leave requests have been submitted during this session." />}
      </Panel>
    </div>
  );
}


export function Workforce({ role = "Administrator", publicAggregate = false }) {
  const [summary, setSummary] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(!publicAggregate);
  const [error, setError] = useState("");

  useEffect(() => {
    if (publicAggregate) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    Promise.all([
      api.workforceSummary({ force: true }),
      api.workforceDepartments({ force: true }),
    ]).then(([summaryResponse, departmentResponse]) => {
      if (!summaryResponse?.success || !departmentResponse?.success) {
        throw new Error("Workforce information could not be retrieved from the API.");
      }
      if (
        !Array.isArray(departmentResponse.data) ||
        (summaryResponse.data !== null &&
          summaryResponse.data !== undefined &&
          (typeof summaryResponse.data !== "object" || Array.isArray(summaryResponse.data)))
      ) {
        throw new Error("The workforce API returned data in an unexpected format.");
      }
      if (active) {
        setSummary(summaryResponse.data || {});
        setDepartments(departmentResponse.data);
        setError("");
      }
    }).catch((requestError) => {
      if (active) setError(requestError.message || "Unable to load workforce information.");
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [publicAggregate]);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} />;

  const currency = (value) => Number(value || 0).toLocaleString("en-PH", { maximumFractionDigits: 0 });
  const canViewPayroll = role === "Administrator" || role === "Management";
  const totalStaff = Number(summary?.total_department_staff_members ?? 0);
  const staffRecords = Number(summary?.total_staff_records ?? 0);
  const departmentsCount = Number(summary?.total_departments ?? departments.length);

  return (
    <div className="page-stack ops-page">
      <PageIntro eyebrow="Human Capital · Analytics" title="Workforce Management" subtitle="Monitor department structure, staffing totals, and reported payroll aggregates." />
      <div className={`metric-grid ${canViewPayroll ? "four" : "three"}`}>
        <MetricCard label="Distinct Staff Members" value={formatCount(totalStaff)} detail="Summed departmental headcount" />
        <MetricCard label="Staff Records" value={formatCount(staffRecords)} detail="Records represented in workforce views" />
        <MetricCard label="Departments" value={formatCount(departmentsCount)} detail="Departments in the workforce summary" />
        {canViewPayroll && <MetricCard label="Recorded Monthly Salary" value={currency(summary?.total_recorded_monthly_salary)} detail="Database-reported monthly salary aggregate" />}
      </div>
      <Panel title="Department Staffing Distribution" subtitle="Department-level counts returned by the workforce endpoint.">
        {departments.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Department</th><th>Location</th><th>Distinct Staff Members</th><th>Staff Records</th>{canViewPayroll && <th>Recorded Monthly Salary</th>}</tr></thead>
              <tbody>{departments.map((item) => (
                <tr key={item.DEP_ID}>
                  <td><strong>{item.DEP_NAME}</strong></td>
                  <td>{item.DEP_LOC || "—"}</td>
                  <td>{formatCount(item.distinct_staff_members)}</td>
                  <td>{formatCount(item.staff_records)}</td>
                  {canViewPayroll && <td>{currency(item.sum_recorded_monthly_salary)}</td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <EmptySearch label="The workforce endpoint returned no department records." />}
      </Panel>
      <Panel title="Workforce Metric Definitions" subtitle="Definitions for the figures supplied by the current database view.">
        <div className="ops-summary-list">
          <div><span>Distinct Staff Members</span><strong>Count of distinct staff members per department, summed across departments.</strong></div>
          <div><span>Staff Records</span><strong>Number of workforce records represented in the reporting view.</strong></div>
          {canViewPayroll && <div><span>Monthly Salary Aggregate</span><strong>Sum of recorded monthly salaries as returned by the workforce view.</strong></div>}
        </div>
      </Panel>
      <div className="ops-reference-callout">
        <ShieldCheck size={18}/>
        <span>The available workforce API provides department-level aggregates, not an employee directory, schedules, leave balances, or payroll transaction access.</span>
      </div>
    </div>
  );
}

export function Inventory() {
  const [items, setItems] = useSessionState("st-hubert-inventory-register", demoInventory);
  const [movements, setMovements] = useSessionState("st-hubert-inventory-movements", demoInventoryMovements);
  const [vendors] = useSessionState("st-hubert-vendor-directory", demoVendors);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [formOpen, setFormOpen] = useState(false);
  const [editingSku, setEditingSku] = useState(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    sku: "", item: "", category: "Clinical supplies", location: "", unit: "units", stock: "0", reorder: "0",
  });
  const rows = items.filter((item) =>
    (category === "All categories" || item.category === category) &&
    `${item.sku} ${item.item} ${item.location}`.toLowerCase().includes(query.toLowerCase())
  );
  const lowStock = items.filter((item) => Number(item.stock) <= Number(item.reorder));
  const totalReceived = movements.filter((item) => item.movement === "Received").reduce((sum, item) => sum + Math.abs(Number(item.quantity) || 0), 0);
  const totalIssued = movements.filter((item) => item.movement === "Issued").reduce((sum, item) => sum + Math.abs(Number(item.quantity) || 0), 0);
  const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; })();

  function resetForm() {
    setForm({ sku: "", item: "", category: "Clinical supplies", location: "", unit: "units", stock: "0", reorder: "0" });
    setEditingSku(null);
    setFormOpen(false);
  }

  function startEdit(item) {
    setEditingSku(item.sku);
    setForm({
      sku: item.sku,
      item: item.item,
      category: item.category,
      location: item.location,
      unit: item.unit,
      stock: String(item.stock),
      reorder: String(item.reorder),
    });
    setFormOpen(true);
    setMessage("");
  }

  function addMovement(item, movement, quantity) {
    setMovements((current) => [{
      date: today,
      sku: item.sku,
      item: item.item,
      movement,
      quantity,
      location: item.location,
    }, ...current]);
  }

  function saveItem(event) {
    event.preventDefault();
    setMessage("");
    const next = {
      sku: form.sku.trim().toUpperCase(),
      item: form.item.trim(),
      category: form.category,
      location: form.location.trim(),
      unit: form.unit.trim() || "units",
      stock: Number(form.stock),
      reorder: Number(form.reorder),
      received: 0,
      issued: 0,
    };
    if (!next.sku || !next.item || !next.location || next.stock < 0 || next.reorder < 0) return;

    if (editingSku) {
      const previous = items.find((item) => item.sku === editingSku);
      if (next.sku !== editingSku && items.some((item) => item.sku === next.sku)) {
        setMessage("That SKU is already in use.");
        return;
      }
      setItems((current) => current.map((item) => item.sku === editingSku ? next : item));
      const delta = next.stock - Number(previous?.stock || 0);
      addMovement(next, delta === 0 ? "Updated" : "Adjustment", delta);
      setMessage(`${next.item} was updated in the current inventory register.`);
    } else {
      if (items.some((item) => item.sku === next.sku)) {
        setMessage("That SKU is already in use.");
        return;
      }
      setItems((current) => [next, ...current]);
      addMovement(next, "Added", next.stock);
      setMessage(`${next.item} was added to the current inventory register.`);
    }
    resetForm();
  }

  function removeItem(item) {
    if (!window.confirm(`Remove ${item.item} (${item.sku}) from the inventory register?`)) return;
    setItems((current) => current.filter((entry) => entry.sku !== item.sku));
    addMovement(item, "Removed", -Number(item.stock || 0));
    setMessage(`${item.item} was removed from the current inventory register.`);
  }

  function receiveOne(item) {
    const next = { ...item, stock: Number(item.stock || 0) + 1 };
    setItems((current) => current.map((entry) => entry.sku === item.sku ? next : entry));
    addMovement(next, "Received", 1);
    setMessage(`1 ${item.unit} recorded as received for ${item.item}.`);
  }

  return (
    <div className="page-stack ops-page">
      <PageIntro
        eyebrow="Logistics · Supply Chain"
        title="Inventory Management"
        subtitle="Review supply levels, equipment records, stock changes, and supplier information."
        action={<button className="primary-button" type="button" onClick={() => { resetForm(); setFormOpen(true); }}>Add Inventory Item</button>}
      />
      <div className="metric-grid four">
        <MetricCard label="Tracked Items" value={items.length} detail="Items in the current register" />
        <MetricCard label="Low-Stock Alerts" value={lowStock.length} detail="At or below reorder level" />
        <MetricCard label="Quantity Received" value={formatCount(totalReceived)} detail="Units recorded in movements" />
        <MetricCard label="Quantity Issued" value={formatCount(totalIssued)} detail="Units recorded in movements" />
      </div>
      {message && <p className="ops-inline-success" role="status"><Check size={15}/>{message}</p>}

      {formOpen && (
        <Panel title={editingSku ? "Edit Inventory Item" : "Add Inventory Item"} subtitle="Complete the item details and stock levels.">
          <form className="ops-form-grid" onSubmit={saveItem}>
            <label>SKU
              <input required maxLength={40} value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
            </label>
            <label>Item Name
              <input required maxLength={100} value={form.item} onChange={(event) => setForm((current) => ({ ...current, item: event.target.value }))} />
            </label>
            <label>Category
              <select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}>
                <option>PPE</option><option>Clinical supplies</option><option>Environmental services</option><option>Patient intake</option><option>Equipment</option>
              </select>
            </label>
            <label>Storage Location
              <input required maxLength={80} value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
            </label>
            <label>Unit
              <input required maxLength={20} value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} />
            </label>
            <label>Quantity On Hand
              <input required type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} />
            </label>
            <label>Reorder Level
              <input required type="number" min="0" step="1" value={form.reorder} onChange={(event) => setForm((current) => ({ ...current, reorder: event.target.value }))} />
            </label>
            <div className="ops-form-full ops-form-actions">
              <button className="primary-button" type="submit">{editingSku ? "Save Changes" : "Add Item"}</button>
              <button className="quiet-button" type="button" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </Panel>
      )}

      <Panel title="Stock Overview" subtitle="Filter by item, SKU, category, or storage location.">
        <div className="ops-filter-row">
          <label className="ops-search-field"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory..." /></label>
          <label>Category
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option>All categories</option>{[...new Set(items.map((item) => item.category))].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
        </div>
        {rows.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Item Name / SKU</th><th>Category</th><th>Location</th><th>On Hand</th><th>Reorder Level</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{rows.map((item) => {
                const low = Number(item.stock) <= Number(item.reorder);
                return (
                  <tr key={item.sku}>
                    <td><div className="ops-inventory-name"><strong>{item.item}</strong><small>{item.sku}</small></div></td>
                    <td>{item.category}</td><td>{item.location}</td><td>{item.stock} {item.unit}</td><td>{item.reorder} {item.unit}</td>
                    <td><StatusTag tone={low ? "warning" : "success"}>{low ? "Low Stock" : "In Stock"}</StatusTag></td>
                    <td><div className="ops-row-actions">
                      <button type="button" className="quiet-button" onClick={() => receiveOne(item)}>Receive +1</button>
                      <button type="button" className="quiet-button" onClick={() => startEdit(item)}>Edit</button>
                      <button type="button" className="quiet-button ops-delete-button" onClick={() => removeItem(item)}>Remove</button>
                    </div></td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        ) : <EmptySearch />}
      </Panel>

      <Panel title="Recent Inventory Movements" subtitle="Every create, edit, receipt, and removal is listed here.">
        <div className="table-scroll">
          <table>
            <thead><tr><th>Date</th><th>Item Name / SKU</th><th>Movement</th><th>Quantity Change</th><th>Location</th></tr></thead>
            <tbody>{movements.map((movement, index) => (
              <tr key={`${movement.date}-${movement.sku}-${index}`}>
                <td>{movement.date}</td>
                <td><div className="ops-inventory-name"><strong>{movement.item}</strong><small>{movement.sku}</small></div></td>
                <td><StatusTag tone={movement.movement === "Received" || movement.movement === "Added" ? "success" : "neutral"}>{movement.movement}</StatusTag></td>
                <td>{movement.quantity > 0 ? "+" : ""}{movement.quantity}</td>
                <td>{movement.location}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Supplier & Vendor Directory" subtitle="Supplier contact and review information.">
        <div className="table-scroll"><table><thead><tr><th>Vendor</th><th>Category</th><th>Contact</th><th>Last Delivery</th><th>Status</th></tr></thead><tbody>{vendors.map((vendor) => <tr key={vendor.id}><td><strong>{vendor.name}</strong><small>{vendor.id}</small></td><td>{vendor.category}</td><td>{vendor.contact}</td><td>{vendor.lastDelivery}</td><td><StatusTag tone={vendor.status === "Approved" ? "success" : "warning"}>{vendor.status}</StatusTag></td></tr>)}</tbody></table></div>
      </Panel>
    </div>
  );
}


