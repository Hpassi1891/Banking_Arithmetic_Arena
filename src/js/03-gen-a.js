"use strict";
/* ---------- procedural generators, part A. Each gen: L(1..5) => {q,o,a,s:[steps],t:trick} or null to retry ---------- */
const GEN = {};
const ud = (b, e) => { const x = b % 10, k = e % 4 || 4; let r = 1; for (let i = 0; i < k; i++) r = r * x % 10; return r; };

GEN.ns = [
  L => { const m = pick([7, 9, 11, 13, 17, 19]), a = R(2, 6 + L * 2), b = R(20, 60 + L * 30); if (gcd(a, m) !== 1) return null;
    let r = 1; for (let i = 0; i < b; i++) r = r * a % m;
    const seq = [a % m]; for (;;) { const x = seq[seq.length - 1] * a % m; if (x === seq[0]) break; seq.push(x); }
    const c = seq.length; ASSERT(seq[(b - 1) % c] === r, 'cycle');
    return { q: `What is the remainder when ${sup(a, b)} is divided by ${m}?`, ...N(r, L, { dp: 0, lo: 0, hi: m - 1 }),
      s: [`Powers of ${a} (mod ${m}) repeat: ${seq.join(', ')} → cycle length ${c}.`, `${b} ÷ ${c} leaves remainder ${b % c}, so take position ${b % c || c} of the cycle.`, `Remainder = ${r}.`],
      t: 'Cycle (chakra) nikalo, phir power ko cycle length se divide karke bacha hua position dekho.' }; },
  L => { const a = R(2, 9) + 10 * R(0, 4), b = R(12, 150 + L * 100), c = R(3, 9), d = R(10, 90 + L * 20);
    const r1 = ud(a, b), r2 = ud(c, d), r = L >= 3 ? r1 * r2 % 10 : r1;
    const q = L >= 3 ? `Find the unit digit of (${sup(a, b)} × ${sup(c, d)}).` : `Find the unit digit of ${sup(a, b)}.`;
    return { q, ...N(r, L, { dp: 0, lo: 0, hi: 9 }), s: [`Unit digit repeats in a cycle of 4 in the exponent: use (exponent ÷ 4) remainder (0 → 4).`, `${a % 10}^${b % 4 || 4} ends in ${r1}` + (L >= 3 ? `; ${c}^${d % 4 || 4} ends in ${r2}; product ends in ${r}.` : '.')], t: 'Sirf unit digit lo; power ko 4 se divide karo (remainder 0 ho to 4 lo).' }; },
  L => { const n = R(1000, 9000 + L * 900), m = R(12, 40 + L * 12), k = (m - n % m) % m; if (!k) return null;
    return { q: `What is the least number to be added to ${n} so that the sum is exactly divisible by ${m}?`, ...N(k, L, { dp: 0, lo: 0, w: [n % m] }), s: [`${n} ÷ ${m} → remainder ${n % m}.`, `Number to add = ${m} − ${n % m} = ${k}.`], t: 'Divisor − remainder = jo add karna hai.' }; },
  L => { const d = R(3, 4 + (L > 3 ? 1 : 0)), k = R(12, 98), top = Math.pow(10, d) - 1, ans = Math.floor(top / k) * k;
    return { q: `What is the largest ${d}-digit number exactly divisible by ${k}?`, ...N(ans, L, { dp: 0, w: [top - top % k + k, top] }), s: [`Largest ${d}-digit number = ${top}.`, `${top} ÷ ${k} → remainder ${top % k}.`, `Required = ${top} − ${top % k} = ${ans}.`], t: 'Sabse bada number − (us se divide karne par bacha remainder).' }; },
  L => { const ps = shuffle([2, 3, 5, 7, 11]).slice(0, L < 3 ? 2 : 3).sort((a, b) => a - b), es = ps.map(() => R(1, 4)), cnt = es.reduce((x, e) => x * (e + 1), 1);
    const txt = ps.map((p, i) => es[i] > 1 ? sup(p, es[i]) : p).join(' × ');
    return { q: `How many positive divisors does ${txt} have?`, ...N(cnt, L, { dp: 0, lo: 1 }), s: [`Number of divisors = (e₁+1)(e₂+1)… where eᵢ are the powers of the prime factors.`, es.map(e => `(${e}+1)`).join(' × ') + ` = ${cnt}.`], t: 'Har power me 1 jodo aur sab ko multiply karo.' }; },
  L => { const lo = R(50, 400), hi = lo + R(200, 900), k = R(3, 19), cnt = Math.floor(hi / k) - Math.floor((lo - 1) / k);
    return { q: `How many numbers from ${lo} to ${hi} (both inclusive) are divisible by ${k}?`, ...N(cnt, L, { dp: 0, lo: 0, w: [Math.floor((hi - lo) / k)] }), s: [`Multiples of ${k} up to ${hi}: ⌊${hi}/${k}⌋ = ${Math.floor(hi / k)}.`, `Multiples of ${k} below ${lo}: ⌊${lo - 1}/${k}⌋ = ${Math.floor((lo - 1) / k)}.`, `Difference = ${cnt}.`], t: '⌊last/k⌋ − ⌊(first−1)/k⌋.' }; },
  L => { const n = R(10, 40 + L * 10), ty = R(0, L >= 3 ? 3 : 2);
    const [name, ans, f] = ty === 0 ? ['natural numbers', n * (n + 1) / 2, 'n(n+1)/2'] : ty === 1 ? ['odd numbers', n * n, 'n²'] : ty === 2 ? ['even numbers', n * (n + 1), 'n(n+1)'] : ['squares of natural numbers (1² + 2² + … )', n * (n + 1) * (2 * n + 1) / 6, 'n(n+1)(2n+1)/6'];
    return { q: `What is the sum of the first ${n} ${name}?`, ...N(ans, L, { dp: 0, g: 1 }), s: [`Formula: ${f}, with n = ${n}.`, `Sum = ${ans}.`], t: 'Formula yaad rakho: odd → n², even → n(n+1).' }; }
];

GEN.simp = [
  L => { const A = 80 * R(2, 10 + L * 3), B = 80 * R(2, 10 + L * 3), p = pick([15, 25, 35, 40, 45, 60, 75]), q = pick([12.5, 20, 30, 45, 55, 65]), c = R(10, 40 + L * 5), d = R(2, 9 + L);
    const a = p * A / 100, b = q * B / 100, ans = a + b - c * d; if (!isInt(a) || !isInt(b) || ans <= 0) return null;
    return { q: `${p}% of ${A} + ${q}% of ${B} − ${c} × ${d} = ?`, ...N(ans, L, { dp: 0 }), s: [`${p}% of ${A} = ${a}; ${q}% of ${B} = ${b}.`, `${c} × ${d} = ${c * d}.`, `${a} + ${b} − ${c * d} = ${ans}.`], t: 'Pehle % aur multiplication, phir +/−.' }; },
  L => { const dn = pick([[2, 3], [3, 4], [4, 5], [5, 6], [3, 8], [4, 7]]), d1 = dn[0], d2 = dn[1], n1 = R(1, d1 - 1), n2 = R(1, d2 - 1), X = d1 * R(8, 30 + L * 6), Y = d2 * R(6, 25 + L * 6), z = R(10, 90);
    const a = n1 * X / d1, b = n2 * Y / d2, ans = a + b - z; if (ans <= 0) return null;
    return { q: `(${n1}/${d1}) of ${X} + (${n2}/${d2}) of ${Y} − ${z} = ?`, ...N(ans, L, { dp: 0 }), s: [`${n1}/${d1} of ${X} = ${a}.`, `${n2}/${d2} of ${Y} = ${b}.`, `${a} + ${b} − ${z} = ${ans}.`], t: '"of" ka matlab multiply: pehle X ko denominator se divide, phir numerator se multiply.' }; },
  L => { const x = R(5, 30 + L * 5), a = R(3, 14 + L), b = R(5, 60), rhs = a * x + b, c = Math.ceil(Math.sqrt(rhs)) + R(0, 3), d = c * c - rhs;
    return { q: `${a} × ? + ${b} = ${c}² − ${d}`, ...N(x, L, { dp: 0, lo: 1 }), s: [`RHS = ${c * c} − ${d} = ${rhs}.`, `${a} × ? = ${rhs} − ${b} = ${rhs - b}.`, `? = ${rhs - b} ÷ ${a} = ${x}.`], t: 'Ulta chalo: pehle RHS nikalo, phir +b hatao, phir ÷a.' }; },
  L => { const x = R(11, 99) / 10, y = R(11, 60) / 10, z = pick([0.2, 0.4, 0.5, 0.6, 0.8, 1.2, 0.25]), r = x * y / z; if (Math.abs(r * 100 - Math.round(r * 100)) > 1e-7) return null;
    const rr = Math.round(r * 100) / 100;
    return { q: `(${x} × ${y}) ÷ ${z} = ?`, ...N(rr, L, { dp: 2 }), s: [`${x} × ${y} = ${fmt(x * y, 2)}.`, `${fmt(x * y, 2)} ÷ ${z} = ${rr}.`], t: 'Decimal hatao: sab ko 10/100 se multiply karke integer bana lo, phir last me adjust karo.' }; },
  L => { const a = R(11, 30 + L * 6), b = R(5, a - 2), c = R(5, 30), d = R(2, 9); const ans = a * a - b * b + c - d * d * d;
    return { q: `${a}² − ${b}² + √${c * c} − ∛${d * d * d} = ?`, ...N(ans, L, { dp: 0, neg: 1 }), s: [`${a}² = ${a * a}, ${b}² = ${b * b}, √${c * c} = ${c}, ∛${d * d * d} = ${d}.`, `${a * a} − ${b * b} + ${c} − ${d} = ${ans}.`], t: 'a² − b² = (a+b)(a−b): ' + `(${a + b})(${a - b}) = ${a * a - b * b}.` }; },
  L => { const a = R(12, 60 + L * 10), b = R(5, 40), ans = 4 * a * b;
    return { q: `(${a} + ${b})² − (${a} − ${b})² = ?`, ...N(ans, L, { dp: 0, g: 1 }), s: [`(a+b)² − (a−b)² = 4ab.`, `4 × ${a} × ${b} = ${ans}.`], t: '(a+b)² − (a−b)² = 4ab, seedha apply karo.' }; }
];

GEN.bod = [
  L => { const a = R(10, 60), b = R(2, 9 + L), c = R(2, 9 + L), e = R(2, 9), d = R(2, 12), ans = a + b * c - d; if (ans < 0) return null;
    return { q: `${a} + ${b} × ${c} − ${d * e} ÷ ${e} = ?`, ...N(ans, L, { dp: 0 }), s: [`BODMAS: ÷ and × first.`, `${b} × ${c} = ${b * c}; ${d * e} ÷ ${e} = ${d}.`, `${a} + ${b * c} − ${d} = ${ans}.`], t: 'B-O-D-M-A-S: Bracket, Of, Division, Multiplication, phir Addition, Subtraction.' }; },
  L => { const f = R(2, 6), b = R(1, 30), cd = R(2, 9), e = R(2, 9), c = cd + R(1, 9), tot = b + (c - cd) * e; if (tot % f) return null; const a = R(20, 80 + L * 10), ans = a - tot / f;
    return { q: `${a} − {${b} + (${c} − ${cd}) × ${e}} ÷ ${f} = ?`, ...N(ans, L, { dp: 0, neg: 1 }), s: [`Bracket first: (${c} − ${cd}) = ${c - cd}.`, `{ } = ${b} + ${c - cd} × ${e} = ${tot}.`, `${tot} ÷ ${f} = ${tot / f}; ${a} − ${tot / f} = ${ans}.`], t: 'Andar wale bracket se shuru karo, bahar ki taraf aao.' }; },
  L => { const b = R(2, 6), c = R(2, 6), a = b * c * R(2, 9), d = R(2, 9), e = R(2, 12), ans = a / (b * c) + d * e;
    return { q: `${a} ÷ ${b} of ${c} + ${d} × ${e} = ?`, ...N(ans, L, { dp: 0 }), s: [`"Of" comes before ÷: ${b} of ${c} = ${b * c}.`, `${a} ÷ ${b * c} = ${a / (b * c)}; ${d} × ${e} = ${d * e}.`, `${a / (b * c)} + ${d * e} = ${ans}.`], t: '"of" ka priority ÷ se pehle hai (BODMAS me O).' }; },
  L => { const a = R(5, 40), b = R(5, 40), c = R(2, 9), e = R(2, 6), d = e * R(2, 9), ans = a + b - c * d / e;
    return { q: `${a} + ${b} − ${c} × ${d} ÷ ${e} = ?`, ...N(ans, L, { dp: 0, neg: 1, w: [(a + b - c) * d / e] }), s: [`${c} × ${d} ÷ ${e} = ${c * d / e} (left to right).`, `${a} + ${b} − ${c * d / e} = ${ans}.`], t: '× aur ÷ same priority: left se right chalo.' }; },
  L => { const a = R(30, 90), b = R(20, 60), c = R(5, 30), d = R(1, 12), e = R(1, 12), ans = a - (b - (c - d + e));
    return { q: `${a} − {${b} − (${c} − ${d} + ${e})} = ?`, ...N(ans, L, { dp: 0, neg: 1 }), s: [`( ) = ${c} − ${d} + ${e} = ${c - d + e}.`, `{ } = ${b} − ${c - d + e} = ${b - (c - d + e)}.`, `${a} − ${b - (c - d + e)} = ${ans}.`], t: 'Minus ke baad bracket khulte hi sign badal jaata hai.' }; }
];

GEN.root = [
  L => { const n = R(12 + L * 4, 60 + L * 30); return { q: `√${n * n} = ?`, ...N(n, L, { dp: 0 }), s: [`${n}² = ${n * n}.`, `So √${n * n} = ${n}.`], t: 'Unit digit se guess: 4 or 6 → root ends in 2/8 ya 4/6 etc.' }; },
  L => { const n = R(3, 10 + L * 3); return { q: `∛${n ** 3} = ?`, ...N(n, L, { dp: 0 }), s: [`${n}³ = ${n ** 3}.`], t: 'Cube ka unit digit root ka unit digit batata hai (3↔7, 2↔8).' }; },
  L => { const n = R(11, 60 + L * 10), v = n * n / 100; return { q: `√${fmt(v, 2)} = ?`, ...N(n / 10, L, { dp: 1 }), s: [`${fmt(v, 2)} = ${n * n}/100.`, `√(${n * n}/100) = ${n}/10 = ${n / 10}.`], t: 'Decimal places aadhe ho jaate hain root me.' }; },
  L => { const a = R(5, 30), b = R(5, 30), c = R(2, 9), ans = a + b - c; return { q: `√${a * a} + √${b * b} − ∛${c ** 3} = ?`, ...N(ans, L, { dp: 0, neg: 1 }), s: [`${a} + ${b} − ${c} = ${ans}.`], t: 'Har root alag nikalo, phir +/−.' }; },
  L => { const N0 = R(200, 900 + L * 500), r = Math.ceil(Math.sqrt(N0)), up = r * r - N0, dn = N0 - (r - 1) * (r - 1); if (!up) return null; const add = R(0, 1);
    return { q: `What is the least number to be ${add ? 'added to' : 'subtracted from'} ${N0} to make it a perfect square?`, ...N(add ? up : dn, L, { dp: 0, w: [add ? dn : up] }), s: [`${r - 1}² = ${(r - 1) ** 2} < ${N0} < ${r}² = ${r * r}.`, add ? `Add ${r * r} − ${N0} = ${up}.` : `Subtract ${N0} − ${(r - 1) ** 2} = ${dn}.`], t: 'Nearest perfect squares ke beech dekho.' }; },
  L => { const k = pick([2, 3, 5, 6, 7]), a = R(1, 6), b = R(1, 6); if (a === b) return null; const x = k * a * a, y = k * b * b, ans = k * a * b;
    return { q: `√(${x} × ${y}) = ?`, ...N(ans, L, { dp: 0 }), s: [`${x} = ${k}×${a}², ${y} = ${k}×${b}².`, `√(${k}²·${a}²·${b}²) = ${k} × ${a} × ${b} = ${ans}.`], t: 'Factorize karo, pairs bahar nikalo.' }; }
];

GEN.pct = [
  L => { const P = [15, 25, 35, 40, 45, 60, 75, 12.5, 20, 30, 55], p = pick(P), q = pick(P), A = 80 * R(2, 10 + L * 4), B = 80 * R(2, 10 + L * 4), a = p * A / 100, b = q * B / 100, op = pick(['+', '−']), ans = op === '+' ? a + b : a - b;
    if (ans <= 0 || !isInt(a) || !isInt(b)) return null;
    return { q: `Find the value of ${p}% of ${A} ${op} ${q}% of ${B}.`, ...N(ans, L, { dp: 0 }), s: [`${p}% of ${A} = ${a}.`, `${q}% of ${B} = ${b}.`, `${a} ${op} ${b} = ${ans}.`], t: 'x% of y = y% of x — jo easy lage use karo.' }; },
  L => { const p = pick([10, 20, 25, 30, 40, 50]), q = pick([10, 20, 25, 30, 40, 50]), up = R(0, 1), ans = up ? p - q - p * q / 100 : q - p - p * q / 100;
    const x = up ? [p, q] : [q, p];
    return { q: `A number is first increased by ${p}% and then decreased by ${q}%. Find the net change % (positive = increase, negative = decrease).`, ...N(p - q - p * q / 100, L, { suf: '%', neg: 1, dp: 2 }), s: [`Net % = a + b + ab/100 with a = +${p}, b = −${q}.`, `= ${p} − ${q} − (${p}×${q})/100 = ${fmt(p - q - p * q / 100)}%.`], t: 'Successive change: a + b + ab/100.' }; },
  L => { const p = pick([55, 60, 65, 70, 75, 80]), T0 = 100 * R(10, 80 + L * 40), M = T0 * (2 * p - 100) / 100;
    return { q: `In an election between two candidates the winner got ${p}% of the total valid votes and won by ${M} votes. Find the total valid votes.`, ...N(T0, L, { dp: 0, g: 1 }), s: [`Winner − loser = (${p} − ${100 - p})% = ${2 * p - 100}% of total.`, `${2 * p - 100}% of total = ${M} → total = ${M} × 100 / ${2 * p - 100} = ${T0}.`], t: 'Margin% = 2p − 100.' }; },
  L => { const M = 100 * R(4, 20), p = pick([20, 25, 30, 35]), r = p + pick([10, 15, 20]), q = r + pick([5, 10, 15]), P = M * r / 100, m = P - M * p / 100, n = M * q / 100 - P;
    return { q: `A candidate scoring ${p}% marks fails by ${m} marks, while another scoring ${q}% gets ${n} marks more than the pass marks. Find the maximum marks.`, ...N(M, L, { dp: 0, g: 1 }), s: [`Difference between the two candidates = ${m} + ${n} = ${m + n} marks.`, `(${q} − ${p})% of max = ${m + n} → max = ${m + n} × 100 / ${q - p} = ${M}.`], t: 'Dono % ka antar = dono marks ka total antar.' }; },
  L => { const p = pick([10, 20, 25, 30, 40, 50, 60, 100]), ans = p / (100 + p) * 100;
    return { q: `The price of sugar rises by ${p}%. By what percent must a family reduce its consumption so that the expenditure stays the same?`, ...N(Math.round(ans * 100) / 100, L, { suf: '%', dp: 2, w: [p] }), s: [`Reduction % = p/(100+p) × 100 = ${p}/${100 + p} × 100.`, `= ${fmt(ans)}%.`], t: 'Price ↑ p% → consumption ↓ p/(100+p)×100%.' }; },
  L => { const p = pick([25, 20, 50, 100, 150, 60, 40, 80]), ans = p / (100 + p) * 100;
    return { q: `A's salary is ${p}% more than B's. By what percent is B's salary less than A's?`, ...N(Math.round(ans * 100) / 100, L, { suf: '%', dp: 2, w: [p] }), s: [`Let B = 100 → A = ${100 + p}.`, `B is less than A by ${p}/${100 + p} × 100 = ${fmt(ans)}%.`], t: 'Value 100 maan lo, seedha compare.' }; },
  L => { const P = 400 * R(5, 60 + L * 10), p = pick([5, 10, 15, 20, 25]), q = pick([5, 10, 15, 20, 25]), ans = P * (100 + p) * (100 - q) / 10000;
    return { q: `The population of a town is ${P}. It increases by ${p}% in the first year and decreases by ${q}% in the second year. What is the population after 2 years?`, ...N(ans, L, { dp: 0, g: 1 }), s: [`After year 1: ${P} × ${100 + p}/100 = ${P * (100 + p) / 100}.`, `After year 2: × ${100 - q}/100 = ${ans}.`], t: 'Multiplier use karo: ×1.' + (p / 100).toFixed(2).slice(2) + ' phir ×0.' + (100 - q) };  },
  L => { const a = R(60, 85), b = R(55, 80), f = R(3, 12), both = a + b - (100 - f); if (both < 5) return null;
    return { q: `In an exam, ${a}% of the candidates passed in Maths and ${b}% passed in English. ${f}% failed in both. What percentage passed in both subjects?`, ...N(both, L, { suf: '%', dp: 0 }), s: [`Passed in at least one = 100 − ${f} = ${100 - f}%.`, `Both = ${a} + ${b} − ${100 - f} = ${both}%.`], t: 'n(A∪B) = n(A)+n(B)−n(A∩B).' }; }
];

GEN.ratio = [
  L => { const a = R(2, 7), b = R(2, 9), c = R(1, 8), k = R(10, 60 + L * 20) * 1, tot = (a + b + c) * k * 10, x = pick([['A', a], ['B', b], ['C', c]]);
    return { q: `${rs(tot)} is divided among A, B and C in the ratio ${a} : ${b} : ${c}. What is ${x[0]}'s share?`, ...N(x[1] * k * 10, L, { pre: '₹', g: 1, dp: 0 }), s: [`Total parts = ${a + b + c}; one part = ${tot} ÷ ${a + b + c} = ${k * 10}.`, `${x[0]}'s share = ${x[1]} × ${k * 10} = ${x[1] * k * 10}.`], t: 'Total ko ratio-sum se divide karke 1 part nikalo.' }; },
  L => { const a = R(2, 9), b = R(2, 9), k = R(2, 9 + L), x = R(2, 20), n1 = a * k, n2 = b * k, g = gcd(n1 + x, n2 + x), c = (n1 + x) / g, d = (n2 + x) / g;
    if (gcd(a, b) !== 1 || a === b || (c === a && d === b)) return null; const big = Math.max(n1, n2);
    return { q: `Two numbers are in the ratio ${a} : ${b}. If ${x} is added to each, the ratio becomes ${c} : ${d}. Find the larger number.`, ...N(big, L, { dp: 0 }), s: [`Let numbers be ${a}k and ${b}k.`, `(${a}k + ${x}) / (${b}k + ${x}) = ${c}/${d} → ${d}(${a}k+${x}) = ${c}(${b}k+${x}).`, `k = ${k} → numbers ${n1} and ${n2}; larger = ${big}.`], t: 'Cross-multiply karke k nikalo.' }; },
  L => { const a = R(2, 6), b = R(2, 7), c = R(2, 6), d = R(2, 7), A = a * c, B = b * c, C = b * d, g = gcd(gcd(A, B), C), S = (A + B + C) / g, K = R(5, 40 + L * 10), tot = S * K * g, share = C / g * K;
    if (a === b || c === d) return null;
    return { q: `A : B = ${a} : ${b} and B : C = ${c} : ${d}. If A + B + C = ${tot}, find C.`, ...N(share, L, { dp: 0, g: 1 }), s: [`Make B equal: A : B : C = ${a}×${c} : ${b}×${c} : ${b}×${d} = ${A / g} : ${B / g} : ${C / g}.`, `Total parts = ${S}; one part = ${tot} / ${S} = ${K}.`, `C = ${C / g} × ${K} = ${share}.`], t: 'B ko dono ratios me barabar karke combine karo.' }; },
  null,
  L => { const r = pick([[3, 5], [2, 3], [4, 7], [5, 9], [3, 4], [5, 8]]), k = R(10, 40 + L * 10), mult = R(2, 5), a = r[0] * k, b = r[1] * k;
    return { q: `The ratio of the incomes of A and B is ${r[0]} : ${r[1]}. If A's income is ${rs(a * mult * 10)}, how much more does B earn than A?`, ...N((b - a) * mult * 10, L, { pre: '₹', g: 1, dp: 0 }), s: [`${r[0]} parts = ${a * mult * 10} → 1 part = ${k * mult * 10}.`, `Difference = (${r[1]} − ${r[0]}) parts = ${r[1] - r[0]} × ${k * mult * 10} = ${(b - a) * mult * 10}.`], t: 'Ratio ka difference = difference of parts × 1 part.' }; }
];
// replace the broken "mean proportional" branch with a clean implementation
GEN.ratio[3] = L => { const mode = R(0, 2);
  if (mode === 0) { const x = R(2, 9), y = R(2, 9) * x, z = R(2, 9), ans = y * z / x; return { q: `Find the fourth proportional to ${x}, ${y} and ${z}.`, ...N(ans, L, { dp: 0 }), s: [`Fourth proportional d: ${x} : ${y} = ${z} : d.`, `d = ${y} × ${z} / ${x} = ${ans}.`], t: 'd = (b × c) / a.' }; }
  if (mode === 1) { const a1 = R(2, 9) * 2, b1 = a1 * R(2, 6); return { q: `Find the third proportional to ${a1} and ${b1}.`, ...N(b1 * b1 / a1, L, { dp: 0 }), s: [`Third proportional c: ${a1} : ${b1} = ${b1} : c.`, `c = ${b1}² / ${a1} = ${b1 * b1 / a1}.`], t: 'c = b²/a.' }; }
  const m = R(2, 9), n = R(2, 9); if (m === n) return null; const A1 = m * m * 2, B1 = n * n * 2, ans = 2 * m * n;
  return { q: `What is the mean proportional between ${A1} and ${B1}?`, ...N(ans, L, { dp: 0 }), s: [`Mean proportional = √(${A1} × ${B1}).`, `= √${A1 * B1} = ${ans}.`], t: 'Mean proportional = √(a×b).' }; };

GEN.avg = [
  L => { const n = R(5, 12), A = R(20, 60), k = R(1, 6) * (R(0, 1) ? 1 : -1), old = R(10, 70), nw = old + k * n; if (nw <= 0) return null;
    return { q: `The average of ${n} numbers is ${A}. If one number ${old} is replaced by another number, the average ${k > 0 ? 'increases' : 'decreases'} by ${Math.abs(k)}. Find the new number.`, ...N(nw, L, { dp: 0 }), s: [`Change in total = ${n} × ${k} = ${n * k}.`, `New number = ${old} ${k > 0 ? '+' : '−'} ${Math.abs(n * k)} = ${nw}.`], t: 'Change in average × number of items = change in total.' }; },
  L => { const x = R(25, 60), y = x + R(-8, 8), z = x + R(-8, 8), t = 3 * y + 3 * z - 5 * x; if (t < 5 || t > 100 || t >= 3 * Math.min(y, z)) return null;
    return { q: `The average of five numbers is ${x}. The average of the first three is ${y} and that of the last three is ${z}. Find the third number.`, ...N(t, L, { dp: 0 }), s: [`Sum of all five = 5 × ${x} = ${5 * x}.`, `First three = ${3 * y}; last three = ${3 * z}; the 3rd number is counted twice.`, `3rd = ${3 * y} + ${3 * z} − ${5 * x} = ${t}.`], t: '3rd = (sum first 3) + (sum last 3) − (sum of all 5).' }; },
  L => { const a = R(10, 40), b = R(10, 40), m = R(20, 70), f = R(20, 70), tot = (a * m + b * f) / (a + b); if (Math.abs(tot * 100 - Math.round(tot * 100)) > 1e-7 || m === f) return null;
    return { q: `The average weight of ${a} boys is ${m} kg and that of ${b} girls is ${f} kg. What is the average weight of all ${a + b} students?`, ...N(tot, L, { suf: ' kg', dp: 2 }), s: [`Total weight = ${a}×${m} + ${b}×${f} = ${a * m + b * f}.`, `Average = ${a * m + b * f} / ${a + b} = ${fmt(tot)} kg.`], t: 'Weighted average = (n₁a₁ + n₂a₂)/(n₁+n₂).' }; },
  L => { const pairs = [[20, 30], [30, 60], [40, 60], [40, 120], [60, 90], [30, 45], [50, 75], [24, 40], [36, 60], [48, 80], [25, 50]], p = pick(pairs), m = pick([1, 1, 1, 2]), s1 = p[0] * m, s2 = p[1] * m, ans = 2 * s1 * s2 / (s1 + s2);
    return { q: `A car covers the first half of a journey at ${s1} km/h and the second half at ${s2} km/h. What is the average speed for the whole journey?`, ...N(Math.round(ans * 100) / 100, L, { suf: ' km/h', w: [(s1 + s2) / 2] }), s: [`Equal distances → average speed = 2xy/(x+y).`, `= 2 × ${s1} × ${s2} / ${s1 + s2} = ${fmt(ans)} km/h.`], t: 'Equal distance → harmonic mean 2xy/(x+y), simple average nahi.' }; },
  L => { const n = R(8, 25), A = R(30, 60), k = R(1, 4), need = (n + 1) * (A + k) - n * A;
    return { q: `A batsman has an average of ${A} runs in ${n} innings. How many runs must he score in the next innings to raise his average by ${k}?`, ...N(need, L, { dp: 0 }), s: [`New average = ${A + k} over ${n + 1} innings → total needed = ${(n + 1) * (A + k)}.`, `Present total = ${n * A}. Required = ${(n + 1) * (A + k)} − ${n * A} = ${need}.`], t: 'Required = new avg + (innings after) × increase = ' + (A + k) + ' + ' + (n + 1 - 1 + 0) + '×' + k + '.' }; },
  L => { const n = R(5, 14), A = R(20, 40), o = R(40, 60), y = R(15, 28), nw = (n * A - o + y) / n; if (!isInt(nw * 100)) return null;
    return { q: `The average age of ${n} members of a team is ${A} years. When a member aged ${o} leaves and a new member aged ${y} joins, what is the new average age?`, ...N(Math.round(nw * 100) / 100, L, { suf: ' years', dp: 2 }), s: [`Old total = ${n * A}; new total = ${n * A} − ${o} + ${y} = ${n * A - o + y}.`, `New average = ${n * A - o + y} / ${n} = ${fmt(nw)}.`], t: 'Change in avg = (new − old member) / n.' }; }
];

GEN.age = [
  L => { const a = R(2, 7), b = R(2, 7); if (gcd(a, b) !== 1 || a === b) return null; const k = R(3, 9), A = a * k, B = b * k, n = R(2, 8) * (R(0, 1) ? 1 : -1), g = gcd(A + n, B + n); if (B + n < 1 || A + n < 1) return null; const c = (A + n) / g, d = (B + n) / g; if (c === a && d === b) return null;
    const when = n > 0 ? `${n} years hence their ages will be` : `${-n} years ago their ages were`, sg = n > 0 ? '+' : '−';
    return { q: `The present ages of A and B are in the ratio ${a} : ${b}. ${when} in the ratio ${c} : ${d}. Find A's present age.`, ...N(A, L, { dp: 0, suf: ' years' }), s: [`Let present ages be ${a}x and ${b}x.`, `(${a}x ${sg} ${Math.abs(n)}) / (${b}x ${sg} ${Math.abs(n)}) = ${c}/${d} → x = ${k}.`, `A = ${a} × ${k} = ${A} years.`], t: 'Ratio ko x me likho, cross-multiply karke x nikalo.' }; },
  L => { const son = R(8, 28), m = R(2, 4), fa = son * m, ys = R(4, 12); const ratio = (fa + ys) / (son + ys); if (!isInt(ratio * 1000) && false) return null;
    return { q: `A father is ${m} times as old as his son. After ${ys} years, the sum of their ages will be ${fa + son + 2 * ys}. Find the father's present age.`, ...N(fa, L, { dp: 0, suf: ' years' }), s: [`Let son = x, father = ${m}x. After ${ys} years sum = ${m + 1}x + ${2 * ys}.`, `${m + 1}x + ${2 * ys} = ${fa + son + 2 * ys} → x = ${son}.`, `Father = ${m} × ${son} = ${fa}.`], t: 'Sum of ages me har insaan ke saath years jodna mat bhoolo (2 log → 2×years).' }; },
  L => { const B = R(5, 25), q = R(2, 10), p = B + q, A = B + p; if (p <= B) return null;
    return { q: `A is ${p} years older than B. After ${q} years A will be twice as old as B. Find B's present age.`, ...N(B, L, { dp: 0, suf: ' years' }), s: [`Let B = x, A = x + ${p}. After ${q} years: x + ${p} + ${q} = 2(x + ${q}).`, `x + ${p + q} = 2x + ${2 * q} → x = ${p - q} = ${B}.`], t: 'x = (age gap) − (years) jab "twice" ho.' }; },
  L => { const n = R(4, 8), A = R(18, 30), tot = n * A, fam = n + 1, nA = R(1, 8), newAvg = (tot + nA) / fam; if (!isInt(newAvg * 100)) return null;
    return { q: `The average age of a family of ${n} members is ${A} years. A baby aged ${nA} year${nA > 1 ? 's' : ''} is born into the family. What is the new average age?`, ...N(Math.round(newAvg * 100) / 100, L, { suf: ' years', dp: 2 }), s: [`Total age = ${n} × ${A} = ${tot}; new total = ${tot} + ${nA} = ${tot + nA}.`, `New average = ${tot + nA} / ${fam} = ${fmt(newAvg)}.`], t: 'Naye total ko naye member count se divide karo.' }; }
];
GEN.age.push(L => { const k = R(2, 4), y = R(4, 10), B = R(5, 15), A = k * B; const S = (A + B) + 2 * y;
  return { q: `The present age of A is ${k} times that of B. The sum of their ages ${y} years from now will be ${S}. Find B's present age.`, ...N(B, L, { dp: 0, suf: ' years' }), s: [`Let B = x, A = ${k}x. Sum after ${y} years = ${k + 1}x + ${2 * y}.`, `${k + 1}x + ${2 * y} = ${S} → x = ${B}.`], t: 'Sum equation likho: (k+1)x + 2y = S.' }; });

GEN.part = [
  L => { const a = 1000 * R(2, 20 + L * 5), b = 1000 * R(2, 20 + L * 5), t1 = R(6, 12), t2 = R(4, 12);const r1 = a * t1, r2 = b * t2, g = gcd(r1, r2), S = (r1 + r2) / g, K = R(100, 900), profit = S * K; if (profit > 600000) return null;
    return { q: `A and B start a business with ${rs(a)} and ${rs(b)}. A invests for ${t1} months and B for ${t2} months. If the total profit is ${rs(profit)}, find A's share.`, ...N(r1 / g * K, L, { pre: '₹', g: 1, dp: 0 }), s: [`Profit ratio = (${a}×${t1}) : (${b}×${t2}) = ${r1 / g} : ${r2 / g}.`, `A's share = ${r1 / g} / ${S} × ${profit} = ${r1 / g * K}.`], t: 'Profit ratio = investment × time.' }; },
  L => { const a = 1000 * R(5, 30), b = 1000 * R(5, 30), c = 1000 * R(5, 30), g = gcd(gcd(a, b), c), S = (a + b + c) / g, K = R(100, 800) , profit = S * K; if (g === 0) return null; const who = pick([['A', a], ['B', b], ['C', c]]);
    return { q: `A, B and C invest ${rs(a)}, ${rs(b)} and ${rs(c)} respectively for one year. Out of a total profit of ${rs(profit)}, how much does ${who[0]} get?`, ...N(who[1] / g * K, L, { pre: '₹', g: 1, dp: 0 }), s: [`Ratio = ${a / g} : ${b / g} : ${c / g} (time is equal).`, `${who[0]}'s share = ${who[1] / g} / ${S} × ${profit} = ${who[1] / g * K}.`], t: 'Time barabar ho to sirf capital ka ratio lo.' }; },
  L => { const a = 1000 * R(4, 20), m = R(3, 8), b = a + 1000 * R(1, 10), r1 = a * 12, r2 = b * (12 - m), g = gcd(r1, r2), S = (r1 + r2) / g, K = R(100, 600), profit = S * K;
    return { q: `A starts a business with ${rs(a)}. After ${m} months, B joins with ${rs(b)}. At the end of the year the profit is ${rs(profit)}. What is B's share?`, ...N(r2 / g * K, L, { pre: '₹', g: 1, dp: 0 }), s: [`A's capital-months = ${a} × 12 = ${r1}; B's = ${b} × ${12 - m} = ${r2}.`, `Ratio = ${r1 / g} : ${r2 / g}; B's share = ${r2 / g} / ${S} × ${profit} = ${r2 / g * K}.`], t: 'Jo baad me aaya uska time = 12 − joining month.' }; },
  L => { const a = 1000 * R(5, 25), b = 1000 * R(5, 25), pct = pick([10, 20, 25]), g = gcd(a, b), S = (a + b) / g, K = 900 * R(1, 3), remain = S * K, profit = remain * 100 / (100 - pct);
    if (!isInt(profit) || profit > 2e6) return null; const mgr = profit * pct / 100, aShare = a / g * K;
    return { q: `A and B invest ${rs(a)} and ${rs(b)} in a business; A is a working partner and gets ${pct}% of the profit as salary, the rest is shared in proportion to capital. If the total profit is ${rs(profit)}, find A's total income.`, ...N(mgr + aShare, L, { pre: '₹', g: 1, dp: 0 }), s: [`Salary of A = ${pct}% of ${profit} = ${mgr}.`, `Remaining ${remain} is split ${a / g} : ${b / g}; A gets ${aShare}.`, `A's total = ${mgr} + ${aShare} = ${mgr + aShare}.`], t: 'Pehle working partner ka commission nikaalo, bacha profit ratio me baanto.' }; }
];
