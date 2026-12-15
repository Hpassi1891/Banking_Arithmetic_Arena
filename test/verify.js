// Node harness: loads the DOM-free parts and stress-tests every generator.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'src', 'js');
const files = ['01-config', '02-util', '03-gen-a', '04-gen-b', '05-gen-c', '06-gen-d', '07-gen-di', '08-charts', '09-bank', '10-engine'];
let src = files.map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n');
src += '\nglobalThis.__x={TOPICS,GEN,DI_KINDS,HB,pickDiff,effLevel,finalize,validRaw,levelOf,buildTest,buildTopic,buildMixed,questionsFor,renderSet,CONFIG,EXAM_BY};';
const ctx = { console, Math, globalThis: null }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext('var ENGINE_DEBUG=1;', ctx);
vm.runInContext(src, ctx, { filename: 'bundle.js' });
const X = ctx.__x;
const N0 = +process.argv[2] || 150;
let fail = 0, total = 0; const errs = {};
function check(raw, label) {
  total++; const bad = m => { fail++; errs[label + ': ' + m] = (errs[label + ': ' + m] || 0) + 1; };
  if (!raw) return bad('null');
  if (!X.validRaw(raw)) return bad('invalid structure/options ' + JSON.stringify(raw).slice(0, 160));
  if (!raw.s || !raw.s.length) bad('no solution'); if (!raw.t) bad('no trick');
}
// every generator function, every level, many draws
for (const t of X.TOPICS) {
  if (t.g === 'di') {
    for (let L = 1; L <= 5; L++) for (let i = 0; i < N0 / 5; i++) {
      try { const r = X.DI_KINDS[t.id](L); if (r.qs.length < 4) { fail++; errs[t.id + ': only ' + r.qs.length + ' qs'] = 1; } r.qs.forEach(q => check(q, t.id)); if (!X.renderSet(r.set)) { fail++; errs[t.id + " render"] = 1; } } catch (e) { fail++; errs[t.id + ' threw ' + e.message] = (errs[t.id + ' threw ' + e.message] || 0) + 1; }
    }
    continue;
  }
  const fns = X.GEN[t.id]; if (!fns) { fail++; errs['missing gen ' + t.id] = 1; continue; }
  fns.forEach((fn, fi) => { if (typeof fn !== 'function') { fail++; errs[t.id + '[' + fi + '] not a function'] = 1; return; }
    let ok = 0;
    for (let L = 1; L <= 5; L++) for (let i = 0; i < N0 / 5; i++) { try { const r = fn(L); if (r) { ok++; check(r, t.id + '[' + fi + ']'); } } catch (e) { fail++; const k = t.id + '[' + fi + '] threw ' + e.message.slice(0, 80); errs[k] = (errs[k] || 0) + 1; } }
    if (ok < N0 * 0.03) { fail++; errs[t.id + '[' + fi + '] succeeds too rarely: ' + ok + '/' + N0] = 1; }
  });
}
// hand-written bank numeric verification
for (const h of X.HB) { const raw = { q: h.q, o: h.o, a: h.a, s: h.s, t: h.t }; check(raw, 'HB ' + h.hid); if (h.v !== null) { const val = parseFloat(String(h.o[h.a]).replace(/−/g, '-').replace(/[^0-9.\-]/g, '')); if (Math.abs(val - h.v) > 1e-9) { fail++; errs['HB ' + h.hid + ' answer mismatch ' + h.o[h.a] + ' vs ' + h.v] = 1; } } }
// end-to-end builders
for (const e of X.CONFIG.exams) for (const st of ['pre', 'main']) {
  const p = e.stages[st]; try { const qs = X.buildTest(e.id, st, 'all', p.n); if (qs.length !== p.n) { fail++; errs['buildTest size ' + e.id + st + ' ' + qs.length + '/' + p.n] = 1; } } catch (er) { fail++; errs['buildTest ' + e.id + st + ' ' + er.message] = 1; }
}
for (const t of X.TOPICS) for (const n of [10, 7]) { try { const qs = X.buildTopic('rbi', 'main', t.id, n); if (qs.length !== n) { fail++; errs['buildTopic ' + t.id + ' ' + qs.length + '/' + n] = 1; } } catch (er) { fail++; errs['buildTopic ' + t.id + ' ' + er.message] = 1; } }
const distinct = new Set(); for (let i = 0; i < 300; i++) X.buildTopic('sbic', 'pre', 'pct', 1).forEach(q => distinct.add(q.id));
console.log('checked', total, 'generated items; hand-written:', X.HB.length, '; distinct pct questions in 300 draws:', distinct.size);
const keys = Object.keys(errs); if (keys.length) { keys.slice(0, 40).forEach(k => console.log('FAIL', errs[k] + '×', k)); console.log('failures:', fail); process.exit(1); } else console.log('ALL OK');
