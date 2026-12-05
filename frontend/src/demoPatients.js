export const DEMO_PATIENT_LABEL = "Academic demo · fictional patient records";

const genderLabels = ["Male", "Female", "Other"];

function demoVisit(id, admission, exit, type, room) {
  return {
    VISIT_ID: `DEMO-V${id}`,
    VIS_EN: admission,
    VIS_EX: exit,
    VTYPE_DES: type,
    VSTAT_DES: exit ? "Completed" : "Ongoing",
    ROM_ID: room,
  };
}

const patientRecords = [
  {
    id: "001",
    firstName: "Mira",
    middleName: "Vale",
    lastName: "Fenwick",
    genderCode: 1,
    dateOfBirth: "1982-06-14",
    maritalStatus: "Married",
    visits: [
      demoVisit("002", "2025-03-21", "2025-03-21", "Outpatient", null),
      demoVisit("001", "2025-03-02", "2025-03-05", "Inpatient", "DEMO-201"),
    ],
    summary: {
      eligible_completed_visits: 2,
      visits_followed_by_30d_subsequent_visit: 1,
      pct_visits_followed_by_30d_subsequent_visit: 50,
    },
  },
  {
    id: "002",
    firstName: "Dario",
    lastName: "Lark",
    genderCode: 0,
    dateOfBirth: "1965-11-08",
    maritalStatus: "Unmarried",
    visits: [demoVisit("003", "2025-02-12", "2025-02-12", "Outpatient", null)],
    summary: {
      eligible_completed_visits: 1,
      visits_followed_by_30d_subsequent_visit: 0,
      pct_visits_followed_by_30d_subsequent_visit: 0,
    },
  },
  {
    id: "003",
    firstName: "Neri",
    lastName: "Sable",
    genderCode: 2,
    dateOfBirth: "2000-05-26",
    visits: [demoVisit("004", "2025-04-08", null, "Inpatient", "DEMO-304")],
  },
  {
    id: "004",
    firstName: "Petra",
    lastName: "Quill",
    genderCode: 1,
    dateOfBirth: "1975-03-19",
    maritalStatus: "Unmarried",
  },
  {
    id: "005",
    firstName: "Tomas",
    lastName: "Alder",
    genderCode: 0,
    dateOfBirth: "1988-08-25",
    maritalStatus: "Married",
  },
  {
    id: "006",
    firstName: "Amara",
    lastName: "Reed",
    genderCode: 1,
    dateOfBirth: "1996-01-17",
  },
  {
    id: "007",
    firstName: "Elio",
    lastName: "Briar",
    genderCode: 0,
    dateOfBirth: "1991-07-30",
    inactive: true,
  },
  {
    id: "008",
    firstName: "Sela",
    lastName: "Finch",
    genderCode: 1,
    dateOfBirth: "1958-12-03",
    inactive: true,
  },
].map((fixture) => ({
  patient: {
    PAT_ID: `DEMO-P${fixture.id}`,
    F_NAME: fixture.firstName,
    M_NAME: fixture.middleName,
    L_NAME: fixture.lastName,
    GEN_CD: fixture.genderCode,
    GEN_DES: genderLabels[fixture.genderCode],
    DT_BRT: fixture.dateOfBirth,
    EM_ADD: `demo-p${fixture.id}@sthubert.invalid`,
    MAR_ST: fixture.maritalStatus,
    IS_ACTIVE: fixture.inactive ? 0 : 1,
  },
  visits: fixture.visits || [],
  subsequent_visit_summary: fixture.summary,
}));

export function getDemoPatient(patientId) {
  return patientRecords.find(({ patient }) => patient.PAT_ID === patientId);
}

function fullName(patient) {
  return [patient.F_NAME, patient.M_NAME, patient.L_NAME].filter(Boolean).join(" ");
}

const sortFields = {
  patient_id: (patient) => patient.PAT_ID,
  name: fullName,
  date_of_birth: (patient) => patient.DT_BRT,
};

export function getDemoDirectory(search, page, pageSize, filters) {
  const query = search.trim().toLowerCase().replace(/\s+/g, " ");
  const sortValue = sortFields[filters.sortBy];
  const direction = filters.sortOrder === "desc" ? -1 : 1;

  const matches = patientRecords
    .map(({ patient }) => patient)
    .filter((patient) => {
      const status = patient.IS_ACTIVE ? "active" : "inactive";
      return (
        (filters.status === "all" || filters.status === status) &&
        (!filters.gender || filters.gender === patient.GEN_DES) &&
        [patient.PAT_ID, fullName(patient)].some((value) => value.toLowerCase().includes(query))
      );
    })
    .sort((a, b) =>
      direction * sortValue(a).localeCompare(sortValue(b)) ||
      a.PAT_ID.localeCompare(b.PAT_ID)
    );

  const offset = (page - 1) * pageSize;
  return {
    data: matches.slice(offset, offset + pageSize),
    pagination: {
      total_pages: Math.ceil(matches.length / pageSize),
      total_records: matches.length,
    },
  };
}
