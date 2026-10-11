// Renders the thumbnail: presenter cut-out (transparent PNG, 2×) → thumbnail.html → build/thumbnail.png
//   node src/thumb.mjs      (text, colours and pose come from src/thumb.config.js)
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const SRC = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(SRC);
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(process.env.PENCIL_HOME || path.join(os.homedir(), '.cache', 'pencil-explainer'), 'node_modules', 'playwright'));
const url = (f) => pathToFileURL(path.join(SRC, f)).href;
const browser = await chromium.launch();
try {
  const m = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  await m.goto(url('mascot.html'));
  await m.waitForFunction(() => window.READY || window.ERR, null, { timeout: 30000 });
  if (await m.evaluate(() => window.ERR)) throw new Error(await m.evaluate(() => window.ERR));
  await m.evaluate(() => window.renderFrame(3));
  await m.screenshot({ path: path.join(ROOT, 'build', 'mascot.png'), omitBackground: true });
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.error(e.message));
  await p.goto(url('thumbnail.html'));
  await p.waitForFunction(() => window.READY, null, { timeout: 30000 });
  await p.screenshot({ path: path.join(ROOT, 'build', 'thumbnail.png') });
  console.log('wrote build/thumbnail.png');
} finally { await browser.close(); }
