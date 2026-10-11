// Whiteboard kit — the pieces every whiteboard Short reuses, on top of the drawing engine:
// the presenter's look, the standard framing, word-synced subtitles, and a few labelled props.
//   const { LOOK, FULL, cam, punch, cutTo, now, ground, subtitles, portrait, stamp, flagIN, slide, crowd,
//           BRAND, brandBadge, logoCard, chestLogo, brandLoaded } = window.WB;
(() => {
  const { stroke, text, paint, grad, group, dyn, sfx, TL, ease, clamp01, C, mk, actorLayer } = window.E;
  const { circ, rr } = window.ART;
  const { pop, shot } = window.FX;

  // the one presenter — pass as `look: LOOK` to every actor() so he is identical in every scene
  const LOOK = { top: ['#60A5FA', '#2563EB'], hood: '#1D4ED8', pants: '#1F2937', shoe: '#EF4444', hair: '#1F2937' };
  // shot(t0, t1, ...FULL): the whole scene in view with the presenter's feet clear of the subtitle band
  const FULL = [540, 850, 1.06];
  // options for something that must be completely drawn the instant it pops in at time t
  const now = (t) => ({ t: t - 0.02, dur: 0.01, noPencil: true });
  // floor for a scene that starts at t (drawn during the whip, so it is there on arrival): a line across the whole
  // sheet and a soft grey surface below it, so characters stand on something and close-ups never show the line's end
  const FLOOR = 1374;
  const ground = (t) => {
    paint(`M -150,${FLOOR} L 1230,${FLOOR} L 1230,2150 L -150,2150 Z`, { t: t - 0.32, dur: 0.01, fill: grad('#E6EBF3', '#F7F8FB') });
    return stroke(`M -140,${FLOOR} L 1220,${FLOOR}`, { t: t - 0.3, dur: 0.2, w: 5, sk: true, noPencil: true });
  };
  // Camera framings that keep the floor at the same height on screen at any zoom, so feet never slide under the
  // subtitles. cam(x, z) → [x, y, z] for shot(): cam(540, 1.06) is the wide shot, cam(840, 1.65) a medium close-up
  // of someone standing at x ≈ 885. A close-up shows roughly x ± 540 / z and everything from y ≈ 1374 − 1450 / z down.
  const cam = (x, z) => [x, FLOOR - 555 / z, z];
  // punch(t, x, z, dur): push in (or pull back) to that framing, arriving at t + dur.   cutTo(t, x, z): a hard cut.
  const punch = (t, x, z, dur = 0.22) => shot(t, t + dur, ...cam(x, z));
  const cutTo = (t, x, z) => shot(t - 0.034, t, ...cam(x, z));

  // Labelled portrait card for a real person: a neutral silhouette, never a likeness.
  // portrait(x, y, scale, t, { name, color, bg, size, quiet })
  function portrait(x, y, s, t, { name, color = C.blueD, bg = C.blueXL, size = 46, quiet } = {}) {
    const sh = 'M -84,150 C -84,72 -44,50 0,50 C 44,50 84,72 84,150 Z';
    const g = group({}, () => {
      group({ transform: `translate(${x} ${y}) scale(${s})` }, () => {
        paint(rr(-120, -150, 240, 300, 22), { ...now(t), fill: bg });
        paint(sh, { ...now(t), fill: color });
        paint(circ(0, -22, 56), { ...now(t), fill: '#F9CDA8' });
        stroke(rr(-120, -150, 240, 300, 22), { ...now(t), w: 7 / s });
        stroke(circ(0, -22, 56) + ' ' + sh, { ...now(t), w: 5 / s });
      });
      if (name) text(name, x, y + 150 * s + size * 1.05, { ...now(t), size, anchor: 'middle', color });
    });
    pop(g, x, y, t, 0.24);
    if (!quiet) sfx('pop', t);
    return g;
  }

  // Rubber stamp slamming down: stamp('BASELESS', x, y, rotationDeg, t, color, boxWidth, textSize)
  function stamp(str, x, y, rot, t, color, w, size) {
    const g = group({}, () => group({ transform: `translate(${x} ${y}) rotate(${rot})` }, () => {
      stroke(rr(-w / 2, -size * 0.8, w, size * 1.6, 12), { ...now(t), w: 7, color });
      text(str, 0, size * 0.36, { ...now(t), size, anchor: 'middle', color });
    }));
    pop(g, x, y, t, 0.16, 2.1);
    sfx('stamp', t);
    return g;
  }

  // Flag of India on a pole (centre of the cloth at x, y): flagIN(x, y, scale, t, { quiet })
  function flagIN(x, y, s, t, o = {}) {
    const g = group({}, () => group({ transform: `translate(${x} ${y}) scale(${s})` }, () => {
      paint('M -96,-70 L 94,-70 L 94,-28 L -96,-28 Z', { ...now(t), fill: '#FF9933' });
      paint('M -96,-28 L 94,-28 L 94,14 L -96,14 Z', { ...now(t), fill: '#FFFFFF' });
      paint('M -96,14 L 94,14 L 94,56 L -96,56 Z', { ...now(t), fill: '#138808' });
      stroke('M -100,-84 L -100,130', { ...now(t), w: 8 / s });
      stroke('M -96,-70 L 94,-70 L 94,56 L -96,56', { ...now(t), w: 5 / s });
      stroke(circ(-1, -7, 15) + ' M -16,-7 L 14,-7 M -1,-22 L -1,8 M -12,-18 L 10,4 M -12,4 L 10,-18', { ...now(t), w: 2.6 / s, color: '#1E3A8A' });
    }));
    pop(g, x, y, t, 0.22);
    if (!o.quiet) sfx('pop', t);
    return g;
  }

  // Move a drawing over time: slide(group, (t) => dx) or (t) => [dx, dy]. Wrap the thing in its own
  // group({}, () => …) first — pop/pulse/squash already own the transform of the group they act on.
  function slide(g, fn) {
    dyn((t) => {
      const [dx, dy = 0] = [].concat(fn(t));
      g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    });
    return g;
  }

  // Word-synced subtitles in the dark pill near the bottom: short chunks, each word lights up as it
  // is spoken, key words in an accent colour.
  //   subtitles({ keys: { blue: ['musk', 'starlink'], red: ['ambani'], green: ['india'], yellow: ['prices'] },
  //               split: { S3: [3, 2, 2, 2, 2, 2, 2] } })
  // keys:  lower-case words (as transcribed, no punctuation) → accent colour.
  // split: optional words-per-chunk for a sentence when the automatic breaks read badly.
  // fix:   optional { transcribed: 'Shown' } spelling corrections (speech-to-text mishears names).
  function subtitles({ keys = {}, split = {}, fix = {}, maxWords = 3, maxChars = 16 } = {}) {
    const HEX = { blue: '#60A5FA', red: '#F87171', green: '#4ADE80', yellow: '#FACC15' };
    const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const KEY = {};
    for (const c in keys) for (const w of keys[c]) KEY[norm(w)] = HEX[c] || c;
    const auto = (words) => {
      const out = [];
      let cur = [], chars = 0;
      words.forEach((w, i) => {
        const len = w.w.trim().length;
        if (cur.length && chars + len > maxChars) { out.push(cur.length); cur = []; chars = 0; }
        cur.push(w); chars += len + 1;
        if (/[,.?!;:]$/.test(w.w.trim()) || cur.length >= maxWords || i === words.length - 1) { out.push(cur.length); cur = []; chars = 0; }
      });
      const n = out.length;      // don't leave one word alone at the end of a sentence
      if (n > 1 && out[n - 1] === 1 && out[n - 2] >= 3) { out[n - 2]--; out[n - 1]++; }
      return out;
    };
    const chunks = [];
    for (const sg of TL.segments) {
      let plan = split[sg.id];
      if (plan && plan.reduce((a, b) => a + b, 0) !== sg.words.length) throw new Error(`subtitles split for ${sg.id} must add up to ${sg.words.length} words`);
      plan = plan || auto(sg.words);
      let i = 0;
      for (const n of plan) {
        const ws = sg.words.slice(i, i + n);
        i += n;
        if (ws.length) chunks.push({ words: ws, t0: ws[0].s - 0.06, end: ws[ws.length - 1].e });
      }
    }
    chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.t1 = !nx ? 1e9 : nx.t0 - c.end < 0.45 ? nx.t0 : c.end + 0.3; });   // the last one holds to the end

    const pill = document.createElement('div');
    pill.className = 'pill';
    document.getElementById('subs').appendChild(pill);
    let shown = -2, spans = [], fit = 1;
    dyn((t) => {
      const i = chunks.findIndex((c) => t >= c.t0 && t < c.t1);
      if (i !== shown) {
        shown = i;
        pill.style.display = i < 0 ? 'none' : '';
        if (i >= 0) {
          pill.style.transform = '';
          pill.innerHTML = '';
          spans = chunks[i].words.map((w) => {
            const e = document.createElement('span');
            e.className = 'w';
            e.textContent = fix[norm(w.w)] || w.w.trim().replace(/[.,;:]+$/, '');
            pill.appendChild(e);
            return e;
          });
          fit = Math.min(1, 900 / pill.offsetWidth);
        }
      }
      if (i < 0) return;
      const c = chunks[i];
      pill.style.transform = `scale(${(fit * (0.9 + 0.1 * ease.back(clamp01((t - c.t0) / 0.12)))).toFixed(3)})`;
      c.words.forEach((w, k) => {
        const key = KEY[norm(w.w)], said = t >= w.s - 0.04, u = (t - w.s + 0.04) / 0.22;
        spans[k].style.color = said ? (key || '#fff') : 'rgba(255,255,255,.42)';
        spans[k].style.transform = `scale(${(u > 0 && u < 1 ? 1 + (key ? 0.1 : 0.05) * Math.sin(Math.PI * u) : 1).toFixed(3)})`;
      });
    });
    return chunks.map((c) => c.words.map((w) => w.w).join(' '));
  }

  // A crowd of small figures in a grid, for "50 people applied" style pictures.
  // crowd(cx, cy, cols, rows, t, { gap, size, color, step }) → [{ x, y, g }, …] row by row; each g can be faded,
  // recoloured or popped on its own. They land in a quick ripple starting at t (step seconds apart).
  function crowd(cx, cy, cols, rows, t, { gap = 78, rowGap, size = 1, color = C.blue, step = 0.008 } = {}) {
    const out = [], rg = rowGap ?? gap;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = cx + (c - (cols - 1) / 2) * gap, y = cy + (r - (rows - 1) / 2) * rg, ti = t + (r * cols + c) * step;
      const g = group({}, () => group({ transform: `translate(${x} ${y}) scale(${size})` }, () => {
        const sh = 'M -25,29 C -25,9 -12,3 0,3 C 12,3 25,9 25,29 Z', hd = circ(0, -13, 13.5);
        paint(sh, { ...now(ti), fill: color });
        paint(hd, { ...now(ti), fill: '#F9CDA8' });
        stroke(sh + ' ' + hd, { ...now(ti), w: 3 / size });
      }));
      pop(g, x, y, ti, 0.16);
      out.push({ x, y, g });
    }
    return out;
  }

  // ── channel branding ──────────────────────────────────────────────────────────────────────────────────────────
  // window.BRAND is written to src/brand.js by `wb` from the workspace's brand/ folder: { name, highlight, color, logo }.
  // logo is null until a logo file has been put in brand/ — then the badge shows the channel name alone (nothing at
  // all if that is empty too), logoCard() and chestLogo() draw nothing, and BRAND.logo tells a storyboard to lay its
  // end card out without one. The logo is never drawn with the marker: it stays exactly as designed.
  const BRAND = { name: '', highlight: '', color: '#059669', logo: null, ...(window.BRAND || {}) };
  const brandWait = [];
  const waitFor = (img) => brandWait.push(new Promise((res, rej) => {
    img.addEventListener('load', res);
    img.addEventListener('error', () => rej(new Error('logo did not load: ' + BRAND.logo)));
  }));
  // await brandLoaded() as the last line of the storyboard, so the first frame is not taken before the logo is in
  const brandLoaded = () => Promise.all(brandWait);
  // badge fixed to the top-left of the screen for the whole video (outside the camera, like the subtitles)
  function brandBadge() {
    if (!BRAND.logo && !BRAND.name) return null;
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;left:44px;top:140px;display:flex;align-items:center;gap:16px;'
      + `padding:10px ${BRAND.name ? 28 : 10}px 10px ${BRAND.logo ? 10 : 28}px;min-height:78px;`
      + 'background:#fff;border:5px solid #111827;border-radius:30px;box-shadow:0 7px 0 rgba(17,24,39,.16);'
      + "font:700 46px 'Arial Rounded MT Bold','Helvetica Neue',Arial,sans-serif;color:#0B1220;letter-spacing:.5px;";
    if (BRAND.logo) {
      const img = document.createElement('img');
      img.style.cssText = 'width:78px;height:78px;border-radius:18px;display:block;object-fit:cover;';
      waitFor(img);
      img.src = BRAND.logo;
      d.appendChild(img);
    }
    if (BRAND.name) {
      const span = document.createElement('span');
      const i = BRAND.highlight ? BRAND.name.indexOf(BRAND.highlight) : -1;
      if (i < 0) span.textContent = BRAND.name;
      else {
        const hi = document.createElement('span');
        hi.style.color = BRAND.color;
        hi.textContent = BRAND.highlight;
        span.append(BRAND.name.slice(0, i), hi, BRAND.name.slice(i + BRAND.highlight.length));
      }
      d.appendChild(span);
    }
    document.body.appendChild(d);
    return d;
  }
  // the logo on the board (an end card), in its own layer above the marker drawing; slams in at t
  function logoCard(cx, cy, size, t) {
    if (!BRAND.logo) return null;
    const g = mk('g', {}, actorLayer().parentNode);
    mk('rect', { x: cx - size / 2 + 7, y: cy - size / 2 + 11, width: size, height: size, rx: size * 0.23, fill: '#0F172A', opacity: 0.18 }, g);
    waitFor(mk('image', { href: BRAND.logo, x: cx - size / 2, y: cy - size / 2, width: size, height: size, preserveAspectRatio: 'xMidYMid slice' }, g));
    pop(g, cx, cy, t, 0.2, 1.9);
    return g;
  }
  // the logo as a patch on a character's hoodie; it rides on the chest (don't jolt() that actor — the patch would lag).
  // Call it right after creating the actor, with the actor's scale.
  function chestLogo(a, s) {
    if (!BRAND.logo) return null;
    const k = 56 * s, g = mk('g', {}, actorLayer());
    mk('rect', { x: -k / 2 - 3, y: -k / 2 - 3, width: k + 6, height: k + 6, rx: k * 0.27, fill: '#fff' }, g);
    waitFor(mk('image', { href: BRAND.logo, x: -k / 2, y: -k / 2, width: k, height: k, preserveAspectRatio: 'xMidYMid slice' }, g));
    dyn((t) => { const [hx, hy] = a.headAt(t); g.setAttribute('transform', `translate(${(hx + 36 * s).toFixed(1)} ${(hy + 328 * s).toFixed(1)})`); });
    return g;
  }

  window.WB = { LOOK, FULL, FLOOR, cam, punch, cutTo, now, ground, portrait, stamp, flagIN, slide, crowd, subtitles,
    BRAND, brandBadge, logoCard, chestLogo, brandLoaded };
})();
