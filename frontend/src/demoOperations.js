// Fictional records used only for the public academic demonstration.
// These values do not represent actual St. Hubert employees, inventory, patients,
// vendors, schedules, or operational activity.

export const DEMO_NOTICE = "Fictional demonstration data · Not connected to live hospital operations";

export const demoDepartments = [
  { id:"DEP-CAR", name:"Cardiology", location:"East Pavilion · Level 3", head:"Dr. Elena Park", extension:"2311", pager:"8021", staff:18, occupancy:82, color:"green" },
  { id:"DEP-IM", name:"Internal Medicine", location:"Main Building · Level 2", head:"Dr. Omar Reed", extension:"2204", pager:"8014", staff:32, occupancy:91, color:"amber" },
  { id:"DEP-SUR", name:"Surgery", location:"West Pavilion · Level 4", head:"Dr. Maya Chen", extension:"2410", pager:"8030", staff:24, occupancy:76, color:"green" },
  { id:"DEP-PED", name:"Pediatrics", location:"North Wing · Level 2", head:"Dr. Nia Santos", extension:"2250", pager:"8044", staff:16, occupancy:68, color:"green" },
  { id:"DEP-ER", name:"Emergency", location:"Main Building · Ground", head:"Dr. Adrian Cole", extension:"2001", pager:"8001", staff:28, occupancy:88, color:"amber" },
  { id:"DEP-PHA", name:"Pharmacy", location:"Main Building · Ground", head:"Rina Patel, RPh", extension:"2035", pager:"8052", staff:12, occupancy:null, color:"green" },
  { id:"DEP-RAD", name:"Radiology", location:"West Pavilion · Level 1", head:"Dr. Luca Reyes", extension:"2144", pager:"8061", staff:14, occupancy:null, color:"green" },
  { id:"DEP-LAB", name:"Laboratory", location:"Main Building · Level 1", head:"Dr. Tessa Morgan", extension:"2120", pager:"8068", staff:19, occupancy:null, color:"green" },
];

export const demoStaff = [
  { id:"STF-DEMO-001", name:"Elena Park", title:"Attending Physician", department:"Cardiology", shift:"Day", status:"On call", extension:"2311", pager:"8021" },
  { id:"STF-DEMO-002", name:"Omar Reed", title:"Consultant Physician", department:"Internal Medicine", shift:"Night", status:"Available", extension:"2204", pager:"8014" },
  { id:"STF-DEMO-003", name:"Maya Chen", title:"Consultant Surgeon", department:"Surgery", shift:"Day", status:"Available", extension:"2410", pager:"8030" },
  { id:"STF-DEMO-004", name:"Nia Santos", title:"Pediatrician", department:"Pediatrics", shift:"Day", status:"On call", extension:"2250", pager:"8044" },
  { id:"STF-DEMO-005", name:"Adrian Cole", title:"Emergency Physician", department:"Emergency", shift:"Night", status:"Available", extension:"2001", pager:"8001" },
  { id:"STF-DEMO-006", name:"Rina Patel", title:"Clinical Pharmacist", department:"Pharmacy", shift:"Day", status:"Available", extension:"2035", pager:"8052" },
  { id:"STF-DEMO-007", name:"Luca Reyes", title:"Radiologist", department:"Radiology", shift:"Night", status:"On call", extension:"2144", pager:"8061" },
  { id:"STF-DEMO-008", name:"Tessa Morgan", title:"Laboratory Director", department:"Laboratory", shift:"Day", status:"Available", extension:"2120", pager:"8068" },
  { id:"STF-DEMO-009", name:"Ari Bennett", title:"Registered Nurse", department:"Cardiology", shift:"Night", status:"Available", extension:"2315", pager:"8025" },
  { id:"STF-DEMO-010", name:"Sam Rivera", title:"Charge Nurse", department:"Internal Medicine", shift:"Day", status:"On call", extension:"2212", pager:"8018" },
];

export const demoShifts = [
  { id:"SHIFT-001", date:"2026-12-05", start:"07:00", end:"19:00", staff:"Elena Park", role:"Attending Physician", department:"Cardiology", shift:"Day", status:"Confirmed" },
  { id:"SHIFT-002", date:"2026-12-05", start:"19:00", end:"07:00", staff:"Omar Reed", role:"Consultant Physician", department:"Internal Medicine", shift:"Night", status:"Confirmed" },
  { id:"SHIFT-003", date:"2026-12-05", start:"07:00", end:"19:00", staff:"Maya Chen", role:"Consultant Surgeon", department:"Surgery", shift:"Day", status:"Confirmed" },
  { id:"SHIFT-004", date:"2026-12-05", start:"19:00", end:"07:00", staff:"Adrian Cole", role:"Emergency Physician", department:"Emergency", shift:"Night", status:"Confirmed" },
  { id:"SHIFT-005", date:"2026-12-06", start:"07:00", end:"19:00", staff:"Nia Santos", role:"Pediatrician", department:"Pediatrics", shift:"Day", status:"Confirmed" },
  { id:"SHIFT-006", date:"2026-12-06", start:"19:00", end:"07:00", staff:"Luca Reyes", role:"Radiologist", department:"Radiology", shift:"Night", status:"On call" },
  { id:"SHIFT-007", date:"2026-12-06", start:"07:00", end:"19:00", staff:"Rina Patel", role:"Clinical Pharmacist", department:"Pharmacy", shift:"Day", status:"Confirmed" },
  { id:"SHIFT-008", date:"2026-12-06", start:"19:00", end:"07:00", staff:"Ari Bennett", role:"Registered Nurse", department:"Cardiology", shift:"Night", status:"Pending swap" },
];

export const demoBeds = [
  { id:"C3-310-A", unit:"Cardiology · C3", room:"C-310", bed:"A", patient:"Naomi Ellis", status:"Occupied", note:"Admitted · 2 days" },
  { id:"C3-310-B", unit:"Cardiology · C3", room:"C-310", bed:"B", patient:"", status:"Ready", note:"Clean · available" },
  { id:"C3-311-A", unit:"Cardiology · C3", room:"C-311", bed:"A", patient:"Avery Quinn", status:"Reserved", note:"Predicted placement · 14:30" },
  { id:"C3-311-B", unit:"Cardiology · C3", room:"C-311", bed:"B", patient:"", status:"Cleaning", note:"EVS in progress" },
  { id:"IM2-201-A", unit:"Internal Medicine · IM2", room:"IM-201", bed:"A", patient:"Casey Drew", status:"Occupied", note:"Admitted · 4 days" },
  { id:"IM2-201-B", unit:"Internal Medicine · IM2", room:"IM-201", bed:"B", patient:"", status:"Ready", note:"Clean · available" },
  { id:"IM2-202-A", unit:"Internal Medicine · IM2", room:"IM-202", bed:"A", patient:"", status:"Cleaning", note:"EVS in progress" },
  { id:"IM2-202-B", unit:"Internal Medicine · IM2", room:"IM-202", bed:"B", patient:"", status:"Reserved", note:"Predicted placement · 16:00" },
  { id:"S1-401-A", unit:"Surgery · S1", room:"S-401", bed:"A", patient:"", status:"Ready", note:"Clean · available" },
  { id:"S1-401-B", unit:"Surgery · S1", room:"S-401", bed:"B", patient:"Jordan Blake", status:"Occupied", note:"Admitted · 1 day" },
  { id:"P1-202-A", unit:"Pediatrics · P1", room:"P-202", bed:"A", patient:"", status:"Ready", note:"Clean · available" },
  { id:"P1-202-B", unit:"Pediatrics · P1", room:"P-202", bed:"B", patient:"Riley Morgan", status:"Occupied", note:"Admitted · 1 day" },
];

export const demoDocuments = [
  { id:"POL-001", title:"Transfer of Care SOP", category:"Clinical Operations", owner:"Quality & Patient Safety", updated:"2026-10-14", required:true, audience:"All clinical staff" },
  { id:"POL-002", title:"Code Blue Response Protocol", category:"Emergency Procedures", owner:"Emergency Department", updated:"2026-09-22", required:true, audience:"All hospital personnel" },
  { id:"POL-003", title:"Medication Reconciliation Guide", category:"Medication Safety", owner:"Pharmacy & Therapeutics", updated:"2026-11-03", required:true, audience:"Physicians and nurses" },
  { id:"POL-004", title:"Infection Prevention Standard", category:"Patient Safety", owner:"Infection Control", updated:"2026-08-18", required:true, audience:"All clinical staff" },
  { id:"POL-005", title:"Equipment Downtime Procedure", category:"Operations", owner:"Biomedical Engineering", updated:"2026-07-30", required:false, audience:"Unit coordinators" },
  { id:"POL-006", title:"Visitor and Patient Information Policy", category:"Administration", owner:"Patient Experience", updated:"2026-10-02", required:false, audience:"Front desk and patient services" },
];

export const demoFormulary = [
  { code:"MED-DEMO-001", name:"Amoxicillin", strength:"500 mg", form:"Capsule", category:"Antibiotic", protocol:"PM-AM-012", status:"Approved", review:"2026-10-20" },
  { code:"MED-DEMO-002", name:"Ceftriaxone", strength:"1 g", form:"Powder for injection", category:"Antibiotic", protocol:"PM-CE-008", status:"Approved", review:"2026-09-11" },
  { code:"MED-DEMO-003", name:"Paracetamol", strength:"500 mg", form:"Tablet", category:"Analgesic", protocol:"PM-AN-004", status:"Approved", review:"2026-11-04" },
  { code:"MED-DEMO-004", name:"Metformin", strength:"500 mg", form:"Tablet", category:"Antidiabetic", protocol:"PM-AD-015", status:"Under review", review:"2026-08-19" },
  { code:"MED-DEMO-005", name:"Salbutamol", strength:"2 mg", form:"Tablet", category:"Respiratory", protocol:"PM-RS-009", status:"Approved", review:"2026-10-02" },
  { code:"MED-DEMO-006", name:"Omeprazole", strength:"20 mg", form:"Capsule", category:"Gastrointestinal", protocol:"PM-GI-006", status:"Restricted", review:"2026-07-16" },
  { code:"MED-DEMO-007", name:"Insulin glargine", strength:"100 units/mL", form:"Injection", category:"Antidiabetic", protocol:"PM-AD-021", status:"Approved", review:"2026-11-12" },
];

export const demoInventory = [
  { sku:"SUP-DEMO-001", item:"Sterile examination gloves", category:"PPE", location:"Central Supply", unit:"boxes", stock:240, reorder:100, received:60, issued:48 },
  { sku:"SUP-DEMO-002", item:"Surgical masks", category:"PPE", location:"Central Supply", unit:"boxes", stock:82, reorder:100, received:30, issued:44 },
  { sku:"SUP-DEMO-003", item:"IV administration sets", category:"Clinical supplies", location:"Ward Supply · East", unit:"packs", stock:156, reorder:80, received:40, issued:35 },
  { sku:"SUP-DEMO-004", item:"Syringes 5 mL", category:"Clinical supplies", location:"Ward Supply · West", unit:"boxes", stock:64, reorder:75, received:20, issued:39 },
  { sku:"SUP-DEMO-005", item:"Disinfectant solution", category:"Environmental services", location:"EVS Store", unit:"bottles", stock:118, reorder:50, received:36, issued:31 },
  { sku:"SUP-DEMO-006", item:"Patient wristbands", category:"Patient intake", location:"Admissions", unit:"rolls", stock:28, reorder:30, received:10, issued:13 },
  { sku:"EQP-DEMO-001", item:"Portable patient monitor", category:"Equipment", location:"Cardiology · C3", unit:"units", stock:9, reorder:4, received:1, issued:2 },
  { sku:"EQP-DEMO-002", item:"Infusion pump", category:"Equipment", location:"Surgery · S1", unit:"units", stock:14, reorder:6, received:2, issued:3 },
];

export const demoInventoryMovements = [
  { date:"2026-12-05", sku:"SUP-DEMO-001", item:"Sterile examination gloves", movement:"Received", quantity:60, location:"Central Supply" },
  { date:"2026-12-05", sku:"SUP-DEMO-002", item:"Surgical masks", movement:"Issued", quantity:44, location:"Central Supply" },
  { date:"2026-12-04", sku:"SUP-DEMO-004", item:"Syringes 5 mL", movement:"Issued", quantity:39, location:"Ward Supply · West" },
  { date:"2026-12-04", sku:"EQP-DEMO-001", item:"Portable patient monitor", movement:"Received", quantity:1, location:"Cardiology · C3" },
];

export const demoLeaveRequests = [
  { id:"LEAVE-DEMO-001", type:"Vacation leave", dates:"December 18–19, 2026", days:2, status:"Pending manager review" },
  { id:"LEAVE-DEMO-002", type:"Personal leave", dates:"November 12, 2026", days:1, status:"Approved" },
];

export const demoVendors = [
  { id:"VND-DEMO-001", name:"Northstar Medical Supply", category:"Clinical supplies", contact:"M. Ellis", status:"Approved", lastDelivery:"2026-12-05" },
  { id:"VND-DEMO-002", name:"Harbor Clinical Goods", category:"PPE & safety", contact:"J. Quinn", status:"Approved", lastDelivery:"2026-12-04" },
  { id:"VND-DEMO-003", name:"Evergreen Medical Systems", category:"Medical equipment", contact:"A. Blake", status:"Under review", lastDelivery:"2026-11-28" },
];
