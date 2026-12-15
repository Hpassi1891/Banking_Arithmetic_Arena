"use strict";
/* ---------- persistent state (localStorage inside try/catch; works in memory if storage is blocked) ---------- */
const DEF_STATE = () => ({ v: 1, settings: { theme: 'auto', dailyGoal: CONFIG.dailyGoal, negPractice: CONFIG.negativeDefault.practice, negTest: CONFIG.negativeDefault.test }, agg: { tot: { n: 0, c: 0, w: 0, s: 0, t: 0 }, exam: {}, stage: {}, topic: {}, diff: {} }, days: {}, sessions: [], wrong: {}, flags: {}, badges: {}, last: { exam: 'sbic', stage: 'pre' }, goalHit: '' });
let ST = DEF_STATE(), storageOK = true;
function storageProbe() { try { const k = CONFIG.storageKey + '.probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; } }
function loadState() {
  storageOK = storageProbe();
  if (!storageOK) return DEF_STATE();
  try { const raw = localStorage.getItem(CONFIG.storageKey); if (raw) return mergeState(DEF_STATE(), JSON.parse(raw)); } catch (e) { /* corrupt data → start clean */ }
  return DEF_STATE();
}
function saveState() { if (!storageOK) return false; try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(ST)); return true; } catch (e) { storageOK = false; return false; } }
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
function mergeState(base, o) { if (!isObj(o)) return base; for (const k of Object.keys(base)) if (k in o && typeof o[k] === typeof base[k] && Array.isArray(o[k]) === Array.isArray(base[k])) base[k] = isObj(base[k]) && k !== 'wrong' && k !== 'flags' && k !== 'days' && k !== 'badges' ? Object.assign(base[k], o[k]) : o[k]; return base; }
/* ---------- helpers for dates ---------- */
const pad2 = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const todayKey = () => dkey(new Date());
const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
const parseKey = k => { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
/* ---------- recording ---------- */
function bk(o, k) { return o[k] || (o[k] = { n: 0, c: 0, w: 0, s: 0, t: 0 }); }
function bump(b, res, secs) { b.n++; b[res]++; b.t += secs; }
function record(q, res, secs) { // res: 'c' | 'w' | 's'
  secs = Math.max(0, Math.min(900, Math.round(secs || 0)));
  [ST.agg.tot, bk(ST.agg.exam, q.exam), bk(ST.agg.stage, q.stage), bk(ST.agg.topic, q.topic), bk(ST.agg.diff, String(q.diff)), bk(ST.days, todayKey())].forEach(b => bump(b, res, secs));
  ST.last = { exam: q.exam, stage: q.stage };
  if (res === 'w') { ST.wrong[q.id] = slimQ(q); const ks = Object.keys(ST.wrong); if (ks.length > CONFIG.wrongBankMax) delete ST.wrong[ks[0]]; }
}
const slimQ = q => ({ id: q.id, exam: q.exam, stage: q.stage, topic: q.topic, tname: q.tname, diff: q.diff, q: q.q, o: q.o, a: q.a, s: q.s, t: q.t, set: q.set });
function clearWrong(id) { delete ST.wrong[id]; }
function toggleFlag(q) { if (ST.flags[q.id]) { delete ST.flags[q.id]; return false; } ST.flags[q.id] = slimQ(q); const ks = Object.keys(ST.flags); if (ks.length > CONFIG.flagBankMax) delete ST.flags[ks[0]]; return true; }
/* ---------- streaks & badges ---------- */
const solvedOn = k => { const d = ST.days[k]; return d ? d.c + d.w : 0; };
function streakInfo() {
  const goal = ST.settings.dailyGoal, keys = Object.keys(ST.days).filter(k => solvedOn(k) >= goal).sort(); let best = 0, run = 0, prev = null;
  keys.forEach(k => { const d = parseKey(k); run = prev && dkey(addDays(prev, 1)) === k ? run + 1 : 1; prev = d; if (run > best) best = run; });
  let cur = 0, d = new Date(); if (solvedOn(dkey(d)) < goal) d = addDays(d, -1);
  while (solvedOn(dkey(d)) >= goal) { cur++; d = addDays(d, -1); }
  return { cur, best, today: solvedOn(todayKey()), goal };
}
const BADGES = [
  ...CONFIG.badges.streak.map(n => ({ id: 's' + n, icon: '🔥', name: n + '-day streak', test: (si) => si.best >= n })),
  ...CONFIG.badges.attempts.map(n => ({ id: 'a' + n, icon: n >= 5000 ? '👑' : n >= 1000 ? '🏆' : '🎯', name: n + ' questions', test: (si, tot) => tot >= n }))
];
function checkBadges() { const si = streakInfo(), tot = ST.agg.tot.c + ST.agg.tot.w || 0, fresh = []; BADGES.forEach(b => { if (!ST.badges[b.id] && b.test(si, tot)) { ST.badges[b.id] = Date.now(); fresh.push(b); } }); return fresh; }
/* ---------- import / export ---------- */
const OKHTML = [['&lt;sup&gt;', '<sup>'], ['&lt;/sup&gt;', '</sup>'], ['&lt;br&gt;', '<br>'], ['&lt;b&gt;', '<b>'], ['&lt;/b&gt;', '</b>'], ['&lt;/span&gt;', '</span>'], ['&lt;span class=&quot;ovl&quot;&gt;', '<span class="ovl">']];
function cleanHtml(s) { let t = String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); OKHTML.forEach(p => t = t.split(p[0]).join(p[1])); return t; }
function cleanDeep(v, depth) { depth = depth || 0; if (depth > 8) return null; if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'string') return v.slice(0, 2000); if (Array.isArray(v)) return v.slice(0, 200).map(x => cleanDeep(x, depth + 1)); if (isObj(v)) { const o = {}; Object.keys(v).slice(0, 60).forEach(k => { if (/^[A-Za-z]{1,12}$/.test(k)) o[k] = cleanDeep(v[k], depth + 1); }); return o; } return v === null ? null : (typeof v === 'boolean' ? v : null); }
function cleanQ(q) { if (!isObj(q) || !EXAM_BY[q.exam] || !TOPIC_BY[q.topic] || !Array.isArray(q.o) || q.o.length < 2 || q.o.length > 6 || typeof q.a !== 'number' || q.a < 0 || q.a >= q.o.length) return null;
  const o = { id: String(q.id || hash(String(q.q))).slice(0, 20), exam: q.exam, stage: q.stage === 'main' ? 'main' : 'pre', topic: q.topic, tname: TOPIC_BY[q.topic].name, diff: clamp(+q.diff || 0, 0, 2), q: cleanHtml(q.q), o: q.o.map(cleanHtml), a: q.a | 0, s: Array.isArray(q.s) ? q.s.slice(0, 12).map(cleanHtml) : [], t: cleanHtml(q.t || '') }; if (q.set) o.set = cleanDeep(q.set); return o; }
function exportJSON() { return JSON.stringify({ app: 'banking-arithmetic-arena', version: 1, exported: new Date().toISOString(), data: ST }, null, 1); }
function importJSON(text) {
  let o; try { o = JSON.parse(text); } catch (e) { return { ok: false, msg: 'This is not valid JSON.' }; }
  if (!isObj(o) || o.app !== 'banking-arithmetic-arena' || !isObj(o.data)) return { ok: false, msg: 'This file was not exported from Banking Arithmetic Arena.' };
  const d = o.data, n = DEF_STATE(), num = x => (typeof x === 'number' && isFinite(x) && x >= 0 ? x : 0), cleanB = b => ({ n: num(b && b.n), c: num(b && b.c), w: num(b && b.w), s: num(b && b.s), t: num(b && b.t) });
  if (isObj(d.settings)) { const s = d.settings; n.settings.theme = ['auto', 'light', 'dark'].includes(s.theme) ? s.theme : 'auto'; n.settings.dailyGoal = clamp(Math.round(num(s.dailyGoal)) || CONFIG.dailyGoal, 1, 500); n.settings.negPractice = !!s.negPractice; n.settings.negTest = s.negTest !== false; }
  if (isObj(d.agg)) { n.agg.tot = cleanB(d.agg.tot); for (const k of ['exam', 'stage', 'topic', 'diff']) if (isObj(d.agg[k])) Object.keys(d.agg[k]).slice(0, 80).forEach(id => { const ok = k === 'exam' ? EXAM_BY[id] : k === 'topic' ? TOPIC_BY[id] : k === 'stage' ? (id === 'pre' || id === 'main') : /^[012]$/.test(id); if (ok) n.agg[k][id] = cleanB(d.agg[k][id]); }); }
  if (isObj(d.days)) Object.keys(d.days).slice(0, 4000).forEach(k => { if (/^\d{4}-\d{2}-\d{2}$/.test(k)) n.days[k] = cleanB(d.days[k]); });
  if (Array.isArray(d.sessions)) n.sessions = d.sessions.slice(0, CONFIG.sessionsKeep).filter(isObj).map(s => ({ t: num(s.t), exam: EXAM_BY[s.exam] ? s.exam : 'sbic', stage: s.stage === 'main' ? 'main' : 'pre', mode: String(s.mode || '').slice(0, 12), title: String(s.title || '').slice(0, 80), n: num(s.n), c: num(s.c), w: num(s.w), s: num(s.s), marks: +s.marks || 0, max: num(s.max), acc: num(s.acc), secs: num(s.secs) }));
  for (const k of ['wrong', 'flags']) if (isObj(d[k])) Object.values(d[k]).slice(0, 400).forEach(q => { const c = cleanQ(q); if (c) n[k][c.id] = c; });
  if (isObj(d.badges)) Object.keys(d.badges).forEach(k => { if (BADGES.some(b => b.id === k)) n.badges[k] = num(d.badges[k]) || Date.now(); });
  if (isObj(d.last) && EXAM_BY[d.last.exam]) n.last = { exam: d.last.exam, stage: d.last.stage === 'main' ? 'main' : 'pre' };
  ST = n; saveState(); return { ok: true, msg: 'Progress imported: ' + (n.agg.tot.n || 0) + ' questions across ' + Object.keys(n.days).length + ' days.' };
}
