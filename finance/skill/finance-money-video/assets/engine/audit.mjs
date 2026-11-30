// Layout audit for every frame: node src/audit.mjs [--step 0.2]
// Renders the storyboard at layout scale and, every `step` seconds, measures every visible text element:
//   OVERLAP   two visible texts intersect (more than 8 % of the smaller one)
//   SPILL     a text runs outside the filled box (pill / card / button / coin) its centre sits in
//   OFF-CENTRE a text that is alone in its box is not on the box's centre line (> 10 % of the box height)
//   EDGE      a text leaves the frame (≤ 24 px margin)
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const HOME = path.join(os.homedir(), '.cache', 'pencil-explainer');
const pw = path.join(HOME, 'node_modules', 'playwright');
const { chromium } = require(existsSync(pw) ? pw : 'playwright');
const i = process.argv.indexOf('--step'), STEP = i > 0 ? Number(process.argv[i + 1]) : 0.2;
const tl = JSON.parse((await readFile(path.join(ROOT, 'src', 'timeline.js'), 'utf8')).replace(/^window\.TIMELINE = /, '').replace(/;\s*$/, ''));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: tl.width, height: tl.height }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(ROOT, 'src', 'video.html')).href);
await page.waitForFunction(() => window.READY || window.ERR, null, { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
const out = await page.evaluate(({ d, step }) => {
  const E = window.E, svg = document.getElementById('stage'), R = svg.getBoundingClientRect(), k = R.width / E.W;
  const vis = (el) => { let n = el, o = 1; while (n && n !== svg && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; n = n.parentNode; } return o; };
  const box = (el) => { const b = el.getBoundingClientRect(); return { x0: (b.left - R.left) / k, y0: (b.top - R.top) / k, x1: (b.right - R.left) / k, y1: (b.bottom - R.top) / k }; };
  const area = (b) => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
  const inter = (a, b) => area({ x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });
  const hits = new Map();
  const add = (key, msg) => { if (!hits.has(key)) hits.set(key, msg); };
  for (let t = 0.05; t < d; t += step) {
    window.renderFrame(t);
    const texts = [];
    for (const el of svg.querySelectorAll('text')) {
      const s = (el.textContent || '').trim(); if (!s) continue;
      if (vis(el) < 0.75) continue;                        // skip texts mid-fade
      const b = box(el); if (b.x1 - b.x0 < 2) continue;
      texts.push({ el, s, b });
    }
    // filled shapes that can hold a label
    const shapes = [];
    for (const el of svg.querySelectorAll('rect, path, circle, ellipse')) {
      const f = el.getAttribute('fill'); if (!f || f === 'none') continue;
      if (vis(el) < 0.75) continue;
      const b = box(el), A = area(b); if (A < 900 || A > 0.35 * E.W * E.H) continue;
      shapes.push({ el, b, A });
    }
    // every visible object shape (fill or stroke), for COVER: a text sitting on an object that isn't its own box
    const objs = [];
    for (const el of svg.querySelectorAll('rect, path, circle, ellipse, polygon')) {
      const f = el.getAttribute('fill'), st = el.getAttribute('stroke');
      if ((!f || f === 'none') && (!st || st === 'none')) continue;
      const o = vis(el) * (+(el.getAttribute('opacity') ?? 1)) * (+(el.getAttribute('fill-opacity') ?? 1)); if (o < 0.4) continue;
      if (f && f.startsWith('url(') && !st) continue;                       // light pools / gradients behind everything
      const b = box(el), A = area(b); if (A < 1600 || A > 0.3 * E.W * E.H) continue;
      objs.push({ el, b, A });
    }
    for (let a = 0; a < texts.length; a++) {
      const A = texts[a];
      if (A.b.x0 < -2 || A.b.y0 < -2 || A.b.x1 > E.W + 2 || A.b.y1 > E.H + 2) add('E' + A.s, `t=${t.toFixed(1)}  EDGE        "${A.s.slice(0, 40)}" leaves the frame`);
      for (let b = a + 1; b < texts.length; b++) {
        const B = texts[b]; if (A.s === B.s && Math.abs(A.b.x0 - B.b.x0) < 6) continue;   // outline / shadow copies
        const I = inter(A.b, B.b); if (I > 0.08 * Math.min(area(A.b), area(B.b))) add('O' + A.s + '|' + B.s, `t=${t.toFixed(1)}  OVERLAP     "${A.s.slice(0, 32)}"  ×  "${B.s.slice(0, 32)}"`);
      }
      // COVER: the text lies over an object whose box does NOT hold the text's centre (it isn't the text's own box)
      { const cx0 = (A.b.x0 + A.b.x1) / 2, cy0 = (A.b.y0 + A.b.y1) / 2, ta = area(A.b);
        for (const O of objs) {
          if (cx0 > O.b.x0 && cx0 < O.b.x1 && cy0 > O.b.y0 && cy0 < O.b.y1) continue;
          if (O.el.closest('g') && A.el.closest('g') && O.el.closest('g') === A.el.closest('g')) continue;   // drawn together (a prop and its own label)
          const I = inter(A.b, O.b); if (I > 0.12 * ta) { add('V' + A.s + '|' + (O.el.getAttribute('d') || O.el.tagName).slice(0, 20), `t=${t.toFixed(1)}  COVER       "${A.s.slice(0, 40)}" sits over a ${O.el.tagName} (${Math.round(100 * I / ta)}% of the text)`); break; }
        } }
      // the smallest filled shape whose box holds the text's centre = its container
      const cx = (A.b.x0 + A.b.x1) / 2, cy = (A.b.y0 + A.b.y1) / 2;
      let C = null; for (const S of shapes) if (cx > S.b.x0 && cx < S.b.x1 && cy > S.b.y0 && cy < S.b.y1 && (!C || S.A < C.A)) C = S;
      if (!C) continue;
      const tw = A.b.x1 - A.b.x0, th = A.b.y1 - A.b.y0, cw = C.b.x1 - C.b.x0, ch = C.b.y1 - C.b.y0;
      if (cw < tw * 0.9 || ch < th * 0.9) continue;          // text bigger than the shape: it's a backdrop decoration, not a box
      const spill = Math.max(C.b.x0 - A.b.x0, A.b.x1 - C.b.x1, C.b.y0 - A.b.y0, A.b.y1 - C.b.y1);
      if (spill > 3) add('S' + A.s, `t=${t.toFixed(1)}  SPILL       "${A.s.slice(0, 40)}" runs ${Math.round(spill)} px outside its box`);
      const inBox = texts.filter((T) => { const x = (T.b.x0 + T.b.x1) / 2, y = (T.b.y0 + T.b.y1) / 2; return x > C.b.x0 && x < C.b.x1 && y > C.b.y0 && y < C.b.y1; });
      if (inBox.length === 1 && ch < 260) {
        // glyph box of capitals/digits: Chromium's text box includes ascender/descender room; compare its centre with the box centre
        const off = Math.abs(cy - (C.b.y0 + C.b.y1) / 2);
        if (off > 0.1 * ch && off > 4) add('C' + A.s, `t=${t.toFixed(1)}  OFF-CENTRE  "${A.s.slice(0, 40)}" is ${Math.round(off)} px off its box's centre line`);
      }
    }
  }
  return [...hits.values()];
}, { d: tl.duration, step: STEP });
await browser.close();
console.log(out.length ? out.join('\n') : 'audit: no overlaps, spills, off-centre labels or edge cuts');
console.log(`\n${out.length} issue(s), sampled every ${STEP} s over ${tl.duration.toFixed(1)} s`);
