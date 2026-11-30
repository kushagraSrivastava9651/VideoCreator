// Props and rooms, drawn flat and dark: thin grey outlines, near-black fills, one light source.
// Each returns a node (show / hide / to work). Origins are at the floor contact point unless noted.
(() => {
  const { mk, node, path, circle, ellipse, rect, rrect, text, C, lerp, clamp01, ease, dyn, glow, halo, grad, rgrad, into, hash, blurF, sfx } = E;
  const ln = { stroke: C.line, w: 3 };
  let pid = 0;

  // floor(y, {x0, x1}): the ground line every room stands on
  function floor(y, o = {}) {
    return node(0, y, { parent: o.parent }, () => {
      rect(o.x0 ?? -2000, 0, (o.x1 ?? 4000) - (o.x0 ?? -2000), 1400, { fill: grad('#131317', '#0b0b0d') });
      path(`M ${o.x0 ?? -2000},0 L ${o.x1 ?? 4000},0`, { stroke: C.floor, w: 3 });
    });
  }

  // bed(x, y, {s, sleeper, expr, w}): headboard on the left, blanket, and (optionally) a sleeper's head on the pillow.
  // node.face.set(t, expr) changes the sleeper's face. node.blanket lifts with breathing.
  function bed(x, y, o = {}) {
    const w = o.w || 460;
    let faceH = null, bl = null;
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent, flip: o.flip }, (g) => {
      rrect(-14, -230, 22, 230, 8, { fill: C.furn, stroke: C.lineL, w: 3 });                  // headboard post
      path(`M -4,-206 C -4,-236 74,-236 74,-206 L 74,-112 L -4,-112 Z`, { fill: C.furnL, stroke: C.lineL, w: 3 });
      rrect(0, -112, w, 46, 10, { fill: '#2b2b33', stroke: C.lineL, w: 3 });                     // mattress
      rect(6, -66, w - 12, 66, { fill: C.furn, stroke: C.line, w: 3 });                          // frame
      rrect(w - 16, -150, 18, 150, 8, { fill: C.furn, stroke: C.lineL, w: 3 });                  // foot post
      ellipse(64, -126, 54, 22, { fill: '#D9D4C6' });                                            // pillow
      if (o.sleeper !== false) {
        const hg = mk('g', { transform: 'translate(80 -158) rotate(-8)' }, g);
        circle(0, 0, 50, { fill: grad(C.cream, C.creamD, 20), parent: hg });
        const fg = mk('g', { transform: 'scale(0.8)' }, hg);
        faceH = E.face(fg, 62, { expr: o.expr || 'sleep', seed: 11 });
      }
      bl = path(`M 104,-104 C 110,-160 150,-168 200,-162 C 280,-154 ${w - 60},-160 ${w - 10},-140 L ${w - 4},-96 C ${w - 6},-84 ${w - 20},-80 ${w - 30},-80 L 110,-80 C 100,-84 100,-96 104,-104 Z`,
        { fill: grad(C.blanketL, C.blanket), stroke: '#4c5679', w: 2 });
    });
    n.face = { set: (t, e) => faceH && faceH.set(t, e) };
    // blanket breathing while asleep
    dyn((t) => bl && bl.setAttribute('transform', `translate(0 ${(-2.5 * Math.sin(t * 1.6)).toFixed(2)})`));
    return n;
  }

  function nightstand(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rrect(-70, -130, 140, 130, 8, { fill: C.furn, stroke: C.line, w: 3 });
      path('M -70,-66 L 70,-66', ln);
      rrect(-14, -102, 28, 6, 3, { fill: C.lineL }); rrect(-14, -38, 28, 6, 3, { fill: C.lineL });
    });
  }

  // alarmClock(x, y, {s, time:'6:58'}): red LED bedside clock. .time(t, '7:00')  .ring(t0, t1)
  function alarmClock(x, y, o = {}) {
    const times = [{ t: -1, s: o.time || '6:58' }];
    let txt;
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rrect(-62, -64, 124, 64, 14, { fill: '#18181c', stroke: C.lineL, w: 3 });
      txt = mk('text', { x: 0, y: -30, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': (E.FONT ? E.FONT.face : 'Kalam'), 'font-weight': 700, 'font-size': 40, fill: o.color || '#FF3B3B', filter: halo(o.color || '#FF3B3B', 6, 2), 'letter-spacing': 2 }, E.here());
    });
    dyn((t) => { let s = times[0].s; for (const k of times) if (t >= k.t) s = k.s; if (txt.textContent !== s) txt.textContent = s; });
    n.time = (t, s) => { times.push({ t, s }); times.sort((a, b) => a.t - b.t); return n; };
    n.ring = (t0, t1) => { n.mod((t) => (t >= t0 && t <= t1 ? { dr: 7 * Math.sin(t * 60), dx: 3 * Math.sin(t * 47) } : null)); sfx('alarm', t0, { dur: t1 - t0 }); return n; };
    return n;
  }

  // windowFrame(x, y, {s, sky:'night'|'dawn'|'day'}): origin = window centre. .sky(t, kind, dur)
  function windowFrame(x, y, o = {}) {
    const keys = [{ t: -1, k: o.sky || 'night', d: 0 }];
    const layers = {};
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, (g) => {
      const S = 90;
      const id = 'wclip' + pid++;
      mk('rect', { x: -S, y: -S, width: 2 * S, height: 2 * S, rx: 10 }, mk('clipPath', { id }, E.defs));
      const inner = mk('g', { 'clip-path': `url(#${id})` }, g);
      layers.night = mk('g', {}, inner); rect(-S, -S, 2 * S, 2 * S, { fill: grad('#121a2b', '#1d2740'), parent: layers.night }); circle(26, -30, 17, { fill: '#F3F1E6', glow: '#F3F1E6', gs: 10, parent: layers.night });
      layers.dawn = mk('g', {}, inner); rect(-S, -S, 2 * S, 2 * S, { fill: grad('#3b4a78', '#f0a35e'), parent: layers.dawn }); circle(-20, 60, 34, { fill: '#FFD58A', glow: '#FFB547', gs: 18, parent: layers.dawn });
      layers.day = mk('g', {}, inner); rect(-S, -S, 2 * S, 2 * S, { fill: grad('#7cc4f2', '#cdeaff'), parent: layers.day }); circle(30, -34, 26, { fill: '#FFF2B0', glow: '#FFE07A', gs: 18, parent: layers.day });
      rrect(-S, -S, 2 * S, 2 * S, 10, { stroke: C.lineL, w: 5, fill: 'none' });
      path(`M 0,${-S} L 0,${S} M ${-S},0 L ${S},0`, { stroke: C.lineL, w: 5 });
    });
    dyn((t) => {
      let cur = keys[0].k, prev = cur, u = 1;
      for (let i = 0; i < keys.length; i++) if (t >= keys[i].t) { prev = i ? keys[i - 1].k : keys[i].k; cur = keys[i].k; u = keys[i].d ? clamp01((t - keys[i].t) / keys[i].d) : 1; }
      for (const k in layers) layers[k].setAttribute('opacity', k === cur ? 1 : k === prev ? (1 - u).toFixed(3) : 0);
      // the newest layer must sit on top while it fades in
      if (layers[cur].nextSibling && layers[cur].parentNode.lastChild !== layers[cur]) layers[cur].parentNode.appendChild(layers[cur]);
    });
    n.sky = (t, k, d = 1.2) => { keys.push({ t, k, d }); keys.sort((a, b) => a.t - b.t); return n; };
    return n;
  }

  // lightPool(x, y, r, {color, o}): soft glow on the floor / wall (window light, lamp light)
  function lightPool(x, y, r = 400, o = {}) {
    return node(x, y, { parent: o.parent, o: o.o ?? 0.5 }, () => ellipse(0, 0, r, r * (o.squash ?? 0.45), { fill: rgrad(o.color || C.amber, o.color || C.amber, 0.55, 0) }));
  }

  // lamp(x, y, {on}): desk/floor lamp with a light cone
  function lamp(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      path('M 0,0 L 0,-180 L 60,-230', { stroke: C.lineL, w: 6 });
      path('M 40,-250 L 110,-214 L 84,-196 Z', { fill: '#2b2b33', stroke: C.lineL, w: 3 });
      if (o.on !== false) path('M 96,-206 L 300,40 L 40,60 Z', { fill: grad('rgba(255,200,120,0.35)', 'rgba(255,200,120,0)', 70) });
      ellipse(0, 0, 40, 8, { fill: '#2b2b33' });
    });
  }

  function table(x, y, o = {}) {
    const w = o.w || 360, h = o.h || 170;
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rrect(-w / 2, -h, w, 16, 6, { fill: C.furnL, stroke: C.lineL, w: 3 });
      path(`M ${-w / 2 + 24},${-h + 16} L ${-w / 2 + 24},0 M ${w / 2 - 24},${-h + 16} L ${w / 2 - 24},0`, { stroke: C.lineL, w: 7 });
    });
  }
  // countertop(x, y, {w}): kitchen counter with cupboard doors
  function countertop(x, y, o = {}) {
    const w = o.w || 520, h = o.h || 190;
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rect(-w / 2, -h, w, h, { fill: C.furn, stroke: C.line, w: 3 });
      rrect(-w / 2 - 12, -h - 18, w + 24, 20, 5, { fill: C.furnL, stroke: C.lineL, w: 3 });
      for (let i = 0; i < 3; i++) { const cx = -w / 2 + w / 6 + i * w / 3; rect(cx - w / 6 + 10, -h + 20, w / 3 - 20, h - 36, { stroke: C.line, w: 2 }); circle(cx + (i === 1 ? -w / 6 + 26 : w / 6 - 26), -h / 2, 4, { fill: C.lineL }); }
    });
  }

  // glass(x, y, {s, level 0..1}): origin = glass centre (also its grip point when held).
  //   .fill(t, level, dur)  — water level animates (drinking, pouring)
  function glass(x, y, o = {}) {
    const keys = [{ t: -1, v: o.level ?? 0.85, d: 0 }];
    let water, surf;
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, (g) => {
      const id = 'gclip' + pid++;
      const shape = 'M -32,-52 L 32,-52 L 26,50 Q 25,56 19,56 L -19,56 Q -25,56 -26,50 Z';
      mk('path', { d: shape }, mk('clipPath', { id }, E.defs));
      path(shape, { fill: 'rgba(170,220,255,0.10)' });
      const wg = mk('g', { 'clip-path': `url(#${id})` }, g);
      water = rect(-40, 0, 80, 120, { fill: grad('#69CFFF', '#1F86C9'), parent: wg, o: 0.92 });
      surf = ellipse(0, 0, 34, 4, { fill: '#B9ECFF', parent: wg });
      path(shape, { stroke: '#CFEAF8', w: 3.5, o: 0.9, glow: o.glow ? C.blue : null });
      path('M -22,-40 L -18,40', { stroke: '#FFFFFF', w: 5, o: 0.35 });
    });
    dyn((t) => {
      let v = keys[0].v;
      for (const k of keys) { if (t < k.t) break; v = lerp(v, k.v, k.d ? ease.io(clamp01((t - k.t) / k.d)) : 1); }
      const yy = 56 - v * 106;
      water.setAttribute('y', yy.toFixed(1)); surf.setAttribute('cy', yy.toFixed(1)); surf.style.display = v > 0.02 ? '' : 'none';
    });
    n.fill = (t, v, d = 1) => { keys.push({ t, v, d }); keys.sort((a, b) => a.t - b.t); return n; };
    return n;
  }

  // mug(x, y, {s, drink:'coffee'|'tea', steam:true}): origin = mug centre
  function mug(x, y, o = {}) {
    const col = o.drink === 'tea' ? '#B8742E' : '#5A3620';
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      path('M 36,-22 C 66,-24 66,24 36,22', { stroke: o.color || '#E9E3D5', w: 10 });
      rrect(-40, -42, 80, 88, 14, { fill: o.color || '#E9E3D5' });
      ellipse(0, -42, 40, 8, { fill: col });
      if (o.steam !== false) {
        for (let i = 0; i < 3; i++) {
          const s = path('', { stroke: '#cfcfd6', w: 4, o: 0.5 });
          dyn((t) => {
            let d = '';
            for (let k = 0; k <= 10; k++) { const yy = -54 - k * 9, xx = (i - 1) * 18 + 6 * Math.sin(k * 0.8 + t * 3 + i * 2); d += `${k ? 'L' : 'M'} ${xx.toFixed(1)},${yy.toFixed(1)} `; }
            s.setAttribute('d', d); s.setAttribute('opacity', (0.25 + 0.2 * Math.sin(t * 2 + i)).toFixed(2));
          });
        }
      }
    });
    return n;
  }

  // bottle(x, y, {s}): water bottle, origin = centre
  function bottle(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rrect(-14, -110, 28, 20, 5, { fill: '#2C8FD6' });
      path('M -14,-90 C -14,-78 -34,-72 -34,-54 L -34,96 Q -34,110 -20,110 L 20,110 Q 34,110 34,96 L 34,-54 C 34,-72 14,-78 14,-90 Z', { fill: 'rgba(150,215,255,0.22)', stroke: '#BFE6FA', w: 3 });
      rect(-30, -20, 60, 126, { fill: grad('#6FD1FF', '#1F86C9'), o: 0.85, r: 12 });
    });
  }

  // jar(x, y, {s, label, price}): a pricey supplement jar with pills
  function jar(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rrect(-56, -150, 112, 34, 8, { fill: o.lid || '#E2A23B' });
      rrect(-66, -118, 132, 168, 18, { fill: '#2a2a31', stroke: C.lineL, w: 3 });
      rrect(-56, -84, 112, 82, 8, { fill: o.color || '#F2EEE4' });
      E.text(o.label || 'MEGA', 0, -54, { size: 30, color: '#1a1a1e', parent: E.here() });
      E.text(o.sub || 'VITA+', 0, -22, { size: 22, color: '#C2412E', parent: E.here() });
      if (o.price) {
        path('M 54,-140 L 128,-170 L 150,-120 L 76,-90 Z', { fill: '#F6D365', stroke: '#C99A2E', w: 2 });
        circle(66, -122, 5, { fill: '#2a2a31' });
        E.text(o.price, 108, -130, { size: 26, color: '#2a1a00', parent: E.here() }).set(-1, { r: -22 });
      }
    });
  }

  // pill(x, y, {s, color}): a capsule
  function pill(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, r: o.r ?? -30, parent: o.parent }, () => {
      rrect(-36, -14, 72, 28, 14, { fill: o.color || '#F2EEE4' });
      path('M -36,0 A 14 14 0 0 1 -22,-14 L 0,-14 L 0,14 L -22,14 A 14 14 0 0 1 -36,0 Z', { fill: o.color2 || '#E2523B' });
    });
  }

  // phone(x, y, {s, lines:[...], time}): a dark phone with a lit screen (origin = centre)
  function phone(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rrect(-92, -180, 184, 360, 26, { fill: '#0c0c0f', stroke: '#3a3a44', w: 4 });
      rrect(-80, -166, 160, 332, 18, { fill: o.screen || '#16161c' });
      if (o.time) E.text(o.time, 0, -100, { size: 52, color: C.text, parent: E.here() });
      (o.lines || []).forEach((s, i) => E.text(s, 0, -30 + i * 44, { size: 28, weight: 400, color: C.dim, parent: E.here() }));
      rrect(-30, 150, 60, 5, 3, { fill: '#55555f' });
    });
  }

  // bedroom({x, floorY, sky, time, sleeper}): bed + nightstand + clock + window, ready to use.
  function bedroom(o = {}) {
    const fy = o.floorY ?? E.H * 0.66, x = o.x ?? 120;
    const fl = floor(fy);
    const win = windowFrame(x + 560, fy - 560, { sky: o.sky || 'night', s: 1.1 });
    const stand = nightstand(x + 590, fy);
    const clock = alarmClock(x + 590, fy - 130, { time: o.time || '6:58' });
    const b = bed(x, fy, { sleeper: o.sleeper, expr: o.expr });
    return { floor: fl, window: win, stand, clock, bed: b, floorY: fy };
  }

  Object.assign(E, { floor, bed, nightstand, alarmClock, windowFrame, lightPool, lamp, table, countertop, glass, mug, bottle, jar, pill, phone, bedroom });
})();
