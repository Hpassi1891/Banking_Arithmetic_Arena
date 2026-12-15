"use strict";
/* ---------- engine: topic registry, levels, question + test building ---------- */
const TOPICS = [
  { id: 'ns', name: 'Number System', g: 'arith', w: 2 }, { id: 'simp', name: 'Simplification', g: 'misc', w: 4 }, { id: 'bod', name: 'BODMAS', g: 'misc', w: 1 },
  { id: 'root', name: 'Square & Cube Roots', g: 'misc', w: 1 }, { id: 'pct', name: 'Percentage', g: 'arith', w: 3 }, { id: 'ratio', name: 'Ratio & Proportion', g: 'arith', w: 2 },
  { id: 'avg', name: 'Average', g: 'arith', w: 2 }, { id: 'age', name: 'Ages', g: 'arith', w: 1 }, { id: 'part', name: 'Partnership', g: 'arith', w: 1 },
  { id: 'pl', name: 'Profit & Loss', g: 'arith', w: 3 }, { id: 'disc', name: 'Discount', g: 'arith', w: 1 }, { id: 'si', name: 'Simple Interest', g: 'arith', w: 2 },
  { id: 'ci', name: 'Compound Interest', g: 'arith', w: 2 }, { id: 'mix', name: 'Mixture & Alligation', g: 'arith', w: 2 }, { id: 'tw', name: 'Time & Work', g: 'arith', w: 3 },
  { id: 'pipe', name: 'Pipes & Cisterns', g: 'arith', w: 1 }, { id: 'tsd', name: 'Time, Speed & Distance', g: 'arith', w: 3 }, { id: 'train', name: 'Trains', g: 'arith', w: 1 },
  { id: 'boat', name: 'Boats & Streams', g: 'arith', w: 1 }, { id: 'mens', name: 'Mensuration (2D & 3D)', g: 'arith', w: 2 }, { id: 'pnc', name: 'Permutation & Combination', g: 'arith', w: 2 },
  { id: 'prob', name: 'Probability', g: 'arith', w: 2 }, { id: 'series', name: 'Number Series (missing / wrong)', g: 'misc', w: 5 }, { id: 'quad', name: 'Quadratic Equations (Qty I vs II)', g: 'misc', w: 5 },
  { id: 'ineq', name: 'Inequality-based Quant', g: 'misc', w: 1 }, { id: 'di-table', name: 'DI – Table', g: 'di', w: 1 }, { id: 'di-bar', name: 'DI – Bar Graph', g: 'di', w: 1 },
  { id: 'di-line', name: 'DI – Line Graph', g: 'di', w: 1 }, { id: 'di-pie', name: 'DI – Pie Chart', g: 'di', w: 1 }, { id: 'di-caselet', name: 'DI – Caselet', g: 'di', w: 1 },
  { id: 'di-mixed', name: 'DI – Mixed (Pie + Table)', g: 'di', w: 1 }, { id: 'di-missing', name: 'DI – Missing Data', g: 'di', w: 1 },
  { id: 'ds', name: 'Data Sufficiency', g: 'misc', w: 2 }, { id: 'qc', name: 'Quantity Comparison', g: 'misc', w: 2 }, { id: 'seqs', name: 'Sequence & Series (AP/GP)', g: 'arith', w: 1 },
  { id: 'lcmhcf', name: 'LCM & HCF', g: 'arith', w: 1 }, { id: 'decfrac', name: 'Decimals & Fractions', g: 'misc', w: 1 }, { id: 'surd', name: 'Surds & Indices', g: 'misc', w: 1 },
  { id: 'lin', name: 'Linear Equations (word problems)', g: 'arith', w: 1 }, { id: 'approx', name: 'Approximation & Approx. Series', g: 'misc', w: 4 }
];
const TOPIC_BY = {}; TOPICS.forEach(t => TOPIC_BY[t.id] = t);
const DIFFS = ['Easy', 'Moderate', 'Hard'];
const EXAM_BY = {}; CONFIG.exams.forEach(e => EXAM_BY[e.id] = e);
const levelOf = (ex, st) => EXAM_BY[ex].stages[st].lv;
function pickDiff(lv) { const pH = clamp((lv - 1) * 0.2 - 0.05, 0, 0.8), pE = clamp(0.75 - (lv - 1) * 0.2, 0, 0.75), r = Math.random(); return r < pE ? 0 : r < pE + (1 - pE - pH) ? 1 : 2; }
const effLevel = (lv, d) => clamp(Math.round(lv + (d - 1) * 0.8), 1, 5);

function finalize(raw, topic, ex, st, d, set) {
  const o = raw.o.map(String), q = { id: '', exam: ex, stage: st, topic, tname: TOPIC_BY[topic].name, diff: d, q: raw.q, o, a: raw.a, s: raw.s || [], t: raw.t || '' };
  if (set) q.set = set; q.id = hash(q.q + '|' + o.join('|') + (set ? JSON.stringify(set).length : '')); return q;
}
function validRaw(r) { if (!r || typeof r.q !== 'string' || !Array.isArray(r.o) || r.o.length < 4 || r.o.length > 5) return false; if (new Set(r.o.map(String)).size !== r.o.length) return false; if (!(r.a >= 0 && r.a < r.o.length)) return false; return !/NaN|undefined|Infinity|null/.test(JSON.stringify([r.q, r.o, r.s, r.t])); }
function genRaw(topic, L) { const fns = GEN[topic]; if (!fns || !fns.length) throw new Error('no gen ' + topic); for (let i = 0; i < 80; i++) { try { const r = pick(fns)(L); if (r && validRaw(r)) return r; } catch (e) { if (typeof ENGINE_DEBUG !== 'undefined') throw e; } } throw new Error('gen failed ' + topic); }
function genDI(topic, L) { for (let i = 0; i < 40; i++) { try { const r = DI_KINDS[topic](L); if (r && r.qs.length >= 4 && r.qs.every(validRaw)) return r; } catch (e) { if (typeof ENGINE_DEBUG !== 'undefined') throw e; } } throw new Error('DI failed ' + topic); }
/* produce `n` questions for one topic (DI topics come in sets of 5; the last set may be truncated) */
function questionsFor(topic, n, ex, st, used) {
  const lv = levelOf(ex, st), out = [];
  if (TOPIC_BY[topic].g === 'di') { while (out.length < n) { const d = pickDiff(lv), r = genDI(topic, effLevel(lv, d)); shuffle(r.qs).slice(0, n - out.length).forEach(x => out.push(finalize(x, topic, ex, st, d, r.set))); } return out; }
  let guard = 0;
  while (out.length < n && guard++ < n * 20) {
    const d = pickDiff(lv), L = effLevel(lv, d), hb = (HB_BY[topic] || []).filter(h => L >= h.lo - 0.01 && L <= h.hi + 0.01 && !(used && used.has(h.hid)));
    let q;
    if (hb.length && Math.random() < CONFIG.handwrittenShare) { const h = pick(hb); used && used.add(h.hid); q = finalize({ q: h.q, o: h.o, a: h.a, s: h.s, t: h.t }, topic, ex, st, h.d); }
    else q = finalize(genRaw(topic, L), topic, ex, st, d);
    if (used && used.has(q.id)) continue; used && used.add(q.id); out.push(q);
  }
  return out;
}
function weightedTopics(group) { const l = TOPICS.filter(t => t.g === group); return l; }
function pickWeighted(list) { const tot = sum(list.map(t => t.w)); let r = Math.random() * tot; for (const t of list) { r -= t.w; if (r <= 0) return t; } return list[0]; }
/* decide how many questions per topic for an exam-pattern test */
function planFor(ex, st, section, n) {
  const pat = EXAM_BY[ex].stages[st], mix = CONFIG.mixes[pat.mix], plan = {}; const add = (t, k) => plan[t] = (plan[t] || 0) + k;
  let nDI = 0, nMisc = 0, nArith = 0;
  if (section === 'di') nDI = n; else if (section === 'misc') nMisc = n; else if (section === 'arith') nArith = n;
  else { nDI = Math.round(n * mix.di / 5) * 5; const rest = n - nDI, share = mix.misc / (mix.misc + mix.arith); nMisc = Math.round(rest * share); nArith = rest - nMisc; }
  const diList = TOPICS.filter(t => t.g === 'di'), kinds = shuffle(diList); let left = nDI, i = 0;
  while (left > 0) { const k = Math.min(5, left); add(kinds[i++ % kinds.length].id, k); left -= k; }
  for (let k = 0; k < nMisc; k++) add(pickWeighted(weightedTopics('misc')).id, 1);
  for (let k = 0; k < nArith; k++) add(pickWeighted(weightedTopics('arith')).id, 1);
  return plan;
}
const GROUP_RANK = { misc: 0, di: 1, arith: 2 };
function buildTest(ex, st, section, n) {
  const plan = planFor(ex, st, section, n), used = new Set(), qs = [];
  Object.keys(plan).sort((a, b) => GROUP_RANK[TOPIC_BY[a].g] - GROUP_RANK[TOPIC_BY[b].g]).forEach(t => questionsFor(t, plan[t], ex, st, used).forEach(q => qs.push(q)));
  return qs;
}
function buildTopic(ex, st, topic, n) { return questionsFor(topic, n, ex, st, new Set()); }
function buildMixed(ex, st, n) { const plan = {}; for (let i = 0; i < n; i++) { const t = pickWeighted(TOPICS.filter(x => x.g !== 'di' || Math.random() < 0.25)).id; plan[t] = (plan[t] || 0) + 1; } const used = new Set(), qs = []; Object.keys(plan).forEach(t => questionsFor(t, plan[t], ex, st, used).forEach(q => qs.push(q))); return shuffle(qs).slice(0, n); }
function buildWeak(ex, st, topics, n) { const used = new Set(), qs = []; const list = topics.length ? topics : TOPICS.map(t => t.id); for (let i = 0; i < n; i++) { const t = list[i % list.length]; if (TOPIC_BY[t].g === 'di') { if (!qs.some(q => q.topic === t)) questionsFor(t, 5, ex, st, used).forEach(q => qs.push(q)); } else questionsFor(t, 1, ex, st, used).forEach(q => qs.push(q)); } return qs.slice(0, Math.max(n, 5)); }
