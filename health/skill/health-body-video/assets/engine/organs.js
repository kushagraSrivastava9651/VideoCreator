// Anatomy library: simplified, friendly organs that glow on a dark stage.
// Every organ is drawn around (0,0) at about 200 units across; place it with x, y, s.
//   const b = E.brain(540, 900, 2.4)            → node with
//     .issue(t0, t1, color?)   red pulsing aura  (the problem)
//     .heal(t0, t1, color?)    blue/teal aura    (the fix)
//     .dry(t0, t1, k=0.9)      shrinks to k and greys out (dehydration, damage)
//   Organs: brain, heart, lungs, liver, stomach, kidney (o.side 'L'|'R'), intestines, bladder
//   Micro views: cell (shrink/plump), vessel (blood flow), neurons (firing / fog)
//   bodyOrgans(list) — all of them placed inside the actor's body (used by actor.xray)
(() => {
  const { mk, node, path, circle, ellipse, rect, C, lerp, clamp01, ease, dyn, glow, halo, grad, rgrad, into, hash, blurF } = E;
  let oid = 0;
  const defs = E.defs;

  // grey-out filter for .dry()
  const greyF = (() => {
    const f = mk('filter', { id: 'orgGrey', 'color-interpolation-filters': 'sRGB' }, defs);
    mk('feColorMatrix', { type: 'matrix', values: '0.30 0.40 0.10 0 0.02  0.28 0.40 0.10 0 0.02  0.28 0.38 0.12 0 0.02  0 0 0 1 0' }, f);
    return 'url(#orgGrey)';
  })();

  // wraps a drawing as an organ with issue / heal / dry states
  function organ(x, y, s, o, draw) {
    const states = { issue: [], heal: [], dry: [] };
    let base, red, blue, grey;
    const n = node(x, y, { s, parent: o.parent, flip: o.flip }, (g) => {
      const id = 'organ' + oid++;
      const under = mk('g', {}, g);
      base = mk('g', { id }, g);
      into(base, () => draw(base));
      red = mk('use', { href: '#' + id, filter: halo(o.issueColor || C.red, 16, 2), opacity: 0 }, under);
      blue = mk('use', { href: '#' + id, filter: halo(o.healColor || C.blue, 16, 2), opacity: 0 }, under);
      grey = mk('use', { href: '#' + id, filter: greyF, opacity: 0 }, g);
    });
    const ramp = (t, k, r = 0.3) => Math.min(clamp01((t - k.t0) / r), clamp01((k.t1 - t) / r));
    dyn((t) => {
      let ri = 0, bi = 0, di = 0;
      for (const k of states.issue) { const a = ramp(t, k); if (a > 0) ri = Math.max(ri, a * (0.6 + 0.4 * Math.sin((t - k.t0) * 6.5))); }
      for (const k of states.heal) { const a = ramp(t, k, 0.5); if (a > 0) bi = Math.max(bi, a * (0.75 + 0.25 * Math.sin((t - k.t0) * 3))); }
      for (const k of states.dry) di = Math.max(di, ramp(t, k, 0.6));
      red.setAttribute('opacity', ri.toFixed(3)); blue.setAttribute('opacity', bi.toFixed(3)); grey.setAttribute('opacity', (di * 0.85).toFixed(3));
    });
    n.issue = (t0, t1) => { states.issue.push({ t0, t1 }); return n; };
    n.heal = (t0, t1) => { states.heal.push({ t0, t1 }); return n; };
    n.dry = (t0, t1, k = 0.9) => {
      states.dry.push({ t0, t1 });
      n.mods.push((t) => { const a = ramp(t, { t0, t1 }, 0.6); return a > 0 ? { ds: 1 - (1 - k) * a } : null; });
      return n;
    };
    n.baseG = () => base;
    return n;
  }

  // ---------------------------------------------------------------- organs
  function brain(x, y, s = 1, o = {}) {
    return organ(x, y, s, o, () => {
      path('M 18,52 C 22,75 18,92 14,104 L 34,104 C 34,88 38,70 42,56 Z', { fill: grad('#E79AAE', '#B4607A') });            // stem
      ellipse(56, 60, 32, 19, { fill: grad('#E58AA2', '#B65673') });                                                        // cerebellum
      path('M 30,52 Q 56,48 82,62 M 34,60 Q 58,58 80,70', { stroke: '#9E4762', w: 3, parent: E.here() });
      path('M -96,8 C -106,-52 -60,-84 -10,-80 C 42,-88 98,-62 100,-10 C 104,30 82,56 46,58 C 30,72 4,70 -6,60 C -42,70 -88,56 -96,8 Z', { fill: grad('#F7B4C4', '#D97C96') });
      path('M -96,8 C -106,-52 -60,-84 -10,-80 C 42,-88 98,-62 100,-10', { stroke: '#FFD6E0', w: 4, o: 0.55 });
      const sul = '#B5577A';
      path('M -74,-34 C -54,-50 -40,-22 -20,-38 C -6,-50 6,-30 0,-14', { stroke: sul, w: 4.5 });
      path('M -84,6 C -64,-6 -52,20 -30,8 C -10,-4 6,22 28,8 C 44,-2 52,18 66,10', { stroke: sul, w: 4.5 });
      path('M 8,-74 C 18,-54 34,-66 46,-46 C 56,-30 76,-48 86,-28', { stroke: sul, w: 4.5 });
      path('M 12,-76 C 2,-50 22,-36 8,-6', { stroke: sul, w: 5 });
      path('M -58,38 C -40,26 -22,46 2,34', { stroke: sul, w: 4.5 });
      path('M 50,-14 C 64,-2 80,-14 92,2', { stroke: sul, w: 4 });
      path('M -40,-64 C -30,-56 -36,-48 -26,-44', { stroke: sul, w: 4 });
    });
  }
  function heart(x, y, s = 1, o = {}) {
    return organ(x, y, s, o, () => {
      path('M -14,-58 C -16,-112 46,-118 44,-66', { stroke: '#C8333D', w: 20, cap: 'butt' });
      path('M 22,-62 L 22,-100 M 0,-62 L -4,-96', { stroke: '#4E78C9', w: 14, cap: 'round' });
      path('M 0,84 C -42,52 -92,22 -92,-24 C -92,-62 -62,-82 -32,-80 C -14,-78 -4,-66 0,-56 C 4,-66 14,-78 32,-80 C 62,-82 92,-62 92,-24 C 92,22 42,52 0,84 Z', { fill: grad('#F4646B', '#A51F2C') });
      path('M -60,-50 C -74,-34 -74,-10 -62,8', { stroke: '#FFB1B5', w: 6, o: 0.6 });
      path('M 4,-40 C 14,0 6,40 0,70', { stroke: '#8E1824', w: 4, o: 0.7 });
    });
  }
  function lungs(x, y, s = 1, o = {}) {
    return organ(x, y, s, o, () => {
      path('M 0,-124 L 0,-74 C -6,-64 -14,-62 -22,-54 M 0,-74 C 6,-64 14,-62 22,-54', { stroke: '#EAD0D5', w: 12 });
      for (const m of [-1, 1]) {
        path(`M ${-14 * m},-72 C ${-56 * m},-82 ${-92 * m},-20 ${-90 * m},42 C ${-88 * m},84 ${-42 * m},96 ${-16 * m},74 C ${-8 * m},40 ${-8 * m},-2 ${-14 * m},-72 Z`, { fill: grad('#F6AEB8', '#C86576') });
        path(`M ${-22 * m},-40 C ${-40 * m},-20 ${-50 * m},10 ${-62 * m},30 M ${-30 * m},-6 C ${-44 * m},6 ${-56 * m},40 ${-48 * m},62`, { stroke: '#A94E60', w: 3.5, o: 0.8 });
      }
    });
  }
  function liver(x, y, s = 1, o = {}) {
    return organ(x, y, s, o, () => {
      path('M -96,-30 C -64,-64 62,-60 96,-48 C 102,-20 42,42 -20,48 C -74,52 -106,10 -96,-30 Z', { fill: grad('#C25466', '#6F2234') });
      path('M -10,-56 C -2,-20 -6,10 -18,46', { stroke: '#5A1726', w: 4, o: 0.7 });
      path('M -80,-30 C -50,-50 0,-52 40,-46', { stroke: '#E58B98', w: 5, o: 0.5 });
    });
  }
  function stomach(x, y, s = 1, o = {}) {
    return organ(x, y, s, o, () => {
      path('M -10,-104 C -8,-72 -56,-56 -64,0 C -72,62 -20,102 36,94 C 82,86 100,46 84,14 C 72,-10 46,0 36,18 C 26,36 6,32 4,8 C 2,-22 14,-62 16,-104 Z', { fill: grad('#F7AF97', '#CF6553') });
      path('M -40,6 C -30,-6 -20,14 -8,2 M -44,40 C -30,28 -16,50 0,38 C 14,28 22,50 40,40 M -14,70 C 2,60 18,78 36,66', { stroke: '#A9473C', w: 4, o: 0.8 });
      path('M -56,-8 C -60,30 -40,64 -6,76', { stroke: '#FFD2C4', w: 5, o: 0.5 });
    });
  }
  function kidney(x, y, s = 1, o = {}) {
    return organ(x, y, s, { ...o, flip: o.side === 'R' }, () => {
      path('M 36,4 C 62,14 70,44 66,112', { stroke: '#F1CF73', w: 10 });                                                   // ureter
      path('M 10,-100 C -50,-102 -76,-40 -68,16 C -62,76 -20,108 22,96 C 50,86 52,56 36,38 C 22,24 20,-20 36,-34 C 54,-52 58,-96 10,-100 Z', { fill: grad('#DC6479', '#8C2A40') });
      path('M 4,-80 C -38,-80 -56,-36 -50,14 C -46,60 -16,84 14,78', { stroke: '#F3A1AD', w: 5, o: 0.55 });
      for (const [px, py, r] of [[-30, -48, 0], [-40, 0, 0], [-28, 46, 0]]) path(`M ${px - 12},${py - 14} L ${px + 22},${py} L ${px - 12},${py + 14} Z`, { fill: '#7A1F33', o: 0.85 });
      path('M 34,-22 C 14,-14 12,22 34,30 C 40,16 40,-8 34,-22 Z', { fill: '#F1CF73' });                                      // pelvis
    });
  }
  function intestines(x, y, s = 1, o = {}) {
    return organ(x, y, s, o, () => {
      const big = 'M -82,62 L -82,-50 Q -82,-72 -60,-72 L 60,-72 Q 82,-72 82,-50 L 82,56 Q 82,72 60,74 L 10,74';
      path(big, { stroke: '#8E3E31', w: 32 }); path(big, { stroke: '#D9826A', w: 26 });
      const small = 'M -50,-42 C -20,-62 20,-22 50,-42 C 70,-22 20,0 -10,-10 C -50,-22 -62,20 -30,16 C 0,12 40,30 50,10 C 62,40 0,52 -20,42 C -40,36 -56,50 -40,56';
      path(small, { stroke: '#A4523F', w: 19 }); path(small, { stroke: '#F2AE97', w: 14 });
    });
  }
  function bladder(x, y, s = 1, o = {}) {
    return organ(x, y, s, o, () => {
      path('M -42,-20 C -48,-58 48,-58 42,-20 C 40,30 16,46 0,46 C -16,46 -40,30 -42,-20 Z', { fill: grad('#F7DA7C', '#D49F2E'), stroke: '#F3E2B4', w: 3 });
      path('M -30,-30 C -26,-44 -10,-48 4,-46', { stroke: '#FFF4CC', w: 4, o: 0.7 });
    });
  }

  // ---------------------------------------------------------------- micro views
  // cell(x, y, r): a body cell. .shrink(t, k, dur) shrivels it (water leaving), .plump(t, dur) refills it
  function cell(x, y, r = 120, o = {}) {
    const keys = [{ t: -1, k: 1, d: 0 }];
    let mem, nuc;
    const n = node(x, y, { parent: o.parent }, () => {
      mem = path('', { fill: rgrad(o.color || '#6FD3FF', '#1d6d99', 0.42, 0.18), stroke: o.color || '#7FD8FF', w: 5, glow: o.color || '#4FC3F7', gs: 10 });
      nuc = circle(0, 0, r * 0.3, { fill: '#2C6F99', stroke: '#9FE0FF', w: 3 });
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, d = r * (0.55 + 0.15 * hash(i)); ellipse(Math.cos(a) * d, Math.sin(a) * d, 9, 5, { fill: '#9FE0FF', o: 0.55 }); }
    });
    const kAt = (t) => {
      let k = 1;
      for (const a of keys) { if (t < a.t) break; k = lerp(k, a.k, a.d ? ease.io(clamp01((t - a.t) / a.d)) : 1); }
      return k;
    };
    dyn((t) => {
      const k = kAt(t), wob = 0.02 + (1 - k) * 0.5;      // a shrinking cell crumples
      let d = '';
      for (let i = 0; i <= 64; i++) {
        const a = i / 64 * Math.PI * 2;
        const rr = r * k * (1 + wob * (0.5 * Math.sin(a * 5 + 1) + 0.3 * Math.sin(a * 9 + t * 0.8) + 0.2 * Math.sin(a * 3 + 2)));
        d += `${i ? 'L' : 'M'} ${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)} `;
      }
      mem.setAttribute('d', d + 'Z');
      nuc.setAttribute('r', (r * 0.3 * (0.75 + 0.25 * k)).toFixed(1));
    });
    n.shrink = (t, k = 0.6, d = 1) => { keys.push({ t, k, d }); keys.sort((a, b) => a.t - b.t); return n; };
    n.plump = (t, d = 1) => n.shrink(t, 1, d);
    return n;
  }

  // vessel(x, y, len, h): a blood vessel seen from the side with red cells flowing left → right.
  //   .speed(t, v, dur)  (default 160 px/s)   .thick(t0, t1)  cells crowd and slow (dehydrated blood)
  function vessel(x, y, len = 900, h = 220, o = {}) {
    const N = o.cells || 18, sp = [{ t: -1, v: o.speed ?? 160, d: 0 }], thick = [];
    const cells = [];
    const n = node(x, y, { parent: o.parent }, (g) => {
      const id = 'vclip' + oid++;
      mk('rect', { x: -len / 2, y: -h / 2, width: len, height: h }, mk('clipPath', { id }, E.defs));
      rect(-len / 2, -h / 2, len, h, { fill: grad('#3B0D16', '#240710') });
      const inner = mk('g', { 'clip-path': `url(#${id})` }, g);
      for (let i = 0; i < N * 2; i++) {
        const c = mk('g', {}, inner);
        ellipse(0, 0, 34, 30, { fill: '#D93445', parent: c }); ellipse(0, 0, 18, 15, { fill: '#A31F30', parent: c });
        cells.push({ c, lane: (hash(i * 3.1) - 0.5) * (h - 70), off: hash(i * 7.7), rot: hash(i) * 60 - 30, extra: i >= N });
      }
      path(`M ${-len / 2},${-h / 2} L ${len / 2},${-h / 2} M ${-len / 2},${h / 2} L ${len / 2},${h / 2}`, { stroke: '#D9667A', w: 14, glow: '#FF5A70', gs: 8 });
    });
    // distance travelled = integral of speed (so speed changes never make cells jump)
    const dist = (t) => {
      let d = 0, v = sp[0].v, tp = 0;
      for (let i = 1; i < sp.length; i++) {
        const k = sp[i]; if (t <= k.t) break;
        d += v * (k.t - tp); tp = k.t;
        const te = Math.min(t, k.t + k.d), v0 = v;
        d += (v0 + (k.v - v0) * 0.5 * clamp01((te - k.t) / (k.d || 1e-4))) * (te - k.t);
        tp = te; v = te >= k.t + k.d ? k.v : v0 + (k.v - v0) * clamp01((te - k.t) / (k.d || 1e-4));
      }
      return d + v * (t - tp);
    };
    dyn((t) => {
      const th = thick.reduce((m, k) => Math.max(m, Math.min(clamp01((t - k.t0) / 0.6), clamp01((k.t1 - t) / 0.6))), 0);
      const D = dist(t), span = len + 120;
      cells.forEach((cl, i) => {
        if (cl.extra && th < 0.05) { cl.c.style.display = 'none'; return; }
        cl.c.style.display = '';
        const xx = ((cl.off * span + D * (1 + 0.15 * hash(i))) % span) - span / 2;
        const yy = cl.lane * (1 - 0.25 * th) + 6 * Math.sin(t * 2 + i);
        cl.c.setAttribute('transform', `translate(${xx.toFixed(1)} ${yy.toFixed(1)}) rotate(${(cl.rot + t * 20 * (hash(i) - 0.5)).toFixed(1)})`);
        cl.c.setAttribute('opacity', cl.extra ? th.toFixed(2) : 1);
      });
    });
    n.speed = (t, v, d = 0.8) => { sp.push({ t, v, d }); sp.sort((a, b) => a.t - b.t); return n; };
    n.thick = (t0, t1) => { thick.push({ t0, t1 }); n.speed(t0, (o.speed ?? 160) * 0.35, 0.8); n.speed(t1, o.speed ?? 160, 0.8); return n; };
    return n;
  }

  // neurons(x, y, w, h): a glowing nerve network. .fire(t0, t1, rate) sends sparks along it,
  // .dim(t0, t1) fades it (fog, fatigue). Starts dim-blue and idle.
  function neurons(x, y, w = 800, h = 600, o = {}) {
    const N = o.n || 16, fires = [], dims = [];
    const pts = [], edges = [], pulses = [];
    let lineEls = [], dotEls = [];
    const n = node(x, y, { parent: o.parent }, (g) => {
      for (let i = 0; i < N; i++) pts.push([(hash(i * 1.37) - 0.5) * w, (hash(i * 2.91 + 4) - 0.5) * h]);
      for (let i = 0; i < N; i++) {
        const near = pts.map((p, j) => [j, Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 2);
        for (const [j] of near) if (!edges.some(([a, b]) => (a === j && b === i))) edges.push([i, j]);
      }
      const col = o.color || '#7FD8FF';
      const lg = mk('g', { filter: glow(4) }, g);
      lineEls = edges.map(([a, b]) => {
        const [x1, y1] = pts[a], [x2, y2] = pts[b], mx = (x1 + x2) / 2 + (y2 - y1) * 0.15, my = (y1 + y2) / 2 - (x2 - x1) * 0.15;
        return path(`M ${x1},${y1} Q ${mx},${my} ${x2},${y2}`, { stroke: col, w: 3, o: 0.35, parent: lg });
      });
      dotEls = pts.map(([px, py], i) => circle(px, py, 9 + 5 * hash(i + 9), { fill: col, glow: col, gs: 8, parent: g }));
      for (let k = 0; k < edges.length; k++) pulses.push(circle(0, 0, 7, { fill: '#FFFFFF', glow: o.spark || C.amber, gs: 10, parent: g }));
    });
    dyn((t) => {
      const fi = fires.reduce((m, k) => Math.max(m, Math.min(clamp01((t - k.t0) / 0.3), clamp01((k.t1 - t) / 0.3)) * k.rate), 0);
      const di = dims.reduce((m, k) => Math.max(m, Math.min(clamp01((t - k.t0) / 0.6), clamp01((k.t1 - t) / 0.6))), 0);
      const base = 0.85 - 0.65 * di;
      lineEls.forEach((l, i) => l.setAttribute('opacity', (base * (0.35 + 0.4 * Math.min(1, fi))).toFixed(3)));
      dotEls.forEach((d, i) => d.setAttribute('opacity', (base * (0.6 + 0.4 * Math.sin(t * 3 + i) * Math.min(1, fi))).toFixed(3)));
      pulses.forEach((p, k) => {
        if (fi <= 0.01) { p.setAttribute('opacity', 0); return; }
        const ph = (t * (0.7 + 0.6 * hash(k + 3)) * Math.max(0.4, fi) + hash(k * 5.3)) % 1;
        const l = lineEls[k], L = l.getTotalLength(), q = l.getPointAtLength(L * ph);
        p.setAttribute('cx', q.x.toFixed(1)); p.setAttribute('cy', q.y.toFixed(1));
        p.setAttribute('opacity', (Math.sin(Math.PI * ph) * Math.min(1, fi) * (1 - di * 0.8)).toFixed(3));
      });
    });
    n.fire = (t0, t1, rate = 1) => { fires.push({ t0, t1, rate }); return n; };
    n.dim = (t0, t1) => { dims.push({ t0, t1 }); return n; };
    return n;
  }

  // ---------------------------------------------------------------- inside the actor
  // positions in the actor's local coordinates (feet at 0,0; head centre 0,-300)
  const LAYOUT = {
    brain: [0, -314, 0.42], lungs: [0, -222, 0.36], heart: [9, -214, 0.15], liver: [-16, -190, 0.24],
    stomach: [18, -186, 0.22], kidneys: [33, -168, 0.13], intestines: [0, -140, 0.27], bladder: [0, -117, 0.12],
  };
  function bodyOrgans(list) {
    const want = list || Object.keys(LAYOUT);
    const out = {};
    const has = (k) => want.includes(k);
    const at = (k) => LAYOUT[k];
    if (has('kidneys')) { const [kx, ky, ks] = at('kidneys'); out.kidneys = [kidney(-kx, ky, ks, { side: 'L' }), kidney(kx, ky, ks, { side: 'R' })]; }
    if (has('lungs')) out.lungs = lungs(...at('lungs'));
    if (has('heart')) out.heart = heart(...at('heart'));
    if (has('liver')) out.liver = liver(...at('liver'));
    if (has('stomach')) out.stomach = stomach(...at('stomach'));
    if (has('intestines')) out.intestines = intestines(...at('intestines'));
    if (has('bladder')) out.bladder = bladder(...at('bladder'));
    if (has('brain')) out.brain = brain(...at('brain'));
    // flow routes for E.flow(): mouth → stomach, stomach → kidneys, kidneys → bladder, heart → brain
    out.routes = {
      gut: 'M 10,-262 C 6,-240 8,-222 12,-206',
      toKidneys: 'M 18,-182 C 0,-176 -20,-176 -33,-168',
      toKidneysR: 'M 18,-182 C 26,-178 30,-174 33,-168',
      toBladder: 'M -28,-158 C -20,-140 -8,-128 -2,-120',
      toBladderR: 'M 30,-158 C 22,-140 10,-128 2,-120',
      toBrain: 'M 9,-218 C 4,-245 0,-262 0,-300',
    };
    return out;
  }

  Object.assign(E, { organ, brain, heart, lungs, liver, stomach, kidney, intestines, bladder, cell, vessel, neurons, bodyOrgans, ORGAN_LAYOUT: LAYOUT });
})();
