// Tiny deterministic "pencil on paper" animation engine.
// Everything on screen is a pure function of time: window.renderFrame(t).
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const TL = window.TIMELINE;
  const W = 1080, H = 1920;
  const INK = '#151515';
  const SAFE_Y = 62;   // the picture is centred this much above mid-screen, leaving the bottom for subtitles
  const LINE_W = 1.35;  // marker thickness, relative to the pencil engine's line widths

  const svg = document.getElementById('stage');
  const defs = svg.querySelector('defs');
  const world = document.getElementById('world');
  const paper = document.getElementById('paper');
  const amb = document.getElementById('amb'), grid = document.getElementById('grid');   // backdrop layers (absent on the thumbnail pages)

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = {
    io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    out: (u) => 1 - Math.pow(1 - u, 3),
    back: (u) => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2),
    draw: (u) => 0.25 * u + 0.75 * (u * u * (3 - 2 * u)),
  };
  let seed = 20261010;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

  const mk = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  const items = [];   // timed drawables: {t0, t1, pencil, update(t), tip(t)}
  const dyns = [];    // per-frame callbacks
  const boards = [];
  const cam = [];     // keyframes {t, x, y, z}
  let parent = world;   // where pencil lines go
  let cparent = world;  // matching spot in the colour layer underneath
  const twins = [];
  let aparent = world;  // top layer for the moving characters (opaque, drawn over everything)
  const sfxEvents = [], shakes = [], musicCues = [];
  let uid = 0;

  const toScreen = (e, x, y) => {
    const m = e.getScreenCTM();
    return m ? { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f } : null;
  };

  // Every ink group gets a twin in the colour layer, so fills follow the same moves as the lines.
  function group(attrs, fn, noTwin) {
    const g = mk('g', attrs, parent);
    const prev = parent, cprev = cparent;
    if (!noTwin) {
      g._twin = mk('g', attrs, cparent);
      twins.push(g);
      cparent = g._twin;
    }
    parent = g;
    try { fn && fn(g); } finally { parent = prev; cparent = cprev; }
    return g;
  }

  function addDraw(e, len, t0, dur, pencil) {
    e.style.visibility = 'hidden';
    items.push({
      t0, t1: t0 + dur, pencil,
      update(t) {
        const p = clamp01((t - t0) / dur);
        if (p <= 0) { e.style.visibility = 'hidden'; return; }
        e.style.visibility = 'visible';
        if (p >= 1) { e.removeAttribute('stroke-dasharray'); e.removeAttribute('stroke-dashoffset'); return; }
        e.setAttribute('stroke-dasharray', `${len} ${len + 20}`);
        e.setAttribute('stroke-dashoffset', len * (1 - ease.draw(p)));
      },
      tip(t) {
        const pt = e.getPointAtLength(len * ease.draw(clamp01((t - t0) / dur)));
        return toScreen(e, pt.x, pt.y);
      },
    });
  }

  // Pencil line that draws itself on. `d` may hold several sub-paths (absolute M only);
  // they are drawn one after another. sk:true adds a faint second pass, like a sketch.
  function stroke(d, o = {}) {
    const subs = d.trim().split(/(?=M)/).map((s) => s.trim()).filter(Boolean);
    const w = (o.w || 4) * LINE_W;
    const els = subs.map((sd) => mk('path', {
      d: sd, fill: 'none', stroke: o.color || INK, 'stroke-width': w,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: o.o ?? 1,
    }, parent));
    const lens = els.map((e) => e.getTotalLength());
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let t = o.t;
    els.forEach((e, i) => {
      const dur = Math.max(1e-3, o.dur * lens[i] / total);
      addDraw(e, lens[i], t, dur, !o.noPencil);
      if (o.sk) {
        const bb = e.getBBox();
        const c = e.cloneNode();
        c.setAttribute('stroke-width', w * 0.5);
        c.setAttribute('opacity', 0.42 * (o.o ?? 1));
        c.setAttribute('transform', `translate(${(rnd() - 0.5) * 3.2} ${(rnd() - 0.5) * 3.2}) rotate(${(rnd() - 0.5) * 1.6} ${bb.x + bb.width / 2} ${bb.y + bb.height / 2})`);
        parent.appendChild(c);
        addDraw(c, lens[i], t + dur * 0.15, dur, false);
      }
      t += dur;
    });
    return els;
  }

  // Handwritten label, revealed left to right as if being written.
  function text(str, x, y, o = {}) {
    const g = mk('g', { transform: `translate(${x} ${y}) rotate(${o.rot || 0})` }, parent);
    const e = mk('text', {
      x: 0, y: 0, 'font-family': 'Kalam', 'font-weight': o.weight || 700, 'font-size': o.size || 48,
      'text-anchor': o.anchor || 'start', fill: o.color || INK, opacity: o.o ?? 1, 'letter-spacing': o.ls || 0,
      stroke: o.color || INK, 'stroke-width': o.sw || 0, 'stroke-linejoin': 'round',   // sw thickens the lettering
    }, g);
    e.textContent = str;
    const bb = e.getBBox();
    g._bb = bb;
    const id = 'clip' + uid++;
    const r = mk('rect', { x: bb.x - 8, y: bb.y - 8, width: 0, height: bb.height + 16 }, mk('clipPath', { id }, defs));
    e.setAttribute('clip-path', `url(#${id})`);
    e.style.visibility = 'hidden';
    const t0 = o.t, dur = o.dur || 0.4;
    items.push({
      t0, t1: t0 + dur, pencil: !o.noPencil,
      update(t) {
        const p = clamp01((t - t0) / dur);
        e.style.visibility = p > 0 ? 'visible' : 'hidden';
        r.setAttribute('width', (bb.width + 16) * p);
      },
      tip(t) {
        const p = clamp01((t - t0) / dur);
        return toScreen(e, bb.x + bb.width * p, bb.y + bb.height * (0.55 + 0.2 * Math.sin(p * bb.width / 6)));
      },
    });
    return g;
  }

  // Pencil shading: scribbled parallel lines clipped to a shape.
  function hatch(shapeD, o = {}) {
    const tmp = mk('path', { d: shapeD }, parent);
    const bb = tmp.getBBox();
    tmp.remove();
    const id = 'clip' + uid++;
    mk('path', { d: shapeD }, mk('clipPath', { id }, defs));
    const a = (o.angle ?? -52) * Math.PI / 180, gap = o.gap || 11;
    const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    const R = Math.hypot(bb.width, bb.height) / 2 + 6;
    const ux = Math.cos(a), uy = Math.sin(a);
    let d = '', flip = false;
    for (let s = -R; s <= R; s += gap * (0.75 + 0.5 * rnd())) {
      const mx = cx - uy * s, my = cy + ux * s;
      // clip the scribble line to the shape's bounding box so the pencil stays near the shape
      let lo = -R, hi = R;
      for (const [p, dir, min, max] of [[mx, ux, bb.x - 4, bb.x + bb.width + 4], [my, uy, bb.y - 4, bb.y + bb.height + 4]]) {
        if (Math.abs(dir) < 1e-6) { if (p < min || p > max) lo = hi + 1; continue; }
        const t1 = (min - p) / dir, t2 = (max - p) / dir;
        lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
      }
      if (lo >= hi) continue;
      const j = () => (rnd() - 0.5) * 3;
      let p1 = [mx + ux * lo + j(), my + uy * lo + j()], p2 = [mx + ux * hi + j(), my + uy * hi + j()];
      if (flip) [p1, p2] = [p2, p1];
      flip = !flip;
      d += `M ${p1[0].toFixed(1)},${p1[1].toFixed(1)} L ${p2[0].toFixed(1)},${p2[1].toFixed(1)} `;
    }
    if (!d) return null;
    return group({ 'clip-path': `url(#${id})` }, () => {
      stroke(d, { t: o.t, dur: o.dur, w: o.w || 2.2, o: o.o ?? 0.5, noPencil: o.noPencil });
    }, true);
  }

  // Colour fill that is brushed in with broad marker strokes, underneath the pencil lines.
  // fill: a colour or grad(...). line:true = one straight swipe (highlighter).
  function paint(d, o = {}) {
    const e = mk('path', { d, fill: o.fill || '#ccc', 'fill-opacity': o.o ?? 1, 'fill-rule': o.rule || 'nonzero' }, cparent);
    const bb = e.getBBox();
    const sp = o.line ? bb.height : Math.max(14, Math.min(60, Math.min(bb.width, bb.height) / 2.4));
    const sw = o.line ? bb.height * 1.5 : sp * 2.1, pad = sw * 0.55;
    const x0 = bb.x - pad, y0 = bb.y - pad, x1 = bb.x + bb.width + pad, y1 = bb.y + bb.height + pad;
    const pts = [];
    if (o.line) pts.push([x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]);
    else {
      const a = (o.angle ?? -32) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2;
      let flip = false;
      for (let q = -R; q <= R + sp; q += sp) {
        const mx = cx - uy * q, my = cy + ux * q;
        let lo = -R, hi = R;
        for (const [p, dir, min, max] of [[mx, ux, x0, x1], [my, uy, y0, y1]]) {
          if (Math.abs(dir) < 1e-6) { if (p < min || p > max) lo = hi + 1; continue; }
          const t1 = (min - p) / dir, t2 = (max - p) / dir;
          lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
        }
        if (lo >= hi) continue;
        const seg = [[mx + ux * lo, my + uy * lo], [mx + ux * hi, my + uy * hi]];
        if (flip) seg.reverse();
        flip = !flip;
        pts.push(...seg);
      }
    }
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const id = 'mask' + uid++;
    const m = mk('mask', { id, maskUnits: 'userSpaceOnUse', x: x0 - sw, y: y0 - sw, width: x1 - x0 + 2 * sw, height: y1 - y0 + 2 * sw }, defs);
    const br = mk('path', {
      d: pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' '),
      fill: 'none', stroke: '#fff', 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }, m);
    e.style.visibility = 'hidden';
    const t0 = o.t, dur = o.dur || 0.4;
    items.push({
      t0, t1: t0 + dur, pencil: false,
      update(t) {
        const p = clamp01((t - t0) / dur);
        if (p <= 0) { e.style.visibility = 'hidden'; return; }
        e.style.visibility = 'visible';
        if (p >= 1) { e.removeAttribute('mask'); return; }
        e.setAttribute('mask', `url(#${id})`);
        br.setAttribute('stroke-dasharray', `${len} ${len + 20}`);
        br.setAttribute('stroke-dashoffset', len * (1 - ease.draw(p)));
      },
    });
    return e;
  }
  // soft two-tone fill; angle 90 = top → bottom
  function grad(c1, c2, angle = 90) {
    const id = 'grad' + uid++, a = angle * Math.PI / 180;
    const g = mk('linearGradient', { id, x1: 0.5 - Math.cos(a) / 2, y1: 0.5 - Math.sin(a) / 2, x2: 0.5 + Math.cos(a) / 2, y2: 0.5 + Math.sin(a) / 2 }, defs);
    mk('stop', { offset: 0, 'stop-color': c1 }, g);
    mk('stop', { offset: 1, 'stop-color': c2 }, g);
    return `url(#${id})`;
  }
  // highlighter swipe behind a label made with text()
  function highlight(tg, o = {}) {
    const bb = tg._bb, h = bb.height * 0.6, y = bb.y + bb.height * 0.25, x = bb.x - 16, w = bb.width + 32, r = h * 0.28;
    const prev = cparent;
    cparent = mk('g', { transform: tg.getAttribute('transform') }, cparent);
    paint(`M ${x + r},${y} L ${x + w - r},${y - 3} Q ${x + w},${y} ${x + w},${y + r} L ${x + w - 2},${y + h - r} Q ${x + w},${y + h} ${x + w - r},${y + h} L ${x + r},${y + h + 3} Q ${x},${y + h} ${x},${y + h - r} L ${x + 2},${y + r} Q ${x},${y} ${x + r},${y} Z`,
      { t: o.t, dur: o.dur || 0.3, fill: o.fill || '#FDE047', o: o.o ?? 0.9, line: true });
    cparent = prev;
  }

  const dyn = (fn) => dyns.push(fn);

  // A sheet of paper area. Only rendered while t is inside [t0, t1].
  function board(y0, t0, t1, fn) {
    const g = mk('g', { transform: `translate(0 ${y0})` }, world);
    const colour = mk('g', { filter: 'url(#wash)' }, g), ink = mk('g', { filter: 'url(#pencil)' }, g);
    const actors = mk('g', { filter: 'url(#wash)' }, g);
    boards.push({ g, t0, t1 });
    const prev = parent, cprev = cparent, aprev = aparent;
    parent = ink; cparent = colour; aparent = actors;
    try { fn(g); } finally { parent = prev; cparent = cprev; aparent = aprev; }
    return g;
  }

  // Camera: hold the previous framing until t0, then glide to (x, y, zoom) by t1.
  function camTo(t0, t1, x, y, z) {
    if (cam.length) { const p = cam[cam.length - 1]; cam.push({ t: Math.max(t0, p.t), x: p.x, y: p.y, z: p.z }); }
    cam.push({ t: t1, x, y, z });
  }
  function camAt(t) {
    let c = cam[0];
    for (let i = 0; i < cam.length - 1; i++) {
      const a = cam[i], b = cam[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = b.t > a.t ? ease.io((t - a.t) / (b.t - a.t)) : 1;
        c = { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
        break;
      }
      if (t > b.t) c = b;
    }
    let sx = 0, sy = 0;
    for (const k of shakes) {
      const u = (t - k.t) / k.dur;
      if (u > 0 && u < 1) { sx += k.amp * (1 - u) * Math.sin(u * 38); sy += k.amp * (1 - u) * Math.cos(u * 31); }
    }
    // slow breathing drift so the frame is never completely still
    return { x: c.x + sx + 7 * Math.sin(t * 0.43), y: c.y + sy + 9 * Math.cos(t * 0.31), z: c.z * (1 + 0.012 * Math.sin(t * 0.27 + 1)) };
  }

  // ---- the pencil ---------------------------------------------------------
  const pencilLayer = document.getElementById('pencilLayer');
  const SIL = 'M0,0 L-20,-66 L-20,-470 Q-20,-492 0,-492 Q20,-492 20,-470 L20,-66 Z';
  const pShadow = mk('path', { d: SIL, fill: '#000', opacity: 0.2, filter: 'url(#shadow)' }, pencilLayer);
  const pBody = mk('g', {}, pencilLayer);
  mk('path', { d: 'M-20,-66 L20,-66 L20,-418 L-20,-418 Z', fill: 'url(#pbody)' }, pBody);
  mk('path', { d: 'M0,0 L-20,-66 L-6.5,-73 L0,-66 L6.5,-73 L20,-66 Z', fill: '#e5e7eb', stroke: '#9ca3af', 'stroke-width': 1 }, pBody);
  mk('path', { d: 'M0,0 L-9,-30 L9,-30 Z', fill: '#111827' }, pBody);
  mk('path', { d: 'M-20,-418 L20,-418 L20,-452 L-20,-452 Z', fill: '#111827', stroke: '#111827', 'stroke-width': 1 }, pBody);
  mk('path', { d: 'M-20,-428 L20,-428 M-20,-440 L20,-440', stroke: '#374151', 'stroke-width': 2, fill: 'none' }, pBody);
  mk('path', { d: 'M-20,-452 L20,-452 L20,-474 Q20,-492 0,-492 Q-20,-492 -20,-474 Z', fill: '#111827', stroke: '#111827', 'stroke-width': 1 }, pBody);
  const REST = { x: W + 330, y: H * 0.7 };
  let drawItems = [];

  function pencilRaw(t) {
    let active = null, prev = null, next = null;
    for (const it of drawItems) {
      if (it.t0 <= t && t < it.t1) active = it;
      else if (it.t1 <= t) { if (!prev || it.t1 >= prev.t1) prev = it; }
      else if (!next) next = it;
    }
    if (active) return { p: active.tip(t) || REST, lift: 0 };
    const a = (prev && prev.tip(t)) || REST, b = (next && next.tip(t)) || REST;
    const tA = prev ? prev.t1 : -9, tB = next ? next.t0 : 1e9, gap = tB - tA;
    const mix = (p, q, u) => ({ x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u) });
    if (gap <= 0.9) {
      const u = ease.io((t - tA) / gap);
      return { p: mix(a, b, u), lift: Math.sin(Math.PI * u) * Math.min(1, gap / 0.3) };
    }
    const OUT = 0.42;
    if (t - tA < OUT) { const u = ease.io((t - tA) / OUT); return { p: mix(a, REST, u), lift: u }; }
    if (tB - t < OUT) { const u = ease.io(1 - (tB - t) / OUT); return { p: mix(REST, b, u), lift: 1 - u }; }
    return { p: REST, lift: 1 };
  }

  function updatePencil(t) {
    // average a few sub-samples so the pencil glides between strokes instead of teleporting
    let x = 0, y = 0, lift = 0;
    const N = 5;
    for (let i = 0; i < N; i++) {
      const s = pencilRaw(t - i * 0.018);
      x += s.p.x / N; y += s.p.y / N; lift += s.lift / N;
    }
    const rot = 31 + 5 * Math.sin(t * 2.3) + lift * 5;
    pBody.setAttribute('transform', `translate(${x + lift * 10} ${y - lift * 20}) rotate(${rot}) scale(0.9)`);
    pShadow.setAttribute('transform', `translate(${x + 14 + lift * 34} ${y + 10 + lift * 16}) rotate(${rot + 5}) scale(0.9)`);
  }

  // ---- words → time ------------------------------------------------------
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}.%]/gu, '').replace(/\.+$/, '');
  function find(words, word, n, edge, where) {
    // exact word first ("in" must not pick up "invest"); fall back to a prefix match
    const exact = words.filter((w) => norm(w.w) === norm(word));
    const hits = exact.length ? exact : words.filter((w) => norm(w.w).startsWith(norm(word)));
    if (!hits[n]) throw new Error(`word not found: "${word}" #${n} in ${where} — check build/transcript.txt`);
    return hits[n][edge];
  }
  // T('S3', 'invest') → start time of that word inside segment S3; n picks the nth match; edge 'e' = its end.
  function T(segId, word, n = 0, edge = 's') {
    const seg = TL.segments.find((s) => s.id === segId);
    if (!seg) throw new Error(`no segment ${segId}`);
    return find(seg.words, word, n, edge, segId);
  }
  // W('invest') → same, searched across the whole narration (n = nth occurrence overall).
  const allWords = TL.segments.flatMap((s) => s.words);
  const W_ = (word, n = 0, edge = 's') => find(allWords, word, n, edge, 'the narration');
  // seg('S3') → { start, end, text }
  const seg = (id) => TL.segments.find((s) => s.id === id);
  // cast({ S2: 'B', S5: 'B' }) → say which voice speaks which segment (everything is voice 'A' by default)
  const cast = (map) => { for (const s of TL.segments) if (map[s.id]) s.speaker = map[s.id]; };
  // how loudly voice `spk` is talking at time t, 0..1 (drives lip-sync and talking gestures)
  function talk(spk, t) {
    if (spk == null) return 0;
    const sg = TL.segments.find((s) => t >= s.start - 0.05 && t <= s.end + 0.05);
    if (!sg || (sg.speaker || 'A') !== spk) return 0;
    const e = TL.env, f = t * TL.fps;
    const at = (i) => e[Math.max(0, Math.min(e.length - 1, i))] || 0;
    const i = Math.floor(f);
    return 0.25 * at(i - 1) + 0.5 * lerp(at(i), at(i + 1), f - i) + 0.25 * at(i + 1);
  }

  function renderFrame(t) {
    const c = camAt(t);
    world.setAttribute('transform', `translate(${W / 2} ${H / 2 - SAFE_Y}) scale(${c.z}) translate(${-c.x} ${-c.y})`);
    paper.style.backgroundSize = `${1024 * c.z}px`;
    paper.style.backgroundPosition = `${W / 2 - c.x * c.z}px ${H / 2 - c.y * c.z}px`;
    if (grid) {     // dot grid: follows the camera at 60 % (parallax) and drifts slowly on its own
      const g = 62 * c.z;
      grid.style.backgroundSize = `${g.toFixed(2)}px ${g.toFixed(2)}px`;
      grid.style.backgroundPosition = `${(W / 2 - (c.x * 0.6 + 7 * t) * c.z).toFixed(1)}px ${(H / 2 - (c.y * 0.6 + 4 * t) * c.z).toFixed(1)}px`;
    }
    if (amb) amb.style.transform = `translate(${(70 * Math.sin(t * 0.21)).toFixed(1)}px, ${(90 * Math.cos(t * 0.17)).toFixed(1)}px) scale(${(1.04 + 0.04 * Math.sin(t * 0.13)).toFixed(3)})`;
    for (const b of boards) b.g.style.display = t >= b.t0 && t <= b.t1 ? '' : 'none';
    for (const it of items) it.update(t);
    for (const fn of dyns) fn(t);
    for (const g of twins) {
      const tr = g.getAttribute('transform'), tw = g._twin;
      if (tr !== tw._tr) { tw._tr = tr; if (tr == null) tw.removeAttribute('transform'); else tw.setAttribute('transform', tr); }
      if (tw.style.opacity !== g.style.opacity) tw.style.opacity = g.style.opacity;
    }
    updatePencil(t);
  }

  function finalize() {
    drawItems = items.filter((i) => i.pencil).sort((a, b) => a.t0 - b.t0);
    // timing sheet for the sound mix: explicit cues + when the pencil is scratching
    const draw = [];
    for (const it of drawItems) {
      const last = draw[draw.length - 1];
      if (last && it.t0 - last[1] < 0.06) last[1] = Math.max(last[1], it.t1);
      else draw.push([it.t0, it.t1]);
    }
    window.EVENTS = { duration: TL.duration, sfx: sfxEvents.sort((a, b) => a.t - b.t), music: musicCues.sort((a, b) => a.t - b.t), draw: draw.map(([a, b]) => [+a.toFixed(3), +b.toFixed(3)]) };
    window.renderFrame = renderFrame;
    window.DURATION = TL.duration;
    window.FRAMES = TL.frames;
    window.FPS = TL.fps;
  }

  // palette: pencil grey plus five accents (and one red for the subscribe button)
  const C = {
    blue: '#3B82F6', blueL: '#93C5FD', blueXL: '#DBEAFE', blueD: '#1D4ED8',
    purple: '#8B5CF6', purpleL: '#C4B5FD', purpleD: '#6D28D9',
    green: '#22C55E', greenL: '#86EFAC', greenD: '#15803D',
    orange: '#F97316', orangeL: '#FDBA74', orangeXL: '#FED7AA', orangeD: '#C2410C',
    yellow: '#FACC15', yellowL: '#FEF08A', amber: '#F59E0B', red: '#EF4444', redD: '#DC2626',
  };
  function withParent(g, fn) {
    const p = parent, cp = cparent;
    parent = g; cparent = g._twin || cparent;
    try { fn(); } finally { parent = p; cparent = cp; }
  }
  const sfx = (type, t, o = {}) => sfxEvents.push({ type, t: +t.toFixed(3), ...o });
  const shake = (t, amp = 10, dur = 0.3) => shakes.push({ t, amp, dur });
  // music(t, 'intro' | 'light' | 'full' | 'drop') → energy of the backing track from time t on
  const music = (t, level) => musicCues.push({ t: +t.toFixed(3), level });
  window.E = { mk, group, stroke, text, hatch, paint, grad, highlight, dyn, board, camTo, T, W: W_, seg, cast, music, TL, talk, ease, lerp, clamp01, rnd, finalize, withParent, sfx, shake, actorLayer: () => aparent, INK, C, WIDTH: W, HEIGHT: H };
})();
