"use strict";
/* ============================================================
   CONFIG — every tunable number lives here.
   Patterns (questions / minutes) are approximate real-exam values;
   edit freely. `lv` = base difficulty level 1 (easiest) .. 5 (hardest).
   ============================================================ */
const CONFIG = {
  appName: 'Banking Arithmetic Arena',
  storageKey: 'baa.v1',
  dailyGoal: 10,                 // answered questions needed per day to keep the streak
  marksPerQuestion: 1,
  negativeMarking: 0.25,         // marks cut for each wrong answer when negative marking is ON
  negativeDefault: { practice: false, test: true },
  customCountMax: 100,
  practiceCounts: [10, 20, 30],
  milestones: [3, 5, 10, 15, 20, 30, 50],   // in-session correct streak celebrations
  badges: { streak: [7, 30, 100], attempts: [500, 1000, 5000] },
  wrongBankMax: 300,
  flagBankMax: 150,
  sessionsKeep: 60,
  handwrittenShare: 0.3,         // chance of picking a hand-written question when one exists
  // share of a full mock by group: misc (series/quadratic/simplification...), di, arith
  mixes: {
    pre:  { misc: 0.30, di: 0.15, arith: 0.55 },
    main: { misc: 0.20, di: 0.30, arith: 0.50 },
    di:   { misc: 0.10, di: 0.70, arith: 0.20 }
  },
  exams: [
    { id: 'sbic', name: 'SBI Clerk', short: 'SBI Clerk', color: '#1f5fd1', blurb: 'Junior Associates',
      stages: {
        pre:  { label: 'Prelims', lv: 1, n: 35, mins: 20, secName: 'Numerical Ability', mix: 'pre' },
        main: { label: 'Mains', lv: 2, n: 50, mins: 45, secName: 'Quantitative Aptitude', mix: 'main' } } },
    { id: 'sbipo', name: 'SBI PO', short: 'SBI PO', color: '#5b3fc4', blurb: 'Probationary Officer',
      stages: {
        pre:  { label: 'Prelims', lv: 2, n: 35, mins: 20, secName: 'Quantitative Aptitude', mix: 'pre' },
        main: { label: 'Mains', lv: 3, n: 30, mins: 45, secName: 'Data Analysis & Interpretation', mix: 'di' } } },
    { id: 'ibpsc', name: 'IBPS Clerk', short: 'IBPS Clerk', color: '#d4560f', blurb: 'Customer Service Associates',
      stages: {
        pre:  { label: 'Prelims', lv: 1, n: 35, mins: 20, secName: 'Numerical Ability', mix: 'pre' },
        main: { label: 'Mains', lv: 2, n: 50, mins: 45, secName: 'Quantitative Aptitude', mix: 'main' } } },
    { id: 'ibpspo', name: 'IBPS PO', short: 'IBPS PO', color: '#c2255c', blurb: 'Probationary Officer',
      stages: {
        pre:  { label: 'Prelims', lv: 2, n: 35, mins: 20, secName: 'Quantitative Aptitude', mix: 'pre' },
        main: { label: 'Mains', lv: 3, n: 35, mins: 45, secName: 'Data Analysis & Interpretation', mix: 'di' } } },
    { id: 'rrb', name: 'IBPS RRB', short: 'IBPS RRB', color: '#0b7a53', blurb: 'Office Assistant & Officer Scale I',
      stages: {
        pre:  { label: 'Prelims', lv: 2, n: 40, mins: 22, secName: 'Quantitative Aptitude', mix: 'pre' },
        main: { label: 'Mains', lv: 3, n: 40, mins: 45, secName: 'Quantitative Aptitude', mix: 'main' } } },
    { id: 'nabard', name: 'NABARD Grade A/B', short: 'NABARD', color: '#a16207', blurb: 'Assistant Manager',
      stages: {
        pre:  { label: 'Prelims', lv: 3.5, n: 20, mins: 15, secName: 'Numerical Ability', mix: 'pre' },
        main: { label: 'Mains', lv: 4.5, n: 35, mins: 40, secName: 'Quantitative Aptitude (practice)', mix: 'main' } } },
    { id: 'rbi', name: 'RBI Grade B', short: 'RBI Gr B', color: '#8f1d2c', blurb: 'Phase 1 & Phase 2',
      stages: {
        pre:  { label: 'Phase 1', lv: 4, n: 30, mins: 25, secName: 'Quantitative Aptitude', mix: 'pre' },
        main: { label: 'Phase 2', lv: 5, n: 30, mins: 40, secName: 'DI-heavy Quant (practice)', mix: 'di' } } }
  ],
  groups: { arith: 'Arithmetic', misc: 'Simplification, Series & Algebra', di: 'Data Interpretation' },
  groupOrder: ['misc', 'di', 'arith']
};
