// Grades: a score per exam, averages per subject and overall, and GPA conversions.
// Pure functions with no imports, so they can be unit tested: `npm run test:grades`.
//
// An exam's result is stored on the exam: `score` (a number), `outOf` (default 100) and `weight`
// (1 by default; a final can count 2× or 3×). An exam without a score isn't graded yet.

// a missing 'out of' means 100; an 'out of' of 0 can't be graded
const outOfOf = (e) => (e.outOf == null ? 100 : e.outOf);

export const isGraded = (e) => typeof e.score === 'number' && Number.isFinite(e.score) && outOfOf(e) > 0;

// 0–100 (can go above 100 for extra credit)
export const percentOf = (e) => (isGraded(e) ? (e.score / outOfOf(e)) * 100 : null);

const weightOf = (e) => (typeof e.weight === 'number' && e.weight > 0 ? e.weight : 1);

// Weighted average percent of a list of exams, or null when none is graded.
export const average = (exams) => {
  const graded = exams.filter(isGraded);
  const total = graded.reduce((n, e) => n + weightOf(e), 0);
  return total ? graded.reduce((n, e) => n + percentOf(e) * weightOf(e), 0) / total : null;
};

// Per subject: { subjectId, average, count, exams (newest first) }, best average first. Exams without a
// subject are grouped under subjectId null.
export const subjectAverages = (exams) => {
  const by = new Map();
  for (const e of exams.filter(isGraded)) {
    const k = e.subjectId ?? null;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(e);
  }
  return [...by.entries()]
    .map(([subjectId, list]) => ({ subjectId, average: average(list), count: list.length, exams: [...list].sort((a, b) => b.date.localeCompare(a.date)) }))
    .sort((a, b) => b.average - a.average);
};

// Overall: every subject counts the same, however many exams it has. null with nothing graded.
export const overallAverage = (exams) => {
  const subs = subjectAverages(exams);
  return subs.length ? subs.reduce((n, s) => n + s.average, 0) / subs.length : null;
};

// Letter grade on the common US scale
const LETTERS = [
  [93, 'A', 4.0],
  [90, 'A-', 3.7],
  [87, 'B+', 3.3],
  [83, 'B', 3.0],
  [80, 'B-', 2.7],
  [77, 'C+', 2.3],
  [73, 'C', 2.0],
  [70, 'C-', 1.7],
  [67, 'D+', 1.3],
  [63, 'D', 1.0],
  [60, 'D-', 0.7],
  [0, 'F', 0],
];
export const letterOf = (percent) => (LETTERS.find(([min]) => percent >= min) || LETTERS[LETTERS.length - 1])[1];
export const gpa4Of = (percent) => (LETTERS.find(([min]) => percent >= min) || LETTERS[LETTERS.length - 1])[2];
// 10-point CGPA (as used in India): percent / 9.5, capped at 10
export const gpa10Of = (percent) => Math.min(10, Math.max(0, percent / 9.5));

// Overall GPA: the mean of the subjects' GPAs on the chosen scale ('gpa4' | 'gpa10'). null with nothing graded.
export const overallGpa = (exams, scale) => {
  const subs = subjectAverages(exams);
  if (!subs.length) return null;
  const conv = scale === 'gpa10' ? gpa10Of : gpa4Of;
  return subs.reduce((n, s) => n + conv(s.average), 0) / subs.length;
};

// ---- Grading systems ----
// How results are shown: every score is kept as a percentage; a system turns that into the grade a student's
// school uses. bands: [min %, label, points] from the top. main: what the big number is ('percent', 'points' on
// a scale up to max, or 'linear' for a straight 10-point CGPA). estimate: the real boundaries are set for each
// exam paper (GCSE, A-Level, IB), so the grade is only a guide. round: bands on the rounded mark (CBSE).
export const GRADE_SYSTEMS = ['percent', 'us', 'cbse', 'icse', 'cgpa10', 'gcse', 'alevel', 'ib'];
const SYSTEMS = {
  percent: { main: 'percent' },
  us: { main: 'points', max: 4, bands: LETTERS },
  // CBSE (India): A1 91–100 … D 33–40 (the pass mark), E1 21–32, E2 below; CGPA = the mean grade point
  cbse: { main: 'points', max: 10, round: true, bands: [[91, 'A1', 10], [81, 'A2', 9], [71, 'B1', 8], [61, 'B2', 7], [51, 'C1', 6], [41, 'C2', 5], [33, 'D', 4], [21, 'E1', 0], [0, 'E2', 0]] },
  // ICSE / ISC (India): marks as a percentage, 33% to pass
  icse: { main: 'percent', pass: 33 },
  // a university's 10-point CGPA: percent / 9.5
  cgpa10: { main: 'linear', max: 10 },
  // GCSE (England) 9–1, A-Level A*–E, IB 1–7: rough guides from the percentage
  gcse: { main: 'points', max: 9, estimate: true, bands: [[90, '9', 9], [80, '8', 8], [70, '7', 7], [60, '6', 6], [50, '5', 5], [40, '4', 4], [30, '3', 3], [20, '2', 2], [10, '1', 1], [0, 'U', 0]] },
  alevel: { main: 'percent', estimate: true, bands: [[90, 'A*'], [80, 'A'], [70, 'B'], [60, 'C'], [50, 'D'], [40, 'E'], [0, 'U']] },
  ib: { main: 'points', max: 7, estimate: true, bands: [[80, '7', 7], [70, '6', 6], [60, '5', 5], [50, '4', 4], [40, '3', 3], [25, '2', 2], [0, '1', 1]] },
};
export const systemInfo = (id) => SYSTEMS[id] || SYSTEMS.percent;

// The system to use: the one chosen, else the old scale setting (gpa4 → us, gpa10 → cgpa10), else the
// country's usual one (India CBSE, the UK GCSE, the US A–F), else percentages
const BY_REGION = { IN: 'cbse', GB: 'gcse', US: 'us' };
export const gradeSystemFor = (settings, region) => {
  const s = settings || {};
  if (GRADE_SYSTEMS.includes(s.gradeSystem)) return s.gradeSystem;
  if (s.gradeScale === 'gpa4') return 'us';
  if (s.gradeScale === 'gpa10') return 'cgpa10';
  return BY_REGION[region] || 'percent';
};

const bandOf = (id, pct) => {
  const sys = systemInfo(id);
  if (!sys.bands || pct == null) return null;
  const p = sys.round ? Math.round(pct) : pct;
  return sys.bands.find(([min]) => p >= min) || sys.bands[sys.bands.length - 1];
};
// "A1", "7", "A*", "B+"; null where the system has no grades (percent, ICSE, CGPA)
export const gradeOf = (id, pct) => {
  const b = bandOf(id, pct);
  return b ? b[1] : null;
};
// the points a percentage is worth on the system's scale (null for percent systems)
export const pointsOf = (id, pct) => {
  const sys = systemInfo(id);
  if (pct == null) return null;
  if (sys.main === 'linear') return gpa10Of(pct);
  if (sys.main !== 'points') return null;
  return bandOf(id, pct)[2];
};
// Overall on the system's scale: the mean of the subjects' points; null with nothing graded or for percent systems
export const overallPoints = (exams, id) => {
  const subs = subjectAverages(exams);
  if (!subs.length || pointsOf(id, 0) === null) return null;
  return subs.reduce((n, s) => n + pointsOf(id, s.average), 0) / subs.length;
};
// The big number: "84%", "3.3", "8.6"; out: " / 4.0", " / 10", " / 9", " / 7" or ''
export const resultText = (id, pct, points) => {
  const sys = systemInfo(id);
  if (sys.main === 'percent') return `${Math.round(pct)}%`;
  return (points ?? pointsOf(id, pct)).toFixed(1);
};
export const resultOutOf = (id) => {
  const sys = systemInfo(id);
  if (sys.main === 'percent') return '';
  return sys.max === 4 ? ' / 4.0' : ` / ${sys.max}`;
};
// A short line for one result beside its percentage: "B+ · 3.3 / 4.0", "A1 · 10 / 10", "8.8 / 10", "7", "A*";
// '' for percent systems
export const gradeSummary = (id, pct) => {
  if (pct == null) return '';
  const sys = systemInfo(id);
  const grade = gradeOf(id, pct);
  const pts = pointsOf(id, pct);
  // GCSE and IB grades are their points already
  const showPts = pts !== null && !(grade && String(pts) === grade);
  return [grade, showPts ? `${pts.toFixed(1)}${resultOutOf(id)}` : null].filter(Boolean).join(' · ') || (sys.main === 'percent' ? '' : '');
};
// below the pass mark (ICSE 33%, CBSE grade E): for a warning colour; false where there's no pass mark
export const belowPass = (id, pct) => {
  if (pct == null) return false;
  if (id === 'icse') return Math.round(pct) < SYSTEMS.icse.pass;
  if (id === 'cbse') return Math.round(pct) < 33;
  return false;
};

// Past exams that still need a score, most recent first
const NO_SCORE = ['missed', 'excused', 'cancelled'];
export const needsScore = (exams, today) =>
  exams.filter((e) => e.date < today && !isGraded(e) && !NO_SCORE.includes(e.attendance)).sort((a, b) => b.date.localeCompare(a.date));

// Checks the result fields from the exam form (strings as typed). Returns a translation key or null.
// An empty score means "not graded yet" and is fine.
export const validateResult = (scoreText, outOfText) => {
  const s = String(scoreText ?? '').trim();
  if (!s) return null;
  const score = Number(s.replace(',', '.'));
  const outOf = Number(String(outOfText ?? '').trim().replace(',', '.') || 100);
  if (!Number.isFinite(score) || score < 0) return 'grades.errors.score';
  if (!Number.isFinite(outOf) || outOf <= 0) return 'grades.errors.outOf';
  if (score > outOf * 2) return 'grades.errors.tooHigh';
  return null;
};

// A subject's scores over time, oldest first: { points: [{ id, date, pct, title }], change } where change is
// the last score minus the first (percentage points), null with fewer than two. Ties on a day keep their order.
export const gradeTrend = (exams) => {
  const points = exams
    .filter(isGraded)
    .map((e, i) => ({ id: e.id, date: e.date, pct: percentOf(e), title: e.title, i }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.i - b.i)
    .map(({ i, ...p }) => p);
  return { points, change: points.length >= 2 ? points[points.length - 1].pct - points[0].pct : null };
};
