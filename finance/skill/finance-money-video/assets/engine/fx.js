// Effects: particles that travel along paths (water in, waste out), fog, breath, sparkles,
// glowing charts, callout labels, gauges, ticks and crosses.
(() => {
  const { mk, node, path, circle, ellipse, rect, rrect, text, C, lerp, clamp01, ease, dyn, glow, halo, grad, rgrad, into, hash, blurF, drawOn, sfx } = E;
  let fid = 0;

  // flow(d, t0, t1, {color, rate, speed, size, spread, shape, glow, parent}):
  // a stream of particles along an SVG path (in the current group's coordinates).
  // rate = particles per second, speed = units per second. Particles already on the way finish their trip after t1.
  // shape: 'dot' | 'drop' | 'speck' | 'coin' | 'note'  (money in = coins / notes, money out = red specks or coins)
  function flow(d, t0, t1, o = {}) {
    const g = mk('g', { filter: o.glow === false ? null : halo(o.glowColor || o.color || C.blue, o.gs || 5, 1) }, o.parent || E.here());
    const meas = mk('path', { d, fill: 'none', stroke: 'none' }, g);
    const L = meas.getTotalLength();
    const rate = o.rate ?? 10, speed = o.speed ?? 260, size = o.size ?? 8, spread = o.spread ?? 6;
    const travel = L / speed, pool = Math.ceil(travel * rate) + 2;
    const els = [];
    for (let i = 0; i < pool; i++) {
      let e;
      if (o.shape === 'drop') e = mk('path', { d: `M 0,${-size * 1.6} C ${size * 0.9},${-size * 0.4} ${size},${size * 0.9} 0,${size} C ${-size},${size * 0.9} ${-size * 0.9},${-size * 0.4} 0,${-size * 1.6} Z`, fill: o.color || C.blue }, g);
      else if (o.shape === 'coin') { e = mk('g', {}, g); mk('circle', { r: size * 1.2, fill: C.gold || '#F5C542', stroke: C.goldD || '#B8860B', 'stroke-width': size * 0.25 }, e); mk('text', { y: size * 0.45, 'text-anchor': 'middle', 'font-family': (E.FONT ? E.FONT.face : 'Kalam'), 'font-weight': 700, 'font-size': size * 1.3, fill: C.goldD || '#B8860B' }, e).textContent = '₹'; }
      else if (o.shape === 'note') { e = mk('g', {}, g); mk('rect', { x: -size * 1.8, y: -size, width: size * 3.6, height: size * 2, rx: size * 0.25, fill: o.color || C.cash || '#6CCB7A', stroke: C.cashD || '#2F7D45', 'stroke-width': size * 0.2 }, e); mk('circle', { r: size * 0.5, fill: 'none', stroke: C.cashD || '#2F7D45', 'stroke-width': size * 0.18 }, e); }
      else if (o.shape === 'speck') e = mk('path', { d: `M ${-size},0 L ${-size * 0.3},${-size * 0.8} L ${size * 0.8},${-size * 0.5} L ${size},${size * 0.4} L 0,${size} Z`, fill: o.color || C.waste }, g);
      else e = mk('circle', { r: size, fill: o.color || C.blue }, g);
      e.style.display = 'none';
      els.push(e);
    }
    dyn((t) => {
      for (const e of els) e.style.display = 'none';
      if (t < t0 || t > t1 + travel) return;
      const jLo = Math.max(0, Math.ceil((t - t0 - travel) * rate)), jHi = Math.floor((Math.min(t, t1) - t0) * rate);
      for (let j = jLo; j <= jHi; j++) {
        const age = t - (t0 + j / rate), s = age * speed * (0.85 + 0.3 * hash(j * 1.3));
        if (s < 0 || s > L) continue;
        const e = els[j % pool];
        const p = meas.getPointAtLength(s), q = meas.getPointAtLength(Math.min(L, s + 1));
        const ang = Math.atan2(q.y - p.y, q.x - p.x), off = (hash(j * 2.7) - 0.5) * 2 * spread;
        const x = p.x - Math.sin(ang) * off, y = p.y + Math.cos(ang) * off;
        const fade = Math.min(1, s / (L * 0.08 + 1e-3), (L - s) / (L * 0.08 + 1e-3));
        e.style.display = '';
        e.setAttribute('opacity', (fade * (o.o ?? 1)).toFixed(3));
        if (o.shape) e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${o.shape === 'drop' ? (ang * 180 / Math.PI - 90).toFixed(1) : o.shape === 'coin' ? 0 : o.shape === 'note' ? ((j * 37) % 40 - 20 + 10 * Math.sin(t * 3 + j)).toFixed(1) : (j * 47 + t * 90) % 360})`);
        else { e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); }
      }
    });
    return g;
  }

  // fog(x, y, w, h, t0, t1, {color, n, o}): grey haze drifting over an area (brain fog, tiredness)
  function fog(x, y, w, h, t0, t1, o = {}) {
    const N = o.n || 14, puffs = [];
    const g = mk('g', { filter: blurF(o.blur ?? 16) }, o.parent || E.here());
    for (let i = 0; i < N; i++) puffs.push({ e: circle(0, 0, (0.18 + 0.14 * hash(i + 2)) * Math.min(w, h) + 20, { fill: o.color || C.fog, parent: g }), i });
    dyn((t) => {
      const a = Math.min(clamp01((t - t0) / (o.fadeIn ?? 0.8)), clamp01((t1 - t) / (o.fadeOut ?? 0.8)));
      g.style.display = a > 0 ? '' : 'none';
      if (a <= 0) return;
      for (const p of puffs) {
        const k = p.i, px = x + (hash(k * 3.3) - 0.5) * w + 30 * Math.sin(t * 0.4 + k), py = y + (hash(k * 5.1) - 0.5) * h + 18 * Math.cos(t * 0.33 + k * 2);
        p.e.setAttribute('cx', px.toFixed(1)); p.e.setAttribute('cy', py.toFixed(1));
        p.e.setAttribute('opacity', (a * (o.o ?? 0.42) * (0.6 + 0.4 * Math.sin(t * 0.7 + k))).toFixed(3));
      }
    });
    return g;
  }

  // breath(x, y, t0, t1, {dir, color}): little vapour puffs leaving the mouth with tiny water drops in them
  function breath(x, y, t0, t1, o = {}) {
    const dirx = o.dir ?? 1, per = o.every ?? 1.4, N = Math.ceil((t1 - t0) / per) + 1;
    const g = mk('g', {}, o.parent || E.here());
    const items = [];
    for (let i = 0; i < N; i++) {
      const pg = mk('g', { filter: blurF(5) }, g);
      for (let k = 0; k < 4; k++) circle(k * 16 * dirx, -k * 6, 13 - k * 2, { fill: '#cfd6e0', o: 0.5, parent: pg });
      const dg = mk('g', {}, g);
      for (let k = 0; k < 3; k++) circle(10 * dirx + k * 18 * dirx, -14 + (k % 2) * 16, 5, { fill: C.blueL, glow: C.blue, gs: 4, parent: dg });
      items.push({ pg, dg, ts: t0 + i * per });
    }
    dyn((t) => {
      for (const it of items) {
        const u = (t - it.ts) / 1.3;
        const on = u >= 0 && u <= 1 && it.ts <= t1;
        it.pg.style.display = it.dg.style.display = on ? '' : 'none';
        if (!on) continue;
        const tx = x + dirx * 120 * ease.out(u), ty = y - 60 * u;
        const a = Math.sin(Math.PI * u).toFixed(3);
        it.pg.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${(0.6 + 0.8 * u).toFixed(2)})`); it.pg.setAttribute('opacity', a);
        it.dg.setAttribute('transform', `translate(${(tx + dirx * 30 * u).toFixed(1)} ${(ty - 20 * u).toFixed(1)})`); it.dg.setAttribute('opacity', a);
      }
    });
    return g;
  }

  // sweat(x, y, t0, t1): drops sliding off (water lost through the skin)
  function sweat(x, y, t0, t1, o = {}) {
    const g = mk('g', {}, o.parent || E.here());
    const drops = [0, 1, 2].map((i) => ({ e: path('M 0,-14 C 8,-3 9,7 0,10 C -9,7 -8,-3 0,-14 Z', { fill: C.blueL, glow: C.blue, gs: 5, parent: g }), i }));
    dyn((t) => {
      for (const d of drops) {
        const per = 1.1, u = ((t - t0 - d.i * 0.37) % per) / per;
        const on = t >= t0 + d.i * 0.37 && t <= t1;
        d.e.style.display = on ? '' : 'none';
        if (!on) continue;
        d.e.setAttribute('transform', `translate(${(x + (d.i - 1) * 26 * (o.spread ?? 1)).toFixed(1)} ${(y + 70 * ease.in(u)).toFixed(1)})`);
        d.e.setAttribute('opacity', Math.sin(Math.PI * u).toFixed(3));
      }
    });
    return g;
  }

  // zzz(x, y, t0, t1): sleeping letters floating up
  function zzz(x, y, t0, t1, o = {}) {
    const g = mk('g', {}, o.parent || E.here());
    const zs = [0, 1, 2].map((i) => { const e = mk('text', { 'font-family': (E.FONT ? E.FONT.face : 'Kalam'), 'font-weight': 700, 'font-size': 34 + i * 10, fill: C.dim, 'text-anchor': 'middle' }, g); e.textContent = 'z'; return e; });
    dyn((t) => zs.forEach((e, i) => {
      const u = ((t - t0) / 2.2 + i / 3) % 1, on = t >= t0 && t <= t1;
      e.style.display = on ? '' : 'none';
      e.setAttribute('x', (x + 40 * u + 10 * Math.sin(u * 6)).toFixed(1)); e.setAttribute('y', (y - 110 * u).toFixed(1));
      e.setAttribute('opacity', Math.sin(Math.PI * u).toFixed(3));
    }));
    return g;
  }

  // burst(x, y, t, {color, n, r}): sparkle burst (a good thing happening)
  function burst(x, y, t, o = {}) {
    const N = o.n || 10, R = o.r || 120, g = mk('g', { filter: glow(4) }, o.parent || E.here());
    const els = Array.from({ length: N }, (_, i) => path('M 0,-10 L 3,-3 L 10,0 L 3,3 L 0,10 L -3,3 L -10,0 L -3,-3 Z', { fill: o.color || C.amber, parent: g }));
    dyn((tt) => {
      const u = (tt - t) / (o.dur || 0.7);
      g.style.display = u >= 0 && u <= 1 ? '' : 'none';
      if (u < 0 || u > 1) return;
      els.forEach((e, i) => {
        const a = i / N * Math.PI * 2 + hash(i) * 0.5, d = R * ease.out(u) * (0.7 + 0.5 * hash(i + 4));
        e.setAttribute('transform', `translate(${(x + Math.cos(a) * d).toFixed(1)} ${(y + Math.sin(a) * d).toFixed(1)}) scale(${(1.3 * (1 - u) + 0.2).toFixed(2)})`);
      });
      g.setAttribute('opacity', (1 - ease.in(u)).toFixed(3));
    });
    if (o.sound !== false) sfx(o.sfx || 'sparkle', t);
    return g;
  }

  // ring(x, y, t, {color, r, w}): an expanding pulse ring (alarm, heartbeat, "look here")
  function ring(x, y, t, o = {}) {
    const e = circle(x, y, 10, { stroke: o.color || C.red, w: o.w || 6, glow: o.color || C.red, gs: 6, parent: o.parent });
    dyn((tt) => {
      const u = (tt - t) / (o.dur || 0.8);
      e.style.display = u >= 0 && u <= 1 ? '' : 'none';
      e.setAttribute('r', (10 + (o.r || 160) * ease.out(clamp01(u))).toFixed(1));
      e.setAttribute('opacity', (1 - clamp01(u)).toFixed(3));
    });
    return e;
  }

  // arrow(d, t, {color, w, dur, head}): a path that draws itself, with an arrowhead at the end
  function arrow(d, t, o = {}) {
    const g = mk('g', {}, o.parent || E.here());
    const col = o.color || C.text, dur = o.dur || 0.45;
    const p = path(d, { stroke: col, w: o.w || 6, glow: o.glow, parent: g });
    drawOn(p, t, dur);
    const L = p.getTotalLength(), a = p.getPointAtLength(L), b = p.getPointAtLength(Math.max(0, L - 2));
    const ang = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI, hs = o.head || 22;
    const head = node(a.x, a.y, { r: ang, parent: g }, () => path(`M ${-hs},${-hs * 0.7} L 0,0 L ${-hs},${hs * 0.7}`, { stroke: col, w: o.w || 6 }));
    head.show(t + dur * 0.9, 'cut');
    if (o.hide != null) { head.hide(o.hide, 'fade'); dyn((tt) => { g.style.display = tt < o.hide + 0.25 ? '' : 'none'; g.setAttribute('opacity', clamp01((o.hide + 0.25 - tt) / 0.25).toFixed(2)); }); }
    return g;
  }

  // label(str, x, y, t, {to:[x,y], color, size, t1}): a callout — dot on the target, leader line, text
  function label(str, x, y, t, o = {}) {
    const col = o.color || C.text;
    const n = node(0, 0, { parent: o.parent }, () => {
      if (o.to) {
        circle(o.to[0], o.to[1], o.dot ?? 9, { fill: col, glow: col, gs: 6 });
        drawOn(path(`M ${o.to[0]},${o.to[1]} L ${x},${y + (o.lineDy ?? 0)}`, { stroke: col, w: o.lw || 3, o: 0.85 }), t, 0.3);
      }
      text(str, x + (o.dx ?? 0), y + (o.dy ?? -30), { size: o.size || 44, color: col, anchor: o.anchor || 'middle', glow: o.glow, weight: o.weight }).show(t + 0.15, 'pop');
    });
    n.show(t, 'cut');
    if (o.t1 != null) n.hide(o.t1, 'fade', 0.2);
    return n;
  }

  // cross(x, y, size, t, {color}) and check(x, y, size, t) — drawn marks
  function cross(x, y, size, t, o = {}) {
    const col = o.color || C.red;
    const g = mk('g', { filter: halo(col, 6, 1) }, o.parent || E.here());
    drawOn(path(`M ${x - size},${y - size} L ${x + size},${y + size}`, { stroke: col, w: o.w || 14, parent: g }), t, 0.14);
    drawOn(path(`M ${x + size},${y - size} L ${x - size},${y + size}`, { stroke: col, w: o.w || 14, parent: g }), t + 0.12, 0.14);
    if (o.sound !== false) sfx('thud', t);
    return g;
  }
  function check(x, y, size, t, o = {}) {
    const col = o.color || C.green;
    const g = mk('g', { filter: halo(col, 6, 1) }, o.parent || E.here());
    drawOn(path(`M ${x - size},${y} L ${x - size * 0.3},${y + size * 0.7} L ${x + size},${y - size * 0.8}`, { stroke: col, w: o.w || 14, parent: g }), t, 0.25);
    if (o.sound !== false) sfx('ding', t);
    return g;
  }

  // gauge(x, y, {s, level, label}): a water-drop tank that empties / fills. .level(t, v, dur)
  function gauge(x, y, o = {}) {
    const keys = [{ t: -1, v: o.level ?? 1, d: 0 }];
    let water, pct;
    const full = grad('#6FD3FF', '#1C6FB3'), low = grad('#E8A44A', '#B4532A');
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, (g) => {
      const id = 'gauge' + fid++;
      const drop = 'M 0,-150 C 40,-90 100,-30 100,30 C 100,90 55,130 0,130 C -55,130 -100,90 -100,30 C -100,-30 -40,-90 0,-150 Z';
      mk('path', { d: drop }, mk('clipPath', { id }, E.defs));
      path(drop, { fill: 'rgba(80,160,220,0.08)' });
      water = rect(-110, 0, 220, 300, { fill: full, parent: mk('g', { 'clip-path': `url(#${id})` }, g) });
      path(drop, { stroke: '#BFE8FF', w: 5, glow: C.blue, gs: 8 });
      if (o.pct !== false) pct = mk('text', { x: 0, y: 50, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': (E.FONT ? E.FONT.face : 'Kalam'), 'font-weight': 700, 'font-size': 64, fill: '#FFFFFF' }, g);
      if (o.label) text(o.label, 0, 190, { size: 42, color: C.text });
    });
    dyn((t) => {
      let v = keys[0].v;
      for (const k of keys) { if (t < k.t) break; v = lerp(v, k.v, k.d ? ease.io(clamp01((t - k.t) / k.d)) : 1); }
      water.setAttribute('y', (130 - 280 * v + 4 * Math.sin(t * 3)).toFixed(1));
      water.setAttribute('fill', v < 0.4 ? low : full);
      if (pct) pct.textContent = Math.round(v * 100) + '%';
    });
    n.level = (t, v, d = 1) => { keys.push({ t, v, d }); keys.sort((a, b) => a.t - b.t); return n; };
    return n;
  }

  // counter(x, y, from, to, t0, t1, {fmt, size, color}): a number that counts
  function counter(x, y, from, to, t0, t1, o = {}) {
    const n = text(o.fmt ? o.fmt(from) : String(from), x, y, { size: o.size || 120, color: o.color || C.text, glow: o.glow, parent: o.parent });
    dyn((t) => { const v = lerp(from, to, ease.out(clamp01((t - t0) / Math.max(1e-3, t1 - t0)))); const s = o.fmt ? o.fmt(v) : String(Math.round(v)); if (n.el.textContent !== s) n.el.textContent = s; });
    return n;
  }

  // lineChart(x, y, w, h, pts, t0, dur, {color, xLabels, peak}): a glowing curve that draws on with a bright head
  // pts are [0..1, 0..1] (x across, y up). Axes are thin and quiet, like the reference style.
  function lineChart(x, y, w, h, pts, t0, dur, o = {}) {
    const col = o.color || C.amber;
    return node(x, y, { parent: o.parent }, () => {
      path(`M 0,${-h} L 0,0 L ${w},0`, { stroke: '#4a4a55', w: 3 });
      (o.xLabels || []).forEach(([u, s]) => text(s, u * w, 40, { size: o.lsize || 34, weight: 400, color: C.dim }));
      const P = pts.map(([u, v]) => [u * w, -v * h]);
      let d = `M ${P[0][0]},${P[0][1]}`;
      for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], mx = (x0 + x1) / 2; d += ` C ${mx},${y0} ${mx},${y1} ${x1},${y1}`; }
      const line = path(d, { stroke: col, w: 6, glow: col, gs: 8 });
      drawOn(line, t0, dur, 'lin');
      const L = line.getTotalLength();
      const head = circle(0, 0, 11, { fill: '#fff', glow: col, gs: 12 });
      dyn((t) => {
        const u = clamp01((t - t0) / dur);
        head.style.display = t >= t0 ? '' : 'none';
        const p = line.getPointAtLength(L * u);
        head.setAttribute('cx', p.x.toFixed(1)); head.setAttribute('cy', p.y.toFixed(1));
      });
      if (o.peak) { const [u, v, s] = o.peak; text(s, u * w, -v * h - 44, { size: 32, color: col }).show(t0 + dur * u, 'pop'); }
    });
  }

  // spotlight(x, y, r, t0, t1, {color, o}): a soft pool of light that fades in on something
  function spotlight(x, y, r, t0, t1, o = {}) {
    return node(x, y, { parent: o.parent }, () => circle(0, 0, r, { fill: rgrad(o.color || C.amber, o.color || C.amber, o.o ?? 0.35, 0) }))
      .show(t0, 'fade', 0.5).hide(t1, 'fade', 0.4);
  }

  // edgeGlow(t0, t1, {color}): screen-edge colour wash in the HUD (red = danger, blue = relief)
  function edgeGlow(t0, t1, o = {}) {
    const col = o.color || C.red;
    return E.onHud(() => node(0, 0, () => {
      const id = 'eg' + fid++;
      const g = mk('radialGradient', { id, cx: '50%', cy: '50%', r: '72%' }, E.defs);
      mk('stop', { offset: 0.55, 'stop-color': col, 'stop-opacity': 0 }, g); mk('stop', { offset: 1, 'stop-color': col, 'stop-opacity': o.o ?? 0.45 }, g);
      rect(0, 0, E.W, E.H, { fill: `url(#${id})` });
    }).show(t0, 'fade', 0.4).hide(t1, 'fade', 0.4));
  }


  // subscribeCard(x, y, t0, tTap, {channel, line, color, avatar}): the YouTube-style subscribe end card. Channel avatar +
  // name + one line, a red SUBSCRIBE button; at tTap a finger taps it, it flips to grey SUBSCRIBED and the bell rings.
  // Put it inside the safe area (Shorts: y 300–1300, x ≤ 900). Pair it with the spoken CTA ("Subscribe to …").
  function subscribeCard(x, y, t0, tTap, o = {}) {
    const red = '#FF0000', col = o.color || C.amber;
    const g = node(x, y, {}, () => {
      // channel row: avatar, name, line
      node(0, -230, {}, () => {
        circle(0, 0, 78, { fill: grad(o.avatarFrom || '#FFD45E', o.avatarTo || '#C9921E', 135), stroke: '#fff', w: 5, glow: col, gs: 8 });
        text(o.avatar || '₹', 0, 26, { size: 84, color: '#2a1a00', weight: 800 });
      }).show(t0, 'pop', 0.18);
      text(o.channel || 'DhanHelp', 0, -96, { size: 74, color: col, weight: 700 }).show(t0 + 0.08, 'pop', 0.16);
      if (o.line) text(o.line, 0, -30, { size: 42, weight: 400, color: C.dim }).show(t0 + 0.16, 'pop', 0.16);
      // red SUBSCRIBE → grey SUBSCRIBED + bell
      const btn = node(0, 90, {}, () => {
        rrect(-230, -62, 460, 124, 62, { fill: red, glow: red, gs: 12 });
        text('SUBSCRIBE', 0, 16, { size: 60, color: '#ffffff', weight: 800 });
      }).show(t0 + 0.2, 'pop', 0.2).hide(tTap, 'cut');
      btn.pulse(t0 + 0.5, tTap - 0.05, 0.05, 1.6);
      node(-50, 90, {}, () => {
        rrect(-180, -62, 360, 124, 62, { fill: '#3a3a44', stroke: '#5a5a66', w: 3 });
        text('SUBSCRIBED', 0, 16, { size: 52, color: '#D8D8DE', weight: 800 });
      }).show(tTap, 'pop', 0.14);
      node(200, 90, {}, () => {
        circle(0, 0, 60, { fill: '#3a3a44', stroke: '#5a5a66', w: 3 });
        path('M -22,14 C -22,-22 -14,-32 0,-32 C 14,-32 22,-22 22,14 L 30,22 L -30,22 Z', { fill: '#FFFFFF' });
        circle(0, 30, 7, { fill: '#FFFFFF' });
        path('M 36,-30 C 46,-22 50,-10 50,2', { stroke: col, w: 5 });
        path('M -36,-30 C -46,-22 -50,-10 -50,2', { stroke: col, w: 5 });
      }).show(tTap + 0.12, 'pop', 0.16).pulse(tTap + 0.2, tTap + 1.4, 0.12, 4);
      // the finger: slides in, taps, slides away
      const f = node(160, 330, { o: 1 }, () => {
        const sk = { fill: grad(C.cream, C.creamD, 0), stroke: C.creamS, w: 3 };
        // a 👆 hand: the index finger rises from the thumb side, the other three fingers curl on the far side
        rrect(-30, 64, 92, 104, 36, sk);                                   // palm
        [[44, 72], [52, 100], [54, 128]].forEach(([fx, fy]) => rrect(fx - 8, fy - 15, 38, 30, 15, sk)); // curled fingers
        ellipse(-36, 112, 15, 32, { ...sk });                               // thumb
        rrect(-16, -6, 30, 98, 15, sk);                                     // index finger (thumb side), tip at the top
        ellipse(-1, 6, 9, 6, { fill: '#F4EEE0', o: 0.8 });                  // nail
      });
      f.show(tTap - 0.55, 'fade', 0.15).to(tTap - 0.5, { x: 20, y: 110 }, 0.4, 'out').to(tTap, { x: 40, y: 150 }, 0.3, 'out').hide(tTap + 0.45, 'fade', 0.2);
    });
    ring(x, y + 90, tTap, { color: '#ffffff', r: 260, w: 5 });
    sfx('click', tTap); sfx('bell', tTap + 0.15, { gain: 0.6 });
    return g;
  }

  Object.assign(E, { flow, fog, breath, sweat, zzz, burst, ring, arrow, label, cross, check, gauge, counter, lineChart, spotlight, edgeGlow, subscribeCard });
})();
