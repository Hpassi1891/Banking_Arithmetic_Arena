"use strict";
/* ---------- boot ---------- */
(function boot() {
  ST = loadState(); applyTheme(); SU = defSU(ST.last.exam, ST.last.stage);
  if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'), f = () => { if (ST.settings.theme === 'auto') applyTheme(); }; mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener && mq.addListener(f); }
  document.addEventListener('click', ev => {
    const g = ev.target.closest('[data-go]'); if (g) { if (VIEW === 'quiz' && Q && !Q.done) return; RESETC = false; go(g.dataset.go); return; }
    onClick(ev);
  });
  document.addEventListener('change', onChange);
  document.addEventListener('input', ev => { const f = ev.target.dataset && ev.target.dataset.f; if (f === 'customN' || f === 'imptxt') onChange(ev); });
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Q && !Q.done && VIEW === 'quiz') tickNow(); });
  $('#themeBtn').addEventListener('click', () => { ST.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); if (VIEW === 'settings') render(); });
  render();
})();
