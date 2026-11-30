// Renders src/video.html frame by frame with headless Chromium and muxes it with the audio.
//   node src/render.mjs --stills 1.5,6     preview PNGs for those times → build/stills/
//   node src/render.mjs --events           dump sound cues → build/events.json   (also a fast syntax check of scenes.js)
//   add --page thumbnail.html to render another page from src/ instead of video.html
//   node src/render.mjs --audio mix.wav    full render → build/<name>.mp4  (audio file is read from build/)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
// Playwright lives in the shared tool cache that scripts/setup.sh creates.
const HOME = process.env.PENCIL_HOME || path.join(os.homedir(), '.cache', 'pencil-explainer');
const pw = path.join(HOME, 'node_modules', 'playwright');
const { chromium } = require(existsSync(pw) ? pw : 'playwright');

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const stills = arg('--stills');
const events = process.argv.includes('--events');
const AUDIO = path.join(ROOT, 'build', arg('--audio') || 'dialogue.wav');
const WORKERS = Number(arg('--workers') || Math.max(2, Math.min(6, os.cpus().length - 2)));
const OUT = path.join(ROOT, 'build', arg('--name') || 'video.mp4');
const pageUrl = pathToFileURL(path.join(ROOT, 'src', arg('--page') || 'video.html')).href;

// The page size: 1080 × 1920 for a Short, 1920 × 1080 when src/format.js says landscape (a long-form video).
const fmtFile = path.join(ROOT, 'src', 'format.js');
const LAND = existsSync(fmtFile) && /landscape/.test(readFileSync(fmtFile, 'utf8'));
const VW = LAND ? 1920 : 1080, VH = LAND ? 1080 : 1920;
// SCALE renders the same page at a higher pixel density: 2 = 4K (2160 × 3840 Short, 3840 × 2160 long-form), with type,
// charts and vector graphics drawn sharp at that size (photos and footage are scaled from their own resolution).
// `cs build` renders 4K by default; `--scale 1` (or CS_SCALE=1) gives 1080p. Previews and stills stay at 1×.
const SCALE = Number(arg('--scale') || 1);
async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: SCALE });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.stack || e.message));
  await page.goto(pageUrl);
  await page.waitForFunction(() => window.READY || window.ERR, null, { timeout: 30000 }).catch(() => {});
  const err = await page.evaluate(() => window.ERR);
  if (err || errors.length || !(await page.evaluate(() => window.READY))) {
    throw new Error('scenes.js failed to build:\n' + (err || errors.join('\n') || 'page never became ready (does scenes.js end with finalize(); window.READY = true; ?)'));
  }
  return page;
}
const run = (cmd, args) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('exit', (c) => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}`))));
});

const browser = await chromium.launch();
const extra = [];   // the other workers' browsers during a full render
try {
  if (events) {
    const page = await openPage(browser);
    await mkdir(path.join(ROOT, 'build'), { recursive: true });
    await writeFile(path.join(ROOT, 'build', 'events.json'), JSON.stringify(await page.evaluate(() => window.EVENTS)));
    console.log('wrote build/events.json');
    // design-standard warnings from the storyboard (window.WARN): the check still passes, but fix them before building
    for (const w of await page.evaluate(() => window.WARN || [])) console.log('warning: ' + w);
    // … and the layout audit: margins, spacing, hierarchy and density, measured on the frames (design.js → layoutAudit)
    for (const w of await page.evaluate(() => (window.DS && window.DS.layoutAudit ? window.DS.layoutAudit() : []))) console.log('warning: ' + w);
  } else if (stills) {
    const dir = path.join(ROOT, 'build', 'stills');
    await mkdir(dir, { recursive: true });
    const page = await openPage(browser);
    for (const t of stills.split(',').map(Number)) {
      await page.evaluate((tt) => window.renderFrame(tt), t);
      const f = path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.png`);
      await page.screenshot({ path: f });
      console.log(f);
    }
  } else {
    const dir = path.join(ROOT, 'build', 'frames');
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });
    const first = await openPage(browser);
    const { frames, fps } = await first.evaluate(() => ({ frames: window.FRAMES, fps: window.FPS }));
    // one browser per worker: pages that share a browser queue behind each other for screenshots (and can stall for
    // minutes on a heavy frame), separate browsers really do run side by side
    extra.push(...(await Promise.all(Array.from({ length: WORKERS - 1 }, () => chromium.launch()))));
    const pages = [first, ...(await Promise.all(extra.map((b) => openPage(b))))];
    let next = 0, done = 0;
    const t0 = Date.now();
    await Promise.all(pages.map(async (page) => {
      for (;;) {
        const i = next++;
        if (i >= frames) return;
        await page.evaluate((tt) => window.renderFrame(tt), i / fps);
        await writeFile(path.join(dir, `f${String(i).padStart(5, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: SCALE > 1 ? 95 : 98, timeout: 180000 }));
        if (++done % 300 === 0) console.log(`${done}/${frames} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
    }));
    await mkdir(path.dirname(OUT), { recursive: true });
    await run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, 'f%05d.jpg'), '-i', AUDIO,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', SCALE > 1 ? '18' : '17', '-profile:v', 'high', ...(SCALE > 1 ? ['-level:v', '5.2'] : []), '-pix_fmt', 'yuv420p', '-color_range', 'tv',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=in_range=pc:out_range=tv',
      '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-ar', '48000', '-movflags', '+faststart', '-frames:v', String(frames), OUT]);
    console.log('wrote', OUT);
  }
} finally {
  await Promise.all([browser, ...extra].map((b) => b.close()));
}
