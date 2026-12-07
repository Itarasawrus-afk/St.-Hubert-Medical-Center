const RANGE_MONTHS = {
  weekly: 3,
  monthly: 12,
  "6months": 6,
  "1year": 12,
  "5years": 60,
  "10years": 120,
  all: null,
};

function parseFlowDate(value) {
  if (!value) return null;
  const text = String(value);
  const normalized = /^\d{4}-\d{2}$/.test(text)
    ? `${text}-01`
    : /^\d{4}$/.test(text)
      ? `${text}-01-01`
      : text.slice(0, 10);
  const date = new Date(`${normalized}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function weekStart(date) {
  const result = new Date(date);
  const day = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);
  return result;
}

function formatWeek(date) {
  return `Week of ${date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "2-digit",
  })}`;
}

export function getFlowRangeStart(range, referenceDate = new Date()) {
  const months = RANGE_MONTHS[range];
  if (months == null) return null;
  if (range === "weekly") {
    const start = new Date(referenceDate);
    start.setDate(start.getDate() - 83);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  const start = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
  start.setMonth(start.getMonth() - months + 1);
  return start;
}

export function groupPatientFlow(rows = [], range = "monthly", referenceDate = null) {
  const parsedRows = rows
    .map((row) => ({ ...row, parsedDate: parseFlowDate(row.date) }))
    .filter((row) => row.parsedDate)
    .sort((a, b) => a.parsedDate - b.parsedDate);

  // Historical datasets may end well before today. Anchor "last N" ranges
  // to the newest available record so recent-period selections stay useful.
  const latestAvailableDate = parsedRows.at(-1)?.parsedDate || new Date();
  const rangeAnchor = referenceDate || latestAvailableDate;
  const start = getFlowRangeStart(range, rangeAnchor);
  const validRows = parsedRows.filter(
    (row) => !start || row.parsedDate >= start
  );

  const grouped = new Map();
  for (const row of validRows) {
    const date = row.parsedDate;
    const isWeekly = range === "weekly";
    const bucketDate = isWeekly ? weekStart(date) : new Date(date.getFullYear(), date.getMonth(), 1);
    const key = isWeekly ? bucketDate.toISOString().slice(0, 10) : monthKey(bucketDate);
    const existing = grouped.get(key) || {
      date: isWeekly ? formatWeek(bucketDate) : bucketDate.toLocaleDateString("en-PH", { month: "short", year: "2-digit" }),
      visits: 0,
      distinctPatients: 0,
      hasVisitCount: false,
    };

    if (row.visits !== null && row.visits !== undefined && Number.isFinite(Number(row.visits))) {
      existing.visits += Number(row.visits);
      existing.hasVisitCount = true;
    }
    if (row.distinctPatients !== null && row.distinctPatients !== undefined) {
      existing.distinctPatients += Number(row.distinctPatients) || 0;
    }
    grouped.set(key, existing);
  }

  return [...grouped.values()].map(({ date, visits, hasVisitCount, distinctPatients }) => ({
    date,
    visits: hasVisitCount ? visits : null,
    distinctPatients: distinctPatients || null,
  }));
}
