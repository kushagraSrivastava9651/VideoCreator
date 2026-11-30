// The case-study engine: an editorial "news poster" Short built from cards. Everything on screen is a pure function of
// time — window.renderFrame(t) — so any frame can be rendered on its own, in any order.
//
// A video is a sequence of cards (card()); each card is a poster: a dated kicker, a headline whose words land as
// they are spoken, a photograph cut out on a coloured disc, tape labels, stamps, crosses, props. A card holds the
// screen until the next one cuts in. See references/api.md.
(() => {
  const TL = window.TIMELINE;
  const BRAND = window.BRAND || { name: '', handle: '', highlight: '', logo: null };
  // Two formats (src/format.js sets window.FORMAT): 'portrait' — the 1080 × 1920 Short (default) — and 'landscape' —
  // a 1920 × 1080 long-form YouTube video. Every default position below comes from LAYOUT for the format.
  const LAND = window.FORMAT === 'landscape';
  const W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920, M = LAND ? 96 : 72;   // page size, side margin
  // Safe area: everything that matters stays inside it.
  // Shorts: above `top` sit the status bar and search; below `bottom` YouTube draws the channel name, Subscribe button,
  // title / description and sound line; right of `railX` from `railY` down sit the like / comment / share buttons.
  // Landscape: the title-safe frame — YouTube's title bar fades in over the top on hover, the progress bar, controls and
  // closed captions sit over the bottom. Photos and backdrops may run under these zones, but no text, label, prop or face.
  const SAFE = LAND ? { top: 60, bottom: 1000, left: M, right: W - M, railX: W, railY: H }
    : { top: 200, bottom: 1480, left: M, right: W - M, railX: 900, railY: 880 };
  // default spots: the text column (x, w) and where pictures and props go when no position is given. In landscape the
  // poster is two columns — kicker and headline on the left, the picture on the right (card(t, { full: true }) for a
  // full-width text card).
  const LAYOUT = LAND
    ? { colX: M, colW: 860, top: 150, wm: [M, 48], dead: 2.5, words: 30, px: 1400, py: 560, photo: { cx: 1440, h: 1000, discR: 380 },
      pic: { w: 820, h: 600 }, tag: { right: 110, bottom: 120 }, cross: { x: 1010, y: 170, w: 780, h: 760 }, bars: { x: 980, y: 0, w: 940, h: H } }
    : { colX: M, colW: W - 2 * M, top: 236, wm: [72, 92], dead: 2.5, words: 20, px: 540, py: 1100, photo: { cx: 540, h: 1080, discR: 330 },
      pic: { w: 760, h: 520 }, tag: null, cross: { x: 140, y: 700, w: 800, h: 900 }, bars: { x: 0, y: 760, w: W, h: H - 760 } };
  if (LAND) {
    for (const e of [document.documentElement, document.body]) Object.assign(e.style, { width: W + 'px', height: H + 'px' });
    const subs = document.getElementById('subs');
    if (subs) Object.assign(subs.style, { left: '200px', right: '200px', bottom: (H - SAFE.bottom + 10) + 'px' });
  }
  const frame = document.getElementById('frame');
  const grain = document.getElementById('grain');
  const flashEl = document.getElementById('flash');
  const subsEl = document.getElementById('subs');
  // the warm light leak that sweeps across a 'leak' transition (screen-blended over the frame, under the grain)
  const leakEl = document.createElement('div');
  Object.assign(leakEl.style, { position: 'absolute', inset: '0', pointerEvents: 'none', mixBlendMode: 'screen', opacity: 0 });
  document.body.insertBefore(leakEl, grain);

  // ── maths and motion ─────────────────────────────────────────────────────────────────────────────────────────
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const bez = (x1, y1, x2, y2) => (u) => {
    if (u <= 0 || u >= 1) return clamp01(u);
    const f = (a, b, s) => 3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s;
    let lo = 0, hi = 1;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < u) lo = m; else hi = m; }
    return f(y1, y2, (lo + hi) / 2);
  };
  const ease = {
    std: bez(0.2, 0, 0, 1),                          // quick to leave, long soft landing — every entrance
    out: (u) => 1 - Math.pow(1 - u, 3),
    in: (u) => u * u * u,
    io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    spring: (u, b = 0.35) => {
      if (u <= 0) return 0;
      if (u >= 1) return 1;
      const w = 6 + 8 * b, k = 6.5;
      return 1 - Math.exp(-k * u) * (Math.cos(w * u) + (k / w) * Math.sin(w * u)) * (1 - u * u * u);
    },
  };
  let seed = 7;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

  // ── the narration clock ──────────────────────────────────────────────────────────────────────────────────────
  const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  function find(words, word, n, edge, where) {
    const exact = words.filter((w) => norm(w.w) === norm(word));
    const hits = exact.length ? exact : words.filter((w) => norm(w.w).startsWith(norm(word)));
    if (!hits[n]) throw new Error(`word not found: "${word}" #${n} in ${where} — check build/transcript.txt`);
    return hits[n][edge];
  }
  const seg = (id) => { const s = TL.segments.find((x) => x.id === id); if (!s) throw new Error(`no sentence ${id}`); return s; };
  const T = (id, word, n = 0, edge = 's') => find(seg(id).words, word, n, edge, id);
  const allWords = TL.segments.flatMap((s) => s.words);
  const Wd = (word, n = 0, edge = 's') => find(allWords, word, n, edge, 'the narration');
  const cast = (map) => { for (const s of TL.segments) if (map[s.id]) s.speaker = map[s.id]; };

  // ── sound cues (mixed by build_mix.py from build/events.json) ────────────────────────────────────────────────
  const sfxEvents = [], musicCues = [], stressCues = [], flashes = [], shakes = [], warns = [], overlays = [];
  // overlay(fn): fn(t, card) runs on every frame after the cards are drawn — for elements that stay put across cuts
  const overlay = (fn) => overlays.push(fn);
  // chromeText(el): text that stays on screen across cuts (the chapter bar's labels); the repeated-text check counts
  // it as one more block on every frame where it shows, so a card can't reuse a chapter label
  const chrome = [];
  const chromeText = (el) => chrome.push(el);
  const warn = (msg) => warns.push(msg);
  const sfx = (type, t, o = {}) => { sfxEvents.push({ type, t: +Math.max(0, t).toFixed(3), ...o }); };
  const music = (t, level) => musicCues.push({ t: +Math.max(0, t).toFixed(3), level });
  const stress = (t0, t1, db = 3) => {
    if (!(t1 > t0)) throw new Error(`stress(${t0}, ${t1}): t1 must come after t0`);
    stressCues.push({ t0: +t0.toFixed(3), t1: +t1.toFixed(3), db: Math.max(-6, Math.min(6, db)) });
  };
  const flash = (t, o = {}) => flashes.push({ t, o: o.o ?? 0.5, dur: o.dur ?? 0.22, color: o.color || '#ffffff' });
  const shake = (t, amp = 12, dur = 0.3) => shakes.push({ t, amp, dur });
  let thumbT = null;
  const thumbnail = (t) => { thumbT = t; };

  // ── themes: one per card background ──────────────────────────────────────────────────────────────────────────
  // fg = headline ink, acc = the italic punch word, kick = kicker / stamps / crosses, disc = the photo disc
  const THEME = {
    paper:  { bg: '#EFEDE7', fg: '#121212', acc: '#B0122C', kick: '#C8102E', muted: '#7A766E', disc: '#C8102E', tex: 'rgba(18,18,18,.075)', tag: '#111111', dark: false },
    navy:   { bg: '#0D1426', fg: '#F7F5F0', acc: '#F2C230', kick: '#E5383B', muted: '#8C93A6', disc: '#C8102E', tex: 'rgba(255,255,255,.07)', tag: '#000000', dark: true },
    ink:    { bg: '#0C0C0D', fg: '#F7F5F0', acc: '#F2C230', kick: '#E5383B', muted: '#8A8A8A', disc: '#C8102E', tex: 'rgba(255,255,255,.07)', tag: '#C8102E', dark: true },
    red:    { bg: '#B3122E', fg: '#FFFFFF', acc: '#FFD84D', kick: '#FFFFFF', muted: '#F3B7C0', disc: '#0D1426', tex: 'rgba(255,255,255,.09)', tag: '#0D1426', dark: true },
    black:  { bg: '#000000', fg: '#F7F5F0', acc: '#F2C230', kick: '#E5383B', muted: '#8A8A8A', disc: '#C8102E', tex: 'rgba(255,255,255,0)', tag: '#C8102E', dark: true },   // DOCU.blackout() only: a Short's last frame
    cobalt: { bg: '#1E3FCB', fg: '#FFFFFF', acc: '#E9B741', kick: '#FFFFFF', muted: '#B5C3FF', disc: '#E9B741', tex: 'rgba(255,255,255,.08)', tag: '#C8102E', dark: true },
  };
  const YELLOW = '#F7D117';
  const color = (th, c, fallback) => (c == null ? th[fallback] : th[c] || c);

  // ── cards and items ──────────────────────────────────────────────────────────────────────────────────────────
  const cards = [];
  let cur = null;
  const div = (cls, parent, css = {}) => { const e = document.createElement('div'); if (cls) e.className = cls; Object.assign(e.style, css); parent.appendChild(e); return e; };
  // how long each way in takes (the old card stays underneath until it is over)
  //   cut    hard cut; the new card kicks forward 2 % and keeps pushing in (no settle back)
  //   flash  the same cut through a short flash — a turn of the story (use sparingly)
  //   zoom   zoom-through: the old card rushes in and blurs, the new one lands out of the blur — into a big reveal
  //   whip   whip pan: both cards fly left together with motion blur — "meanwhile", "on the other side"
  //   push   the new card pushes the old one left · slide: slides up over it (the end card)
  //   iris   a circle opens from `at: [x, y]` (default the centre) — out of a detail into the whole picture
  //   leak   a warm light leak sweeps over a soft crossfade — calm, history, the conclusion
  //   fade   a plain crossfade (into the outro)
  const TRANS = { cut: 0.32, flash: 0.32, zoom: 0.34, whip: 0.3, push: 0.36, slide: 0.36, iris: 0.45, leak: 0.5, fade: 0.3 };
  const KICK = { cut: 0.02, flash: 0.025 };                   // the forward kick a hard cut lands with
  const softRun = (dt, a = 0.6) => (dt <= 0 ? 0 : dt < a ? (dt * dt) / (2 * a) : dt - a / 2);   // eases in, then never stops
  const cards_end = (c) => { const i = cards.indexOf(c); return cards[i + 1] ? cards[i + 1].t0 : TL.duration; };

  // card(t0, { bg, in, at, texture, kb, top, quiet }) — a new poster from t0 until the next card cuts in
  function card(t0, o = {}) {
    if (cards.length && t0 <= cards[cards.length - 1].t0) throw new Error(`card(${t0.toFixed(2)}): cards must be in time order`);
    const th = THEME[o.bg || 'paper'];
    if (!th) throw new Error(`card: unknown bg "${o.bg}" — use ${Object.keys(THEME).join(', ')}`);
    const el = div('card', frame, { background: th.bg });     // visible while the storyboard builds, so text can be measured
    if (o.texture) {
      const tx = div('tex', el, { color: th.tex });
      const words = typeof o.texture === 'string' ? o.texture : TL.segments.map((s) => s.text).join(' ');
      let s = '';
      while (s.length < 2600) s += words + ' ';
      tx.textContent = s;
    }
    const inner = div('inner', el);
    const handle = BRAND.handle || (BRAND.name ? '@' + BRAND.name.toLowerCase().replace(/\s+/g, '') : '');
    if (handle && o.watermark !== false) div('wm', el, { color: th.muted, opacity: 0.65, left: LAYOUT.wm[0] + 'px', top: LAYOUT.wm[1] + 'px' }).textContent = handle;
    const tr = o.in || (cards.length ? 'cut' : 'none');
    if (tr !== 'none' && !TRANS[tr]) throw new Error(`card: unknown transition "${tr}" — use none, ${Object.keys(TRANS).join(', ')}`);
    const c = { t0, el, inner, th, tr, dur: TRANS[tr] || 0, kb: o.kb ?? 0.011, items: [], punches: [], cursor: o.top ?? LAYOUT.top, bg: o.bg || 'paper',
      colX: o.colX ?? (o.full ? M : LAYOUT.colX), colW: o.colW ?? (o.full ? W - 2 * M : LAYOUT.colW), at: o.at || [W / 2, H / 2], kinds: new Set(), final: !!o.final, poster: !!o.poster };
    cards.push(c);
    cur = c;
    if (cards.length > 1 && !o.quiet) {
      if (tr === 'zoom') { sfx('riser', t0 - 0.42, { dur: 0.42, gain: 0.55 }); sfx('whoosh', t0 - 0.08, { gain: 0.9 }); }
      else if (tr === 'whip') sfx('whoosh', t0 - 0.06, { gain: 1 });
      else if (tr === 'leak') sfx('whoosh', t0 - 0.1, { gain: 0.45 });
      else sfx(tr === 'slide' || tr === 'push' ? 'whoosh' : 'swish', t0 - 0.03, { gain: 0.8 });
    }
    if (tr === 'flash') flash(t0, { o: 0.45, dur: 0.14, color: th.dark ? '#ffffff' : '#000000' });
    return c;
  }
  // mark what kind of shot the current card is (footage, photo, data, capture, chain) — for the variety check
  const mark = (kind) => { if (cur) cur.kinds.add(kind); };
  const need = () => { if (!cur) throw new Error('call card(t) before putting anything on it'); return cur; };

  // one timed element on the current card; anim: rise fade pop slam wipe drop none
  function item(el, o, anim = 'rise', dur = 0.42) {
    const c = need();
    const it = { el, c, t: o.t ?? c.t0, anim: o.anim || anim, dur: o.dur ?? dur, outs: [], pulses: [], kb: o.kb || 0, sx: 0, sy: 0, base: o.rot ? `rotate(${o.rot}deg)` : '' };
    it.from = o.from || 'down';
    // anything that arrives with the cut (up to 0.2 s after it) is already most of the way in on the cut's first
    // frame, so the new card never opens on an empty screen; `exact: true` keeps the item's own timing
    it.lead = c.tr !== 'none' && !o.exact && it.t >= c.t0 - 0.05 && it.t < c.t0 + 0.2;
    c.items.push(it);
    const api = {
      el, it,
      out(t, oo = {}) { it.outs.push({ t, dur: oo.dur ?? 0.25, to: oo.to || 'fade' }); return api; },
      pulse(t, amt = 0.06) { [].concat(t).forEach((x) => it.pulses.push({ t: x, amt })); return api; },
      get box() { return [el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight]; },
    };
    return api;
  }
  function updateItem(it, t) {
    const el = it.el;
    if (it.carriedOut && t >= it.carriedOut.t) { el.style.visibility = 'hidden'; return; }   // it has moved on to the next card
    // anything placed at t <= 0 is the hook: already fully there on frame one
    const start = it.lead ? Math.min(it.t, it.c.t0 - 0.6 * it.dur) : it.t;
    const u = it.t <= 0 ? Math.max(1, t - it.t) : (t - start) / Math.max(1e-3, it.dur);
    if (u < 0) { el.style.visibility = 'hidden'; return; }
    let op = 1, tx = 0, ty = 0, sc = 1, clip = '';
    const e = ease.std(clamp01(u));
    switch (it.anim) {
      case 'rise': op = clamp01(u * 2.2); ty = (it.from === 'up' ? -1 : 1) * 38 * (1 - e); break;
      case 'fade': op = e; break;
      case 'pop': op = clamp01(u * 3); sc = 0.55 + 0.45 * ease.spring(clamp01(u), 0.4); break;
      case 'slam': op = clamp01(u * 4); sc = 1 + 0.55 * (1 - ease.out(clamp01(u))); break;
      case 'drop': op = clamp01(u * 3); sc = 1 + 0.12 * (1 - e); ty = -28 * (1 - e); break;
      case 'wipe': clip = `inset(-20% ${(100 * (1 - e)).toFixed(2)}% -20% 0)`; break;
      case 'left': op = clamp01(u * 2.2); tx = -60 * (1 - e); break;
      case 'right': op = clamp01(u * 2.2); tx = 60 * (1 - e); break;
      default: break;
    }
    for (const p of it.pulses) { const v = (t - p.t) / 0.32; if (v > 0 && v < 1) sc *= 1 + p.amt * Math.sin(Math.PI * v); }
    for (const o of it.outs) {
      const v = clamp01((t - o.t) / o.dur);
      if (v <= 0) continue;
      const k = ease.in(v);
      if (o.to === 'wipe') clip = `inset(-20% 0 -20% ${(100 * k).toFixed(2)}%)`;
      else { op *= 1 - k; if (o.to === 'up') ty -= 40 * k; if (o.to === 'down') ty += 40 * k; if (o.to === 'left') tx -= 60 * k; }
    }
    // carried over from the last card: it starts exactly where (and as big as) it was there, then glides into place
    const cr = it.carry;
    if (cr && cr.ready && t >= cr.t && t < cr.t + cr.dur) {
      const k = ease.std(clamp01((t - cr.t) / cr.dur));
      tx += cr.dx * (1 - k); ty += cr.dy * (1 - k); sc *= lerp(cr.s, 1, k); op = 1;
    }
    if (it.kb) sc *= 1 + it.kb * Math.max(0, t - start);               // a slow push on a photograph
    el.style.visibility = op <= 0.001 ? 'hidden' : 'visible';
    el.style.opacity = op.toFixed(3);
    el.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${sc.toFixed(4)}) ${it.base}`;
    el.style.clipPath = clip;
    if (it.tick) it.tick(t);
  }

  // place a block: explicit x / y, or the card's flow (each block goes under the previous one)
  function place(el, o, gap) {
    const c = need();
    const x = o.x ?? c.colX;
    el.style.left = x + 'px';
    // centred: on the page, or inside the box x … x + w when both are given
    if (o.align === 'center') { el.style.textAlign = 'center'; if (o.x == null || !o.w) el.style.left = '0px'; }
    if (o.w) el.style.width = o.w + 'px';
    const y = o.y ?? c.cursor;
    el.style.top = y + 'px';
    if (o.y == null || o.flow) c.cursor = y + el.offsetHeight + (o.gap ?? gap);
    if (o.align === 'center' && (o.x == null || !o.w)) center(el);
    return el;
  }
  const center = (el) => { el.style.left = Math.round((W - el.offsetWidth) / 2) + 'px'; };
  // shrink a text block's font until its widest line fits the width it has
  function fit(el, maxW) {
    const lines = el.querySelectorAll('.ln');
    const widest = Math.max(...[...(lines.length ? lines : [el])].map((l) => l.scrollWidth));
    if (widest > maxW) el.style.fontSize = (parseFloat(el.style.fontSize) * maxW / widest).toFixed(1) + 'px';
  }

  // ── text ─────────────────────────────────────────────────────────────────────────────────────────────────────
  // kicker('30 December 2014', { t }) — the small red dateline: a dash, then capitals
  function kicker(str, o = {}) {
    const c = need();
    const el = div('it', c.inner, { font: `800 ${o.size || 26}px Inter`, letterSpacing: '.07em', textTransform: 'uppercase', color: color(c.th, o.color, 'kick'), whiteSpace: 'nowrap' });
    el.innerHTML = `<span style="display:inline-block;width:38px;height:4px;background:currentColor;vertical-align:middle;margin:-4px 16px 0 0"></span>${str}`;
    place(el, o, 20);
    // slides in whole (never a wipe: a paused or short card must not show a clipped word like "THE TRA")
    return item(el, o, 'left', 0.3);
  }

  // headline('amit shah\n*discharged.*', { t, sync: 'S4', size, font: 'sans' | 'slab', color })
  //   \n breaks a line · *word* is the italic serif punch in the accent colour · [word] gets a highlighter swipe
  //   sync: words land as they are spoken in that sentence (or list of sentences); otherwise they stagger from t
  function headline(markup, o = {}) {
    const c = need();
    const slab = o.font === 'slab';
    const size = o.size || (slab ? 92 : 104);
    const el = div('it hl', c.inner, {
      fontFamily: slab ? 'Slab' : 'Inter', fontWeight: slab ? 400 : 900, fontSize: size + 'px', lineHeight: slab ? 1.02 : 0.98,
      letterSpacing: slab ? '-0.005em' : '-0.04em', color: color(c.th, o.color, 'fg'), textTransform: slab ? 'uppercase' : 'none',
    });
    if (o.align === 'center') el.style.textAlign = 'center';
    const words = [];
    for (const line of String(markup).split('\n')) {
      const ln = div('ln', el);
      const tokens = line.match(/\*[^*]+\*|\[[^\]]+\]|\S+/g) || [];
      tokens.forEach((tok, i) => {
        let cls = 'w', text = tok;
        if (/^\*.*\*$/.test(tok)) { cls += ' acc'; text = tok.slice(1, -1); }
        else if (/^\[.*\]$/.test(tok)) { cls += ' mk'; text = tok.slice(1, -1); }
        // a *phrase with spaces* stays one unit visually but each word still lands on its own
        text.split(/\s+/).forEach((part, j, arr) => {
          const s = document.createElement('span');
          s.className = cls;
          s.textContent = part;
          if (cls.includes('acc')) s.style.color = color(c.th, o.accent, 'acc');
          if (cls.includes('mk')) s.style.color = '#111';
          ln.appendChild(s);
          words.push(s);
          if (j < arr.length - 1 || i < tokens.length - 1) ln.appendChild(document.createTextNode(' '));
        });
      });
    }
    place(el, o, o.gap ?? 30);
    fit(el, o.w || c.colW);
    if (o.align === 'center' && (o.x == null || !o.w)) center(el);
    if (o.y == null || o.flow) c.cursor = el.offsetTop + el.offsetHeight + (o.gap ?? 30);
    // when does each word land?
    const t0 = o.t ?? c.t0;
    let times = words.map((_, i) => t0 + i * (o.stagger ?? 0.06));
    if (o.at) times = words.map((_, i) => o.at[i] ?? o.at[o.at.length - 1]);
    else if (o.sync) {
      const pool = [].concat(o.sync).flatMap((id) => seg(id).words);
      let k = 0, last = t0;
      times = words.map((s) => {
        const w = norm(s.textContent);
        for (let j = k; j < Math.min(pool.length, k + 14); j++) {
          const p = norm(pool[j].w);
          if (w && p && (p === w || (Math.min(p.length, w.length) >= 2 && (p.startsWith(w) || w.startsWith(p))))) {
            k = j + 1;
            last = Math.max(t0, pool[j].s - 0.07);
            return last;
          }
        }
        last += 0.05;
        return last;
      });
      // a card is never empty after its cut: the first word comes in with the card even if it is spoken later
      if (times.length && times[0] > c.t0 + 0.12 && t0 <= c.t0 + 0.12) times[0] = c.t0 + 0.12;
    }
    const its = words.map((s, i) => {
      const a = item(s, { t: times[i], anim: s.classList.contains('acc') ? 'rise' : (o.anim || 'rise'), dur: s.classList.contains('acc') ? 0.55 : 0.4 });
      if (s.classList.contains('mk')) {
        a.it.tick = (t) => {
          const v = ease.std(clamp01((t - times[i] - 0.05) / 0.3));
          s.style.backgroundImage = `linear-gradient(${YELLOW}, ${YELLOW})`;
          s.style.backgroundSize = `${(v * 100).toFixed(1)}% 78%`;
        };
      }
      return a;
    });
    item(el, { t: Math.min(...times), anim: 'none' }, 'none', 0.01);   // the block itself (for the layout check)
    // the block as a whole: out(), pulse() act on every word
    const api = {
      el, words: its, times,
      out(t, oo) { its.forEach((a) => a.out(t, oo)); return api; },
      pulse(t, amt) { its.forEach((a) => a.pulse(t, amt)); return api; },
      get box() { return [el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight]; },
    };
    return api;
  }

  // line('ignore a', { t, font: 'mono' | 'serif' | 'sans' | 'hand', size, color, upper })
  function line(str, o = {}) {
    const c = need();
    const f = o.font || 'mono';
    const css = {
      mono: { font: `700 ${o.size || 34}px Courier`, letterSpacing: '.1em', textTransform: 'uppercase' },
      serif: { font: `italic 500 ${o.size || 54}px Playfair`, letterSpacing: '-0.01em' },
      sans: { font: `700 ${o.size || 38}px Inter`, letterSpacing: '-0.01em' },
      hand: { font: `600 ${o.size || 60}px Hand` },
    }[f];
    if (!css) throw new Error(`line: unknown font "${f}" — use mono, serif, sans or hand`);
    const el = div('it', c.inner, { ...css, color: color(c.th, o.color, 'fg'), lineHeight: 1.18, whiteSpace: o.wrap ? 'normal' : 'nowrap' });
    if (o.upper) el.style.textTransform = 'uppercase';
    el.textContent = str;
    place(el, o, o.gap ?? 14);
    if (o.wrap && !o.w) el.style.width = c.colW + 'px';
    if (!o.wrap) fit(el, o.w || c.colW);
    if (o.align === 'center' && (o.x == null || !o.w)) center(el);
    if (o.align === 'right') { el.style.left = 'auto'; el.style.right = M + 'px'; }
    return item(el, o, f === 'hand' || f === 'mono' ? 'wipe' : 'rise', f === 'hand' ? 0.6 : 0.42);
  }

  // big('NEVER', { t }) — one giant slab word that slams in
  function big(str, o = {}) {
    const c = need();
    const el = div('it hl', c.inner, { fontFamily: 'Slab', fontSize: (o.size || 168) + 'px', lineHeight: 0.95, textTransform: 'uppercase', color: color(c.th, o.color, 'kick'), whiteSpace: 'nowrap' });
    el.innerHTML = `<span class="ln">${str}</span>`;
    place(el, o, o.gap ?? 24);
    fit(el, o.w || (o.x == null ? c.colW : W - o.x - M));
    if (o.align === 'center') center(el);
    if (o.y == null || o.flow) c.cursor = el.offsetTop + el.offsetHeight + (o.gap ?? 24);
    if (!o.quiet) sfx('hit', o.t ?? c.t0, { gain: 0.6 });
    return item(el, o, 'slam', 0.24);
  }

  // stat(0, 4000, { t, dur, fmt, size, color }) — a number that runs up (or down) to its value
  function stat(from, to, o = {}) {
    const c = need();
    const fmt = o.fmt || ((v) => Math.round(v).toLocaleString('en-IN'));
    const el = div('it hl', c.inner, { fontFamily: o.font === 'slab' ? 'Slab' : 'Inter', fontWeight: 900, fontSize: (o.size || 190) + 'px', lineHeight: 0.95, letterSpacing: '-0.045em', color: color(c.th, o.color, 'fg'), whiteSpace: 'nowrap' });
    el.innerHTML = `<span class="ln">${fmt(to)}</span>`;
    place(el, o, o.gap ?? 20);
    fit(el, o.w || (o.x == null ? c.colW : W - o.x - M));
    if (o.align === 'center') center(el);
    if (o.y == null || o.flow) c.cursor = el.offsetTop + el.offsetHeight + (o.gap ?? 20);
    const span = el.firstChild, t0 = o.t ?? c.t0, d = o.dur ?? 0.9;
    c.kinds.add('number');
    const a = item(el, o, 'rise', 0.35);
    a.it.tick = (t) => { span.textContent = fmt(lerp(from, to, ease.out(clamp01((t - t0) / d)))); };
    return a;
  }

  // quote('You are under digital arrest.', { t, size }) — a pull quote in italic serif with hanging quote marks
  function quote(str, o = {}) {
    const c = need();
    const el = div('it', c.inner, { font: `italic 500 ${o.size || 58}px Playfair`, lineHeight: 1.12, color: color(c.th, o.color, 'fg'), width: (o.w || c.colW) + 'px' });
    el.innerHTML = `<span style="color:${color(c.th, o.mark, 'acc')}">“</span>${str}<span style="color:${color(c.th, o.mark, 'acc')}">”</span>`;
    place(el, o, o.gap ?? 24);
    return item(el, o, 'rise', 0.5);
  }

  // tape('WITHOUT AN ARREST', { t, x, y, rot, cx }) — black capitals on a strip of yellow tape, slapped on
  function tape(str, o = {}) {
    const c = need();
    const el = div('it', c.inner, { font: `${o.size || 60}px Anton`, textTransform: 'uppercase', color: o.ink || '#111', background: o.color ? color(c.th, o.color) : YELLOW,
      padding: '6px 22px 4px', letterSpacing: '.01em', whiteSpace: 'nowrap', boxShadow: '0 6px 0 rgba(0,0,0,.18)' });
    el.textContent = str;
    place(el, o, o.gap ?? 22);
    if (o.cx != null) el.style.left = (o.cx - el.offsetWidth / 2) + 'px';
    if (!o.quiet) sfx('thud', o.t ?? c.t0, { gain: 0.45 });
    return item(el, { rot: -3, ...o }, 'slam', 0.2);
  }

  // stamp('DISMISSED', { t, x, y, rot, color }) — a rubber stamp
  function stamp(str, o = {}) {
    const c = need();
    const col = color(c.th, o.color, 'kick');
    const el = div('it', c.inner, { font: `${o.size || 92}px Anton`, textTransform: 'uppercase', color: col, border: `9px solid ${col}`, borderRadius: '14px', padding: '0 26px', letterSpacing: '.04em', whiteSpace: 'nowrap', opacity: 0.92 });
    el.textContent = str;
    el.dataset.over = '1';                                   // a stamp is meant to land on top of things
    place(el, o, o.gap ?? 24);
    if (o.cx != null) el.style.left = (o.cx - el.offsetWidth / 2) + 'px';
    const t = o.t ?? c.t0;
    if (!o.quiet) { sfx('stamp', t); shake(t, 10, 0.25); }
    return item(el, { rot: -8, ...o }, 'slam', 0.18);
  }

  // tag('CJI D.Y. CHANDRACHUD', { t, x, y, right, bottom }) — the black name strip under a photograph
  function tag(str, o = {}) {
    const c = need();
    const el = div('it', c.inner, { font: `800 ${o.size || 25}px Inter`, textTransform: 'uppercase', letterSpacing: '.03em', color: '#fff', background: color(c.th, o.color, 'tag'), padding: '9px 16px 8px', whiteSpace: 'nowrap' });
    el.textContent = str;
    // default spot: right of centre, just above the Subscribe / description zone and left of the like / comment buttons
    if (o.x == null && o.y == null) {
      el.style.right = (o.right ?? (LAYOUT.tag ? LAYOUT.tag.right : W - SAFE.railX + 10)) + 'px';
      el.style.bottom = (o.bottom ?? (LAYOUT.tag ? LAYOUT.tag.bottom : H - SAFE.bottom + 30)) + 'px';
    }
    else place(el, o, 16);
    return item(el, o, 'left', 0.3);
  }

  // ── pictures ─────────────────────────────────────────────────────────────────────────────────────────────────
  const images = [];
  // 'clip:<id>' is real footage prepared by `cs clip`: a folder of 30 fps frames that plays from the moment its
  // picture appears (o.seek seconds in, o.rate times as fast) and holds its last frame; renderFrame swaps the frame and waits for it
  const CLIPS = window.CLIPS || {}, clips = [];
  const clipSrc = (cl, k) => `assets/clips/${cl.id}/${String(k + 1).padStart(4, '0')}.jpg`;
  function img(src, parent, css, o = {}) {
    const e = document.createElement('img');
    const m = /^clip:(.+)$/.exec(src);
    let cl = null;
    if (m) {
      const meta = CLIPS[m[1]];
      if (!meta) throw new Error(`no clip "${m[1]}" — run: cs clip <name> <file|url> --as ${m[1]} --from … --dur …`);
      cl = { id: m[1], ...meta, e, c: cur, t: o.t ?? cur.t0, from: o.seek || 0, rate: o.rate || 1 };
      clips.push(cl);
      cur.kinds.add('footage');
      src = clipSrc(cl, clipIndex(cl, cl.t));
    } else if (cur && src !== BRAND.logo) cur.kinds.add('photo');
    e.src = src;
    Object.assign(e.style, { position: 'absolute', display: 'block', ...css });
    parent.appendChild(e);
    images.push(e.decode().catch(() => { throw new Error(`image did not load: ${src} — run: cs photo <name> … --as <id>`); }));
    // played at another speed: a second frame on top blends between neighbouring frames, so slow motion glides
    // instead of stepping (each source frame held for an uneven number of video frames)
    if (cl && cl.rate !== 1) {
      const e2 = e.cloneNode();
      if (getComputedStyle(e).position !== 'absolute') Object.assign(e2.style, { position: 'absolute', left: e.offsetLeft + 'px', top: e.offsetTop + 'px', width: e.offsetWidth + 'px', height: e.offsetHeight + 'px' });
      e2.style.opacity = 0;
      parent.insertBefore(e2, e.nextSibling);
      cl.e2 = e2;
    }
    return e;
  }
  const clipPos = (cl, t) => Math.max(0, Math.min(cl.n - 1, (cl.from + Math.max(0, t - cl.t) * cl.rate) * cl.fps));
  const clipIndex = (cl, t) => Math.round(clipPos(cl, t));
  const setSrc = (e, src, loads) => { if (e.getAttribute('src') !== src) { e.setAttribute('src', src); loads.push(e.decode().catch(() => {})); } };
  // show each visible clip's frame for time t; returns a promise when a new frame has to load
  function updateClips(t) {
    const loads = [];
    for (const cl of clips) {
      if (cl.c.el.style.display === 'none') continue;
      if (cl.e2) {
        const p = clipPos(cl, t), k = Math.floor(p), f = p - k;
        setSrc(cl.e, clipSrc(cl, k), loads);
        setSrc(cl.e2, clipSrc(cl, Math.min(cl.n - 1, k + 1)), loads);
        cl.e2.style.opacity = f.toFixed(3);
      } else setSrc(cl.e, clipSrc(cl, clipIndex(cl, t)), loads);
    }
    return loads.length ? Promise.all(loads) : undefined;
  }

  // photo('assets/photos/shah.png', { t, cx, bottom, h, disc, discR, discY, tag }) — a cut-out on a coloured disc
  //   the picture stands on `bottom` (default the bottom of the screen) and its head rises out of the disc
  function photo(src, o = {}) {
    const c = need();
    const t = o.t ?? c.t0, cx = o.cx ?? LAYOUT.photo.cx, bottom = o.bottom ?? H, h = o.h ?? LAYOUT.photo.h;
    const out = {};
    if (o.disc !== false) {
      const r = o.discR ?? LAYOUT.photo.discR, cy = o.discY ?? bottom - h * 0.62;
      const d = div('it', c.inner, { left: (cx - r) + 'px', top: (cy - r) + 'px', width: 2 * r + 'px', height: 2 * r + 'px', borderRadius: '50%', background: color(c.th, o.disc === true ? null : o.disc, 'disc') });
      out.disc = item(d, { t }, 'pop', 0.5);
    }
    const holder = div('it', c.inner, { left: '0px', top: (bottom - h) + 'px', width: W + 'px', height: h + 'px', transformOrigin: '50% 100%' });
    const e = img(src, holder, { height: h + 'px', bottom: '0px', left: '50%', transform: 'translateX(-50%)', marginLeft: (cx - W / 2) + 'px', filter: o.filter || 'none' });
    out.pic = item(holder, { t: t <= 0 ? t : t + 0.08, kb: o.kb ?? 0.012, from: 'down' }, o.anim || 'rise', 0.55);
    out.pic.it.face = { img: e, h };                           // the layout check keeps the head out of the bottom zone
    if (o.tag) out.tag = tag(o.tag, { t: t <= 0 ? t : t + 0.35 });
    out.img = e;
    out.out = (tt, oo) => { Object.values(out).forEach((a) => a && a.out && a.out(tt, oo)); return out; };
    return out;
  }

  // backdrop('assets/photos/bse.png', { t, pos, dim, fade, kb }) — a real photograph filling the whole card behind the
  // text: the top fades into the card's colour so the kicker and headline stay readable, the rest stays a photo
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  function backdrop(src, o = {}) {
    const c = need();
    const el = div('it', c.inner, { left: '0px', top: '0px', width: W + 'px', height: H + 'px', overflow: 'hidden', transformOrigin: o.origin || '50% 60%' });
    c.inner.insertBefore(el, c.inner.firstChild);              // always behind everything else on the card
    img(src, el, { width: '100%', height: '100%', objectFit: 'cover', objectPosition: o.pos || '50% 50%' }, o);
    const bg = c.th.bg, d = o.dim ?? 0.25, f = o.fade ?? 0.62;   // f: how far the colour fade reaches (0–1)
    // the fade comes from the side the text is on: the top on a Short, the left in landscape (dir: 'bottom' | 'left' | 'none')
    const dir = o.dir || (LAND ? 'left' : 'bottom');
    if (dir === 'none') div('', el, { position: 'absolute', inset: '0', background: rgba(bg, d) });
    else div('', el, { position: 'absolute', inset: '0', background: `linear-gradient(to ${dir === 'left' ? 'right' : 'bottom'}, ${rgba(bg, 0.97)} 0%, ${rgba(bg, 0.9)} ${(f * 45).toFixed(0)}%, ${rgba(bg, d)} ${(f * 100).toFixed(0)}%, ${rgba(bg, d * 0.6)} 88%, ${rgba(bg, d + 0.2)} 100%)` });
    if (o.tag) tag(o.tag, { t: (o.t ?? c.t0) + 0.35 });
    return item(el, { kb: o.kb ?? 0.014, ...o }, o.anim || 'fade', 0.5);
  }

  // pic('assets/photos/court.png', { t, x, y, w, h, frame: 'torn' | 'plain', rot, outline }) — a rectangular picture,
  // torn out of a newspaper (red-edged) or plain with a white border
  function pic(src, o = {}) {
    const c = need();
    const w = o.w ?? LAYOUT.pic.w, h = o.h ?? LAYOUT.pic.h;
    const x = o.x ?? (o.cx != null ? o.cx - w / 2 : LAND ? LAYOUT.px - w / 2 : (W - w) / 2);
    const y = o.y ?? (o.cy != null ? o.cy - h / 2 : LAND ? LAYOUT.py - h / 2 : c.cursor);
    const el = div('it', c.inner, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    if ((o.frame || 'torn') === 'torn') {
      const pts = [], j = o.jag ?? 14;
      const edge = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + (rnd() - 0.5) * j * (y0 === y1 ? 0.3 : 1), lerp(y0, y1, u) + (rnd() - 0.5) * j * (x0 === x1 ? 0.3 : 1)]); } };
      edge(j, j, w - j, j, 26); edge(w - j, j, w - j, h - j, 20); edge(w - j, h - j, j, h - j, 26); edge(j, h - j, j, j, 20);
      const poly = (pad) => `polygon(${pts.map(([px, py]) => `${(px + (px < w / 2 ? -pad : pad)).toFixed(1)}px ${(py + (py < h / 2 ? -pad : pad)).toFixed(1)}px`).join(',')})`;
      div('', el, { position: 'absolute', inset: '0', background: color(c.th, o.outline, 'kick'), clipPath: poly(7) });
      div('', el, { position: 'absolute', inset: '0', background: '#f4f1ea', clipPath: poly(2) });
      const box = div('', el, { position: 'absolute', inset: '0', clipPath: poly(-6), overflow: 'hidden' });
      img(src, box, { width: '100%', height: '100%', objectFit: 'cover', objectPosition: o.pos || '50% 30%' }, o);
    } else {
      Object.assign(el.style, { background: '#fff', padding: '14px', boxSizing: 'border-box', boxShadow: '0 18px 40px rgba(0,0,0,.25)' });
      img(src, el, { position: 'relative', width: '100%', height: '100%', objectFit: 'cover', objectPosition: o.pos || '50% 30%' }, o);
    }
    if (o.y == null && o.cy == null && !LAND) c.cursor = y + h + (o.gap ?? 28);
    if (!o.quiet) sfx('paper', o.t ?? c.t0, { gain: 0.8 });
    const a = item(el, { rot: o.rot ?? -2, kb: o.kb ?? 0.008, ...o }, 'drop', 0.45);
    a.it.key = true;
    if (o.tag) tag(o.tag, { t: (o.t ?? c.t0) + 0.3, x: x + w - 40 - Math.min(w - 80, o.tag.length * 17), y: y + h - 30 });
    return a;
  }

  // an inline SVG item on the current card, positioned by its box
  function svgItem(x, y, w, h, inner, o, anim, dur) {
    const c = need();
    const el = div('it', c.inner, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">${inner}</svg>`;
    return item(el, o, anim, dur);
  }
  // strokes that draw themselves: [{ el selector index, t0, dur }]
  function drawOn(a, steps) {
    const paths = [...a.el.querySelectorAll('[data-draw]')];
    paths.forEach((p) => { const L = p.getTotalLength(); p._L = L; p.style.strokeDasharray = `${L} ${L + 40}`; });
    a.it.tick = (t) => paths.forEach((p, i) => {
      const s = steps[i] || steps[steps.length - 1];
      p.style.strokeDashoffset = (p._L * (1 - ease.out(clamp01((t - s.t) / s.dur)))).toFixed(1);
    });
    return a;
  }

  // cross({ t, x, y, w, h }) — a big red X over whatever is in that box
  function cross(o = {}) {
    const c = need();
    const { x = LAYOUT.cross.x, y = LAYOUT.cross.y, w = LAYOUT.cross.w, h = LAYOUT.cross.h } = o, t = o.t ?? c.t0, sw = o.width ?? 26;
    const col = color(c.th, o.color, 'kick');
    const a = svgItem(x, y, w, h, `<path data-draw d="M ${w * 0.04} ${h * 0.03} L ${w * 0.96} ${h * 0.97}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>
      <path data-draw d="M ${w * 0.95} ${h * 0.04} L ${w * 0.05} ${h * 0.96}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`, { t, anim: 'none' }, 'none', 0.01);
    if (!o.quiet) { sfx('swish', t, { gain: 0.9 }); sfx('swish', t + 0.16, { gain: 0.9 }); }
    return drawOn(a, [{ t, dur: 0.16 }, { t: t + 0.16, dur: 0.16 }]);
  }

  // ring({ t, x, y, w, h }) — a hand-drawn ring around something
  function ring(o = {}) {
    const c = need();
    const { x = 200, y = 600, w = 680, h = 220 } = o, t = o.t ?? c.t0;
    const col = color(c.th, o.color, 'kick');
    const rx = w / 2, ry = h / 2, cx = w / 2, cy = h / 2;
    let d = '';
    for (let i = 0; i <= 64; i++) {
      const a = -0.4 + (i / 64) * Math.PI * 2.12, k = 1 + 0.035 * Math.sin(i * 1.7);
      d += `${i ? 'L' : 'M'} ${(cx + rx * k * Math.cos(a)).toFixed(1)} ${(cy + ry * k * Math.sin(a)).toFixed(1)} `;
    }
    const a = svgItem(x, y, w, h, `<path data-draw d="${d}" stroke="${col}" stroke-width="${o.width ?? 9}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`, { t, anim: 'none' }, 'none', 0.01);
    if (!o.quiet) sfx('swish', t, { gain: 0.6 });
    return drawOn(a, [{ t, dur: 0.45 }]);
  }

  // underline({ t, x, y, w }) — a quick marker stroke under a word
  function underline(o = {}) {
    const c = need();
    const { x = M, y = 600, w = 400 } = o, t = o.t ?? c.t0;
    const col = color(c.th, o.color, 'kick');
    const a = svgItem(x, y - 14, w, 28, `<path data-draw d="M 0 18 Q ${w * 0.3} 6 ${w * 0.55} 12 T ${w} 8" stroke="${col}" stroke-width="${o.width ?? 9}" stroke-linecap="round" fill="none"/>`, { t, anim: 'none' }, 'none', 0.01);
    return drawOn(a, [{ t, dur: 0.3 }]);
  }

  // icon('gavel', { t, cx, cy, size, color, disc }) — any Lucide icon, drawn big in the card's ink
  function icon(name, o = {}) {
    const c = need();
    const body = (window.ICONSET || {})[name];
    if (!body) throw new Error(`icon "${name}" is not in the Lucide set — look it up at lucide.dev/icons`);
    const s = o.size ?? 360, cx = o.cx ?? LAYOUT.px, cy = o.cy ?? LAYOUT.py;
    const col = color(c.th, o.color, 'fg');
    const disc = o.disc ? `<circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.62}" fill="${color(c.th, o.disc === true ? null : o.disc, 'disc')}"/>` : '';
    const pad = o.disc ? s * 0.16 : 0;
    const a = svgItem(cx - s / 2, cy - s / 2, s, s, `${disc}<g transform="translate(${pad} ${pad}) scale(${(s - 2 * pad) / 24})" fill="none" stroke="${col}" stroke-width="${o.stroke ?? 1.7}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`, o, 'pop', 0.5);
    if (!o.quiet) sfx('pop', o.t ?? c.t0, { gain: 0.7 });
    a.it.key = true;
    return a;
  }

  // ── props ────────────────────────────────────────────────────────────────────────────────────────────────────
  // phone({ t, cx, cy, w, src | icon, label, hangup }) — a smartphone on a call
  function phone(o = {}) {
    const c = need();
    const w = o.w ?? (LAND ? 400 : 500), h = o.h ?? Math.round(w * 2.02), cx = o.cx ?? LAYOUT.px, cy = o.cy ?? (LAND ? LAYOUT.py : 1180);
    const el = div('it', c.inner, { left: (cx - w / 2) + 'px', top: (cy - h / 2) + 'px', width: w + 'px', height: h + 'px', borderRadius: (w * 0.13) + 'px', background: '#16181D', boxShadow: '0 30px 60px rgba(0,0,0,.35)' });
    const scr = div('', el, { position: 'absolute', left: (w * 0.045) + 'px', right: (w * 0.045) + 'px', top: (w * 0.045) + 'px', bottom: (w * 0.045) + 'px', borderRadius: (w * 0.1) + 'px', overflow: 'hidden', background: 'linear-gradient(#2a2f3a, #111318)' });
    if (o.src) img(o.src, scr, { width: '100%', height: '100%', objectFit: 'cover', objectPosition: o.pos || '50% 25%' });
    else if (o.icon && window.ICONSET[o.icon]) scr.innerHTML = `<svg viewBox="0 0 24 24" style="position:absolute;left:20%;top:26%;width:60%" fill="none" stroke="#e8e8e8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${window.ICONSET[o.icon]}</svg>`;
    div('', el, { position: 'absolute', left: '50%', top: (w * 0.06) + 'px', width: (w * 0.28) + 'px', height: (w * 0.07) + 'px', marginLeft: (-w * 0.14) + 'px', borderRadius: '99px', background: '#0b0c0f' });
    if (o.label !== false) {
      const lb = div('', el, { position: 'absolute', left: 0, right: 0, top: (w * 0.17) + 'px', textAlign: 'center', font: `700 ${Math.round(w * 0.048)}px Inter`, color: '#fff', letterSpacing: '.04em', textShadow: '0 2px 6px rgba(0,0,0,.6)' });
      lb.innerHTML = `<span style="display:inline-block;width:.55em;height:.55em;border-radius:50%;background:#E5383B;margin-right:.5em;vertical-align:.05em"></span>${o.label || 'VIDEO CALL · 00:01'}`;
    }
    if (o.hangup !== false) {
      const b = div('', el, { position: 'absolute', left: '50%', bottom: (w * 0.1) + 'px', width: (w * 0.2) + 'px', height: (w * 0.2) + 'px', marginLeft: (-w * 0.1) + 'px', borderRadius: '50%', background: '#E5383B' });
      b.innerHTML = `<svg viewBox="0 0 24 24" style="position:absolute;inset:22%" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${window.ICONSET['phone-off'] || ''}</svg>`;
    }
    const a = item(el, o, 'rise', 0.5);
    a.it.key = true;
    return a;
  }

  // bars({ t, x, y, w, h }) — prison bars dropping over the picture
  function bars(o = {}) {
    const c = need();
    const { x = LAYOUT.bars.x, y = LAYOUT.bars.y, w = LAYOUT.bars.w, h = LAYOUT.bars.h } = o, n = o.n ?? 6, t = o.t ?? c.t0;
    const el = div('it', c.inner, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const gap = w / n, bw = Math.max(22, gap * 0.16), steel = 'linear-gradient(90deg,#5d636b,#c9ced4 35%,#8a9098 60%,#3e4349)';
    for (let i = 0; i < n; i++) div('', el, { position: 'absolute', left: (gap * (i + 0.5) - bw / 2) + 'px', top: '0px', bottom: '0px', width: bw + 'px', background: steel, borderRadius: '6px' });
    div('', el, { position: 'absolute', left: '0px', right: '0px', top: '0px', height: (bw * 1.3) + 'px', background: 'linear-gradient(#c9ced4,#5d636b)', borderRadius: '6px' });
    if (!o.quiet) sfx('thud', t + 0.18, { gain: 0.9 });
    const a = item(el, { ...o, t, from: 'up' }, 'rise', 0.3);
    return a;
  }

  // clock({ t, cx, cy, r, arc: [fromMin, toMin], spin }) — a wall clock; the minute hand sweeps, an arc is lit
  function clock(o = {}) {
    const c = need();
    const r = o.r ?? 300, cx = o.cx ?? LAYOUT.px, cy = o.cy ?? LAYOUT.py, t0 = o.t ?? c.t0, spin = o.spin ?? 0.5;
    const s = 2 * r + 40, k = s / 2;
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 2 * Math.PI, l = i % 5 ? 0.06 : 0.13;
      ticks += `<line x1="${k + r * 0.92 * Math.sin(a)}" y1="${k - r * 0.92 * Math.cos(a)}" x2="${k + r * (0.92 - l) * Math.sin(a)}" y2="${k - r * (0.92 - l) * Math.cos(a)}" stroke="#151515" stroke-width="${i % 5 ? 3 : 7}" stroke-linecap="round"/>`;
    }
    let arc = '';
    if (o.arc) {
      const [m0, m1] = o.arc, a0 = (m0 / 60) * 2 * Math.PI, a1 = (m1 / 60) * 2 * Math.PI, rr = r * 0.78;
      arc = `<path d="M ${k} ${k} L ${k + rr * Math.sin(a0)} ${k - rr * Math.cos(a0)} A ${rr} ${rr} 0 ${m1 - m0 > 30 ? 1 : 0} 1 ${k + rr * Math.sin(a1)} ${k - rr * Math.cos(a1)} Z" fill="${o.arcColor || YELLOW}"/>`;
    }
    const a = svgItem(cx - k, cy - k, s, s, `<circle cx="${k}" cy="${k}" r="${r}" fill="#fbfaf7" stroke="#151515" stroke-width="16"/>${arc}${ticks}
      <g class="hh"><line x1="${k}" y1="${k}" x2="${k}" y2="${k - r * 0.45}" stroke="#151515" stroke-width="16" stroke-linecap="round"/></g>
      <g class="mh"><line x1="${k}" y1="${k + r * 0.1}" x2="${k}" y2="${k - r * 0.72}" stroke="#151515" stroke-width="10" stroke-linecap="round"/></g>
      <circle cx="${k}" cy="${k}" r="${r * 0.06}" fill="#E5383B"/>`, o, 'pop', 0.5);
    const hh = a.el.querySelector('.hh'), mh = a.el.querySelector('.mh');
    const h0 = o.time ? o.time[0] : 10, m0 = o.time ? o.time[1] : 10;
    a.it.tick = (t) => {
      const m = m0 + 60 * spin * Math.max(0, t - t0);
      mh.setAttribute('transform', `rotate(${(m / 60) * 360} ${k} ${k})`);
      hh.setAttribute('transform', `rotate(${((h0 % 12) / 12) * 360 + (m / 60) * 30} ${k} ${k})`);
    };
    if (!o.quiet) for (let i = 0; i < 4; i++) sfx('tick', t0 + 0.2 + i * 0.5, { pitch: 1, gain: 0.6 });
    a.it.key = true;
    return a;
  }

  // doc({ t, cx, cy, w, h, rot, title, lines, stamp }) — a sheet of paper: a memo, an FIR, an order
  function doc(o = {}) {
    const c = need();
    const w = o.w ?? 440, h = o.h ?? 560, cx = o.cx ?? LAYOUT.px, cy = o.cy ?? (LAND ? LAYOUT.py : 1150);
    let sq = '';
    const n = o.lines ?? 7;
    for (let i = 0; i < n; i++) {
      const y = 150 + i * ((h - 210) / n), len = w * (0.55 + 0.3 * rnd());
      let d = `M 40 ${y}`;
      for (let x = 40; x < len; x += 22) d += ` q 6 -10 11 0 t 11 0`;
      sq += `<path d="${d}" stroke="#2b2b2b" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    const st = o.stamp ? `<g transform="rotate(-12 ${w * 0.62} ${h * 0.72})"><rect x="${w * 0.3}" y="${h * 0.64}" width="${w * 0.64}" height="86" rx="10" fill="none" stroke="#C8102E" stroke-width="7"/>
      <text x="${w * 0.62}" y="${h * 0.64 + 64}" text-anchor="middle" font-family="Anton" font-size="56" fill="#C8102E" letter-spacing="2">${o.stamp}</text></g>` : '';
    const a = svgItem(cx - w / 2, cy - h / 2, w, h, `<rect x="0" y="0" width="${w}" height="${h}" fill="#fbfaf6" stroke="#d8d4ca" stroke-width="2"/>
      <text x="40" y="92" font-family="Courier" font-weight="700" font-size="40" fill="#151515" letter-spacing="3">${o.title || ''}</text>${sq}${st}`,
      { rot: o.rot ?? -6, ...o }, 'drop', 0.45);
    a.el.style.boxShadow = '0 24px 50px rgba(0,0,0,.22)';
    a.it.key = true;
    if (!o.quiet) sfx('paper', o.t ?? c.t0, { gain: 0.9 });
    if (o.stamp && !o.quiet) sfx('stamp', (o.t ?? c.t0) + 0.35);
    return a;
  }

  // paper({ t, cx, cy, w, masthead, title, date, rot }) — a newspaper clipping with a headline
  function paper(o = {}) {
    const c = need();
    const w = o.w ?? (LAND ? 760 : 820), cx = o.cx ?? LAYOUT.px, cy = o.cy ?? (LAND ? LAYOUT.py : 1150);
    const el = div('it', c.inner, { left: (cx - w / 2) + 'px', top: '0px', width: w + 'px', background: '#f3efe4', padding: '30px 40px 40px', boxSizing: 'border-box', boxShadow: '0 26px 60px rgba(0,0,0,.3)', color: '#151515' });
    let cols = '';
    for (let i = 0; i < 3; i++) { let ls = ''; for (let j = 0; j < 7; j++) ls += `<div style="height:9px;margin:0 0 11px;background:#bdb7a8;width:${(80 + 20 * rnd()).toFixed(0)}%"></div>`; cols += `<div style="flex:1">${ls}</div>`; }
    el.innerHTML = `<div style="font:900 30px Playfair;letter-spacing:.06em;text-align:center;border-bottom:3px solid #151515;padding-bottom:12px;text-transform:uppercase">${o.masthead || 'The Morning Report'}</div>
      <div style="font:600 18px Inter;letter-spacing:.12em;text-align:center;padding:8px 0 16px;border-bottom:1px solid #151515;text-transform:uppercase">${o.date || ''}</div>
      <div style="font:900 ${o.size || 92}px/0.98 Playfair;letter-spacing:-.02em;padding:22px 0 24px;text-transform:uppercase">${o.title || ''}</div>
      <div style="display:flex;gap:26px">${cols}</div>`;
    el.style.top = (cy - el.offsetHeight / 2) + 'px';
    if (!o.quiet) sfx('paper', o.t ?? c.t0, { gain: 1 });
    return item(el, { rot: o.rot ?? -3, ...o }, 'drop', 0.45);
  }

  // dates([['2004', 'arrested'], ['2014', 'discharged'], …], { t, y, at: [times], hi }) — a timeline across the card
  function dates(list, o = {}) {
    const c = need();
    const y = o.y ?? c.cursor + 40, n = list.length;
    const right = y + 140 > SAFE.railY ? SAFE.railX : W - M;   // low on the card, stop short of the like / comment column
    const x0 = M + 120, x1 = right - 120;                      // ends inset so the labels fit
    const col = c.th.fg, hiCol = color(c.th, o.color, 'kick');
    const a = svgItem(0, y - 20, W, 200, `<path data-draw d="M ${M} 20 H ${right}" stroke="${col}" stroke-width="5" opacity=".5" fill="none"/>`, { t: o.t ?? c.t0, anim: 'none' }, 'none', 0.01);
    drawOn(a, [{ t: o.t ?? c.t0, dur: 0.6 }]);
    const out = list.map(([d, label], i) => {
      const x = n === 1 ? (x0 + x1) / 2 : x0 + (i * (x1 - x0)) / (n - 1);
      const hi = o.hi === i;
      const ti = o.at ? o.at[i] : (o.t ?? c.t0) + 0.25 + i * 0.3;
      const dot = div('it', c.inner, { left: (x - 14) + 'px', top: (y - 14) + 'px', width: '28px', height: '28px', borderRadius: '50%', background: hi ? hiCol : col });
      item(dot, { t: ti }, 'pop', 0.4);
      const lb = div('it', c.inner, { left: (x - 120) + 'px', width: '240px', top: (y + 34) + 'px', textAlign: 'center', color: hi ? hiCol : col });
      lb.innerHTML = `<div style="font:900 44px Inter;letter-spacing:-.03em">${d}</div><div style="font:italic 500 30px Playfair;opacity:.85">${label || ''}</div>`;
      return item(lb, { t: ti + 0.05 }, 'rise', 0.4);
    });
    if (o.y == null) c.cursor = y + 180;
    return out;
  }

  // ── charts (only figures the narrator says; one series, one axis, labels in ink) ─────────────────────────────
  // barchart([{ label, value, text }, …], { t, at, x, y, w, h, hi, max, color, dur }) — bars that grow from a common
  //   baseline (negative values grow down from it); `text` is the value label (default: the number), `hi` the bar in
  //   the accent colour (others in the muted ink), `at` the time each bar grows
  function barchart(list, o = {}) {
    const c = need();
    const w = o.w ?? (LAND ? 760 : 820), h = o.h ?? (LAND ? 600 : 620);
    const x = o.x ?? (LAND ? LAYOUT.px - w / 2 : (W - w) / 2), y = o.y ?? (LAND ? LAYOUT.py - h / 2 : c.cursor + 20);
    const n = list.length, t0 = o.t ?? c.t0, dur = o.dur ?? 0.7;
    c.kinds.add('data');
    const vmax = o.max ?? Math.max(...list.map((d) => Math.abs(d.value)));
    const neg = list.some((d) => d.value < 0);
    const top = 70, bot = 64, plotH = h - top - bot;                     // room for value labels above, names below
    const base = neg ? top + plotH * (Math.max(...list.map((d) => Math.max(0, d.value))) / (Math.max(...list.map((d) => Math.max(0, d.value))) + Math.max(...list.map((d) => Math.max(0, -d.value))))) : top + plotH;
    const scale = neg ? plotH / (Math.max(...list.map((d) => Math.max(0, d.value))) + Math.max(...list.map((d) => Math.max(0, -d.value)))) : plotH / vmax;
    const slot = w / n, bw = Math.min(o.barW ?? 180, slot * 0.56);
    const hiCol = color(c.th, o.color, 'acc'), loCol = c.th.muted;
    const el = div('it', c.inner, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    el.innerHTML = `<svg width="${w}" height="${h}" style="position:absolute;left:0;top:0;overflow:visible"><line x1="0" x2="${w}" y1="${base}" y2="${base}" stroke="${c.th.fg}" stroke-opacity=".45" stroke-width="3"/></svg>`;
    const svg = el.firstChild, bars = [];
    list.forEach((d, i) => {
      const cx = slot * (i + 0.5), full = Math.abs(d.value) * scale, up = d.value >= 0;
      const hi = o.hi == null ? i === n - 1 : (Array.isArray(o.hi) ? o.hi.includes(i) : o.hi === i);
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      r.setAttribute('fill', d.color ? color(c.th, d.color) : hi ? hiCol : loCol);
      svg.appendChild(r);
      const val = div('', el, { position: 'absolute', left: (cx - 160) + 'px', width: '320px', textAlign: 'center', font: `900 ${o.size || 58}px Inter`, letterSpacing: '-0.03em', color: c.th.fg, whiteSpace: 'nowrap' });
      val.textContent = d.text ?? String(d.value);
      const lb = div('', el, { position: 'absolute', left: (cx - 170) + 'px', width: '340px', textAlign: 'center', font: `italic 500 ${o.labelSize || 34}px Playfair`, color: c.th.fg, opacity: 0.85, whiteSpace: 'nowrap',
        top: (up || !neg ? base + 14 : base - 54) + 'px' });
      lb.textContent = d.label || '';
      bars.push({ r, val, cx, full, up, ti: o.at ? o.at[i] : t0 + 0.15 + i * 0.45, lb });
    });
    const a = item(el, { ...o, t: t0 }, 'fade', 0.3);
    a.it.key = true;
    a.it.tick = (t) => bars.forEach((b) => {
      const u = ease.std(clamp01((t - b.ti) / dur)), bh = Math.max(0.01, b.full * u), rr = Math.min(10, bh / 2);
      const x0 = b.cx - bw / 2, x1 = b.cx + bw / 2;
      // a rounded data end, square on the baseline
      b.r.setAttribute('d', b.up
        ? `M ${x0} ${base} V ${base - bh + rr} Q ${x0} ${base - bh} ${x0 + rr} ${base - bh} H ${x1 - rr} Q ${x1} ${base - bh} ${x1} ${base - bh + rr} V ${base} Z`
        : `M ${x0} ${base} V ${base + bh - rr} Q ${x0} ${base + bh} ${x0 + rr} ${base + bh} H ${x1 - rr} Q ${x1} ${base + bh} ${x1} ${base + bh - rr} V ${base} Z`);
      b.val.style.top = (b.up ? base - bh - 74 : base + bh + 8) + 'px';
      b.val.style.opacity = clamp01((t - b.ti - dur * 0.5) / 0.25).toFixed(3);
      b.lb.style.opacity = (0.85 * clamp01((t - b.ti + 0.1) / 0.3)).toFixed(3);
    });
    if (!o.quiet) list.forEach((_, i) => sfx('pop', o.at ? o.at[i] : t0 + 0.15 + i * 0.45, { gain: 0.5 }));
    if (o.y == null && !LAND) c.cursor = y + h + 24;
    return a;
  }

  // linechart([{ v, label, text, at }, …], { t, x, y, w, h, ref: { v, label }, min, max, dur }) — a line that draws
  //   itself point to point (evenly spaced: a sequence of narrated values, not a time scale), each point a dot with its
  //   value; `ref` is a dashed reference line (the issue price)
  function linechart(pts, o = {}) {
    const c = need();
    const w = o.w ?? (LAND ? 800 : 860), h = o.h ?? (LAND ? 620 : 640);
    const x = o.x ?? (LAND ? LAYOUT.px - w / 2 : (W - w) / 2), y = o.y ?? (LAND ? LAYOUT.py - h / 2 : c.cursor + 20);
    const t0 = o.t ?? c.t0, padX = 150, padT = 110, padB = 80;
    c.kinds.add('data');
    const vs = pts.map((p) => p.v).concat(o.ref ? [o.ref.v] : []);
    const lo = o.min ?? Math.min(...vs) - (Math.max(...vs) - Math.min(...vs)) * 0.25, hi = o.max ?? Math.max(...vs) + (Math.max(...vs) - Math.min(...vs)) * 0.1;
    const X = (i) => padX + (pts.length === 1 ? 0.5 : i / (pts.length - 1)) * (w - 2 * padX), Y = (v) => padT + (1 - (v - lo) / (hi - lo)) * (h - padT - padB);
    const ink = c.th.fg, acc = color(c.th, o.color, 'acc');
    const times = pts.map((p, i) => p.at ?? t0 + 0.2 + i * 0.6);
    let svg = `<line x1="0" x2="${w}" y1="${h - padB + 20}" y2="${h - padB + 20}" stroke="${ink}" stroke-opacity=".35" stroke-width="3"/>`;
    if (o.ref) svg += `<line x1="0" x2="${w}" y1="${Y(o.ref.v)}" y2="${Y(o.ref.v)}" stroke="${ink}" stroke-opacity=".55" stroke-width="3" stroke-dasharray="14 12"/>`;
    for (let i = 1; i < pts.length; i++) svg += `<path data-draw d="M ${X(i - 1)} ${Y(pts[i - 1].v)} L ${X(i)} ${Y(pts[i].v)}" stroke="${pts[i].v >= pts[i - 1].v ? acc : c.th.kick}" stroke-width="9" stroke-linecap="round" fill="none"/>`;
    const a = svgItem(x, y, w, h, svg, { ...o, t: t0, anim: 'fade' }, 'fade', 0.3);
    a.it.key = true;
    drawOn(a, pts.slice(1).map((_, i) => ({ t: times[i + 1] - 0.45, dur: 0.45 })));
    if (o.ref) {
      const rl = div('', a.el, { position: 'absolute', right: '0px', top: (Y(o.ref.v) - 44) + 'px', font: '800 26px Inter', letterSpacing: '.06em', textTransform: 'uppercase', color: ink, opacity: 0.75, whiteSpace: 'nowrap' });
      rl.textContent = o.ref.label || '';
    }
    pts.forEach((p, i) => {
      const dot = div('it', c.inner, { left: (x + X(i) - 15) + 'px', top: (y + Y(p.v) - 15) + 'px', width: '30px', height: '30px', borderRadius: '50%', background: ink, boxShadow: `0 0 0 6px ${c.th.bg}` });
      item(dot, { t: times[i] }, 'pop', 0.4);
      const above = i === 0 || p.v >= pts[i - 1].v;
      const lb = div('it', c.inner, { left: (x + X(i) - 150) + 'px', width: '300px', textAlign: 'center', top: (y + Y(p.v) + (above ? -112 : 30)) + 'px', color: ink });
      lb.innerHTML = `<div style="font:900 52px Inter;letter-spacing:-.03em">${p.text ?? p.v}</div><div style="font:italic 500 30px Playfair;opacity:.85">${p.label || ''}</div>`;
      item(lb, { t: times[i] + 0.05 }, 'rise', 0.4);
      if (!o.quiet) sfx('pop', times[i], { gain: 0.5 });
    });
    return a;
  }

  // logo({ t, cx, cy, size }) — the channel logo from brand/, if there is one
  function logo(o = {}) {
    const c = need();
    if (!BRAND.logo) return null;
    const s = o.size ?? 140;
    const holder = div('it', c.inner, { left: ((o.cx ?? (LAND ? LAYOUT.px : 540)) - s / 2) + 'px', top: ((o.cy ?? (LAND ? LAYOUT.py : 600)) - s / 2) + 'px', width: s + 'px', height: s + 'px' });
    img(BRAND.logo, holder, { width: '100%', height: '100%', objectFit: 'contain' });
    const a = item(holder, o, 'pop', 0.5);
    a.it.key = true;
    return a;
  }

  // cta({ t, line, button }) — the end card's text block: channel name, a reason to follow, a button
  function cta(o = {}) {
    const c = need();
    const t = o.t ?? c.t0, name = BRAND.name || 'Follow';
    const hl = BRAND.highlight && name.includes(BRAND.highlight) ? name.replace(BRAND.highlight, `<span style="color:${c.th.acc}">${BRAND.highlight}</span>`) : name;
    const el = div('it', c.inner, { font: '800 84px Inter', letterSpacing: '-0.04em', color: c.th.fg });
    el.innerHTML = hl;
    place(el, o, 14);
    item(el, { t }, 'rise', 0.45);
    if (o.line) line(o.line, { t: t + 0.25, font: 'serif', size: 52 });
    const b = tape(o.button || 'FOLLOW FOR MORE', { t: t + 0.5, rot: -2, size: 54, color: o.buttonColor, gap: 30 });
    return b;
  }

  // ── camera on a card ─────────────────────────────────────────────────────────────────────────────────────────
  // punch(t, z = 1.06, dur = 0.35) — the current card kicks in by z and settles back
  function punch(t, z = 1.06, dur = 0.35) { need().punches.push({ t, z, dur }); }

  // ── optional captions (off by default: the headline carries the words, as in the reference style) ───────────
  let capChunks = null;
  function captions(o = {}) {
    const max = o.maxWords ?? 3;
    capChunks = [];
    for (const s of TL.segments) {
      for (let i = 0; i < s.words.length; i += max) {
        const ws = s.words.slice(i, i + max);
        capChunks.push({ s: ws[0].s, e: ws[ws.length - 1].e, words: ws });
      }
    }
    capChunks.keys = new Set((o.keys || []).map(norm));
  }
  function updateCaptions(t) {
    if (!capChunks) return;
    const ch = capChunks.find((c, i) => t >= c.s - 0.05 && t < (capChunks[i + 1] ? capChunks[i + 1].s - 0.05 : c.e + 0.6));
    const html = ch ? `<span>${ch.words.map((w) => (capChunks.keys.has(norm(w.w)) ? `<b style="color:#F2C230">${w.w}</b>` : w.w)).join(' ')}</span>` : '';
    if (subsEl._h !== html) { subsEl._h = html; subsEl.innerHTML = html; }
  }

  // ── rendering ────────────────────────────────────────────────────────────────────────────────────────────────
  function renderFrame(t) {
    let sx = 0, sy = 0;
    for (const s of shakes) { const u = (t - s.t) / s.dur; if (u >= 0 && u < 1) { const a = s.amp * (1 - u); sx += a * Math.sin(u * 47); sy += a * Math.cos(u * 39); } }
    frame.style.transform = sx || sy ? `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)` : '';
    let leak = 0, leakX = 0;
    cards.forEach((c, i) => {
      const nx = cards[i + 1];
      const end = nx ? nx.t0 + nx.dur : Infinity;
      const on =t >= (i === 0 ? -1e9 : c.t0) && t < end;
      c.el.style.display = on ? '' : 'none';
      if (!on) return;
      // the card entering
      const u = c.dur ? clamp01((t - c.t0) / c.dur) : 1, e = ease.std(u);
      let tx = 0, ty = 0, sc = 1, op = 1, blur = 0, clip = '';
      if (c.tr === 'slide') { ty = H * (1 - e); blur = 16 * (1 - e) * (1 - e); }
      else if (c.tr === 'push') { tx = W * (1 - e); blur = 16 * (1 - e) * (1 - e); }
      else if (c.tr === 'whip') { tx = W * (1 - ease.io(u)); blur = 26 * Math.sin(Math.PI * u); }
      else if (c.tr === 'zoom') { sc = 1 + 0.16 * (1 - e); blur = 14 * (1 - e); }
      else if (c.tr === 'fade') op = e;
      else if (c.tr === 'leak') op = ease.io(u);
      else if (c.tr === 'iris' && u < 1) clip = `circle(${(Math.hypot(W, H) * ease.io(u)).toFixed(1)}px at ${c.at[0]}px ${c.at[1]}px)`;
      if (c.tr === 'leak') { const v = (t - c.t0 + 0.25) / (c.dur + 0.55); if (v > 0 && v < 1) { leak = Math.max(leak, 0.85 * Math.sin(Math.PI * v)); leakX = -15 + 130 * v; } }
      // the card leaving: under a push, a whip pan (both cards travel together) or a zoom-through
      if (nx && nx.tr === 'push' && t >= nx.t0) tx = -0.3 * W * ease.std(clamp01((t - nx.t0) / nx.dur));
      if (nx && nx.tr === 'whip' && t >= nx.t0) { const v = clamp01((t - nx.t0) / nx.dur); tx = -W * ease.io(v); blur = 26 * Math.sin(Math.PI * v); }
      if (nx && nx.tr === 'zoom' && t >= nx.t0 - 0.14) { const v = ease.in(clamp01((t - nx.t0 + 0.14) / 0.14)); sc = 1 + 0.2 * v; blur = 16 * v; }
      c.el.style.transform = tx || ty || sc !== 1 ? `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${sc.toFixed(4)})` : '';
      c.el.style.opacity = op;
      c.el.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : '';
      c.el.style.clipPath = clip;
      // the camera: a hard cut lands with a small forward kick, then a slow push-in that eases in and never stops dead
      // (capped at 6 % over the card's life by slowing it down, not by halting it)
      const life = cards_end(c) - c.t0, dt = t - c.t0 - (c.tr === 'zoom' ? c.dur : 0);
      const speed = Math.min(c.kb, 0.06 / Math.max(0.1, softRun(life)));
      let z = 1 + speed * softRun(dt) + (KICK[c.tr] || 0) * ease.out(clamp01((t - c.t0) / 0.45));
      for (const p of c.punches) { const v = (t - p.t) / p.dur; if (v >= 0 && v < 1) z *= 1 + (p.z - 1) * (v < 0.3 ? ease.out(v / 0.3) : 1 - ease.io((v - 0.3) / 0.7)); }
      c.inner.style.transform = `scale(${z.toFixed(4)})`;
      for (const it of c.items) updateItem(it, t);
    });
    leakEl.style.opacity = leak.toFixed(3);
    if (leak > 0) leakEl.style.background = `radial-gradient(ellipse 55% 85% at ${leakX.toFixed(1)}% 38%, rgba(255,196,120,.95), rgba(255,120,72,.55) 38%, rgba(255,80,60,0) 72%)`;
    // film grain: a different patch every frame; its strength follows the card (dark cards less) and crossfades
    // through the transition instead of jumping on the cut
    const f = Math.floor(t * 30);
    grain.style.backgroundPosition = `${(f * 73) % 256}px ${(f * 151) % 256}px`;
    const ci = Math.max(0, cards.findLastIndex((c) => t >= c.t0));
    const gOf = (c) => (c && THEME[c.bg].dark ? 0.35 : 0.55);
    const gu = cards[ci] && ci > 0 && cards[ci].dur ? clamp01((t - cards[ci].t0) / cards[ci].dur) : 1;
    grain.style.opacity = cards.length ? lerp(gOf(cards[ci - 1] || cards[ci]), gOf(cards[ci]), gu).toFixed(3) : '0.5';
    let fl = 0;
    for (const k of flashes) { const v = (t - k.t) / k.dur; if (v >= 0 && v < 1) { fl = Math.max(fl, k.o * (1 - ease.out(v))); flashEl.style.background = k.color; } }
    flashEl.style.opacity = fl.toFixed(3);
    // overlays that sit above every card and don't move with the cuts (DOCU.progress); they get the card that owns
    // the frame — the outgoing one until halfway through the incoming card's transition
    if (overlays.length && cards.length) {
      const on = cards[ci] && ci > 0 && t < cards[ci].t0 + cards[ci].dur / 2 ? cards[ci - 1] : cards[ci];
      for (const f of overlays) f(t, on);
    }
    updateCaptions(t);
    return updateClips(t);
  }

  // checks that catch the usual mistakes; printed by `cs check` as warnings
  function audit() {
    if (!cards.length) { warns.push('no cards — the storyboard put nothing on screen'); return; }
    if (cards[0].t0 > 0) warns.push(`the first card starts at ${cards[0].t0.toFixed(2)} s — frame one must already be the hook (card(0))`);
    // the first 5 s: never a light or flat slide — footage, a photo, a chart or a hand-built graphic on a dark card.
    // Exception: the poster hook (K(0, 'paper', { poster: true })) — the main thumbnail come alive, white page + real scene.
    cards.forEach((c, i) => {
      if (c.final || c.t0 >= 5) return;
      const rich = ['footage', 'photo', 'data', 'capture', 'chain', 'graphic'].some((k) => c.kinds.has(k));
      if (c.poster) { if (!rich) warns.push(`card at ${c.t0.toFixed(2)} s: a poster hook without a picture — the real place (photo / cut-outs) is its proof`); return; }
      if (!c.th.dark) warns.push(`card at ${c.t0.toFixed(2)} s: a light "${c.bg}" card in the first 5 s — open on dark, high-contrast visuals or real footage (navy / ink / cobalt + a picture)`);
      else if (!rich) warns.push(`card at ${c.t0.toFixed(2)} s: plain colour and type in the first 5 s — put footage, a photo or a chart behind it so it never reads as a slide`);
    });
    cards.forEach((c, i) => {
      if (c.final) return;                                    // DOCU.blackout(): the cut to black that ends a Short
      const end = cards[i + 1] ? cards[i + 1].t0 : TL.duration;
      const len = end - c.t0;
      if (len < 1.1 && i < cards.length - 1) warns.push(`card at ${c.t0.toFixed(2)} s lasts only ${len.toFixed(2)} s — viewers cannot read it; merge it into a neighbour`);
      const beats = [c.t0, ...c.items.map((it) => it.t), ...c.punches.map((p) => p.t)].filter((x) => x < end).sort((a, b) => a - b);
      beats.push(end);
      for (let k = 1; k < beats.length; k++) if (beats[k] - beats[k - 1] > LAYOUT.dead) { warns.push(`static screen: nothing changes from ${beats[k - 1].toFixed(2)} to ${beats[k].toFixed(2)} s (over ${LAYOUT.dead} s) — add a state change: the next line lands, the spoken number zooms or pulses (punch), the previous row dims, or cut to footage`); break; }
      // layout: measured on the card as it stands at its end (entrances finished, nothing has left yet)
      renderFrame(Math.max(c.t0, end - 0.02));
      const boxes = [];
      for (const it of c.items) {
        const el = it.el;
        if (!el.isConnected || el.style.visibility === 'hidden' || el.classList.contains('w')) continue;
        if (el.offsetParent && el.offsetParent !== c.inner) continue;
        const ws = el.querySelectorAll('.w');                   // a headline that has left with .out(): its words are hidden
        if (ws.length && [...ws].every((w) => w.style.visibility === 'hidden')) continue;
        const r = [el.offsetLeft, el.offsetTop, el.offsetLeft + el.offsetWidth, el.offsetTop + el.offsetHeight];
        if (it.face) {                                         // a cut-out: its head (top third) must clear the bottom zone
          const headBottom = r[1] + it.face.h * 0.34;
          if (headBottom > SAFE.bottom) warns.push(`card at ${c.t0.toFixed(2)} s: the photo's head reaches y ${Math.round(headBottom)} — below y ${SAFE.bottom} it is hidden behind YouTube's Subscribe button and description; make it taller (h) or lift it (bottom)`);
          continue;
        }
        const txt = el.classList.contains('hl') || (el.textContent.trim() && !el.querySelector('img,svg'));
        if (!txt && !it.key) continue;
        const name = txt ? `"${el.textContent.trim().slice(0, 30)}"` : 'a picture / prop';
        if (!el.classList.contains('wm')) { const why = unsafe(r, txt ? 0 : 30); if (why) warns.push(`card at ${c.t0.toFixed(2)} s: ${name} ${why}`); }
        if (!txt) continue;
        if (!el.dataset.over) boxes.push([r, el.textContent.trim().slice(0, 24)]);
      }
      // clutter and reading time: the words on screen at the card's end (charts, chips and other graphics aside)
      let nw = 0;
      for (const it of c.items) {
        const el = it.el, word = el.classList.contains('w');
        if (!el.isConnected || el.style.visibility === 'hidden' || el.dataset.minor || el.classList.contains('wm')) continue;
        if (!word && ((el.offsetParent && el.offsetParent !== c.inner) || el.querySelector('img,svg,.w'))) continue;   // a headline counts word by word
        if (!word && parseFloat(getComputedStyle(el).fontSize) < (LAND ? 30 : 32)) continue;                               // small print: kicker, tags, notes
        nw += word ? 1 : (el.textContent.trim().match(/[^\s·•→|—–-]+/g) || []).length;
      }
      if (i < cards.length - 1) {
        if (nw > LAYOUT.words) warns.push(`card at ${c.t0.toFixed(2)} s: ${nw} words on screen — too much to take in on a phone; keep the headline and one hero, let earlier lines leave with .out(t), or split the card`);
        else if (nw >= 6 && len < nw / 4 + 0.5) warns.push(`card at ${c.t0.toFixed(2)} s: ${nw} words in ${len.toFixed(1)} s — too fast to read; hold it to ${(nw / 4 + 0.5).toFixed(1)} s, or cut words`);
      }
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        const [p, pn] = boxes[a], [q, qn] = boxes[b];
        const ox = Math.min(p[2], q[2]) - Math.max(p[0], q[0]), oy = Math.min(p[3], q[3]) - Math.max(p[1], q[1]);
        if (ox > 6 && oy > 6) warns.push(`card at ${c.t0.toFixed(2)} s: "${pn}" and "${qn}" overlap — move one (y) or let the first leave with .out(t)`);
      }
      auditRepeats(c, end);
    });
    auditEdit();
  }

  // say it once: the same word or number in two text blocks on one screen (kicker + headline, headline + tape, a panel
  // value that repeats the headline…) reads as filler. Checked whenever something new has landed and at the card's end.
  const STOP = new Set(('this that with from your what when they them then have will just into also only over than more ' +
    'there their here which were been each every about after before most much very some does like where while ' +
    'illustration file photo photos footage example worked estimate estimates narrator option').split(' '));
  const repTokens = (s) => (s.toLowerCase().replace(/(\d),(?=\d)/g, '$1').match(/[\p{L}\p{N}]+/gu) || [])
    .filter((w) => (/^\d+$/.test(w) ? w.length >= 2 : w.length >= 4 && !STOP.has(w)))
    .map((w) => (/^\d+$/.test(w) || w.length <= 4 ? w : w.replace(/(es|s)$/, '')));
  function shownText(root) {
    let s = '';
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      let ok = true;
      for (let e = n.parentElement; e && ok; e = e === root ? null : e.parentElement) {
        const st = e.style;
        if (st.visibility === 'hidden' || st.display === 'none' || (st.opacity !== '' && parseFloat(st.opacity) < 0.15)) ok = false;
      }
      if (ok) s += ' ' + n.textContent;
    }
    return s;
  }
  function auditRepeats(c, end) {
    const times = new Set([end - 0.02]);
    for (const it of c.items) if (it.t >= c.t0 && it.t + it.dur + 0.05 < end - 0.02) times.add(it.t + it.dur + 0.05);
    const said = new Set();
    for (const t of [...times].sort((a, b) => a - b)) {
      renderFrame(t);
      const blocks = new Map();                              // block element → its visible text
      for (const it of c.items) {
        let el = it.el;
        if (el.classList.contains('w')) el = el.closest('.hl') || el;
        if (blocks.has(el) || !el.isConnected || el.dataset.minor || el.classList.contains('wm') || el.querySelector('svg')) continue;
        if (el.style.visibility === 'hidden' || (el.style.opacity !== '' && parseFloat(el.style.opacity) < 0.15)) continue;
        blocks.set(el, shownText(el));
      }
      for (const el of chrome) {
        if (!el.isConnected || el.style.display === 'none' || (el.style.opacity !== '' && parseFloat(el.style.opacity) < 0.15)) continue;
        blocks.set(el, [...el.querySelectorAll('div')].filter((d) => !d.children.length).map((d) => d.textContent).join(' '));
      }
      const seen = new Map();
      for (const [el, txt] of blocks) for (const w of new Set(repTokens(txt))) {
        const first = seen.get(w);
        if (!first) { seen.set(w, txt); continue; }
        if (said.has(w)) continue;
        said.add(w);
        const q = (x) => x.replace(/\s+/g, ' ').trim().slice(0, 28);
        warns.push(`card at ${c.t0.toFixed(2)} s: "${w}" is on screen twice at ${t.toFixed(2)} s ("${q(first)}" / "${q(txt)}") — say it once: drop it from the kicker, tape or label, or let the first leave with .out(t)`);
      }
    }
  }

  // checks on the edit as a whole: what the viewer sees across the cuts
  function auditEdit() {
    // 1. empty openings are checked on the rendered frames (scripts/cut_check.py, part of `cs check`)
    // 2. flashes stay rare, and special transitions don't repeat back to back
    const fl = cards.filter((c) => c.tr === 'flash'), maxFl = LAND ? Math.max(2, Math.round(TL.duration / 75)) : 2;
    if (fl.length > maxFl) warns.push(`${fl.length} flash cuts — keep in: 'flash' for the ${maxFl} biggest turns; use 'cut', 'zoom' or 'whip' for the rest`);
    for (let k = 1; k < fl.length; k++) if (fl[k].t0 - fl[k - 1].t0 < (LAND ? 20 : 8)) { warns.push(`flash cuts at ${fl[k - 1].t0.toFixed(2)} and ${fl[k].t0.toFixed(2)} s are too close — a flash only works as a rare jolt`); break; }
    for (let k = 1; k < cards.length; k++) {
      const a = cards[k - 1].tr, b = cards[k].tr;
      if (a === b && !['cut', 'none', 'flash'].includes(b)) warns.push(`two '${b}' transitions in a row (${cards[k - 1].t0.toFixed(2)} and ${cards[k].t0.toFixed(2)} s) — vary them, or use a plain cut`);
    }
    // 3. footage that runs out before its card ends freezes on its last frame
    for (const cl of clips) {
      const need = cards_end(cl.c) - cl.t, has = (cl.n / cl.fps - cl.from) / cl.rate;
      if (has < need - 0.15) warns.push(`clip:${cl.id} on the card at ${cl.c.t0.toFixed(2)} s runs out ${(need - has).toFixed(1)} s before the card ends and freezes — cut a longer stretch (cs clip … --dur ${Math.ceil(need * cl.rate + cl.from + 0.5)}) or play it slower (rate)`);
      if (cl.soft > 1.35) warns.push(`clip:${cl.id} is upscaled ×${cl.soft.toFixed(2)} — it will look soft; use a sharper source or a smaller pic()`);
      if (cl.real_fps != null && (cl.real_fps * cl.rate < 12 || cl.longest_gap > 0.25)) warns.push(`clip:${cl.id} on the card at ${cl.c.t0.toFixed(2)} s is slideshow footage — only ${cl.real_fps} real frames a second (holds up to ${cl.longest_gap} s) although the file claims more; it plays like a lagging video. Re-cut another stretch or use another upload`);
    }
    // 4. variety: the same kind of shot shouldn't run on and on (a pattern interrupt keeps people watching)
    const kindOf = (c) => ['capture', 'footage', 'data', 'chain', 'photo', 'number'].find((k) => c.kinds.has(k))
      || (c.kinds.has('graphic') ? 'graphic ' + c.t0 : 'type only');           // every hand-built graphic is its own kind
    const lim = LAND ? 30 : 15;
    for (let s = 0, i = 1; i <= cards.length; i++) {
      if (i < cards.length && kindOf(cards[i]) === kindOf(cards[s])) continue;
      const span = (i < cards.length ? cards[i].t0 : TL.duration) - cards[s].t0;
      if (span > lim && i - s >= 2) warns.push(`${i - s} cards in a row are the same kind of shot (${kindOf(cards[s])}) for ${span.toFixed(0)} s from ${cards[s].t0.toFixed(2)} s — break the run with ${['footage', 'a photo', 'a chart', 'a big number'].filter((x) => !x.endsWith(kindOf(cards[s]).replace('data', 'chart'))).join(', ')}`);
      s = i;
    }
  }

  // carry(from, to, { dur }) — a match cut: the element `to` on the new card starts exactly where `from` sat on the
  // old card (same place, same size) and glides into its own spot, so the eye follows it across the cut. Pass what
  // num(), counter(), pic(), headline(), chip() … returned. Best on a plain cut.
  const carries = [];
  const itemOf = (x) => {
    if (x && x.it) return x.it;
    for (const c of cards) for (const it of c.items) if (x && it.el === x.el) return it;
    throw new Error('carry: pass what a helper returned (num(), counter(), pic(), headline() …)');
  };
  function carry(from, to, o = {}) {
    const A = itemOf(from), B = itemOf(to);
    if (A.c === B.c) throw new Error('carry: from and to must be on different cards (from on the old one, to on the new one)');
    const cr = { A, B, t: B.c.t0, dur: o.dur ?? 0.5, ready: false };
    B.carry = cr; A.carriedOut = cr;
    for (const it of B.c.items) if (it === B || B.el.contains(it.el)) { it.t = Math.min(it.t, cr.t - 1); it.lead = false; }   // whole on the cut
    B.el.style.transformOrigin = '50% 50%';
    carries.push(cr);
    return cr;
  }
  // measured once, after the storyboard is built: where `from` sits on the cut and where `to` rests
  function measureCarries() {
    for (const cr of carries) {
      renderFrame(cr.t - 0.004);
      const a = cr.A.el.getBoundingClientRect(), fr = frame.getBoundingClientRect(), B = cr.B.el;
      renderFrame(cr.t + 0.001);                               // the new card on screen, so its layout can be read
      let x = 0, y = 0;
      for (let e = B; e && e !== cr.B.c.inner; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      cr.dx = a.left - fr.left + a.width / 2 - (x + B.offsetWidth / 2);
      cr.dy = a.top - fr.top + a.height / 2 - (y + B.offsetHeight / 2);
      cr.s = B.offsetWidth ? a.width / B.offsetWidth : 1;
      cr.ready = true;
    }
  }
  // hush(t, dur = 0.6) — the music drops out for a moment and comes back: the beat of silence before a key number
  const hush = (t, dur = 0.6) => sfx('stop', t, { dur, gain: 0 });

  // where a box [left, top, right, bottom] leaves the safe area (null when it is inside); slack for pictures' torn edges
  function unsafe(r, slack = 0) {
    if (r[1] < SAFE.top - slack) return LAND ? `sits above the title-safe frame (top y ${r[1]}) — keep it below y ${SAFE.top}` : `sits under the phone's status bar and search (top y ${r[1]}) — keep it below y ${SAFE.top}`;
    if (r[3] > SAFE.bottom + slack) return LAND ? `reaches y ${r[3]} — below y ${SAFE.bottom} sit YouTube's progress bar, controls and captions` : `reaches y ${r[3]} — below y ${SAFE.bottom} is YouTube's channel name, Subscribe button and description`;
    if (r[0] < SAFE.left - 12 - slack || r[2] > SAFE.right + 12 + slack) return `runs off the side (x ${r[0]}–${r[2]}) — keep it within x ${SAFE.left}–${SAFE.right}`;
    if (r[2] > SAFE.railX + slack && r[3] > SAFE.railY + slack) return `reaches x ${r[2]} below y ${SAFE.railY} — right of x ${SAFE.railX} is YouTube's like / comment / share column`;
    return null;
  }

  function finalize() {
    measureCarries();
    // the edit's accents, so the music can be laid on a beat grid that lands on them (build_mix.py)
    const accents = [
      ...cards.slice(1).map((c) => ({ t: c.t0, w: ['flash', 'zoom', 'whip'].includes(c.tr) ? 2 : 0.7 })),
      ...cards.flatMap((c) => c.punches.map((p) => ({ t: p.t, w: 1.5 }))),
      ...sfxEvents.filter((e) => ['hit', 'stamp', 'boom', 'thud'].includes(e.type)).map((e) => ({ t: e.t, w: 1 })),
    ].map((a) => ({ t: +a.t.toFixed(3), w: a.w })).sort((a, b) => a.t - b.t);
    window.EVENTS = { duration: TL.duration, sfx: sfxEvents.sort((a, b) => a.t - b.t), music: musicCues.sort((a, b) => a.t - b.t), draw: [], accents,
      cuts: cards.slice(1).filter((c) => !c.final).map((c) => ({ t: c.t0, in: c.tr, dur: c.dur, carry: c.items.some((it) => it.carry) })),
      voice: stressCues.sort((a, b) => a.t0 - b.t0), style: 'docu', thumb: thumbT ?? Math.min(TL.duration - 0.1, cards.length ? cards[0].t0 + 0.9 : 0.9) };
    window.renderFrame = renderFrame;
    window.DURATION = TL.duration;
    window.FRAMES = TL.frames;
    window.FPS = TL.fps;
  }

  // storyboard(async () => { … }) — loads the fonts, builds the cards, waits for every picture, then reports ready
  function storyboard(fn) {
    (async () => {
      try {
        const faces = ['900 100px Inter', '800 100px Inter', '700 100px Inter', '600 100px Inter', 'italic 500 100px Playfair', '900 100px Playfair',
          '100px Slab', '100px Anton', '700 100px Courier', '400 100px Courier', '600 100px Hand'];
        await Promise.all(faces.map((f) => document.fonts.load(f)));
        await document.fonts.ready;
        await fn();
        await Promise.all(images);
        audit();
        finalize();
        renderFrame(0);
        window.WARN = warns;
        window.READY = true;
      } catch (e) {
        window.ERR = (e && e.stack) || String(e);
      }
    })();
  }

  window.CS = {
    storyboard, card, kicker, headline, line, big, stat, quote, tape, stamp, tag, photo, pic, backdrop, cross, ring, underline, icon,
    phone, bars, clock, doc, paper, dates, barchart, linechart, logo, cta, punch, captions, thumbnail, carry, hush, mark, cardEnd: cards_end, overlay, chromeText, warn,
    T, W: Wd, seg, cast, sfx, music, stress, flash, shake, ease, lerp, clamp01, THEME, BRAND, TL, WIDTH: W, HEIGHT: H, MARGIN: M, SAFE, LAYOUT, LANDSCAPE: LAND,
  };
})();
