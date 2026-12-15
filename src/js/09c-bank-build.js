"use strict";
const HB = HB_RAW.map((r, i) => ({ topic: r[0], lo: r[1], hi: r[2], d: r[3], q: r[4], o: r[5], a: r[6], s: r[7], t: r[8], v: r[9], hid: 'h' + i }));
const HB_BY = {}; HB.forEach(h => (HB_BY[h.topic] = HB_BY[h.topic] || []).push(h));
