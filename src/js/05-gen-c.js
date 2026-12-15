"use strict";
/* ---------- generators part C: geometry, counting, series, algebra ---------- */
const PI7 = 22 / 7;
GEN.mens = [
  L => { const a = R(2, 9), b = R(a + 1, 12), k = R(2, 9 + L), per = 2 * k * (a + b), area = k * k * a * b;
    return { q: `The perimeter of a rectangle is ${per} cm and its sides are in the ratio ${a} : ${b}. Find its area.`, ...N(area, L, { suf: ' cm²', dp: 0, g: 1 }), s: [`Sides = ${a}k and ${b}k; perimeter = 2(${a}k + ${b}k) = ${per} → k = ${k}.`, `Sides = ${a * k} cm and ${b * k} cm; area = ${area} cm².`], t: 'Perimeter/2 ko ratio me baanto, phir multiply.' }; },
  L => { const r = 7 * R(1, 4 + L), A = Math.round(PI7 * r * r), C = 2 * PI7 * r;
    return { q: `The area of a circle is ${A} cm². Find its circumference (π = 22/7).`, ...N(C, L, { suf: ' cm', dp: 0 }), s: [`πr² = ${A} → r² = ${A} × 7/22 = ${r * r} → r = ${r}.`, `Circumference = 2 × 22/7 × ${r} = ${C} cm.`], t: 'r = √(A×7/22); phir C = 2πr.' }; },
  L => { const r = pick([7, 14, 21, 3.5, 10.5]), h = R(2, 10) * 2, V = PI7 * r * r * h, C = 2 * PI7 * r * h;
    return { q: `A cylinder has radius ${r} cm and height ${h} cm. Find its curved surface area (π = 22/7).`, ...N(C, L, { suf: ' cm²', dp: 0, g: 1, w: [V] }), s: [`CSA = 2πrh.`, `= 2 × 22/7 × ${r} × ${h} = ${fmt(C)} cm².`], t: 'CSA = 2πrh, volume = πr²h — confuse mat karna.' }; },
  L => { const tr = pick([[7, 24, 25], [21, 28, 35], [21, 20, 29], [14, 48, 50], [28, 45, 53], [35, 12, 37]]), [r, h, l] = tr, V = PI7 * r * r * h / 3, C = PI7 * r * l, askV = R(0, 1);
    return { q: `A cone has base radius ${r} cm and height ${h} cm (slant height ${l} cm). Find its ${askV ? 'volume' : 'curved surface area'} (π = 22/7).`, ...N(askV ? V : C, L, { suf: askV ? ' cm³' : ' cm²', dp: 0, g: 1 }), s: askV ? [`V = ⅓πr²h = ⅓ × 22/7 × ${r}² × ${h}.`, `= ${fmt(V)} cm³.`] : [`CSA = πrl = 22/7 × ${r} × ${l}.`, `= ${fmt(C)} cm².`], t: 'Cone: V = ⅓πr²h, CSA = πrl, l² = r² + h².' }; },
  L => { const r = pick([10.5, 21, 31.5, 42]), V = 4 / 3 * PI7 * r * r * r, S = 4 * PI7 * r * r, askV = R(0, 1);
    return { q: `Find the ${askV ? 'volume' : 'total surface area'} of a sphere of radius ${r} cm (π = 22/7).`, ...N(askV ? V : S, L, { suf: askV ? ' cm³' : ' cm²', dp: 0, g: 1 }), s: askV ? [`V = 4/3 πr³ = 4/3 × 22/7 × ${r}³ = ${fmt(V)} cm³.`] : [`S = 4πr² = 4 × 22/7 × ${r}² = ${fmt(S)} cm².`], t: 'Sphere: V = 4/3πr³, S = 4πr².' }; },
  L => { let a, b, c, ar = 0; for (let i = 0; i < 400 && !ar; i++) { a = R(5, 40); b = R(5, 40); c = R(Math.abs(a - b) + 1, a + b - 1); const s = (a + b + c) / 2, v = s * (s - a) * (s - b) * (s - c); if (v > 0 && isInt(Math.sqrt(v)) && Math.sqrt(v) > 0 && isInt(s * 2)) ar = Math.round(Math.sqrt(v)); }
    if (!ar) return null; const s = (a + b + c) / 2;
    return { q: `Find the area of a triangle whose sides are ${a} cm, ${b} cm and ${c} cm.`, ...N(ar, L, { suf: ' cm²', dp: 0 }), s: [`s = (${a} + ${b} + ${c})/2 = ${s}.`, `Area = √[s(s−a)(s−b)(s−c)] = √[${s}×${s - a}×${s - b}×${s - c}] = ${ar} cm².`], t: 'Heron: √[s(s−a)(s−b)(s−c)].' }; },
  L => { const l = R(8, 40), b = R(5, 30), w = R(1, 4), path = (l + 2 * w) * (b + 2 * w) - l * b;
    return { q: `A rectangular garden is ${l} m long and ${b} m wide. A path ${w} m wide runs all around it on the outside. Find the area of the path.`, ...N(path, L, { suf: ' m²', dp: 0 }), s: [`Outer rectangle = (${l} + ${2 * w}) × (${b} + ${2 * w}) = ${(l + 2 * w) * (b + 2 * w)}.`, `Garden = ${l * b}; path = ${path} m².`], t: 'Path area = bahar wala − andar wala.' }; },
  L => { const x = pick([10, 20, 25, 30, 40, 50]), y = pick([5, 10, 20, 25, 30]), ch = x - y - x * y / 100, sg = ch >= 0;
    return { q: `The length of a rectangle is increased by ${x}% and its breadth is decreased by ${y}%. Find the percentage change in its area (positive = increase).`, ...N(Math.round(ch * 100) / 100, L, { suf: '%', neg: 1, dp: 2 }), s: [`New area = ${(100 + x) / 100} × ${(100 - y) / 100} = ${fmt((100 + x) * (100 - y) / 10000, 4)} of the old one.`, `Change = ${fmt(ch)}%.`], t: 'x − y − xy/100.' }; },
  L => { const a = R(3, 14), V = a ** 3, tsa = 6 * a * a, d = a * Math.sqrt(3);
    return { q: `The volume of a cube is ${V} cm³. Find its total surface area.`, ...N(tsa, L, { suf: ' cm²', dp: 0, g: 1 }), s: [`Side = ∛${V} = ${a} cm.`, `TSA = 6a² = 6 × ${a * a} = ${tsa} cm².`], t: 'Cube: V = a³, TSA = 6a².' }; },
  L => { const l = R(4, 10) * 6, b = R(3, 8) * 6, h = R(2, 6) * 6, s = pick([2, 3, 6]), n = l * b * h / (s * s * s); if (!isInt(n)) return null;
    return { q: `How many cubes of side ${s} cm can be cut from a cuboid of dimensions ${l} cm × ${b} cm × ${h} cm?`, ...N(n, L, { dp: 0, g: 1 }), s: [`Cuboid volume = ${l * b * h} cm³; one cube = ${s ** 3} cm³.`, `Number = ${l * b * h}/${s ** 3} = ${n}.`], t: 'Volume ÷ volume — dimensions ko side se bhi divide kar sakte ho.' }; },
  L => { const l = R(8, 30), b = R(5, 20), rate = 10 * R(5, 40), cost = l * b * rate;
    return { q: `A rectangular hall is ${l} m long and ${b} m wide. What is the cost of carpeting it at ₹${rate} per square metre?`, ...N(cost, L, { pre: '₹', g: 1, dp: 0 }), s: [`Area = ${l} × ${b} = ${l * b} m².`, `Cost = ${l * b} × ${rate} = ${cost}.`], t: 'Area × rate.' }; }
];

/* multiset permutation counter (brute-force check) */
function countPerms(word, pred) { const cnt = {}; for (const c of word) cnt[c] = (cnt[c] || 0) + 1; const keys = Object.keys(cnt), n = word.length; let total = 0; const cur = [];
  (function rec() { if (cur.length === n) { if (!pred || pred(cur.join(''))) total++; return; } for (const k of keys) if (cnt[k] > 0) { cnt[k]--; cur.push(k); rec(); cur.pop(); cnt[k]++; } })(); return total; }
const VOW = 'AEIOU';
GEN.pnc = [
  L => { const w = pick(['BANKING', 'CLERK', 'OFFICER', 'RESERVE', 'NABARD', 'LOAN', 'CREDIT', 'MARKET', 'DEPOSIT', 'SALARY', 'ACCOUNT', 'PROFIT', 'CHEQUE', 'BRANCH', 'FINANCE', 'ASSETS']), cnt = {}; for (const c of w) cnt[c] = (cnt[c] || 0) + 1;
    const rep = Object.entries(cnt).filter(e => e[1] > 1), denom = rep.reduce((x, e) => x * fact(e[1]), 1), ans = fact(w.length) / denom; ASSERT(ans === countPerms(w), 'perm ' + w);
    return { q: `In how many different ways can the letters of the word "${w}" be arranged?`, ...N(ans, L, { dp: 0, g: 1, w: [fact(w.length)] }), s: [`${w.length} letters${rep.length ? ', with repeats: ' + rep.map(e => e[0] + '×' + e[1]).join(', ') : ', all different'}.`, `Ways = ${w.length}!${rep.length ? ' / (' + rep.map(e => e[1] + '!').join(' × ') + ')' : ''} = ${ans}.`], t: 'n! ko repeating letters ke factorial se divide karo.' }; },
  L => { const w = pick(['BANKING', 'OFFICER', 'RESERVE', 'CREDIT', 'MARKET', 'DEPOSIT', 'ACCOUNT', 'FINANCE', 'CHEQUE', 'SALARY', 'ASSETS', 'LOAN', 'NABARD']), v = [...w].filter(c => VOW.includes(c)), c = [...w].filter(x => !VOW.includes(x)); if (!v.length || !c.length || v.length < 2) return null;
    const ans = countPerms(w, s => { const i = [...s].map((x, k) => VOW.includes(x) ? k : -1).filter(k => k >= 0); return i[i.length - 1] - i[0] === i.length - 1; });
    const rep = o => { const m = {}; for (const x of o) m[x] = (m[x] || 0) + 1; return Object.values(m).reduce((p, q) => p * fact(q), 1); };
    const f = fact(c.length + 1) / rep(c) * (fact(v.length) / rep(v)); ASSERT(f === ans, 'vowels together ' + w);
    return { q: `In how many ways can the letters of the word "${w}" be arranged so that all the vowels come together?`, ...N(ans, L, { dp: 0, g: 1 }), s: [`Vowels: ${v.join(', ')} (${v.length}); consonants: ${c.join(', ')} (${c.length}).`, `Treat the vowels as one block → ${c.length + 1} units: ${c.length + 1}!${rep(c) > 1 ? ' / ' + rep(c) : ''} ways.`, `Vowels inside the block: ${v.length}!${rep(v) > 1 ? ' / ' + rep(v) : ''} ways → total = ${ans}.`], t: 'Vowels ko ek block maano — block ke andar bhi arrange karo.' }; },
  L => { const w = pick(['BANKING', 'OFFICER', 'RESERVE', 'CREDIT', 'MARKET', 'NABARD', 'SALARY', 'PROFIT']), first = pick([...w]), rest = w.replace(first, ''), m = {}; for (const x of rest) m[x] = (m[x] || 0) + 1; const den = Object.values(m).reduce((p, q) => p * fact(q), 1), ans = fact(rest.length) / den;
    ASSERT(ans === countPerms(w, s => s[0] === first), 'first');
    return { q: `How many arrangements of the letters of "${w}" begin with the letter ${first}?`, ...N(ans, L, { dp: 0, g: 1 }), s: [`Fix ${first} in the first place; arrange the remaining ${rest.length} letters (${rest}).`, `Ways = ${rest.length}!${den > 1 ? ' / ' + den : ''} = ${ans}.`], t: 'Pehla letter fix → baki letters ke arrangements.' }; },
  L => { const m = R(4, 8), w = R(3, 6), r = R(3, Math.min(5, m + w - 1)), k = R(1, Math.min(2, r - 1)); let ans = 0; for (let x = k; x <= Math.min(w, r); x++) ans += nCr(w, x) * nCr(m, r - x);
    return { q: `A committee of ${r} members is to be formed from ${m} men and ${w} women. In how many ways can it be formed if it must include at least ${k} woman${k > 1 ? ' (women)' : ''}?`, ...N(ans, L, { dp: 0, g: 1 }), s: [`Cases: number of women from ${k} to ${Math.min(w, r)}.`, Array.from({ length: Math.min(w, r) - k + 1 }, (_, i) => k + i).map(x => `${x}W+${r - x}M: ${nCr(w, x)}×${nCr(m, r - x)} = ${nCr(w, x) * nCr(m, r - x)}`).join('; ') + '.', `Total = ${ans}.`], t: '"At least" → total − (ulta case), jahan chhota ho.' }; },
  L => { const n = R(6, 20 + L * 3), ty = R(0, 2), [q, ans, f] = ty === 0 ? [`In a meeting of ${n} people, each person shakes hands with every other person exactly once. How many handshakes take place?`, nCr(n, 2), `${n}C2 = ${n}×${n - 1}/2`] : ty === 1 ? [`How many diagonals does a polygon with ${n} sides have?`, n * (n - 3) / 2, `n(n−3)/2 = ${n}×${n - 3}/2`] : [`In how many ways can ${n} people be seated around a circular table?`, fact(Math.min(n, 9) - 1), `(${Math.min(n, 9)}−1)! = ${fact(Math.min(n, 9) - 1)}`];
    const qq = ty === 2 ? `In how many ways can ${Math.min(n, 9)} people be seated around a circular table?` : q;
    return { q: qq, ...N(ans, L, { dp: 0, g: 1 }), s: [f + ` = ${ans}.`], t: ty === 0 ? 'Handshake = nC2.' : ty === 1 ? 'Diagonals = nC2 − n.' : 'Circular = (n−1)!.' }; },
  L => { const dg = pick([[1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 7], [0, 1, 2, 3, 4, 5]]), rep = R(0, 1), ev = R(0, 1); let cnt = 0; for (let n = 100; n < 1000; n++) { const d = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; if (!d.every(x => dg.includes(x))) continue; if (!rep && new Set(d).size < 3) continue; if (ev && n % 2) continue; cnt++; }
    return { q: `How many 3-digit ${ev ? 'even ' : ''}numbers can be formed from the digits ${dg.join(', ')} ${rep ? 'if repetition of digits is allowed' : 'if no digit is repeated'}?`, ...N(cnt, L, { dp: 0 }), s: [`Fill the places one by one (units place first for even numbers), remembering that 0 cannot be the first digit.`, `Counting gives ${cnt} numbers.`], t: 'Restricted place (even / zero) pehle fill karo.' }; },
  L => { const a = R(3, 8), b = R(3, 8), c = R(2, 6), ans = a * b * c;
    return { q: `A man has ${a} shirts, ${b} trousers and ${c} ties. In how many different ways can he dress up with one of each?`, ...N(ans, L, { dp: 0 }), s: [`Fundamental principle: ${a} × ${b} × ${c} = ${ans}.`], t: 'Alag-alag choices ko multiply karo.' }; }
];

/* ---- Probability: answers as reduced fractions ---- */
const DECK = []; for (const s of ['♠', '♥', '♦', '♣']) for (const r of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']) DECK.push({ s, r });
GEN.prob = [
  L => { const r = R(3, 7), b = R(2, 6), g = R(2, 6), n = r + b + g, k = pick([2, 2, 3]); const ty = R(0, 1); const fav = ty ? nCr(r, 1) * nCr(b, k - 1) : nCr(r, k), tot = nCr(n, k); if (!fav) return null;
    return { q: `A bag contains ${r} red, ${b} blue and ${g} green balls. ${k} balls are drawn at random. What is the probability that ${ty ? `exactly one is red and ${k - 1} ${k - 1 > 1 ? 'are' : 'is'} blue` : `${k === 2 ? 'both are red' : `all ${k} are red`}`}?`, ...Fr(fav, tot, L), s: [`Total ways = ${n}C${k} = ${tot}.`, `Favourable = ${ty ? `${r}C1 × ${b}C${k - 1}` : `${r}C${k}`} = ${fav}.`, `P = ${fracStr(fav, tot)}.`], t: 'P = favourable combinations / total combinations.' }; },
  L => { const ty = R(0, 2); let cnt = 0, desc; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { if (ty === 0) { const s = R(0, 0) + 0; } }
    const S = R(4, 10); let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { if (ty === 0 && a + b === S) c++; if (ty === 1 && a + b >= S) c++; if (ty === 2 && a === b) c++; }
    desc = ty === 0 ? `the sum is exactly ${S}` : ty === 1 ? `the sum is at least ${S}` : `both dice show the same number (a doublet)`; if (!c) return null;
    return { q: `Two fair dice are rolled together. What is the probability that ${desc}?`, ...Fr(c, 36, L), s: [`Total outcomes = 36.`, `Favourable outcomes = ${c}.`, `P = ${fracStr(c, 36)}.`], t: 'Table of 36 outcomes — sum 7 sabse zyada (6 ways).' }; },
  L => { const evs = [['a king', c => c.r === 'K'], ['a heart', c => c.s === '♥'], ['a face card (J, Q or K)', c => ['J', 'Q', 'K'].includes(c.r)], ['a red card', c => c.s === '♥' || c.s === '♦'], ['a king or a queen', c => c.r === 'K' || c.r === 'Q'], ['a spade or an ace', c => c.s === '♠' || c.r === 'A'], ['a red face card', c => (c.s === '♥' || c.s === '♦') && ['J', 'Q', 'K'].includes(c.r)]], e = pick(evs), f = DECK.filter(e[1]).length;
    return { q: `One card is drawn at random from a well-shuffled pack of 52 cards. What is the probability that it is ${e[0]}?`, ...Fr(f, 52, L), s: [`Favourable cards = ${f}; total = 52.`, `P = ${fracStr(f, 52)}.`], t: 'Overlap wale cases me double count mat karna (spade ace).' }; },
  L => { const n = R(3, 5), k = R(1, n - 1), ex = R(0, 1); let f = 0; for (let x = ex ? k : k; x <= (ex ? k : n); x++) f += nCr(n, x); const tot = Math.pow(2, n);
    return { q: `${n} fair coins are tossed together. What is the probability of getting ${ex ? `exactly ${k}` : `at least ${k}`} head${k > 1 ? 's' : ''}?`, ...Fr(f, tot, L), s: [`Total outcomes = 2^${n} = ${tot}.`, ex ? `Exactly ${k} heads = ${n}C${k} = ${f}.` : `At least ${k} heads = ` + Array.from({ length: n - k + 1 }, (_, i) => `${n}C${k + i}`).join(' + ') + ` = ${f}.`, `P = ${fracStr(f, tot)}.`], t: 'Coins: 2ⁿ outcomes, favourable = nCr.' }; },
  L => { const N0 = R(20, 60), a = R(2, 5), b = R(3, 9); if (a === b) return null; let c = 0; for (let i = 1; i <= N0; i++) if (i % a === 0 || i % b === 0) c++;
    return { q: `A number is selected at random from the numbers 1 to ${N0}. What is the probability that it is divisible by ${a} or ${b}?`, ...Fr(c, N0, L), s: [`Multiples of ${a}: ${Math.floor(N0 / a)}; multiples of ${b}: ${Math.floor(N0 / b)}; of both (LCM ${lcm(a, b)}): ${Math.floor(N0 / lcm(a, b))}.`, `Favourable = ${Math.floor(N0 / a)} + ${Math.floor(N0 / b)} − ${Math.floor(N0 / lcm(a, b))} = ${c}.`, `P = ${fracStr(c, N0)}.`], t: 'A ya B → n(A) + n(B) − n(A∩B).' }; },
  L => { const p = [R(1, 4), R(3, 6)], q = [R(1, 4), R(3, 6)]; if (p[0] >= p[1] || q[0] >= q[1]) return null; const P1 = p[0] / p[1], Q1 = q[0] / q[1], one = FA.add(FA.mul([p[0], p[1]], [q[1] - q[0], q[1]]), FA.mul([p[1] - p[0], p[1]], [q[0], q[1]])), ty = R(0, 1), atl = FA.sub([1, 1], FA.mul([p[1] - p[0], p[1]], [q[1] - q[0], q[1]])), ans = ty ? one : atl;
    return { q: `The probability that A solves a problem is ${p[0]}/${p[1]} and that B solves it is ${q[0]}/${q[1]}. If both try independently, what is the probability that ${ty ? 'exactly one of them solves it' : 'the problem is solved by at least one of them'}?`, ...Fr(ans[0], ans[1], L), s: [`P(A) = ${p[0]}/${p[1]}, P(not A) = ${p[1] - p[0]}/${p[1]}; P(B) = ${q[0]}/${q[1]}, P(not B) = ${q[1] - q[0]}/${q[1]}.`, ty ? `Exactly one = P(A)P(not B) + P(not A)P(B) = ${fracStr(ans[0], ans[1])}.` : `At least one = 1 − P(neither) = 1 − ${fracStr(...FA.mul([p[1] - p[0], p[1]], [q[1] - q[0], q[1]]))} = ${fracStr(ans[0], ans[1])}.`], t: '"At least one" = 1 − P(koi nahi).' }; }
];

/* ---- number series: rules produce a clean sequence; blanks/wrong terms are derived ---- */
const SER = [
  [1, n => { const a = R(2, 40), d = R(3, 15); return { seq: Array.from({ length: n }, (_, i) => a + i * d), rule: `Each term increases by ${d} (+${d}).` }; }],
  [1, n => { const a = R(2, 6), k = R(2, 3), s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] * k); return { seq: s, rule: `Each term is multiplied by ${k} (×${k}).` }; }],
  [1, n => { const a = R(1, 20), s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] + i * i); return { seq: s, rule: `Differences are perfect squares: +1², +2², +3²…` }; }],
  [2, n => { const a = R(2, 20), d = R(2, 6), k = R(2, 5), s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] + d + (i - 1) * k); return { seq: s, rule: `Differences ${d}, ${d + k}, ${d + 2 * k}, … increase by ${k} each time.` }; }],
  [2, n => { const a = R(2, 9), m = R(2, 3), c = pick([-3, -2, -1, 1, 2, 3, 4, 5]), s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] * m + c); return { seq: s, rule: `Each term = previous × ${m} ${c < 0 ? '−' : '+'} ${Math.abs(c)}.` }; }],
  [2, n => { const o = R(2, 6), c = pick([-4, -2, 0, 3, 5, 7]), s = []; for (let i = 0; i < n; i++) s.push((i + o) * (i + o) + c); return { seq: s, rule: `Squares of consecutive numbers ${c === 0 ? '' : (c > 0 ? '+' : '−') + ' ' + Math.abs(c)}: ${o}², ${o + 1}², ${o + 2}²…` }; }],
  [2, n => { const a = R(5, 30), b = R(5, 30), d1 = R(2, 7), d2 = R(2, 7), s = []; for (let i = 0; i < n; i++) s.push(i % 2 === 0 ? a + (i / 2) * d1 : b + ((i - 1) / 2) * d2); return { seq: s, rule: `Two alternate series: odd terms +${d1}, even terms +${d2}.` }; }],
  [3, n => { const a = R(1, 6), s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] * i + i); return { seq: s, rule: `Term × 1 + 1, × 2 + 2, × 3 + 3, …` }; }],
  [3, n => { const o = R(2, 5), c = pick([-3, -2, -1, 1, 2, 3]), s = []; for (let i = 0; i < n; i++) s.push(Math.pow(i + o, 3) + c); return { seq: s, rule: `Cubes of ${o}, ${o + 1}, ${o + 2}… ${c > 0 ? '+' : '−'} ${Math.abs(c)}.` }; }],
  [3, n => { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23], a = R(2, 20), s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] + P[i - 1]); return { seq: s, rule: `Differences are consecutive primes: +2, +3, +5, +7, +11…` }; }],
  [3, n => { const a = R(1, 6), b = R(2, 7), s = [a, b]; for (let i = 2; i < n; i++) s.push(s[i - 1] + s[i - 2]); return { seq: s, rule: `Each term is the sum of the previous two.` }; }],
  [4, n => { const a = R(2, 6), x = R(2, 6), y = pick([2, 3]), s = [a]; for (let i = 1; i < n; i++) s.push(i % 2 ? s[i - 1] + x : s[i - 1] * y); return { seq: s, rule: `Alternate operations: +${x}, ×${y}, +${x}, ×${y}…` }; }],
  [4, n => { const a = R(2, 5), m = 2, s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] * m + i * i); return { seq: s, rule: `Each term = previous × 2 + n² (n = 1, 2, 3 …).` }; }],
  [5, n => { const a = R(1, 4), s = [a]; for (let i = 1; i < n; i++) s.push(s[i - 1] * (i + 1) - i); return { seq: s, rule: `Term × 2 − 1, × 3 − 2, × 4 − 3, …` }; }]
];
function serPick(L, n) { const ok = SER.filter(r => r[0] <= L && r[0] >= L - 2); const r = pick(ok.length ? ok : SER); return r[1](n); }
GEN.series = [
  L => { const { seq, rule } = serPick(L, 7), n = 6, i = R(2, 5), ans = seq[i]; if (ans > 99999) return null; const shown = seq.slice(0, n).map((x, k) => k === i ? '?' : x).join(', ');
    return { q: `Find the missing number in the series:<br><b>${shown}</b>`, ...N(ans, L, { dp: 0, g: 0, neg: 1 }), s: [`Pattern: ${rule}`, `Missing term = ${ans}.`], t: 'Pehle differences dekho; na mile to ratios ya squares/cubes try karo.' }; },
  L => { const { seq, rule } = serPick(L, 7), wi = R(2, 5), orig = seq[wi]; let wrong = orig + pick([-1, 1]) * R(2, Math.max(3, Math.round(Math.abs(orig) * 0.2))); if (wrong === orig || wrong < 0 || Math.max(...seq) > 50000) return null;
    const shown = seq.map((x, k) => k === wi ? wrong : x), others = shuffle(shown.filter((x, k) => k !== wi && new Set(shown).size === shown.length)).slice(0, 4);
    if (new Set(shown).size < shown.length) return null; const o = shuffle([wrong, ...others]).map(String);
    return { q: `One number in the series is wrong. Find the wrong number:<br><b>${shown.join(', ')}</b>`, o, a: o.indexOf(String(wrong)), s: [`Pattern: ${rule}`, `Correct term at that place = ${orig}, so ${wrong} is wrong.`], t: 'Differences ya multipliers nikalo; jahan pattern toot-ta hai wahi galat number hai.' }; }
];

/* ---- Quadratic equations: Quantity I vs Quantity II ---- */
function sgn(n, first) { return (n < 0 ? '−' : first ? '' : '+') + (Math.abs(n) === 1 ? '' : Math.abs(n)); }
function polyTxt(a, b, c, v) { const t = (k, p) => k === 0 ? '' : (k < 0 ? ' − ' : ' + ') + (Math.abs(k) === 1 && p ? '' : Math.abs(k)) + p; let s = (a < 0 ? '−' : '') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + v + '²'; s += t(b, v); const cc = c === 0 ? '' : (c < 0 ? ' − ' : ' + ') + Math.abs(c); return s + cc + ' = 0'; }
function quadEq(L, v) { let p, q, r, s;
  if (L <= 2 || Math.random() < 0.3) { p = 1; r = 1; q = R(-12, 12) || 3; s = R(-12, 12) || -4; if (L >= 3) { q = R(-18, 18) || 5; s = R(-18, 18) || -7; } }
  else { p = pick([2, 3, 4, 5]); r = pick([1, 2, 3]); q = R(-12, 12) || 3; s = R(-12, 12) || -5; }
  // roots q/p and s/r ; (p x − q)(r x − s) = pr x² − (ps+qr)x + qs
  const a = p * r, b = -(p * s + q * r), c = q * s, roots = [q / p, s / r];
  roots.forEach(x => ASSERT(Math.abs(a * x * x + b * x + c) < 1e-9, 'root'));
  const f1 = p === 1 ? `(${v}${q <= 0 ? ' + ' + (-q) : ' − ' + q})` : `(${p}${v}${q <= 0 ? ' + ' + (-q) : ' − ' + q})`, f2 = r === 1 ? `(${v}${s <= 0 ? ' + ' + (-s) : ' − ' + s})` : `(${r}${v}${s <= 0 ? ' + ' + (-s) : ' − ' + s})`;
  return { txt: polyTxt(a, b, c, v), roots, fac: `${f1}${f2} = 0`, rs: roots.map(x => fmt(x, 2)).join(' or ') }; }
const QOPT = ['x > y', 'x ≥ y', 'x < y', 'x ≤ y', 'x = y or no relation can be established'];
function relIdx(X, Y) { const all = f => X.every(x => Y.every(y => f(x, y))), e = 1e-9; const gt = all((x, y) => x > y + e), lt = all((x, y) => x < y - e), ge = all((x, y) => x >= y - e), le = all((x, y) => x <= y + e); if (ge && le) return 4; if (gt) return 0; if (lt) return 2; if (ge) return 1; if (le) return 3; return 4; }
GEN.quad = [
  L => { const A = quadEq(L, 'x'), B = quadEq(L, 'y'), i = relIdx(A.roots, B.roots);
    return { q: `Solve both equations and compare x and y:<br>I. ${A.txt}<br>II. ${B.txt}`, ...FIX(QOPT, i), s: [`I: ${A.fac} → x = ${A.rs}.`, `II: ${B.fac} → y = ${B.rs}.`, `Compare every x with every y → ${QOPT[i]}.`], t: 'Roots ko number line par rakho; agar kisi pair ka order alag ho to "no relation".' }; },
  L => { const A = quadEq(L, 'x'), big = Math.max(...A.roots), ty = R(0, 2), ans = ty === 0 ? big : ty === 1 ? A.roots[0] + A.roots[1] : A.roots[0] * A.roots[1];
    return { q: `For the equation ${A.txt}, find the ${ty === 0 ? 'larger root' : ty === 1 ? 'sum of the roots' : 'product of the roots'}.`, ...N(Math.round(ans * 100) / 100, L, { neg: 1, dp: 2 }), s: [`${A.fac} → roots ${A.rs}.`, `Answer = ${fmt(ans)}.`], t: 'Sum = −b/a, product = c/a.' }; }
];

/* ---- inequality: symbol chains + numeric ---- */
const IQ = ['>', '≥', '<', '≤', '='];
function chainRel(ops, i, j) { // relation between var i and var j (i<j) from ops[i..j-1]
  let down = true, up = true, strict = false; for (let k = i; k < j; k++) { const o = ops[k]; if (o === '>' ) { up = false; strict = true; } else if (o === '≥') { up = false; } else if (o === '<') { down = false; strict = true; } else if (o === '≤') { down = false; } }
  if (down && up) return '='; if (down) return strict ? '>' : '≥'; if (up) return strict ? '<' : '≤'; return null; }
function followsRel(derived, claim) { if (!derived) return false; if (claim === derived) return true; if (claim === '≥' && (derived === '>' || derived === '=')) return true; if (claim === '≤' && (derived === '<' || derived === '=')) return true; return false; }
const COMP = { '>': '≤', '≥': '<', '<': '≥', '≤': '>' };
GEN.ineq = [
  L => { const n = L <= 2 ? 5 : 6, vars = shuffle('ABCDEFGHJKMNPQRSTUVWXYZ'.split('')).slice(0, n); const ops = Array.from({ length: n - 1 }, () => pick(L <= 2 ? ['>', '<', '≥', '≤', '='] : ['>', '<', '≥', '≤', '=', '>', '<'])); if (new Set(ops).size < 3) return null;
    const stmt = vars.map((v, i) => v + (i < n - 1 ? ' ' + ops[i] + ' ' : '')).join('');
    const mk = (a, b, op) => { const i = Math.min(a, b), j = Math.max(a, b); const d = chainRel(ops, i, j); let rel = d; if (a > b && d) rel = { '>': '<', '≥': '≤', '<': '>', '≤': '≥', '=': '=' }[d]; return { txt: `${vars[a]} ${op} ${vars[b]}`, ok: followsRel(rel, op) }; };
    let a = R(0, n - 1), b = R(0, n - 1); if (a === b) return null; let c1, c2; const comp = Math.random() < 0.4;
    if (comp) { const op = pick(['>', '≥', '<', '≤']); c1 = mk(a, b, op); c2 = mk(a, b, COMP[op]); } else { let c = R(0, n - 1), d = R(0, n - 1); if (c === d) return null; c1 = mk(a, b, pick(['>', '≥', '<', '≤', '='])); c2 = mk(c, d, pick(['>', '≥', '<', '≤', '='])); }
    const opts = ['Only conclusion I follows', 'Only conclusion II follows', 'Either I or II follows', 'Neither I nor II follows', 'Both I and II follow'];
    let ans; if (c1.ok && c2.ok) ans = 4; else if (c1.ok) ans = 0; else if (c2.ok) ans = 1; else ans = comp ? 2 : 3;
    return { q: `<b>Statement:</b> ${stmt}<br>Conclusions:<br>I. ${c1.txt}<br>II. ${c2.txt}`, ...FIX(opts, ans), s: [`Combine the chain: a conclusion follows only if the whole chain between those two letters runs in ONE direction.`, `I (${c1.txt}) ${c1.ok ? 'is true' : 'is not definite'}; II (${c2.txt}) ${c2.ok ? 'is true' : 'is not definite'}.`, comp && !c1.ok && !c2.ok ? 'The two conclusions are complementary pair → Either I or II.' : `Answer: ${opts[ans]}.`], t: 'Dono taraf ek hi direction (sab > ya sab <) ho tabhi relation pakka hota hai.' }; },
  L => { const a = R(2, 5), b = R(1, 20), c = R(5, 30), d = R(2, 5), e = R(1, 20), f = R(30, 90), lo = Math.floor((c + b) / a) + 1, hi = Math.ceil((f - e) / d) - 1; let cnt = 0, xs = []; for (let x = -200; x <= 200; x++) if (a * x - b > c && d * x + e < f) { cnt++; xs.push(x); } if (cnt < 1 || cnt > 14) return null;
    return { q: `How many integer values of x satisfy both ${a}x − ${b} > ${c} and ${d}x + ${e} < ${f}?`, ...N(cnt, L, { dp: 0, lo: 0 }), s: [`${a}x > ${c + b} → x > ${fmt((c + b) / a, 2)}.`, `${d}x < ${f - e} → x < ${fmt((f - e) / d, 2)}.`, `Integers: ${xs.join(', ')} → ${cnt}.`], t: 'Dono inequalities ko alag solve karke overlapping integers gino.' }; }
];
