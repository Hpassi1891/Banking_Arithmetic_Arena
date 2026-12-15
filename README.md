# Banking Arithmetic Arena

Single-file, offline MCQ practice app for SBI / IBPS / RRB / NABARD / RBI quantitative aptitude.

- **Play:** open `Banking-Arithmetic-Arena.html` in any browser (no install, no network).
- **Edit:** change files in `src/` (config at the top of `src/js/01-config.js`), then `node build.js`.
- **Verify generators:** `node test/verify.js 200` (structure checks + internal answer assertions on ~40k generated questions).

Source layout: `01-config` · `02-util` (option builders) · `03–06-gen-*` (topic generators) · `07-gen-di` (DI sets) ·
`08-charts` (inline SVG) · `09-bank` (hand-written questions) · `10-engine` · `11-store` · `12-ui` · `13-boot`.
