// Common exams for each grading system (grades.js), offered as one-tap names when adding an exam: the name, its
// kind (AddExamSheet EXAM_KINDS), the usual total marks and, where it's the same for every paper, the length in
// minutes. Names are proper nouns, so they're the same in every language. Pure.
const BOARD_IN = [
  { title: 'Pre-board exam', kind: 'Exam' },
  { title: 'Half-yearly exam', kind: 'Midterm' },
  { title: 'Annual exam', kind: 'Final' },
  { title: 'Unit test', kind: 'Test' },
  { title: 'JEE Main', kind: 'Exam', outOf: 300, duration: 180 },
  { title: 'NEET', kind: 'Exam', outOf: 720, duration: 200 },
];
export const EXAM_PRESETS = {
  percent: [
    { title: 'Mock exam', kind: 'Exam' },
    { title: 'Midterm exam', kind: 'Midterm' },
    { title: 'Final exam', kind: 'Final' },
    { title: 'SAT', kind: 'Test', outOf: 1600, duration: 135 },
    { title: 'IELTS', kind: 'Test', outOf: 9 },
  ],
  us: [
    { title: 'SAT', kind: 'Test', outOf: 1600, duration: 135 },
    { title: 'PSAT', kind: 'Test', outOf: 1520, duration: 135 },
    { title: 'ACT', kind: 'Test', outOf: 36 },
    { title: 'AP exam', kind: 'Final', outOf: 5 },
    { title: 'Midterm exam', kind: 'Midterm' },
    { title: 'Final exam', kind: 'Final' },
  ],
  cbse: [
    { title: 'CBSE Class 10 board exam', kind: 'Final', outOf: 100, duration: 180 },
    { title: 'CBSE Class 12 board exam', kind: 'Final', outOf: 100, duration: 180 },
    ...BOARD_IN,
  ],
  icse: [
    { title: 'ICSE Class 10 board exam', kind: 'Final', outOf: 100, duration: 120 },
    { title: 'ISC Class 12 board exam', kind: 'Final', outOf: 100, duration: 180 },
    ...BOARD_IN,
  ],
  cgpa10: [
    { title: 'Mid-semester exam', kind: 'Midterm' },
    { title: 'End-semester exam', kind: 'Final', duration: 180 },
    { title: 'Internal assessment', kind: 'Test' },
    { title: 'Practical exam', kind: 'Practical' },
    { title: 'Viva', kind: 'Oral' },
    { title: 'GATE', kind: 'Exam', outOf: 100, duration: 180 },
  ],
  gcse: [
    { title: 'GCSE exam', kind: 'Final' },
    { title: 'GCSE mock exam', kind: 'Exam' },
    { title: 'End-of-topic test', kind: 'Test' },
    { title: 'A-Level exam', kind: 'Final' },
  ],
  alevel: [
    { title: 'A-Level exam', kind: 'Final' },
    { title: 'AS-Level exam', kind: 'Final' },
    { title: 'A-Level mock exam', kind: 'Exam' },
    { title: 'End-of-topic test', kind: 'Test' },
  ],
  ib: [
    { title: 'IB exam: Paper 1', kind: 'Final' },
    { title: 'IB exam: Paper 2', kind: 'Final' },
    { title: 'IB exam: Paper 3', kind: 'Final' },
    { title: 'IB mock exam', kind: 'Exam' },
    { title: 'Internal Assessment (IA)', kind: 'Practical' },
    { title: 'Oral assessment', kind: 'Oral' },
  ],
};
export const presetsFor = (system) => EXAM_PRESETS[system] || EXAM_PRESETS.percent;
