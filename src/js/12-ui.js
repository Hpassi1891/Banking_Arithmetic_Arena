"use strict";
/* ---------- UI: views, quiz engine, dashboard ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
let VIEW = 'home', SU = null, Q = null, TIMER = null, TOASTT = null, OVER = null, RESETC = false, IMPMSG = '', IMPTXT = null, EXPTXT = '';
const DASH = { heat: 30, tab: 'exam' };
const MODES = [['topic', 'Topic-wise', 'One topic, instant feedback'], ['sect', 'Sectional test', 'Timed · exam pattern'], ['mock', 'Full mock', 'Whole quant section'], ['mixed', 'Mixed practice', 'Random topics'], ['wrong', 'Re-attempt', 'My wrong questions'], ['flag', 'Bookmarks', 'Questions I flagged']];
const STAGE_NAME = { pre: 'Prelims', main: 'Mains' };
const fmtT = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad2(s % 60); };
const examOf = id => EXAM_BY[id], stageOf = (e, s) => EXAM_BY[e].stages[s];
const lvlDots = lv => `<span class="lvl" aria-label="difficulty level ${lv} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(lv) ? 'on' : ''}"></i>`).join('')}</span>`;
const pctS = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';

/* ---------- theme / toast ---------- */
function applyTheme() { const t = ST.settings.theme, dark = t === 'dark' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#0e1815' : '#f4eddc'; }
function toast(msg, pop) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.hidden = false; t.className = 'toast' + (pop ? ' pop' : ''); clearTimeout(TOASTT); TOASTT = setTimeout(() => { t.hidden = true; }, 2600); }

/* ---------- navigation ---------- */
function go(v, noScroll) { VIEW = v; OVER = null; render(); if (!noScroll) window.scrollTo(0, 0); }
function render() {
  const views = { home: viewHome, setup: viewSetup, quiz: viewQuiz, result: viewResult, dash: viewDash, settings: viewSettings };
  APP().innerHTML = views[VIEW]() + (OVER ? overlayHtml() : '');
  document.body.dataset.view = VIEW; document.body.classList.toggle('inquiz', VIEW === 'quiz');
  $$('nav.bnav button').forEach(b => { const on = b.dataset.go === VIEW || (b.dataset.go === 'home' && (VIEW === 'setup' || VIEW === 'result')); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  $('nav.bnav').hidden = VIEW === 'quiz';
  const si = streakInfo(); $('#streakChip').innerHTML = `🔥 ${si.cur}<span class="sr"> day streak</span>`; $('#streakChip').hidden = VIEW === 'quiz';
  if (VIEW === 'quiz' && Q && !Q.done) tickNow();
  if (OVER) { const f = $('.sheet button, .sheet textarea'); f && f.focus({ preventScroll: true }); }
}
const APP = () => document.getElementById('app');

/* ---------- HOME ---------- */
function viewHome() {
  const si = streakInfo(), pct = Math.min(1, si.today / si.goal), C = 2 * Math.PI * 38, last = ST.last, le = examOf(last.exam), ls = stageOf(last.exam, last.stage);
  const nW = Object.keys(ST.wrong).length, nF = Object.keys(ST.flags).length, tot = ST.agg.tot;
  const exams = CONFIG.exams.map(e => `<article class="exam" style="--ex:${e.color}"><h3>${esc(e.name)}</h3><div class="small muted">${esc(e.blurb)}</div><div class="stages">${['pre', 'main'].map(s => { const p = e.stages[s]; return `<button class="stbtn" data-a="setup" data-ex="${e.id}" data-st="${s}"><span>${esc(p.label)}</span><small>${lvlDots(p.lv)} ${p.n}Q · ${p.mins}m</small></button>`; }).join('')}</div></article>`).join('');
  return `${storageOK ? '' : '<div class="banner" role="alert">Browser storage is unavailable, so progress lasts only until you close this page. Use Dashboard → Export to keep a copy.</div>'}
  <section class="hero"><div class="ring" role="img" aria-label="${si.today} of ${si.goal} questions solved today"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="38" fill="none" stroke="var(--line)" stroke-width="9"/><circle cx="46" cy="46" r="38" fill="none" stroke="var(--acc)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}"/></svg><div class="t"><div>${Math.min(si.today, si.goal)}/${si.goal}<small>today</small></div></div></div>
  <div><h1>${si.today >= si.goal ? 'Goal done — keep going!' : 'Practice makes ratios perfect'}</h1><p class="muted" style="margin:4px 0 0">${si.cur ? `🔥 ${si.cur}-day streak · best ${si.best}` : 'Solve ' + si.goal + ' questions today to start a streak.'}${tot.n ? ` · ${tot.c + tot.w} solved so far` : ''}</p></div></section>
  <button class="btn block" data-a="quick" style="background:${le.color};border-color:${le.color};color:#fff">⚡ Quick 10 · ${esc(le.short)} ${esc(ls.label)}</button>
  <div class="grid2" style="margin-top:10px"><button class="btn sec" data-a="redo" data-m="wrong">🔁 Wrong questions (${nW})</button><button class="btn sec" data-a="redo" data-m="flag">🔖 Bookmarks (${nF})</button></div>
  <h2 style="margin:20px 0 10px">Choose your exam</h2><div class="exams">${exams}</div>
  <p class="muted small" style="margin-top:16px">${TOPICS.length} topics · ${HB.length} hand-written questions · ${Object.values(GEN).reduce((a, f) => a + f.length, 0) + Object.keys(DI_KINDS).length} randomised question templates (numbers change every time, so practice never runs dry). Every generated answer is computed in code.</p>`;
}

/* ---------- SETUP ---------- */
function defSU(ex, st) { return { exam: ex, stage: st, mode: 'topic', topic: 'pct', count: 10, custom: false, customN: 15, neg: ST.settings.negPractice, section: 'arith', scope: 'exam' }; }
function secInfo(su) { const p = stageOf(su.exam, su.stage), mix = CONFIG.mixes[p.mix], fr = mix[su.section]; const n = Math.max(5, Math.round(p.n * fr / 5) * (su.section === 'di' ? 5 : 1) || 5); return { n: Math.min(n, p.n), mins: Math.max(3, Math.ceil(p.mins * Math.min(n, p.n) / p.n)) }; }
function poolFor(su) { const src = su.mode === 'flag' ? ST.flags : ST.wrong; return Object.values(src).filter(q => su.scope === 'all' || q.exam === su.exam); }
function setupCount(su) { return su.custom ? clamp(Math.round(+su.customN) || 10, 1, CONFIG.customCountMax) : su.count; }
function viewSetup() {
  const su = SU, e = examOf(su.exam), p = stageOf(su.exam, su.stage), test = su.mode === 'sect' || su.mode === 'mock';
  const modes = MODES.map(m => `<button class="mode" data-a="mode" data-m="${m[0]}" aria-pressed="${su.mode === m[0]}">${m[1]}<small>${m[2]}</small></button>`).join('');
  let body = '';
  const counts = () => `<label class="lab">How many questions?</label><div class="chips">${CONFIG.practiceCounts.map(c => `<button class="cb" data-a="count" data-c="${c}" aria-pressed="${!su.custom && su.count === c}">${c}</button>`).join('')}<button class="cb" data-a="count" data-c="custom" aria-pressed="${su.custom}">Custom</button></div>${su.custom ? `<label class="lab" for="cn">Custom number (1–${CONFIG.customCountMax})</label><input id="cn" type="number" inputmode="numeric" min="1" max="${CONFIG.customCountMax}" value="${su.customN}" data-f="customN">` : ''}`;
  if (su.mode === 'topic') {
    const opts = CONFIG.groupOrder.map(g => `<optgroup label="${esc(CONFIG.groups[g])}">${TOPICS.filter(t => t.g === g).map(t => `<option value="${t.id}" ${su.topic === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`).join('');
    body = `<label class="lab" for="tp">Topic</label><select id="tp" data-f="topic">${opts}</select>${TOPIC_BY[su.topic].g === 'di' ? '<p class="small muted">DI questions come in sets of 5 sharing one chart/table.</p>' : ''}${counts()}`;
  } else if (su.mode === 'mixed') body = `<p class="muted">Random questions from every topic, at the ${esc(e.short)} ${esc(p.label)} level.</p>${counts()}`;
  else if (su.mode === 'sect') {
    const si = secInfo(su);
    body = `<label class="lab">Section</label><div class="chips">${[['arith', 'Arithmetic'], ['misc', 'Series · Quadratic · Simplification'], ['di', 'Data Interpretation']].map(s => `<button class="cb" data-a="section" data-s="${s[0]}" aria-pressed="${su.section === s[0]}">${s[1]}</button>`).join('')}</div><p class="muted">Timed test: <b>${si.n} questions in ${si.mins} min</b> (scaled from the real ${p.n}Q / ${p.mins}-min section).</p>`;
  } else if (su.mode === 'mock') body = `<p class="muted"><b>${esc(p.secName)}</b>: ${p.n} questions in ${p.mins} minutes, mixed like the real paper (series/quadratic/simplification, DI sets and arithmetic).</p>`;
  else { const pool = poolFor(su), total = Object.values(su.mode === 'flag' ? ST.flags : ST.wrong).length;
    body = `<label class="lab">Which questions?</label><div class="chips"><button class="cb" data-a="scope" data-s="exam" aria-pressed="${su.scope === 'exam'}">This exam</button><button class="cb" data-a="scope" data-s="all" aria-pressed="${su.scope === 'all'}">All exams (${total})</button></div><p class="muted">${pool.length ? pool.length + ' question' + (pool.length > 1 ? 's' : '') + ' available.' : (su.mode === 'flag' ? 'Nothing bookmarked yet — tap 🔖 during practice.' : 'No wrong questions saved yet — they appear here after you miss one.')}</p>${pool.length ? counts() : ''}`; }
  const canStart = !(su.mode === 'wrong' || su.mode === 'flag') || poolFor(su).length > 0;
  const negV = CONFIG.negativeMarking;
  return `<div style="--ex:${e.color}"><button class="btn ghost" data-a="home" style="margin-top:12px">← Back</button>
  <div class="card" style="border-left:8px solid ${e.color}"><h2 style="color:${e.color}">${esc(e.name)} · ${esc(p.label)}</h2><div class="small muted">${lvlDots(p.lv)} Difficulty ${p.lv}/5 · pattern ${p.n} Q · ${p.mins} min · ${esc(p.secName)}</div>
  <div class="chips" style="margin-top:10px">${['pre', 'main'].map(s => `<button class="cb" data-a="stage" data-st="${s}" aria-pressed="${su.stage === s}">${esc(e.stages[s].label)}</button>`).join('')}</div></div>
  <div class="modes">${modes}</div>
  <div class="card">${body}<label class="switch"><input type="checkbox" data-f="neg" ${su.neg ? 'checked' : ''}> Negative marking (−${negV} per wrong answer)</label>${test ? '<p class="small muted">In tests, answers and solutions are shown only at the end.</p>' : '<p class="small muted">In practice, you see right/wrong, the solution and the shortcut straight away.</p>'}</div>
  <button class="btn block" data-a="start" ${canStart ? '' : 'disabled'}>${test ? '▶ Start test' : '▶ Start practice'}</button></div>`;
}
function startSession() {
  const su = SU, e = su.exam, st = su.stage, p = stageOf(e, st); let qs = [], title = '', test = false, limit = 0;
  try {
    if (su.mode === 'topic') { qs = buildTopic(e, st, su.topic, setupCount(su)); title = TOPIC_BY[su.topic].name; }
    else if (su.mode === 'mixed') { qs = buildMixed(e, st, setupCount(su)); title = 'Mixed practice'; }
    else if (su.mode === 'sect') { const si = secInfo(su); qs = buildTest(e, st, su.section, si.n); test = true; limit = si.mins * 60; title = 'Sectional · ' + ({ arith: 'Arithmetic', misc: 'Series & Algebra', di: 'DI' })[su.section]; }
    else if (su.mode === 'mock') { qs = buildTest(e, st, 'all', p.n); test = true; limit = p.mins * 60; title = 'Full mock · ' + p.secName; }
    else if (su.mode === 'weak') { qs = buildWeak(e, st, su.weak || [], setupCount(su)); title = 'Weak-topic practice'; }
    else { qs = shuffle(poolFor(su)).slice(0, setupCount(su)); title = su.mode === 'flag' ? 'Bookmarked questions' : 'Re-attempt wrong questions'; }
  } catch (err) { toast('Could not build questions — please try again.'); return; }
  if (!qs.length) { toast('No questions available.'); return; }
  startQuiz({ mode: su.mode, exam: e, stage: st, title, test, qs, limit, neg: su.neg });
}
function startQuiz(o) {
  const n = o.qs.length;
  Q = Object.assign(o, { ans: Array(n).fill(null), rev: Array(n).fill(false), res: Array(n).fill(null), tms: Array(n).fill(0), flag: o.qs.map(q => !!ST.flags[q.id]), visited: Array(n).fill(false), i: 0, t0: Date.now(), qStart: Date.now(), run: 0, best: 0, done: false });
  Q.visited[0] = true; clearInterval(TIMER); TIMER = setInterval(tick, 1000); go('quiz');
}

/* ---------- QUIZ ---------- */
function curElapsed() { return (Date.now() - Q.qStart) / 1000; }
function stopClock() { if (!Q.rev[Q.i]) Q.tms[Q.i] += curElapsed(); Q.qStart = Date.now(); }
function qSecs() { return Q.rev[Q.i] ? Q.tms[Q.i] : Q.tms[Q.i] + curElapsed(); }
function tickNow() { const c = $('#clk'), qc = $('#qclk'); if (!c || !Q) return; const el = (Date.now() - Q.t0) / 1000; if (Q.test) { const left = Math.max(0, Q.limit - el); c.textContent = fmtT(left); c.classList.toggle('low', left <= 60); } else c.textContent = fmtT(el); qc.textContent = fmtT(qSecs()); }
function tick() { if (!Q || Q.done || VIEW !== 'quiz') return; tickNow(); if (Q.test && (Date.now() - Q.t0) / 1000 >= Q.limit) { toast('⏰ Time is up — submitting'); finishQuiz(); } }
function diSetHtml(q) { return q.set ? `<details class="diset" open><summary>📊 Data for this question (tap to hide/show)</summary>${renderSet(q.set)}</details>` : ''; }
const L5 = ['A', 'B', 'C', 'D', 'E'];
function solHtml(q) { return `<div class="sol"><b>Solution</b><ol>${q.s.map(x => `<li>${x}</li>`).join('')}</ol>${q.t ? `<div class="trick">⚡ <b>Shortcut:</b> ${q.t}</div>` : ''}</div>`; }
function viewQuiz() {
  const q = Q.qs[Q.i], n = Q.qs.length, rev = Q.rev[Q.i], ans = Q.ans[Q.i], e = examOf(Q.exam), two = q.o.every(x => x.length < 14);
  const opts = q.o.map((o, i) => { let cls = '', dis = ''; if (rev) { dis = 'disabled'; if (i === q.a) cls = 'right'; else if (i === ans) cls = 'wrong'; } return `<button class="opt ${cls}" data-a="opt" data-i="${i}" aria-pressed="${ans === i}" ${dis}><span class="l">${L5[i]}</span><span>${o}</span></button>`; }).join('');
  let after = '';
  if (rev) { const ok = ans === q.a; after = `<div class="verdict ${ok ? 'ok' : 'no'}" role="status">${ok ? '✔ Correct!' : '✘ Wrong — correct answer is ' + L5[q.a] + '. ' + q.o[q.a]}</div>${solHtml(q)}`; }
  const last = Q.i === n - 1, flagged = Q.flag[Q.i];
  const flagBtn = `<button class="btn sec" data-a="flag" aria-pressed="${flagged}" aria-label="${flagged ? 'Remove bookmark' : 'Bookmark this question'}">${flagged ? '🔖 Saved' : '🔖 Flag'}</button>`;
  const foot = Q.test
    ? `<div class="foot"><div class="wrap" style="flex-wrap:wrap"><button class="btn sec" data-a="prev" ${Q.i === 0 ? 'disabled' : ''}>← Prev</button><button class="btn sec" data-a="clear">Clear</button>${flagBtn}<button class="btn" data-a="next" ${last ? 'disabled' : ''}>Next →</button><button class="btn ghost" data-a="pal">▦ Review</button><button class="btn bad" data-a="submit">Submit</button></div></div>`
    : `<div class="foot"><div class="wrap">${rev ? flagBtn + `<button class="btn" data-a="next">${last ? 'Finish ✓' : 'Next →'}</button>` : `<button class="btn sec" data-a="skip">Skip ⏭</button>${flagBtn}`}</div></div>`;
  return `<div style="--ex:${e.color}"><div class="qbar"><button class="iconbtn" data-a="exit" aria-label="Leave session">✕</button><div class="grow"><div class="small muted">${esc(Q.title)}</div><b>Question ${Q.i + 1} / ${n}</b>${Q.run >= 2 && !Q.test ? ` <span class="small">🔥 ${Q.run} in a row</span>` : ''}</div><span class="clock" id="qclk" title="Time on this question" aria-label="Time on this question">0:00</span><span class="clock" id="clk" aria-label="${Q.test ? 'Time left' : 'Time elapsed'}">0:00</span></div>
  <div class="prog" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${Q.i + 1}"><i style="width:${(Q.i + 1) / n * 100}%"></i></div>
  <div class="qcard"><div class="tags"><span class="tag">${esc(q.tname)}</span><span class="tag d${q.diff}">${DIFFS[q.diff]}</span>${Q.test ? '' : `<span class="tag">${esc(examOf(q.exam).short)} ${STAGE_NAME[q.stage]}</span>`}</div>${diSetHtml(q)}<div class="qtext">${q.q}</div><div class="opts ${two ? 'two' : ''}" role="group" aria-label="Answer options">${opts}</div>${after}</div></div>${foot}`;
}
function milestoneMsg(r) { return CONFIG.milestones.includes(r) ? (r >= 20 ? '🏆' : r >= 10 ? '🚀' : '🔥') + ' ' + r + ' correct in a row!' : null; }
function afterRecord() {
  const si = streakInfo();
  if (si.today >= si.goal && ST.goalHit !== todayKey()) { ST.goalHit = todayKey(); setTimeout(() => toast('🎉 Daily goal reached! Streak: ' + si.cur + (si.cur === 1 ? ' day' : ' days'), true), 400); }
  checkBadges().forEach(b => setTimeout(() => toast('🏅 Badge unlocked: ' + b.name, true), 1500));
  saveState();
}
function choose(i) {
  const q = Q.qs[Q.i];
  if (Q.test) { Q.ans[Q.i] = Q.ans[Q.i] === i ? null : i; render(); return; }
  if (Q.rev[Q.i]) return;
  Q.tms[Q.i] += curElapsed(); Q.qStart = Date.now(); Q.ans[Q.i] = i; Q.rev[Q.i] = true;
  const ok = i === q.a; Q.res[Q.i] = ok ? 'c' : 'w'; record(q, Q.res[Q.i], Q.tms[Q.i]);
  if (ok) { Q.run++; Q.best = Math.max(Q.best, Q.run); if (Q.mode === 'wrong') clearWrong(q.id); const m = milestoneMsg(Q.run); if (m) toast(m, true); } else Q.run = 0;
  afterRecord(); render();
}
function goQ(i) { stopClock(); Q.i = i; Q.visited[i] = true; Q.qStart = Date.now(); OVER = null; render(); window.scrollTo(0, 0); }
function nextQ() { if (Q.i < Q.qs.length - 1) goQ(Q.i + 1); else if (!Q.test) finishQuiz(); }
function skipQ() { const q = Q.qs[Q.i]; if (!Q.rev[Q.i]) { Q.tms[Q.i] += curElapsed(); Q.rev[Q.i] = false; Q.res[Q.i] = 's'; record(q, 's', Q.tms[Q.i]); Q.run = 0; afterRecord(); } if (Q.i < Q.qs.length - 1) goQ(Q.i + 1); else finishQuiz(); }
function finishQuiz() {
  if (!Q || Q.done) return; stopClock(); clearInterval(TIMER); Q.done = true;
  if (Q.test) Q.qs.forEach((q, i) => { const r = Q.ans[i] === null ? 's' : Q.ans[i] === q.a ? 'c' : 'w'; Q.res[i] = r; record(q, r, Q.tms[i]); });
  let c = 0, w = 0, s = 0; Q.res.forEach(r => { if (r === 'c') c++; else if (r === 'w') w++; else if (r === 's') s++; });
  const seen = c + w + s, neg = Q.neg ? CONFIG.negativeMarking : 0, marks = c * CONFIG.marksPerQuestion - w * neg, max = (Q.test ? Q.qs.length : seen) * CONFIG.marksPerQuestion, secs = Math.min((Date.now() - Q.t0) / 1000, Q.test ? Q.limit : 1e9);
  Q.sum = { c, w, s, seen, marks, max, acc: c + w ? Math.round(c / (c + w) * 100) : 0, secs, neg };
  if (seen) { ST.sessions.unshift({ t: Date.now(), exam: Q.exam, stage: Q.stage, mode: Q.mode, title: Q.title, n: seen, c, w, s, marks, max, acc: Q.sum.acc, secs: Math.round(secs) }); ST.sessions.length = Math.min(ST.sessions.length, CONFIG.sessionsKeep); }
  afterRecord(); go('result');
}

/* ---------- RESULT ---------- */
function viewResult() {
  const S = Q.sum, e = examOf(Q.exam), byT = {};
  Q.qs.forEach((q, i) => { const r = Q.res[i]; if (!r) return; const b = byT[q.tname] || (byT[q.tname] = { c: 0, w: 0, s: 0 }); b[r]++; });
  const rows = Object.keys(byT).map(k => `<tr><td>${esc(k)}</td><td>${byT[k].c}</td><td>${byT[k].w}</td><td>${byT[k].s}</td><td>${pctS(byT[k].c, byT[k].c + byT[k].w)}</td></tr>`).join('');
  const wrongN = Q.res.filter(r => r === 'w' || r === 's').length;
  const filt = Q.filter || 'all';
  const list = Q.qs.map((q, i) => ({ q, i, r: Q.res[i] })).filter(x => filt === 'all' || (filt === 'wrong' && x.r === 'w') || (filt === 'skip' && (x.r === 's' || x.r === null)) || (filt === 'flag' && Q.flag[x.i])).map(x => {
    const icon = x.r === 'c' ? '<span class="ok">✔</span>' : x.r === 'w' ? '<span class="no">✘</span>' : '<span class="muted">⏭</span>', your = Q.ans[x.i] === null ? 'Not answered' : L5[Q.ans[x.i]] + '. ' + x.q.o[Q.ans[x.i]];
    return `<details class="rv"><summary>${icon}<span><b>Q${x.i + 1}.</b> <span class="small muted">${esc(x.q.tname)} · ${DIFFS[x.q.diff]} · ${fmtT(Q.tms[x.i])}</span></span></summary><div class="b">${diSetHtml(x.q)}<div class="qtext">${x.q.q}</div><p>Your answer: <b>${your}</b><br>Correct: <b class="ok">${L5[x.q.a]}. ${x.q.o[x.q.a]}</b></p>${solHtml(x.q)}</div></details>`; }).join('');
  return `<div style="--ex:${e.color}"><div class="card" style="border-top:6px solid ${e.color};text-align:center"><div class="muted">${esc(e.short)} · ${esc(Q.title)}</div><h1 style="font-size:2.4rem;margin:6px 0" class="pill">${fmt(S.marks, 2)} <span class="muted" style="font-size:1.2rem">/ ${fmt(S.max, 0)}</span></h1><div class="muted">${S.neg ? `Negative marking −${S.neg} per wrong answer applied` : 'No negative marking'}</div>
  <div class="grid3" style="margin-top:14px"><div class="tile"><b class="ok">${S.c}</b><span>Correct</span></div><div class="tile"><b class="no">${S.w}</b><span>Wrong</span></div><div class="tile"><b>${S.s}</b><span>Skipped</span></div><div class="tile"><b>${S.acc}%</b><span>Accuracy</span></div><div class="tile"><b>${fmtT(S.secs)}</b><span>Time</span></div><div class="tile"><b>${S.seen ? fmtT(S.secs / S.seen) : '–'}</b><span>Avg / question</span></div></div>
  ${Q.best >= 3 ? `<p class="small">🔥 Best run: ${Q.best} correct in a row</p>` : ''}</div>
  <div class="row"><button class="btn" data-a="retry" ${wrongN ? '' : 'disabled'}>🔁 Retry ${wrongN} missed</button><button class="btn sec" data-a="setup" data-ex="${Q.exam}" data-st="${Q.stage}">New session</button><button class="btn ghost" data-a="home">Home</button></div>
  <div class="card"><h2>By topic</h2><div class="tw"><table class="rep"><thead><tr><th>Topic</th><th>✔</th><th>✘</th><th>Skip</th><th>Acc</th></tr></thead><tbody>${rows}</tbody></table></div></div>
  <div class="card"><h2>Review answers</h2><div class="chips" style="margin-bottom:8px">${[['all', 'All'], ['wrong', 'Wrong'], ['skip', 'Skipped'], ['flag', 'Flagged']].map(f => `<button class="cb" data-a="filter" data-f="${f[0]}" aria-pressed="${filt === f[0]}">${f[1]}</button>`).join('')}</div>${list || '<p class="muted">Nothing here.</p>'}</div></div>`;
}

/* ---------- OVERLAYS ---------- */
function overlayHtml() {
  if (OVER === 'pal') { const n = Q.qs.length; return `<div class="overlay" data-a="closeov"><div class="sheet" role="dialog" aria-modal="true" aria-label="Question palette"><h2>Question palette</h2><p class="small muted">Filled = answered · gold ring = flagged · outlined = current</p><div class="pal">${Q.qs.map((q, i) => `<button class="pn ${Q.ans[i] !== null ? 'ans' : ''} ${Q.flag[i] ? 'flag' : ''} ${i === Q.i ? 'cur' : ''}" data-a="goto" data-i="${i}" aria-label="Question ${i + 1}${Q.ans[i] !== null ? ', answered' : ''}${Q.flag[i] ? ', flagged' : ''}">${i + 1}</button>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn bad" data-a="submit">Submit test</button><button class="btn sec" data-a="closeov">Back to test</button></div></div></div>`; }
  if (OVER === 'submit') { const n = Q.qs.length, a = Q.ans.filter(x => x !== null).length, f = Q.flag.filter(Boolean).length; return `<div class="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-label="Confirm submit"><h2>Submit this test?</h2><p>Answered <b>${a}</b> of ${n} · Not answered <b>${n - a}</b> · Flagged <b>${f}</b><br>Time left: <b>${fmtT(Math.max(0, Q.limit - (Date.now() - Q.t0) / 1000))}</b></p><div class="row"><button class="btn bad" data-a="confirmSubmit">Yes, submit</button><button class="btn sec" data-a="closeov">Keep working</button></div></div></div>`; }
  if (OVER === 'exit') return `<div class="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-label="Leave session"><h2>Leave this session?</h2><p>${Q.test ? 'Your test will be submitted now with the answers you have given.' : 'Questions you already answered are saved. Unanswered ones are dropped.'}</p><div class="row"><button class="btn bad" data-a="confirmExit">${Q.test ? 'Submit & leave' : 'Leave'}</button><button class="btn sec" data-a="closeov">Stay</button></div></div></div>`;
  return '';
}

/* ---------- DASHBOARD ---------- */
function bRow(name, b) { const ans = b.c + b.w; return `<tr><td>${esc(name)}</td><td>${ans}</td><td class="ok">${b.c}</td><td class="no">${b.w}</td><td>${b.s}</td><td><div class="bar" title="${pctS(b.c, ans)}"><i style="width:${ans ? b.c / ans * 100 : 0}%"></i></div></td><td>${pctS(b.c, ans)}</td><td>${b.n ? Math.round(b.t / b.n) + 's' : '–'}</td></tr>`; }
function topicRanks() { const l = Object.keys(ST.agg.topic).map(k => ({ k, name: TOPIC_BY[k] ? TOPIC_BY[k].name : k, ans: ST.agg.topic[k].c + ST.agg.topic[k].w, acc: (ST.agg.topic[k].c + ST.agg.topic[k].w) ? ST.agg.topic[k].c / (ST.agg.topic[k].c + ST.agg.topic[k].w) * 100 : 0 })).filter(r => r.ans >= 5 && TOPIC_BY[r.k]).sort((a, b) => b.acc - a.acc); const m = Math.min(3, Math.floor(l.length / 2)); return { all: l, strong: l.slice(0, m), weak: l.slice(l.length - m).reverse() }; }
function viewDash() {
  const t = ST.agg.tot, ans = t.c + t.w, si = streakInfo(), rk = topicRanks();
  const tiles = `<div class="grid3"><div class="tile"><b>${ans}</b><span>Attempted</span></div><div class="tile"><b class="ok">${t.c}</b><span>Correct</span></div><div class="tile"><b class="no">${t.w}</b><span>Wrong</span></div><div class="tile"><b>${t.s}</b><span>Skipped</span></div><div class="tile"><b>${pctS(t.c, ans)}</b><span>Accuracy</span></div><div class="tile"><b>${t.n ? Math.round(t.t / t.n) + 's' : '–'}</b><span>Avg time / Q</span></div></div>`;
  // heatmap
  const days = DASH.heat, today = new Date(), start = addDays(today, -(days - 1)), pre = start.getDay(), goal = si.goal; let cells = '<i class="e"></i>'.repeat(pre);
  for (let i = 0; i < days; i++) { const d = addDays(start, i), k = dkey(d), v = solvedOn(k), lvl = v === 0 ? 0 : v < goal / 2 ? 1 : v < goal ? 2 : v < goal * 2 ? 3 : 4; cells += `<i class="${lvl ? 'h' + lvl : ''}" title="${k}: ${v} solved" aria-label="${k}: ${v} solved"></i>`; }
  // charts
  const lab = [], att = [], accD = [], accL = []; for (let i = 29; i >= 0; i--) { const d = addDays(today, -i), k = dkey(d), b = ST.days[k]; const l = d.getDate() + '/' + (d.getMonth() + 1); lab.push(l); att.push(b ? b.c + b.w : 0); if (b && b.c + b.w > 0) { accD.push(Math.round(b.c / (b.c + b.w) * 100)); accL.push(l); } }
  const tabs = [['exam', 'Exam'], ['stage', 'Stage'], ['topic', 'Topic'], ['diff', 'Difficulty']];
  const tabRows = { exam: Object.keys(ST.agg.exam).filter(k => EXAM_BY[k]).map(k => bRow(EXAM_BY[k].name, ST.agg.exam[k])), stage: Object.keys(ST.agg.stage).map(k => bRow(k === 'main' ? 'Mains / Phase 2' : 'Prelims / Phase 1', ST.agg.stage[k])), topic: Object.keys(ST.agg.topic).filter(k => TOPIC_BY[k]).sort().map(k => bRow(TOPIC_BY[k].name, ST.agg.topic[k])), diff: Object.keys(ST.agg.diff).sort().map(k => bRow(DIFFS[+k] || k, ST.agg.diff[k])) }[DASH.tab].join('');
  const sess = ST.sessions.slice(0, 8).map(s => `<div class="sess"><div><b>${esc(EXAM_BY[s.exam] ? EXAM_BY[s.exam].short : s.exam)}</b> · ${esc(s.title)}<div class="small muted">${new Date(s.t).toLocaleDateString()} · ${fmtT(s.secs)}</div></div><div style="text-align:right"><span class="pill">${fmt(s.marks, 2)}/${fmt(s.max, 0)}</span><div class="small muted">${s.acc}% acc</div></div></div>`).join('');
  const li = a => a.length ? '<ul>' + a.map(r => `<li>${esc(r.name)} <b>${Math.round(r.acc)}%</b></li>`).join('') + '</ul>' : '<p class="small muted">Answer 5+ questions in at least 2 topics.</p>';
  return `<h1 style="margin:16px 0 4px">Dashboard</h1>${storageOK ? '' : '<div class="banner">Storage unavailable — data is kept only for this visit. Export to save it.</div>'}
  <div class="card">${tiles}${ans === 0 ? '<p class="muted">Solve a few questions and your numbers appear here.</p>' : ''}</div>
  <div class="card"><h2>🔥 Streak</h2><div class="grid3"><div class="tile"><b>${si.cur}</b><span>Current</span></div><div class="tile"><b>${si.best}</b><span>Best</span></div><div class="tile"><b>${si.today}/${si.goal}</b><span>Today</span></div></div>
  <div class="chips" style="margin:12px 0 8px"><button class="cb" data-a="heat" data-d="30" aria-pressed="${DASH.heat === 30}">30 days</button><button class="cb" data-a="heat" data-d="90" aria-pressed="${DASH.heat === 90}">90 days</button></div><div class="heat" role="img" aria-label="Activity heat map for the last ${days} days">${cells}</div><p class="small muted">Darker = more questions solved. Goal: ${goal}/day.</p>
  <div class="badges" style="margin-top:12px">${BADGES.map(b => `<div class="badge ${ST.badges[b.id] ? 'on' : ''}"><b>${b.icon}</b><span>${b.name}</span></div>`).join('')}</div></div>
  <div class="card"><h2>Accuracy over time (last 30 days)</h2>${accD.length >= 2 ? svgLines(accL, [{ name: 'Accuracy %', vals: accD }], { max: 100, h: 190, label: 'Accuracy over time' }) : '<p class="muted">Practice on 2 or more days to see your trend.</p>'}</div>
  <div class="card"><h2>Questions per day (last 30 days)</h2>${att.some(x => x) ? svgBars(lab, [{ name: 'Questions', vals: att }], { noVal: true, h: 180, label: 'Questions attempted per day' }) : '<p class="muted">No activity yet.</p>'}</div>
  <div class="card"><h2>Topic-wise accuracy</h2>${rk.all.length ? svgHBars(rk.all.slice().sort((a, b) => a.acc - b.acc).map(r => ({ label: r.name, v: r.acc })), { label: 'Topic accuracy' }) : '<p class="muted">Needs 5+ answered questions per topic.</p>'}</div>
  <div class="card"><h2>Strongest & weakest</h2><div class="sw"><div><b class="ok">💪 Strongest 3</b>${li(rk.strong)}</div><div><b class="no">🎯 Weakest 3</b>${li(rk.weak)}</div></div><button class="btn block" style="margin-top:12px" data-a="weak" ${rk.weak.length ? '' : 'disabled'}>Practice weak topics</button></div>
  <div class="card"><h2>Breakdown</h2><div class="chips" style="margin-bottom:10px">${tabs.map(x => `<button class="cb" data-a="tab" data-t="${x[0]}" aria-pressed="${DASH.tab === x[0]}">${x[1]}</button>`).join('')}</div><div class="tw"><table class="rep"><thead><tr><th>Name</th><th>Done</th><th>✔</th><th>✘</th><th>Skip</th><th>Acc</th><th>%</th><th>Avg</th></tr></thead><tbody>${tabRows || '<tr><td colspan="8" class="muted">No data yet</td></tr>'}</tbody></table></div></div>
  <div class="card"><h2>Recent sessions</h2>${sess || '<p class="muted">No sessions yet.</p>'}</div>
  <div class="card"><h2>Move your progress</h2><p class="small muted">Export a JSON backup and import it on another device.</p><div class="row"><button class="btn" data-a="export">⬇ Export JSON</button><button class="btn sec" data-a="impToggle">⬆ Import JSON</button></div>${EXPTXT ? `<label class="lab" for="expt">If the download did not start, copy this text:</label><textarea id="expt" readonly>${esc(EXPTXT)}</textarea>` : ''}
  ${IMPTXT !== null ? `<label class="lab" for="impf">Choose a backup file</label><input id="impf" type="file" accept="application/json,.json" data-f="impfile"><label class="lab" for="impt">…or paste the JSON here</label><textarea id="impt" data-f="imptxt">${esc(IMPTXT)}</textarea><button class="btn" data-a="impGo" style="margin-top:8px">Replace my data with this backup</button>` : ''}${IMPMSG ? `<p role="status"><b>${esc(IMPMSG)}</b></p>` : ''}</div>`;
}

/* ---------- SETTINGS ---------- */
function viewSettings() {
  const s = ST.settings;
  return `<h1 style="margin:16px 0 4px">Settings</h1>
  <div class="card"><h2>Appearance</h2><div class="chips">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(x => `<button class="cb" data-a="theme" data-t="${x[0]}" aria-pressed="${s.theme === x[0]}">${x[1]}</button>`).join('')}</div></div>
  <div class="card"><h2>Daily goal</h2><p class="small muted">Questions to answer each day to keep your streak.</p><div class="row"><button class="iconbtn" data-a="goal" data-d="-1" aria-label="Decrease goal">−</button><b class="pill" style="font-size:1.4rem;min-width:50px;text-align:center" id="goalv">${s.dailyGoal}</b><button class="iconbtn" data-a="goal" data-d="1" aria-label="Increase goal">+</button><button class="cb" data-a="goal" data-d="5">+5</button></div></div>
  <div class="card"><h2>Negative marking defaults</h2><label class="switch"><input type="checkbox" data-f="negP" ${s.negPractice ? 'checked' : ''}> Practice sessions (−${CONFIG.negativeMarking})</label><label class="switch"><input type="checkbox" data-f="negT" ${s.negTest ? 'checked' : ''}> Tests & mocks (−${CONFIG.negativeMarking})</label></div>
  <div class="card"><h2>About your data</h2><p class="small muted">${storageOK ? 'Progress is saved in this browser (localStorage). Nothing is sent anywhere.' : 'Storage is blocked, so nothing is saved after you close the page.'} Marks, timers and negative marking can be edited in the CONFIG object at the top of the file's script.</p>
  ${RESETC ? `<div class="banner" role="alertdialog"><b>Erase all progress, streaks, bookmarks and wrong-question history?</b> This cannot be undone.<div class="row" style="margin-top:8px"><button class="btn bad" data-a="resetYes">Yes, erase everything</button><button class="btn sec" data-a="resetNo">Cancel</button></div></div>` : '<button class="btn bad" data-a="resetAsk">Reset data…</button>'}</div>`;
}

/* ---------- actions ---------- */
function setSetup(ex, st) { SU = defSU(ex, st); SU.neg = ST.settings.negPractice; go('setup'); }
function setMode(m) { SU.mode = m; SU.neg = (m === 'sect' || m === 'mock') ? ST.settings.negTest : ST.settings.negPractice; render(); }
function exportNow() {
  EXPTXT = exportJSON();
  try { const b = new Blob([EXPTXT], { type: 'application/json' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'banking-arena-progress-' + todayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('Backup downloaded'); } catch (e) { toast('Copy the text shown below'); }
  render();
}
const ACT = {
  home: () => go('home'), quick: () => { SU = defSU(ST.last.exam, ST.last.stage); SU.mode = 'mixed'; SU.count = 10; SU.neg = ST.settings.negPractice; startSession(); },
  setup: d => setSetup(d.ex, d.st), stage: d => { SU.stage = d.st; render(); }, mode: d => setMode(d.m), section: d => { SU.section = d.s; render(); }, scope: d => { SU.scope = d.s; render(); },
  count: d => { if (d.c === 'custom') SU.custom = true; else { SU.custom = false; SU.count = +d.c; } render(); },
  start: startSession, redo: d => { SU = defSU(ST.last.exam, ST.last.stage); SU.mode = d.m; SU.scope = 'all'; go('setup'); },
  opt: d => choose(+d.i), next: nextQ, prev: () => Q.i > 0 && goQ(Q.i - 1), skip: skipQ, clear: () => { Q.ans[Q.i] = null; render(); },
  flag: () => { const q = Q.qs[Q.i], on = toggleFlag(q); Q.flag[Q.i] = on; saveState(); toast(on ? '🔖 Bookmarked' : 'Bookmark removed'); render(); },
  pal: () => { OVER = 'pal'; render(); }, goto: d => goQ(+d.i), submit: () => { OVER = 'submit'; render(); }, confirmSubmit: () => { OVER = null; finishQuiz(); }, closeov: () => { OVER = null; render(); },
  exit: () => { OVER = 'exit'; render(); }, confirmExit: () => { OVER = null; if (Q.test || Q.res.some(r => r)) finishQuiz(); else { clearInterval(TIMER); Q.done = true; go('home'); } },
  retry: () => { const keep = Q.qs.filter((q, i) => Q.res[i] === 'w' || Q.res[i] === 's'); startQuiz({ mode: 'wrong', exam: Q.exam, stage: Q.stage, title: 'Retry missed questions', test: false, qs: keep, limit: 0, neg: Q.neg }); },
  filter: d => { Q.filter = d.f; render(); }, dash: () => go('dash'), heat: d => { DASH.heat = +d.d; render(); }, tab: d => { DASH.tab = d.t; render(); },
  weak: () => { const rk = topicRanks(); SU = defSU(ST.last.exam, ST.last.stage); SU.mode = 'weak'; SU.weak = rk.weak.map(r => r.k); SU.count = 15; SU.custom = false; SU.neg = ST.settings.negPractice; startSession(); },
  export: exportNow, impToggle: () => { IMPTXT = IMPTXT === null ? '' : null; IMPMSG = ''; render(); },
  impGo: () => { const r = importJSON(IMPTXT || ''); IMPMSG = r.msg; if (r.ok) { IMPTXT = null; applyTheme(); } render(); },
  theme: d => { ST.settings.theme = d.t; saveState(); applyTheme(); render(); }, goal: d => { ST.settings.dailyGoal = clamp(ST.settings.dailyGoal + (+d.d), 1, 500); saveState(); render(); },
  resetAsk: () => { RESETC = true; render(); }, resetNo: () => { RESETC = false; render(); },
  resetYes: () => { const keep = ST.settings.theme; ST = DEF_STATE(); ST.settings.theme = keep; saveState(); RESETC = false; EXPTXT = ''; IMPMSG = ''; toast('All data erased'); render(); }
};
function onClick(ev) { const el = ev.target.closest('[data-a]'); if (!el || (el.classList.contains('overlay') && ev.target !== el)) return; const f = ACT[el.dataset.a]; if (f) f(el.dataset); }
function onChange(ev) {
  const el = ev.target, f = el.dataset.f; if (!f) return;
  if (f === 'topic') { SU.topic = el.value; render(); }
  else if (f === 'customN') { SU.customN = el.value; }
  else if (f === 'neg') { SU.neg = el.checked; }
  else if (f === 'negP') { ST.settings.negPractice = el.checked; saveState(); }
  else if (f === 'negT') { ST.settings.negTest = el.checked; saveState(); }
  else if (f === 'imptxt') { IMPTXT = el.value; }
  else if (f === 'impfile' && el.files && el.files[0]) { const rd = new FileReader(); rd.onload = () => { IMPTXT = String(rd.result).slice(0, 8e6); render(); }; rd.readAsText(el.files[0]); }
}
function onKey(ev) {
  if (VIEW !== 'quiz' || !Q || Q.done || OVER || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
  const k = ev.key.toLowerCase(), q = Q.qs[Q.i], idx = 'abcde'.indexOf(k), num = '12345'.indexOf(k);
  if ((idx >= 0 && idx < q.o.length) || (num >= 0 && num < q.o.length)) { choose(idx >= 0 ? idx : num); ev.preventDefault(); }
  else if (k === 'arrowright' || k === 'n' || k === 'enter') { if (Q.test || Q.rev[Q.i]) nextQ(); }
  else if (k === 'arrowleft' || k === 'p') { if (Q.test && Q.i > 0) goQ(Q.i - 1); }
}
