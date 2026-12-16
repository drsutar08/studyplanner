// Unit tests for grades and GPA. Pure logic, no browser: `npm run test:grades`
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'grades-'));
fs.writeFileSync(path.join(tmp, 'grades.mjs'), fs.readFileSync(new URL('../src/grades.js', import.meta.url), 'utf8'));
const { isGraded, percentOf, average, subjectAverages, overallAverage, letterOf, gpa4Of, gpa10Of, overallGpa, needsScore, validateResult, gradeTrend, GRADE_SYSTEMS, gradeSystemFor, gradeOf, pointsOf, overallPoints, resultText, resultOutOf, gradeSummary, belowPass } = await import(
  pathToFileURL(path.join(tmp, 'grades.mjs')).href
);

let pass = 0;
const test = (name, fn) => {
  try {
    fn();
    pass += 1;
    console.log('  PASS', name);
  } catch (e) {
    console.log('  FAIL', name, '\n      ', e.message.split('\n')[0]);
    process.exitCode = 1;
  }
};
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);

const ex = (o) => ({ id: Math.random().toString(36), title: 'x', subjectId: 'math', date: '2026-10-01', ...o });
const exams = [
  ex({ score: 45, outOf: 50 }), // 90%
  ex({ score: 70, outOf: 100, weight: 2, date: '2026-10-20' }), // 70% counted twice
  ex({ subjectId: 'bio', score: 80 }), // 80% (out of 100 by default)
  ex({ subjectId: 'bio' }), // not graded
];

test('an exam is graded once it has a score; percent uses "out of" (default 100)', () => {
  assert.equal(isGraded(exams[3]), false);
  assert.equal(percentOf(exams[0]), 90);
  assert.equal(percentOf(exams[2]), 80);
  assert.equal(percentOf(exams[3]), null);
  assert.equal(isGraded(ex({ score: 5, outOf: 0 })), false);
});

test('a weighted average counts a 2× exam twice', () => {
  near(average(exams.filter((e) => e.subjectId === 'math')), (90 + 70 * 2) / 3);
  assert.equal(average([exams[3]]), null);
});

test('per-subject averages, best first, with counts and newest exam first', () => {
  const s = subjectAverages(exams);
  assert.deepEqual(s.map((x) => [x.subjectId, Math.round(x.average), x.count]), [['bio', 80, 1], ['math', 77, 2]]);
  assert.equal(s[1].exams[0].date, '2026-10-20');
});

test('overall: every subject counts the same', () => {
  near(overallAverage(exams), (80 + (90 + 140) / 3) / 2);
  assert.equal(overallAverage([exams[3]]), null);
});

test('letter grades and GPA scales', () => {
  assert.deepEqual([95, 91, 88, 84, 81, 78, 74, 71, 68, 64, 61, 40].map(letterOf), ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F']);
  assert.equal(gpa4Of(93), 4.0);
  assert.equal(gpa4Of(85), 3.0);
  near(gpa10Of(76), 8);
  assert.equal(gpa10Of(100), 10);
  near(overallGpa(exams, 'gpa4'), (gpa4Of(80) + gpa4Of((90 + 140) / 3)) / 2);
  assert.equal(overallGpa([], 'gpa10'), null);
});

test('past exams without a score are listed as needing one, newest first', () => {
  const list = needsScore([ex({ date: '2026-10-05' }), ex({ date: '2026-10-25' }), ex({ date: '2026-11-05' }), ex({ date: '2026-10-10', score: 50 })], '2026-10-30');
  assert.deepEqual(list.map((e) => e.date), ['2026-10-25', '2026-10-05']);
});

test('an exam marked missed, excused or cancelled no longer needs a score; one marked sat still does', () => {
  const list = needsScore(
    [
      ex({ date: '2026-10-05', attendance: 'missed' }),
      ex({ date: '2026-10-06', attendance: 'excused' }),
      ex({ date: '2026-10-07', attendance: 'cancelled' }),
      ex({ date: '2026-10-08', attendance: 'attended' }),
    ],
    '2026-10-30'
  );
  assert.deepEqual(list.map((e) => e.date), ['2026-10-08']);
});

test('result fields: blank is fine, bad numbers are not', () => {
  assert.equal(validateResult('', ''), null);
  assert.equal(validateResult('42', '50'), null);
  assert.equal(validateResult('8,5', '10'), null); // decimal comma
  assert.equal(validateResult('abc', ''), 'grades.errors.score');
  assert.equal(validateResult('-1', ''), 'grades.errors.score');
  assert.equal(validateResult('5', '0'), 'grades.errors.outOf');
  assert.equal(validateResult('500', '100'), 'grades.errors.tooHigh');
});

test('grade trend: scores oldest first and the change from first to last', () => {
  const tr = gradeTrend([
    { id: 'c', date: '2026-10-20', score: 18, outOf: 20 },
    { id: 'a', date: '2026-09-01', score: 60, outOf: 100 },
    { id: 'x', date: '2026-09-15' },
    { id: 'b', date: '2026-10-01', score: 35, outOf: 50 },
  ]);
  assert.deepEqual(tr.points.map((p) => [p.id, Math.round(p.pct)]), [['a', 60], ['b', 70], ['c', 90]]);
  assert.equal(Math.round(tr.change), 30);
  assert.equal(gradeTrend([{ id: 'a', date: '2026-09-01', score: 5, outOf: 10 }]).change, null);
  assert.deepEqual(gradeTrend([]), { points: [], change: null });
});

test('grading system: chosen, else the old scale, else the country', () => {
  assert.equal(gradeSystemFor({ gradeSystem: 'ib' }, 'IN'), 'ib');
  assert.equal(gradeSystemFor({ gradeScale: 'gpa4' }, 'IN'), 'us');
  assert.equal(gradeSystemFor({ gradeScale: 'gpa10' }, 'GB'), 'cgpa10');
  assert.equal(gradeSystemFor({ gradeScale: 'percent' }, 'IN'), 'cbse');
  assert.equal(gradeSystemFor({}, 'GB'), 'gcse');
  assert.equal(gradeSystemFor({}, 'US'), 'us');
  assert.equal(gradeSystemFor({}, 'FR'), 'percent');
  assert.equal(gradeSystemFor({ gradeSystem: 'nope' }, null), 'percent');
  assert.equal(GRADE_SYSTEMS.length, 8);
});
test('CBSE grades on the rounded mark, with grade points', () => {
  assert.deepEqual([95, 90.6, 90.4, 81, 75, 61, 55, 41, 33, 32.4, 20].map((p) => gradeOf('cbse', p)), ['A1', 'A1', 'A2', 'A2', 'B1', 'B2', 'C1', 'C2', 'D', 'E1', 'E2']);
  assert.deepEqual([95, 85, 33, 25].map((p) => pointsOf('cbse', p)), [10, 9, 4, 0]);
  assert.equal(belowPass('cbse', 32.4), true);
  assert.equal(belowPass('cbse', 33), false);
});
test('ICSE: percentages and a 33% pass mark, no grades', () => {
  assert.equal(gradeOf('icse', 88), null);
  assert.equal(resultText('icse', 88.4), '88%');
  assert.equal(belowPass('icse', 32), true);
  assert.equal(gradeSummary('icse', 70), '');
});
test('GCSE, A-Level and IB grades from the percentage', () => {
  assert.deepEqual([95, 72, 41, 5].map((p) => gradeOf('gcse', p)), ['9', '7', '4', 'U']);
  assert.deepEqual([92, 85, 61, 39].map((p) => gradeOf('alevel', p)), ['A*', 'A', 'C', 'U']);
  assert.deepEqual([85, 65, 30, 10].map((p) => gradeOf('ib', p)), ['7', '5', '2', '1']);
  assert.equal(gradeSummary('gcse', 72), '7');
  assert.equal(resultOutOf('ib'), ' / 7');
});
test('US letters and a 10-point CGPA keep their old values', () => {
  assert.equal(gradeOf('us', 88), letterOf(88));
  assert.equal(pointsOf('us', 88), gpa4Of(88));
  assert.equal(pointsOf('cgpa10', 85.5), gpa10Of(85.5));
  assert.equal(gradeSummary('us', 88), 'B+ · 3.3 / 4.0');
  assert.equal(gradeSummary('cgpa10', 85.5), '9.0 / 10');
  assert.equal(resultOutOf('us'), ' / 4.0');
});
test('overall points: the mean of the subjects, null for percent systems', () => {
  const exams = [
    { id: 'a', subjectId: 'm', date: '2026-09-01', score: 95, outOf: 100 },
    { id: 'b', subjectId: 'p', date: '2026-09-02', score: 75, outOf: 100 },
  ];
  assert.equal(overallPoints(exams, 'cbse'), 9); // A1 10 and B1 8
  assert.equal(resultText('cbse', overallAverage(exams), overallPoints(exams, 'cbse')), '9.0');
  assert.equal(overallPoints(exams, 'percent'), null);
  assert.equal(overallPoints([], 'cbse'), null);
});

console.log(`\n${pass} passed`);
