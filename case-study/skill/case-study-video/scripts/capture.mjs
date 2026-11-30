// A real phone-sized screen recording of a web page (e.g. a dhanhelp.in calculator) driven by a list of steps, for
// DOCU.phoneCapture(). Every tap / key press is logged with its time and position, so the video's fingertip and
// number pad land exactly where the page reacted.
//
//   node capture.mjs <project> <url> --as <id> --steps <steps.json> [--w 390] [--h 844]
//
// steps.json — an array, run in order:
//   { "scroll": 322 }                                  jump to a scroll position (before recording starts: first step)
//   { "wait": 800 }                                    ms
//   { "tap": { "role": "button", "name": "Edit Monthly Investment" } }   or { "tap": { "text": "5Y" } } / { "selector": "…" }
//   { "clear": true }                                  select-all + delete in the focused field
//   { "type": "10000", "delay": 210 }                  types one key at a time (each logged as a key tap)
//   { "key": "Enter" }
//   { "scrollY": 322, "dur": 0.3 }                     smooth scroll to an absolute position
//   { "scrollTo": { "text": "5Y", "offset": -150 }, "dur": 1.2 }   smooth scroll to an element
// Writes src/assets/clips/<id>/0001.jpg… at 30 fps + meta.json (with the taps), updates src/clips.js and credits.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const require = createRequire(import.meta.url);
const HOME = process.env.PENCIL_HOME || path.join(os.homedir(), '.cache', 'pencil-explainer');
const { chromium } = require(path.join(HOME, 'node_modules', 'playwright'));
const argv = process.argv.slice(2), arg = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const [proj, url] = argv;
const id = arg('--as'), stepsFile = arg('--steps'), VW = +arg('--w', 390), VH = +arg('--h', 844);
if (!proj || !url || !id || !stepsFile) { console.error('usage: capture.mjs <project> <url> --as <id> --steps <steps.json> [--w 390 --h 844]'); process.exit(1); }
const steps = JSON.parse(readFileSync(stepsFile, 'utf8'));
const out = path.join(proj, 'src', 'assets', 'clips', id);

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' });
let i0 = 0;
while (steps[i0] && steps[i0].scroll != null) {          // leading jumps happen before recording; waits are recorded (idle lead-in)
  await p.evaluate((y) => window.scrollTo(0, y), steps[i0].scroll);
  i0++;
}
await p.waitForTimeout(600);
const cdp = await ctx.newCDPSession(p);
const frames = [], taps = [];
cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: f.metadata.timestamp, data: f.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {} });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VW * 2, maxHeight: VH * 2, everyNthFrame: 1 });
const T0 = Date.now() / 1000, now = () => Date.now() / 1000 - T0;
await p.evaluate(() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0.01;pointer-events:none'; document.body.appendChild(d); let k = 0; const f = () => { d.style.transform = `translateX(${k++ % 2}px)`; requestAnimationFrame(f); }; f(); });
const find = (q) => q.role ? p.getByRole(q.role, { name: q.name, exact: q.exact ?? true }) : q.text ? p.getByText(q.text, { exact: q.exact ?? true }) : p.locator(q.selector);
const smooth = async (y1, dur) => {
  const y0 = await p.evaluate(() => window.scrollY), n = Math.max(1, Math.round(dur * 30));
  for (let i = 1; i <= n; i++) { const u = i / n, e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; await p.evaluate((y) => window.scrollTo(0, y), y0 + (y1 - y0) * e); await p.waitForTimeout(33); }
};
for (const s of steps.slice(i0)) {
  if (s.wait != null) await p.waitForTimeout(s.wait);
  else if (s.scroll != null) await p.evaluate((y) => window.scrollTo(0, y), s.scroll);
  else if (s.scrollY != null) await smooth(s.scrollY, s.dur ?? 0.4);
  else if (s.scrollTo) { const loc = find(s.scrollTo).first(); const y = await loc.evaluate((e, off) => window.scrollY + e.getBoundingClientRect().top + off, s.scrollTo.offset ?? -150); await smooth(y, s.dur ?? 1); }
  else if (s.tap) { const loc = find(s.tap).first(); const bb = await loc.boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2; taps.push({ t: now(), x, y }); await p.touchscreen.tap(x, y); }
  else if (s.clear) { await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('Backspace'); }
  else if (s.type != null) { for (const ch of String(s.type)) { taps.push({ t: now(), key: ch }); await p.keyboard.type(ch); await p.waitForTimeout(s.delay ?? 200); } }
  else if (s.key) { taps.push({ t: now(), key: s.key }); await p.keyboard.press(s.key); }
}
await p.waitForTimeout(300);
await cdp.send('Page.stopScreencast');
await b.close();
if (!frames.length) { console.error('no frames recorded'); process.exit(1); }

// resample to 30 fps (nearest earlier frame) and register the clip
const t0 = frames[0].t, ft = frames.map((f) => f.t - t0), span = ft[ft.length - 1];
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const n = Math.floor(span * 30) + 1;
for (let k = 0, j = 0; k < n; k++) {
  while (j < ft.length - 1 && ft[j + 1] <= k / 30) j++;
  writeFileSync(path.join(out, String(k + 1).padStart(4, '0') + '.jpg'), Buffer.from(frames[j].data, 'base64'));
}
const shift = t0 - T0;                                   // tap times on the recording's clock
const meta = { n, fps: 30, w: VW * 2, h: VH * 2, vw: VW, vh: VH, taps: taps.map((x) => ({ ...x, t: +(x.t - shift).toFixed(3) })) };
writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta));
const reg = {};
for (const d of readdirSync(path.join(proj, 'src', 'assets', 'clips'))) {
  const m = path.join(proj, 'src', 'assets', 'clips', d, 'meta.json');
  if (existsSync(m)) reg[d] = JSON.parse(readFileSync(m, 'utf8'));
}
writeFileSync(path.join(proj, 'src', 'clips.js'), 'window.CLIPS = ' + JSON.stringify(reg) + ';\n');
const cpath = path.join(proj, 'photos', 'credits.json');
mkdirSync(path.dirname(cpath), { recursive: true });
const cr = existsSync(cpath) ? JSON.parse(readFileSync(cpath, 'utf8')) : {};
cr['clip:' + id] = { file: `assets/clips/${id}/`, kind: 'screen capture', from: url, credit: 'screen capture of ' + new URL(url).host, licence: 'own site' };
writeFileSync(cpath, JSON.stringify(cr, null, 2));
console.log(`capture   clip:${id}  ${n} frames (${(n / 30).toFixed(2)} s)  ${VW}×${VH} CSS px @2x`);
console.log(`taps      ${meta.taps.map((x) => x.key != null ? `${x.t}s "${x.key}"` : `${x.t}s (${Math.round(x.x)},${Math.round(x.y)})`).join('  ')}`);
console.log(`use       D.phoneCapture({ id: '${id}', t: <card start> })   — the recording starts with the card`);
