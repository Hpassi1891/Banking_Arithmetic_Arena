"use strict";
/* ---------- random + math helpers (DOM-free so they can be tested in Node) ---------- */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const lcm = (a, b) => a / gcd(a, b) * b;
const fact = n => n < 2 ? 1 : n * fact(n - 1);
const nCr = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); };
const nPr = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
const sum = a => a.reduce((x, y) => x + y, 0);
function ASSERT(c, m) { if (!c) throw new Error('ASSERT ' + (m || '')); }
function decs(x) { const s = String(Math.round(x * 1000) / 1000); const i = s.indexOf('.'); return i < 0 ? 0 : Math.min(2, s.length - i - 1); }
function fmt(n, dp) {
  if (dp === undefined) dp = 2;
  const p = Math.pow(10, dp); let s = (Math.round(n * p) / p).toFixed(dp);
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
}
function fmtG(n, dp) { // Indian digit grouping
  const s = fmt(n, dp === undefined ? 2 : dp), neg = s[0] === '-', b = neg ? s.slice(1) : s, p = b.split('.');
  let i = p[0], out = i.length > 3 ? i.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + i.slice(-3) : i;
  return (neg ? '-' : '') + out + (p[1] ? '.' + p[1] : '');
}
const rs = n => '₹' + fmtG(n, 2);
const sup = (a, b) => a + '<sup>' + b + '</sup>';
function nice(x, u) { const k = Math.pow(10, Math.floor(Math.log10(Math.max(x, 1e-9)))), m = x / k; const v = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * k; return Math.max(u, Math.round(v / u) * u); }

/* ---------- option builders. Each returns {o:[strings], a:correctIndex} ---------- */
function N(ans, L, c) { // numeric options, sorted ascending
  c = c || {}; const dp = c.dp !== undefined ? c.dp : decs(ans), u = Math.pow(10, -dp), n = c.n || (L <= 1 ? 4 : 5); if (c.lo === undefined && ans > 0 && !c.neg) c = Object.assign({}, c, { lo: u });
  const f = v => (c.pre || '') + (c.g ? fmtG(v, dp) : fmt(v, dp)) + (c.suf || '');
  let strict = true;
  const ok = v => isFinite(v) && (c.neg || ans < 0 || v >= 0) && (!strict || ((c.lo === undefined || v >= c.lo) && (c.hi === undefined || v <= c.hi)));
  const rnd = v => Math.round(v / u) * u;
  const seen = new Set([f(ans)]), vals = [ans];
  const add = v => { v = rnd(v); if (vals.length >= n || !ok(v)) return; const k = f(v); if (seen.has(k)) return; seen.add(k); vals.push(v); };
  shuffle(c.w || []).slice(0, 2).forEach(add);
  const step = nice(Math.max(Math.abs(ans), u * 5) * 0.08, u);
  const ms = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, 8, -7];
  shuffle(ms).forEach(m => add(ans + m * step));
  if (vals.length < n) { strict = false; shuffle(ms).forEach(m => add(ans + m * step)); }
  let g = 0; while (vals.length < n && g++ < 300) add(ans + R(-40, 40) * u * Math.max(1, Math.round(step / u)));
  vals.sort((x, y) => x - y);
  return { o: vals.map(f), a: vals.indexOf(ans) };
}
function T(ans, wr, L, c) { // text options (shuffled unless keep)
  c = c || {}; const n = c.n || (L <= 1 ? 4 : 5), seen = new Set([ans]), o = [ans];
  shuffle(wr).forEach(w => { if (o.length < n && !seen.has(w)) { seen.add(w); o.push(w); } });
  const s = c.keep ? o : shuffle(o); return { o: s, a: s.indexOf(ans) };
}
function FIX(list, idx) { return { o: list.slice(), a: idx }; }
function Rt(a, b, L, extra) { // ratio options "a : b"
  const g = gcd(a, b); a /= g; b /= g;
  const s = (x, y) => { const h = gcd(x, y); return (x / h) + ' : ' + (y / h); };
  const cand = [[b, a], [a + 1, b], [a, b + 1], [a + b, b], [a, a + b], [a + 2, b + 1], [a * 2, b + 1], [a + 1, b + 2], [a - 1, b], [a, b - 1], [a + 3, b], [a, b + 3]].filter(p => p[0] > 0 && p[1] > 0).map(p => s(p[0], p[1]));
  return T(s(a, b), (extra || []).concat(cand), L);
}
function Fr(n, d, L) { // fraction options
  const g = gcd(n, d); n /= g; d /= g;
  const s = (x, y) => { if (x <= 0) return '0'; const h = gcd(x, y); x /= h; y /= h; return y === 1 ? String(x) : x + '/' + y; };
  const cand = [[n + 1, d], [n, d + 1], [n - 1, d], [n + 1, d + 1], [d - n, d], [n, d - 1], [n + 2, d], [n, d + 2], [n * 2, d], [n, d * 2]].filter(p => p[0] > 0 && p[1] > 0 && !(p[0] === p[1] && n !== d)).map(p => s(p[0], p[1]));
  return T(s(n, d), cand, L);
}
const fracStr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; };
/* exact fraction arithmetic [num, den] */
const FA = {
  add: (a, b) => { const d = lcm(a[1], b[1]), n = a[0] * d / a[1] + b[0] * d / b[1], g = gcd(n, d) || 1; return [n / g, d / g]; },
  sub: (a, b) => FA.add(a, [-b[0], b[1]]),
  mul: (a, b) => { const n = a[0] * b[0], d = a[1] * b[1], g = gcd(n, d) || 1; return [n / g, d / g]; },
  div: (a, b) => FA.mul(a, [b[1], b[0]]),
  val: a => a[0] / a[1]
};
function hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th', 'th'][n % 10]);
