// Designed thumbnails: renders <project>/src/thumb.html?v=<variant>&f=v|h for each variant, at 1080×1920 (the Short)
// and 1280×720 (wide), to <out>/<variant>-shorts-9x16.{png,jpg} and <variant>-wide-16x9.{png,jpg}.
// It prints any text block that runs off the page, and writes feed-check.png: every variant at 168 px wide on a white
// feed and 320 px wide on a dark one, the sizes they are seen at.
//   node thumbs.mjs <project dir> <out dir> a b c
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import { execFileSync } from 'child_process';
import path from 'path';
import os from 'os';
const require = createRequire(import.meta.url);
const home = process.env.PENCIL_HOME || path.join(os.homedir(), '.cache/pencil-explainer');
const { chromium } = require(path.join(home, 'node_modules/playwright'));
const [proj, out, ...vs] = process.argv.slice(2);
const variants = vs.length ? vs : ['a', 'b', 'c'];
const browser = await chromium.launch();
const made = [];
for (const v of variants) for (const f of ['v', 'h']) {
  const [w, h] = f === 'v' ? [1080, 1920] : [1280, 720];
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.join(proj, 'src/thumb.html')).href + `?v=${v}&f=${f}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 20000 });
  const png = path.join(out, `${v}-${f === 'v' ? 'shorts-9x16' : 'wide-16x9'}.png`);
  await page.screenshot({ path: png });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-q:v', '2', '-pix_fmt', 'yuvj444p', png.replace(/\.png$/, '.jpg')]);
  const off = (await page.evaluate(() => window.BOXES || [])).filter(([, l, t, r, b]) => l < 0 || t < 0 || r > w || b > h);
  console.log(png.replace(/\.png$/, '.jpg') + (off.length ? '   off the page: ' + off.map((o) => `"${o[0]}"`).join(', ') : ''));
  made.push([f, png]);
  await page.close();
}
await browser.close();
// the feed check: Shorts tiles at 168 px on white, wide tiles at 320 px on near-black
const ins = made.flatMap(([, p]) => ['-i', p]);
const fl = made.map(([f], i) => f === 'v' ? `[${i}]scale=168:-1,pad=200:330:16:15:color=white[x${i}]` : `[${i}]scale=320:-1,pad=352:330:16:15:color=0x0f0f0f[x${i}]`);
execFileSync('ffmpeg', ['-v', 'error', '-y', ...ins, '-filter_complex', fl.join(';') + ';' + made.map((_, i) => `[x${i}]`).join('') + `hstack=${made.length}`, path.join(out, 'feed-check.png')]);
console.log(path.join(out, 'feed-check.png') + '   (open it: every hook must read at this size)');
