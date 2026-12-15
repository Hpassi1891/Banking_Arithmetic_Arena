"use strict";
/* ---------- inline SVG chart builders (strings; theme colours via CSS variables) ---------- */
const SC = i => `var(--s${(i % 6) + 1})`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function axisMax(v) { if (v <= 0) return 10; const k = Math.pow(10, Math.floor(Math.log10(v))), m = v / k; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * k; }
function legendHtml(names) { return '<div class="legend">' + names.map((n, i) => `<span><i style="background:${SC(i)}"></i>${esc(n)}</span>`).join('') + '</div>'; }
function svgFrame(W, H, ymax, ticks, pl, pt, pw, ph) {
  let g = '';
  for (let i = 0; i <= ticks; i++) { const y = pt + ph - ph * i / ticks, v = ymax * i / ticks; g += `<line x1="${pl}" x2="${pl + pw}" y1="${y}" y2="${y}" class="gl"/><text x="${pl - 4}" y="${y + 3}" text-anchor="end" class="ax">${fmt(v, 1)}</text>`; }
  return g;
}
function svgBars(cats, series, o) {
  o = o || {}; const W = 360, H = o.h || 220, pl = 34, pt = 12, pw = W - pl - 8, ph = H - pt - 30, mx = axisMax(Math.max(1, ...series.flatMap(s => s.vals))), n = cats.length, m = series.length, gw = pw / n, bw = Math.min(26, gw * 0.8 / m);
  let b = svgFrame(W, H, mx, 4, pl, pt, pw, ph); const lab = n * m <= 16 && !o.noVal;
  series.forEach((s, si) => s.vals.forEach((v, ci) => { const h = ph * v / mx, x = pl + ci * gw + (gw - bw * m) / 2 + si * bw, y = pt + ph - h; b += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 1.5).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="2" fill="${o.colors ? o.colors[ci % o.colors.length] : SC(si)}"><title>${esc(s.name)} ${esc(cats[ci])}: ${fmt(v, 2)}</title></rect>`; if (lab) b += `<text x="${(x + bw / 2 - 0.7).toFixed(1)}" y="${(y - 2).toFixed(1)}" text-anchor="middle" class="vl">${fmt(v, 1)}</text>`; }));
  const step = n > 14 ? Math.ceil(n / 8) : 1; cats.forEach((c, i) => { if (i % step === 0) b += `<text x="${(pl + i * gw + gw / 2).toFixed(1)}" y="${H - 14}" text-anchor="middle" class="ax">${esc(String(c).slice(0, 8))}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Bar chart')}" class="chart">${b}</svg>` + (m > 1 ? legendHtml(series.map(s => s.name)) : '');
}
function svgLines(cats, series, o) {
  o = o || {}; const W = 360, H = o.h || 220, pl = 34, pt = 12, pw = W - pl - 14, ph = H - pt - 30, all = series.flatMap(s => s.vals), mx = o.max || axisMax(Math.max(1, ...all)), n = cats.length, xs = i => pl + 6 + (pw - 12) * (n === 1 ? 0.5 : i / (n - 1));
  let b = svgFrame(W, H, mx, 4, pl, pt, pw, ph); const lab = series.length <= 2 && n <= 8 && !o.noVal;
  series.forEach((s, si) => { const pts = s.vals.map((v, i) => `${xs(i).toFixed(1)},${(pt + ph - ph * v / mx).toFixed(1)}`); b += `<polyline points="${pts.join(' ')}" fill="none" stroke="${SC(si)}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`; s.vals.forEach((v, i) => { const x = xs(i), y = pt + ph - ph * v / mx; b += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${SC(si)}"><title>${esc(s.name)} ${esc(cats[i])}: ${fmt(v, 2)}</title></circle>`; if (lab) b += `<text x="${x.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="vl">${fmt(v, 1)}</text>`; }); });
  const step = n > 14 ? Math.ceil(n / 8) : 1; cats.forEach((c, i) => { if (i % step === 0) b += `<text x="${xs(i).toFixed(1)}" y="${H - 14}" text-anchor="middle" class="ax">${esc(String(c).slice(0, 8))}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Line chart')}" class="chart">${b}</svg>` + (series.length > 1 ? legendHtml(series.map(s => s.name)) : '');
}
function svgPie(items, o) {
  o = o || {}; const W = 360, H = 230, cx = 180, cy = 112, r = 96, tot = sum(items.map(i => i.pct)); let a0 = -Math.PI / 2, b = '';
  items.forEach((it, i) => { const a1 = a0 + 2 * Math.PI * it.pct / tot, large = a1 - a0 > Math.PI ? 1 : 0, p = (a, k) => [cx + (k || r) * Math.cos(a), cy + (k || r) * Math.sin(a)], s = p(a0), e = p(a1), mid = (a0 + a1) / 2, tp = p(mid, r * 0.66);
    b += `<path d="M${cx} ${cy} L${s[0].toFixed(1)} ${s[1].toFixed(1)} A${r} ${r} 0 ${large} 1 ${e[0].toFixed(1)} ${e[1].toFixed(1)} Z" fill="${SC(i)}" stroke="var(--card)" stroke-width="2"><title>${esc(it.label)}: ${it.pct}%</title></path>`;
    if (it.pct >= 6) b += `<text x="${tp[0].toFixed(1)}" y="${(tp[1] + 4).toFixed(1)}" text-anchor="middle" class="pl">${it.pct}%</text>`; a0 = a1; });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Pie chart')}" class="chart">${b}</svg>` + legendHtml(items.map(i => `${i.label} (${i.pct}%)`));
}
function svgHBars(items, o) { // [{label, v, n?}] v in 0..max
  o = o || {}; const W = 360, rowH = 24, H = items.length * rowH + 8, lw = 118, pw = W - lw - 40, mx = o.max || 100;
  let b = ''; items.forEach((it, i) => { const y = 4 + i * rowH, w = Math.max(0, pw * it.v / mx), col = it.v >= 75 ? 'var(--good)' : it.v >= 50 ? 'var(--warn)' : 'var(--bad)'; b += `<text x="${lw - 6}" y="${y + 15}" text-anchor="end" class="ax2">${esc(it.label.slice(0, 20))}</text><rect x="${lw}" y="${y + 3}" width="${pw}" height="14" rx="3" class="track"/><rect x="${lw}" y="${y + 3}" width="${w.toFixed(1)}" height="14" rx="3" fill="${col}"/><text x="${lw + pw + 4}" y="${y + 15}" class="vl2">${fmt(it.v, 0)}%</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Accuracy by topic')}" class="chart hb">${b}</svg>`;
}
/* DI renderers */
function tableHtml(t) {
  const hasTot = !!t.totals, cn = t.colNames; let h = `<div class="tw"><table class="di"><thead><tr><th>${esc(t.rowHead || '')}</th>${cn.map(c => `<th>${esc(c)}</th>`).join('')}${hasTot ? '<th>Total</th>' : ''}</tr></thead><tbody>`;
  t.data.forEach((r, i) => { h += `<tr><th scope="row">${esc(t.rowNames[i])}</th>${r.map(v => v === null ? '<td class="miss" aria-label="missing value">?</td>' : `<td>${fmtG(v, 2)}</td>`).join('')}${hasTot ? `<td class="tot">${fmtG(t.totals.rows[i], 2)}</td>` : ''}</tr>`; });
  if (hasTot) h += `<tr class="trow"><th scope="row">Total</th>${t.totals.cols.map(v => `<td class="tot">${fmtG(v, 2)}</td>`).join('')}<td class="tot">${fmtG(sum(t.totals.cols), 2)}</td></tr>`;
  return h + '</tbody></table></div>';
}
function renderSet(s) {
  if (!s) return '';
  const ttl = t => `<div class="dt">${esc(t)}</div>`;
  if (s.kind === 'table') return ttl(s.title + (s.unit ? ' ' + s.unit : '')) + tableHtml(s);
  if (s.kind === 'bar') return ttl(s.title + ' ' + (s.unit || '')) + svgBars(s.cats, s.series, { label: s.title });
  if (s.kind === 'line') return ttl(s.title + ' ' + (s.unit || '')) + svgLines(s.cats, s.series, { label: s.title });
  if (s.kind === 'pie') return ttl(s.title) + svgPie(s.items, { label: s.title });
  if (s.kind === 'caselet') return `<p class="caselet">${esc(s.text)}</p>`;
  if (s.kind === 'mixed') return ttl(s.pie.title) + svgPie(s.pie.items, { label: s.pie.title }) + ttl(s.table.title) + tableHtml(s.table);
  return '';
}
