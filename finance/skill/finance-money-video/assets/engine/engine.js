// Deterministic "dark minimal 2D" animation engine for the health channel.
// Everything on screen is a pure function of time: window.renderFrame(t).
// Storyboards (scenes.js) use window.E — see references/api.md.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const TL = window.TIMELINE;
  const W = TL.width || 1080, H = TL.height || 1920;
  const PORTRAIT = H > W;

  const svg = document.getElementById('stage');
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  for (const el of [document.documentElement, document.body]) { el.style.width = W + 'px'; el.style.height = H + 'px'; }
  const defs = svg.querySelector('defs');
  const world = document.getElementById('world');
  const hud = document.getElementById('hud');
  const bgC = document.getElementById('bgC');

  // static film grain (generated once, deterministic)
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), im = x.createImageData(256, 256);
    let s = 7;
    for (let i = 0; i < im.data.length; i += 4) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const v = s >>> 24;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    const g = document.getElementById('grain');
    g.style.backgroundImage = `url(${c.toDataURL()})`;
  })();

  // ---------------------------------------------------------------- maths
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = {
    lin: (u) => u,
    io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    in: (u) => u * u * u,
    out: (u) => 1 - Math.pow(1 - u, 3),
    back: (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2),
    soft: (u) => u * u * (3 - 2 * u),
  };
  let seed = 20261116;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const hash = (n) => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------------------------------------------------------- palette
  const C = {
    bg: '#0e0e11', bgWarm: '#1f1913', bgCold: '#10161d', bgRed: '#1d0f10', bgBody: '#0b1116',
    line: '#3d3d46', lineL: '#5a5a66', furn: '#1b1b20', furnL: '#26262d', floor: '#2a2a31',
    cream: '#ECE5D3', creamD: '#CDC4AD', creamS: '#B6AC93', ink: '#141416',
    text: '#F2EEE4', dim: '#8B8794',
    red: '#FF4545', redD: '#B3202A', amber: '#FFB547', amberD: '#C9812A',
    blue: '#4FC3F7', blueL: '#A5E4FF', blueD: '#1E7FC9', teal: '#34E0C0', green: '#7BE38A',
    blanket: '#323a57', blanketL: '#434d70', fog: '#8D8A97', waste: '#6B5A2E', wasteL: '#9C8441',
    pink: '#F4A9BC', pinkD: '#C9667F', organ: '#E0707F', organD: '#9E3348',
  };

  // ---------------------------------------------------------------- dom helpers
  let uid = 0;
  const mk = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  let cur = world;                      // where new drawing goes
  function into(g, fn) { const p = cur; cur = g; try { fn(g); } finally { cur = p; } return g; }
  const here = () => cur;

  // glow filters (cached). glow(std): the shape's own colour bleeds out. halo(color, std): coloured aura.
  const filters = {};
  function glow(std = 8, k = 2) {
    const id = `gl${std}_${k}`.replace('.', '_');
    if (!filters[id]) {
      const f = mk('filter', { id, x: '-60%', y: '-60%', width: '220%', height: '220%', 'color-interpolation-filters': 'sRGB' }, defs);
      mk('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: std, result: 'b' }, f);
      const m = mk('feMerge', {}, f);
      for (let i = 0; i < k; i++) mk('feMergeNode', { in: 'b' }, m);
      mk('feMergeNode', { in: 'SourceGraphic' }, m);
      filters[id] = 1;
    }
    return `url(#${id})`;
  }
  function halo(color, std = 14, k = 2) {
    const id = `ha${color.replace('#', '')}_${std}_${k}`;
    if (!filters[id]) {
      const f = mk('filter', { id, x: '-80%', y: '-80%', width: '260%', height: '260%', 'color-interpolation-filters': 'sRGB' }, defs);
      mk('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: std, result: 'b' }, f);
      mk('feFlood', { 'flood-color': color, result: 'c' }, f);
      mk('feComposite', { in: 'c', in2: 'b', operator: 'in', result: 'h' }, f);
      const m = mk('feMerge', {}, f);
      for (let i = 0; i < k; i++) mk('feMergeNode', { in: 'h' }, m);
      mk('feMergeNode', { in: 'SourceGraphic' }, m);
      filters[id] = 1;
    }
    return `url(#${id})`;
  }
  const blurF = (std) => {
    const id = `bl${std}`.replace('.', '_');
    if (!filters[id]) { const f = mk('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); mk('feGaussianBlur', { stdDeviation: std }, f); filters[id] = 1; }
    return `url(#${id})`;
  };
  // gradient fill; angle 90 = top → bottom
  function grad(c1, c2, angle = 90) {
    const id = 'gr' + uid++, a = angle * Math.PI / 180;
    const g = mk('linearGradient', { id, x1: 0.5 - Math.cos(a) / 2, y1: 0.5 - Math.sin(a) / 2, x2: 0.5 + Math.cos(a) / 2, y2: 0.5 + Math.sin(a) / 2 }, defs);
    mk('stop', { offset: 0, 'stop-color': c1 }, g); mk('stop', { offset: 1, 'stop-color': c2 }, g);
    return `url(#${id})`;
  }
  function rgrad(c1, c2, o1 = 1, o2 = 0) {
    const id = 'rg' + uid++;
    const g = mk('radialGradient', { id, cx: '50%', cy: '50%', r: '50%' }, defs);
    mk('stop', { offset: 0, 'stop-color': c1, 'stop-opacity': o1 }, g); mk('stop', { offset: 1, 'stop-color': c2, 'stop-opacity': o2 }, g);
    return `url(#${id})`;
  }

  // basic shapes in the current group. o: fill, stroke, w, o (opacity), glow, filter, cap
  function style(o) {
    return {
      fill: o.fill ?? 'none', stroke: o.stroke ?? (o.fill ? 'none' : C.line), 'stroke-width': o.w ?? 3,
      'stroke-linecap': o.cap || 'round', 'stroke-linejoin': 'round', opacity: o.o,
      filter: o.filter || (o.glow ? (typeof o.glow === 'string' ? halo(o.glow, o.gs || 12) : glow(o.gs || 7)) : null),
      'fill-rule': o.rule, 'stroke-dasharray': o.dash,
    };
  }
  const path = (d, o = {}) => mk('path', { d, ...style(o) }, o.parent || cur);
  const circle = (x, y, r, o = {}) => mk('circle', { cx: x, cy: y, r, ...style(o) }, o.parent || cur);
  const ellipse = (x, y, rx, ry, o = {}) => mk('ellipse', { cx: x, cy: y, rx, ry, ...style(o) }, o.parent || cur);
  const rect = (x, y, w, h, o = {}) => mk('rect', { x, y, width: w, height: h, rx: o.r ?? 0, ...style(o) }, o.parent || cur);
  const rrect = (x, y, w, h, r, o = {}) => rect(x, y, w, h, { ...o, r });

  // ---------------------------------------------------------------- timed nodes
  // node(x, y, {s, r, o, flip}, g => {...draw in local coords...}) → handle with
  //   .show(t, how, dur)  .hide(t, how, dur)  .to(t, {x,y,s,r,o}, dur, ease)  .set(t, {...})
  //   .pulse(t0, t1, amp, hz)  .float(amp, hz)  .shake(t, amp, dur)  .spin(t0, t1, degPerSec)
  // how: 'pop' | 'fade' | 'rise' | 'drop' | 'grow' | 'cut' | 'slideL' | 'slideR'   (hide: 'fade' | 'shrink' | 'cut' | 'sink')
  const nodes = [];
  function node(x, y, o = {}, fn) {
    if (typeof o === 'function') { fn = o; o = {}; }
    const outer = mk('g', {}, o.parent || cur);
    const g = mk('g', {}, outer);
    const n = {
      outer, g, base: { x, y, s: o.s ?? 1, r: o.r ?? 0, o: o.o ?? 1 }, sx: o.flip ? -1 : 1,
      tracks: {}, vis: [], mods: [], hiddenUntilShown: false,
      show(t, how = 'pop', dur) { this.vis.push({ t, kind: 'in', how, dur: dur ?? (how === 'cut' ? 0 : how === 'fade' ? 0.35 : 0.3) }); return this; },
      hide(t, how = 'fade', dur) { this.vis.push({ t, kind: 'out', how, dur: dur ?? (how === 'cut' ? 0 : 0.25) }); return this; },
      to(t, props, dur = 0.5, e = 'io') {
        for (const k in props) (this.tracks[k] = this.tracks[k] || []).push({ t0: t, t1: t + Math.max(1e-4, dur), to: props[k], e: ease[e] || e });
        return this;
      },
      set(t, props) { return this.to(t, props, 1e-4, 'lin'); },
      pulse(t0, t1, amp = 0.06, hz = 2) { this.mods.push((t) => (t >= t0 && t <= t1 ? { ds: 1 + amp * Math.sin((t - t0) * hz * 2 * Math.PI) * Math.min(1, (t - t0) / 0.2, (t1 - t) / 0.2) } : null)); return this; },
      beat(t0, t1, amp = 0.08, bpm = 72) {      // heart-style double bump
        this.mods.push((t) => {
          if (t < t0 || t > t1) return null;
          const p = ((t - t0) * bpm / 60) % 1;
          const b = Math.exp(-Math.pow((p - 0.05) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((p - 0.25) / 0.05, 2));
          return { ds: 1 + amp * b };
        });
        return this;
      },
      float(amp = 6, hz = 0.35, ph = 0) { this.mods.push((t) => ({ dy: amp * Math.sin(t * hz * 2 * Math.PI + ph) })); return this; },
      sway(amp = 3, hz = 0.3, ph = 0) { this.mods.push((t) => ({ dr: amp * Math.sin(t * hz * 2 * Math.PI + ph) })); return this; },
      shake(t, amp = 10, dur = 0.35) { this.mods.push((tt) => { const u = (tt - t) / dur; return u > 0 && u < 1 ? { dx: amp * (1 - u) * Math.sin(u * 50) } : null; }); return this; },
      spin(t0, t1, dps = 90) { this.mods.push((t) => ({ dr: dps * Math.max(0, Math.min(t, t1) - t0) })); return this; },
      mod(fn) { this.mods.push(fn); return this; },
      at(t) { return this.value(t); },
      value(t) {
        const v = {};
        for (const k in this.base) {
          let val = this.base[k];
          const tr = this.tracks[k];
          if (tr) for (const sg of tr) {
            if (t < sg.t0) break;
            if (t >= sg.t1) val = sg.to;
            else { val = lerp(val, sg.to, sg.e(clamp01((t - sg.t0) / (sg.t1 - sg.t0)))); break; }
          }
          v[k] = val;
        }
        return v;
      },
    };
    if (fn) into(g, () => fn(g, n));
    nodes.push(n);
    return n;
  }
  function visState(n, t) {
    let a = n.vis.length && n.vis[0].kind === 'in' ? 0 : 1, ds = 1, dx = 0, dy = 0;
    for (const v of n.vis) {
      if (t < v.t) break;
      const u = v.dur ? clamp01((t - v.t) / v.dur) : 1;
      if (v.kind === 'in') {
        a = ['pop', 'grow', 'cut'].includes(v.how) ? (u > 0 ? Math.min(1, u * 3) : 0) : ease.out(u);
        ds = 1; dx = 0; dy = 0;
        if (v.how === 'pop') ds = lerp(0.4, 1, ease.back(u));
        if (v.how === 'grow') ds = ease.out(u);
        if (v.how === 'rise') dy = 50 * (1 - ease.out(u));
        if (v.how === 'drop') dy = -90 * (1 - ease.back(u));
        if (v.how === 'slideL') dx = -160 * (1 - ease.out(u));
        if (v.how === 'slideR') dx = 160 * (1 - ease.out(u));
        if (u >= 1) { ds = 1; dx = 0; dy = 0; }
      } else {
        a = v.how === 'cut' ? 0 : 1 - ease.io(u);
        if (v.how === 'shrink') ds = 1 - ease.in(u);
        if (v.how === 'sink') dy = 60 * ease.in(u);
      }
    }
    return { a, ds, dx, dy };
  }
  function renderNode(n, t) {
    const vs = visState(n, t);
    if (vs.a <= 0.002) { if (n._shown !== false) { n.outer.style.display = 'none'; n._shown = false; } return; }
    if (n._shown !== true) { n.outer.style.display = ''; n._shown = true; }
    const v = n.value(t);
    let dx = vs.dx, dy = vs.dy, ds = vs.ds, dr = 0;
    for (const m of n.mods) { const r = m(t); if (r) { dx += r.dx || 0; dy += r.dy || 0; dr += r.dr || 0; if (r.ds) ds *= r.ds; } }
    const s = v.s * ds;
    n.outer.setAttribute('transform', `translate(${(v.x + dx).toFixed(2)} ${(v.y + dy).toFixed(2)}) rotate(${(v.r + dr).toFixed(2)}) scale(${(s * n.sx).toFixed(4)} ${s.toFixed(4)})`);
    const op = v.o * vs.a;
    n.outer.setAttribute('opacity', op >= 0.999 ? 1 : op.toFixed(3));
  }

  // stroke that draws itself on (arrows, chart lines, outlines)
  const draws = [];
  function drawOn(el, t, dur = 0.5, e = 'io') {
    const len = el.getTotalLength();
    draws.push({ el, len, t, dur, e: ease[e] || e });
    el.style.visibility = 'hidden';
    return el;
  }
  // per-frame callback: dyn(t => ...)
  const dyns = [];
  const dyn = (fn) => dyns.push(fn);

  // ---------------------------------------------------------------- text
  // text(str, x, y, {size, color, weight, anchor, glow, ls, font, o}) → node (call .show / .type)
  // E.setFont('Inter') — every text() then uses the DhanHelp brand sans (Inter, OFL) instead of the handwritten Kalam
  const FONT = { face: 'Kalam' };
  const setFont = (f) => { FONT.face = f; };
  function text(str, x, y, o = {}) {
    const n = node(x, y, { s: 1, parent: o.parent }, (g) => {
      const e = mk('text', {
        x: 0, y: 0, 'font-family': o.font || FONT.face, 'font-weight': o.weight ?? 700, 'font-size': o.size || 56,
        'text-anchor': o.anchor || 'middle', fill: o.color || C.text, 'letter-spacing': o.ls || 0,
        'dominant-baseline': 'middle', filter: o.glow ? (typeof o.glow === 'string' ? halo(o.glow, o.gs || 10) : glow(o.gs || 6)) : null,
        stroke: o.sw ? (o.color || C.text) : null, 'stroke-width': o.sw || null, 'font-style': o.italic ? 'italic' : null,
      }, g);
      e.textContent = str;
      g._t = e;
    });
    n.el = n.g._t;
    n.str = str;
    // typewriter reveal, like a whispered thought being written
    n.type = (t, dur) => {
      const d = dur ?? Math.max(0.25, str.length * 0.035);
      n.show(t, 'cut');
      dyn((tt) => { const k = Math.round(str.length * clamp01((tt - t) / d)); const s = str.slice(0, k); if (n.el.textContent !== s) n.el.textContent = s; });
      return n;
    };
    n.width = () => n.el.getComputedTextLength();
    return n;
  }

  // ---------------------------------------------------------------- scenes + camera
  // scene(t0, t1, {bg, cam:[x,y,z], fadeIn, fadeOut}, fn): a shot. Only visible inside [t0, t1).
  const scenes = [];
  let curScene = null;
  function scene(t0, t1, o, fn) {
    if (typeof o === 'function') { fn = o; o = {}; }
    const g = mk('g', {}, world);
    const hg = mk('g', {}, hud);           // HUD items made inside a scene end with it
    const sc = { g, hg, t0, t1, bg: o.bg, fi: o.fadeIn || 0, fo: o.fadeOut || 0 };
    scenes.push(sc);
    if (o.cam) camCut(t0, ...o.cam);
    const prev = curScene; curScene = sc;
    try { into(g, () => fn && fn(g)); } finally { curScene = prev; }
    return g;
  }
  const cam = [];      // keyframes {t, x, y, z, e}
  function camCut(t, x = W / 2, y = H / 2, z = 1) { cam.push({ t, x, y, z, cut: true }); }
  function camTo(t0, t1, x, y, z, e = 'io') { cam.push({ t: t0, hold: true }); cam.push({ t: t1, x, y, z, e: ease[e] || e }); }
  // frame(t0, t1, [left, top, right, bottom]) → glide to fit that box (keeps aspect, centred)
  function frame(t0, t1, box, e = 'io') {
    const [l, tp, r, b] = box;
    const z = Math.min(W / (r - l), H / (b - tp));
    camTo(t0, t1, (l + r) / 2, (tp + b) / 2, z, e);
  }
  let camKeys = null;
  function buildCam() {
    // resolve 'hold' entries into explicit keyframes, in time order (stable for equal times)
    const ks = cam.map((k, i) => ({ ...k, i })).sort((a, b) => a.t - b.t || a.i - b.i);
    const out = [];
    let last = { t: 0, x: W / 2, y: H / 2, z: 1 };
    out.push({ ...last });
    for (const k of ks) {
      if (k.hold) { out.push({ t: k.t, x: last.x, y: last.y, z: last.z, e: ease.lin }); continue; }
      if (k.cut) { out.push({ t: k.t - 1e-4, x: last.x, y: last.y, z: last.z, e: ease.lin }); out.push({ t: k.t, x: k.x, y: k.y, z: k.z, e: ease.lin }); }
      else out.push({ t: k.t, x: k.x, y: k.y, z: k.z, e: k.e });
      last = out[out.length - 1];
    }
    camKeys = out;
  }
  const shakes = [];
  const shake = (t, amp = 12, dur = 0.35) => shakes.push({ t, amp, dur });
  function camAt(t) {
    let c = camKeys[0];
    for (let i = 0; i < camKeys.length - 1; i++) {
      const a = camKeys[i], b = camKeys[i + 1];
      if (t >= a.t && t < b.t) {
        const u = b.t > a.t ? (b.e || ease.io)((t - a.t) / (b.t - a.t)) : 1;
        c = { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
        break;
      }
      if (t >= b.t) c = b;
    }
    let sx = 0, sy = 0;
    for (const k of shakes) {
      const u = (t - k.t) / k.dur;
      if (u > 0 && u < 1) { sx += k.amp * (1 - u) * Math.sin(u * 40); sy += k.amp * (1 - u) * Math.cos(u * 33); }
    }
    // slow handheld drift so no frame is ever perfectly still
    return { x: c.x + sx + 3 * Math.sin(t * 0.41), y: c.y + sy + 4 * Math.cos(t * 0.29), z: c.z * (1 + 0.008 * Math.sin(t * 0.23 + 1)) };
  }

  // ---------------------------------------------------------------- transitions between shots
  // trans(t, kind, {dur, color, amp, sound}): instead of a hard cut at t, the outgoing shot flies out and the next
  // one flies in, with motion blur and a soft light flash hiding the seam. Put t exactly on the scene boundary.
  //   zoom  punch into the old shot, land zoomed-in on the new one and settle
  //   whip  whip-pan left (whipR right, whipUp up, whipDown down) with directional blur
  //   spin  twist + zoom          flash  a light flash (color) with a small zoom bump
  //   soft  calm 0.6 s dip through the dark (easy to follow)   drift  soft + a gentle sideways slide
  const trs = [];
  function trans(t, kind = 'zoom', o = {}) {
    const soft = kind === 'soft' || kind === 'drift';
    const dur = o.dur ?? (soft ? 0.6 : kind.startsWith('whip') ? 0.32 : 0.36);
    trs.push({ t, kind, dur, color: o.color || (soft ? '#07070a' : '#ffffff'), amp: o.amp ?? 1 });
    // soft / drift are silent by default (user, 25 Nov 2026: no screen-change sound); pass { sound: true } to add one
    if (soft ? o.sound === true : o.sound !== false) sfx(soft ? 'air' : kind === 'flash' ? 'swell' : 'whoosh', t - dur * 0.5, { gain: o.gain ?? (soft ? 1 : 0.8), dur: dur });
  }
  const tx = mk('g', {});
  svg.insertBefore(tx, world); tx.appendChild(world); tx.appendChild(hud);
  const trF = mk('filter', { id: 'trBlur', x: '-5%', y: '-5%', width: '110%', height: '110%', 'color-interpolation-filters': 'sRGB' }, defs);
  const trB = mk('feGaussianBlur', { stdDeviation: '0' }, trF);
  const flashR = mk('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0, 'pointer-events': 'none' }, svg);
  function transAt(t) {
    const r = { dx: 0, dy: 0, s: 1, rot: 0, bx: 0, by: 0, fl: 0, col: '#fff' };
    for (const k of trs) {
      const u = (t - (k.t - k.dur / 2)) / k.dur;
      if (u <= 0 || u >= 1) continue;
      const outP = u < 0.5, b = outP ? ease.in(u * 2) : 1 - ease.out((u - 0.5) * 2), sg = outP ? 1 : -1, A = k.amp;
      r.col = k.color;
      if (k.kind === 'zoom') { r.s *= 1 + 0.75 * A * b; r.bx = r.by = 16 * b; r.fl = 0.22 * b; }
      else if (k.kind === 'pull') { r.s *= outP ? 1 - 0.4 * A * b : 1 + 0.6 * A * b; r.bx = r.by = 14 * b; r.fl = 0.18 * b; }
      else if (k.kind === 'spin') { r.rot += 28 * A * b * sg; r.s *= 1 + 0.5 * A * b; r.bx = r.by = 12 * b; r.fl = 0.2 * b; }
      else if (k.kind === 'flash') { r.s *= 1 + 0.06 * b; r.fl = 0.9 * b; r.bx = r.by = 4 * b; }
      // soft: a calm dip through the dark — the old shot eases 4 % larger as it dims, the new one settles from 3 % smaller
      // drift: the same dip with a gentle 70-unit slide (old drifts left, new arrives from the right)
      else if (k.kind === 'soft' || k.kind === 'drift') {
        const sb = ease.soft(b);
        r.s *= outP ? 1 + 0.04 * A * sb : 1 - 0.03 * A * sb; r.fl = 0.92 * sb; r.bx = r.by = 2.5 * sb;
        if (k.kind === 'drift') r.dx += (outP ? -1 : 1) * 70 * A * sb;
      }
      else {
        const dir = { whip: [-1, 0], whipR: [1, 0], whipUp: [0, -1], whipDown: [0, 1] }[k.kind] || [-1, 0];
        const m = (outP ? 1 : -1) * b * A;
        r.dx += dir[0] * W * 0.85 * m; r.dy += dir[1] * H * 0.6 * m;
        r.bx = dir[0] ? 70 * b : 2; r.by = dir[1] ? 70 * b : 2; r.fl = 0.1 * b;
      }
    }
    return r;
  }

  // ---------------------------------------------------------------- HUD (screen space, not moved by the camera)
  const onHud = (fn) => { let r; into(curScene ? curScene.hg : hud, () => { r = fn(); }); return r; };
  // chapter(str, t0, t1): small label at the top, like "MORNING" / "STEP 1"
  // (chapters may span several scenes, so they live on the global HUD)
  function chapter(str, t0, t1, o = {}) {
    const sc = curScene; curScene = null;
    try { return onHud(() => text(str, W / 2, o.y ?? (PORTRAIT ? H * 0.085 : H * 0.07), { size: o.size || (PORTRAIT ? 50 : 44), color: o.color || C.text, ls: 2, ...o }).show(t0, 'fade', 0.2).hide(t1, 'cut')); } finally { curScene = sc; }
  }
  // titleCard(str, t0, t1, {sub}): big words alone on black, between chapters
  function titleCard(str, t0, t1, o = {}) {
    return onHud(() => node(0, 0, (g) => {
      rect(0, 0, W, H, { fill: '#0a0a0c' });
      text(str, W / 2, H / 2 + (o.sub ? -40 : 0), { size: o.size || (PORTRAIT ? 120 : 110), color: o.color || C.text, glow: o.glow }).show(t0, 'fade', 0.25);
      if (o.sub) text(o.sub, W / 2, H / 2 + 70, { size: o.subSize || 48, color: o.subColor || C.dim, weight: 400 }).show(t0 + 0.2, 'fade', 0.3);
    }).show(t0, 'cut').hide(t1, o.out || 'cut'));
  }
  // word(str, t0, t1, {y, size, color, glow, how}): a big kinetic word in screen space
  function word(str, t0, t1, o = {}) {
    return onHud(() => text(str, o.x ?? W / 2, o.y ?? H * 0.2, { size: o.size || 110, color: o.color || C.text, glow: o.glow, ...o })
      .show(t0, o.how || 'pop', o.dur).hide(t1, o.out || 'fade', 0.18));
  }
  // caption(str, x, y, t0, t1, {color}): small lowercase whisper in the world, typed on
  function caption(str, x, y, t0, t1, o = {}) {
    const n = text(str, x, y, { size: o.size || 40, weight: o.weight ?? 400, color: o.color || C.text, glow: o.glow, ...o });
    n.type(t0, o.dur); if (t1 != null) n.hide(t1, 'fade', 0.2);
    return n;
  }

  // ---------------------------------------------------------------- words → time
  const norm = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}.%]/gu, '').replace(/\.+$/, '');
  function find(words, w, n, edge, where) {
    const exact = words.filter((x) => norm(x.w) === norm(w));
    const hits = exact.length ? exact : words.filter((x) => norm(x.w).startsWith(norm(w)));
    if (!hits[n]) throw new Error(`word not found: "${w}" #${n} in ${where} — check build/transcript.txt`);
    return hits[n][edge];
  }
  const seg = (id) => { const s = TL.segments.find((x) => x.id === id); if (!s) throw new Error(`no segment ${id}`); return s; };
  // T('S3', 'water') → start of that word in sentence S3 (n = nth match, edge 'e' = its end)
  const T = (id, w, n = 0, edge = 's') => find(seg(id).words, w, n, edge, id);
  const allWords = TL.segments.flatMap((s) => s.words);
  // Wd('water', 1) → second "water" anywhere in the narration
  const Wd = (w, n = 0, edge = 's') => find(allWords, w, n, edge, 'the narration');
  // voice level 0..1 at time t (for mouths that move with the narrator, pulses on emphasis)
  function talk(t) {
    const e = TL.env || [], f = t * TL.fps, i = Math.floor(f);
    const at = (k) => e[Math.max(0, Math.min(e.length - 1, k))] || 0;
    return lerp(at(i), at(i + 1), f - i);
  }

  // ---------------------------------------------------------------- sound cues
  const sfxEvents = [], musicCues = [];
  const sfx = (type, t, o = {}) => sfxEvents.push({ type, t: +(+t).toFixed(3), ...o });
  // music(t, 'calm' | 'tense' | 'hope' | 'lift' | 'end') — mood of the bed from t on
  const music = (t, level) => musicCues.push({ t: +(+t).toFixed(3), level });

  // ---------------------------------------------------------------- frame
  function renderFrame(t) {
    const c = camAt(t);
    world.setAttribute('transform', `translate(${W / 2} ${H / 2}) scale(${c.z.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`);
    let bg = C.bg;
    for (const s of scenes) {
      const on = t >= s.t0 && t < s.t1;
      s.g.style.display = s.hg.style.display = on ? '' : 'none';
      if (on) {
        if (s.bg) bg = s.bg;
        const a = Math.min(s.fi ? clamp01((t - s.t0) / s.fi) : 1, s.fo ? clamp01((s.t1 - t) / s.fo) : 1);
        s.g.setAttribute('opacity', a.toFixed(3)); s.hg.setAttribute('opacity', a.toFixed(3));
      }
    }
    bgC.setAttribute('stop-color', bg);
    const tr = transAt(t);
    if (tr.s !== 1 || tr.dx || tr.dy || tr.rot) tx.setAttribute('transform', `translate(${(W / 2 + tr.dx).toFixed(2)} ${(H / 2 + tr.dy).toFixed(2)}) rotate(${tr.rot.toFixed(3)}) scale(${tr.s.toFixed(4)}) translate(${-W / 2} ${-H / 2})`);
    else tx.removeAttribute('transform');
    if (tr.bx > 0.4 || tr.by > 0.4) { trB.setAttribute('stdDeviation', `${tr.bx.toFixed(2)} ${tr.by.toFixed(2)}`); tx.setAttribute('filter', 'url(#trBlur)'); }
    else tx.removeAttribute('filter');
    flashR.setAttribute('opacity', tr.fl.toFixed(3)); flashR.setAttribute('fill', tr.col);
    for (const d of draws) {
      const p = clamp01((t - d.t) / d.dur);
      if (p <= 0) { d.el.style.visibility = 'hidden'; continue; }
      d.el.style.visibility = 'visible';
      if (p >= 1) { d.el.removeAttribute('stroke-dasharray'); d.el.removeAttribute('stroke-dashoffset'); continue; }
      d.el.setAttribute('stroke-dasharray', `${d.len} ${d.len + 10}`);
      d.el.setAttribute('stroke-dashoffset', (d.len * (1 - d.e(p))).toFixed(2));
    }
    for (const fn of dyns) fn(t);
    for (const n of nodes) renderNode(n, t);
  }

  function finalize() {
    for (const n of nodes) { n.vis.sort((a, b) => a.t - b.t); for (const k in n.tracks) n.tracks[k].sort((a, b) => a.t0 - b.t0); }
    buildCam();
    window.EVENTS = { duration: TL.duration, sfx: sfxEvents.sort((a, b) => a.t - b.t), music: musicCues.sort((a, b) => a.t - b.t) };
    window.renderFrame = renderFrame;
    window.DURATION = TL.duration; window.FRAMES = TL.frames; window.FPS = TL.fps;
    // photos (refs.js pic()) must be decoded before the first frame is rendered
    Promise.all(window.E.waitFor || []).then(() => { window.READY = true; }, (e) => { window.ERR = String(e && e.message || e); });
  }

  window.E = {
    W, H, PORTRAIT, TL, C, NS, ease, lerp, clamp01, rnd, hash,
    mk, into, here, path, circle, ellipse, rect, rrect, glow, halo, blurF, grad, rgrad,
    setFont, FONT, node, drawOn, dyn, text, scene, camCut, camTo, frame, shake, trans, onHud, chapter, titleCard, word, caption,
    T, Wd, seg, talk, sfx, music, finalize, defs,
  };
})();
