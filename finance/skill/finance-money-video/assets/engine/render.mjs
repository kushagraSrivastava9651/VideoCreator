// Renders src/video.html frame by frame with headless Chromium and muxes it with the audio.
//   node src/render.mjs --events                    sound cues → build/events.json (also a fast check of scenes.js)
//   node src/render.mjs --stills 1.5,6 [--scale 1]  preview PNGs → build/stills/
//   node src/render.mjs --audio mix.wav --out <file.mp4> [--scale 2]   full render (scale 2 = 4K)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const HOME = process.env.PENCIL_HOME || path.join(os.homedir(), '.cache', 'pencil-explainer');
const pw = path.join(HOME, 'node_modules', 'playwright');
const { chromium } = require(existsSync(pw) ? pw : 'playwright');

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const stills = arg('--stills');
const events = process.argv.includes('--events');
const SCALE = Number(arg('--scale') || (stills ? 1 : 2));
const AUDIO = path.join(ROOT, 'build', arg('--audio') || 'dialogue.wav');
const WORKERS = Number(arg('--workers') || Math.max(2, Math.min(6, os.cpus().length - 2)));
const OUT = path.resolve(arg('--out') || path.join(ROOT, 'build', 'video.mp4'));
const STILL_DIR = path.join(ROOT, 'build', arg('--still-dir') || 'stills');
const pageUrl = pathToFileURL(path.join(ROOT, 'src', 'video.html')).href;
const tl = JSON.parse((await readFile(path.join(ROOT, 'src', 'timeline.js'), 'utf8')).replace(/^window\.TIMELINE = /, '').replace(/;\s*$/, ''));
const VW = tl.width || 1080, VH = tl.height || 1920;

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: SCALE });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.stack || e.message));
  await page.goto(pageUrl);
  await page.waitForFunction(() => window.READY || window.ERR, null, { timeout: 60000 }).catch(() => {});
  const err = await page.evaluate(() => window.ERR);
  if (err || errors.length || !(await page.evaluate(() => window.READY))) {
    throw new Error('scenes.js failed to build:\n' + (errors.join('\n') || err || 'page never became ready (does scenes.js end with E.finalize(); ?)'));
  }
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const run = (cmd, args) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('exit', (c) => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}`))));
});

const browser = await chromium.launch();
try {
  if (events) {
    const page = await openPage(browser);
    // render a few frames as a smoke test: errors inside per-frame code only show up here
    const errs = await page.evaluate((d) => { const out = []; for (const t of [0, d * 0.25, d * 0.5, d * 0.75, d - 0.05]) { try { window.renderFrame(t); } catch (e) { out.push(`t=${t.toFixed(2)}: ${e.stack || e}`); } } return out; }, tl.duration);
    if (errs.length) throw new Error('renderFrame failed:\n' + errs.join('\n'));
    // YouTube mobile safe area (9:16 only): text must stay clear of the Shorts overlays — the title, channel name,
    // Subscribe button and description (below y 1480) and the like / comment / share column (x > 900, y 880–1480).
    const SAFE = { bottom: 1480, colX: 900, colTop: 880 };
    const safe = await page.evaluate(({ d, S }) => {
      const E = window.E; if (!(E.H > E.W)) return [];
      const svg = document.getElementById('stage'), R = svg.getBoundingClientRect(), k = R.width / E.W, hits = new Map();
      for (let t = 0.05; t < d; t += 0.2) {
        window.renderFrame(t);
        for (const el of svg.querySelectorAll('text')) {
          const str = (el.textContent || '').trim(); if (!str) continue;
          let n = el, o = 1, off = false;
          while (n && n !== svg && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden') { off = true; break; } o *= +cs.opacity; n = n.parentNode; }
          if (off || o < 0.15) continue;
          const b = el.getBoundingClientRect(); if (!b.width) continue;
          const x1 = (b.right - R.left) / k, y0 = (b.top - R.top) / k, y1 = (b.bottom - R.top) / k;
          let why = null;
          if (y1 > S.bottom + 4) why = `reaches y ${Math.round(y1)}: keep text above y ${S.bottom} (YouTube's title, channel name and Subscribe button sit below)`;
          else if (x1 > S.colX + 4 && y1 > S.colTop && y0 < S.bottom) why = `reaches x ${Math.round(x1)} at y ${Math.round(y0)}–${Math.round(y1)}: the like / comment / share column (x > ${S.colX}, y ${S.colTop}–${S.bottom})`;
          if (why && !hits.has(str)) hits.set(str, `t=${t.toFixed(2)}  "${str.slice(0, 40)}" ${why}`);
        }
      }
      return [...hits.values()];
    }, { d: tl.duration, S: SAFE });
    if (safe.length) console.log('WARNING safe area (YouTube mobile overlays):\n  ' + safe.join('\n  '));
    await mkdir(path.join(ROOT, 'build'), { recursive: true });
    await writeFile(path.join(ROOT, 'build', 'events.json'), JSON.stringify(await page.evaluate(() => window.EVENTS)));
    console.log(`ok — storyboard builds; ${tl.duration.toFixed(2)} s, ${VW}x${VH}; wrote build/events.json`);
  } else if (stills) {
    await mkdir(STILL_DIR, { recursive: true });
    const page = await openPage(browser);
    for (const t of stills.split(',').map(Number)) {
      await page.evaluate((tt) => window.renderFrame(tt), t);
      const f = path.join(STILL_DIR, `t${t.toFixed(2).padStart(6, '0')}.png`);
      await page.screenshot({ path: f });
      console.log(f);
    }
  } else {
    const dir = path.join(ROOT, 'build', 'frames');
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });
    const first = await openPage(browser);
    const { frames, fps } = await first.evaluate(() => ({ frames: window.FRAMES, fps: window.FPS }));
    const pages = [first, ...(await Promise.all(Array.from({ length: WORKERS - 1 }, () => openPage(browser))))];
    let next = 0, done = 0;
    const t0 = Date.now();
    await Promise.all(pages.map(async (page) => {
      for (;;) {
        const i = next++;
        if (i >= frames) return;
        await page.evaluate((tt) => window.renderFrame(tt), i / fps);
        await writeFile(path.join(dir, `f${String(i).padStart(5, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 100 }));
        if (++done % 150 === 0) console.log(`${done}/${frames} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
    }));
    await mkdir(path.dirname(OUT), { recursive: true });
    const big = SCALE >= 2;
    await run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, 'f%05d.jpg'), '-i', AUDIO,
      // upload quality: near-lossless, tuned for flat animation; aq-mode 3 keeps the dark gradients from banding, and a
      // CRF 14 is near-lossless on this content (≈ 15 Mbps), so YouTube's 4K re-encode starts from a clean master
      '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', big ? '14' : '18', '-x264-params', 'aq-mode=3:aq-strength=0.9',
      ...(big ? ['-level', '5.2', '-maxrate', '80M', '-bufsize', '120M'] : []), '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-color_range', 'tv',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=in_range=pc:out_range=tv',
      '-c:a', 'aac', '-b:a', '256k', '-ac', '2', '-ar', '48000', '-movflags', '+faststart', '-frames:v', String(frames), OUT]);
    console.log('wrote', OUT);
  }
} finally {
  await browser.close();
}
