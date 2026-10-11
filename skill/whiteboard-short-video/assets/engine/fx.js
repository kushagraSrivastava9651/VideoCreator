// Staging helpers: scenes + camera shots, pops, pulses, flying props, counters, confetti.
(() => {
  const { mk, group, text, dyn, board, camTo, ease, lerp, clamp01, rnd, sfx, actorLayer, INK, C, TL } = window.E;

  // ---- scenes -------------------------------------------------------------
  // Each scene is its own blank area of paper, 1080 wide; draw inside it with y from ~200 to ~1700.
  // scene(t0, t1, { x, y, z }, fn): the camera whips to the opening framing just before t0.
  const GAP = 2600;
  let sceneY = 0, count = 0;
  function scene(t0, t1, view, fn) {
    const y0 = count * GAP, first = count === 0;
    count++;
    sceneY = y0;
    if (first) camTo(0, 0, view.x, y0 + view.y, view.z || 1.1);
    else { camTo(t0 - 0.42, t0 - 0.06, view.x, y0 + view.y, view.z || 1.1); sfx('whoosh', t0 - 0.42); }
    board(y0, first ? -1 : t0 - 0.6, t1 >= TL.duration - 0.5 ? 1e9 : t1 + 0.7, fn);
  }
  // shot(t0, t1, x, y, zoom): glide the camera inside the current scene. Call shots in time order.
  // zoom 1 shows the full 1080-wide scene; 1.4 shows a 770-wide window centred on (x, y).
  const shot = (t0, t1, x, y, z) => camTo(t0, t1, x, sceneY + y, z);
  // frame(t0, t1, [left, top, right, bottom]): glide so that box fills the screen (with a margin).
  // Easier than picking a zoom by hand — list the things that must stay visible and frame their bounding box.
  const frame = (t0, t1, [l, tp, r, b], o = {}) => {
    const pad = o.pad ?? 70;
    const z = Math.max(o.minZoom ?? 1, Math.min(o.maxZoom ?? 1.6, 1080 / (r - l + 2 * pad), 1920 / (b - tp + 2 * pad)));
    return camTo(t0, t1, (l + r) / 2, sceneY + (tp + b) / 2, z);
  };

  // ---- entrances & emphasis ----------------------------------------------
  // things that land rather than get drawn: scale-in with a small overshoot (from > 1 = slam down)
  const pop = (g, cx, cy, t, dur = 0.22, from = 0.3) => {
    dyn((tt) => {
      const u = clamp01((tt - t) / dur);
      g.style.opacity = u <= 0 ? 0 : Math.min(1, u * 3);
      const k = from > 1 ? lerp(from, 1, ease.out(u)) : lerp(from, 1, ease.back(u));
      g.setAttribute('transform', `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`);
    });
    return g;
  };
  const popText = (str, x, y, o, t, snd = 'pop') => {
    const g = group({}, () => text(str, x, y, { ...o, t: t - 0.02, dur: 0.01, noPencil: true }));
    pop(g, x, y - (o.size || 48) * 0.35, t);
    if (snd) sfx(snd, t);
    return g;
  };
  // quick "look here" pulse on a group already on the page; t may be a list of times
  const pulse = (g, cx, cy, t, amt = 0.12, dur = 0.36) => {
    dyn((tt) => {
      let k = 1;
      for (const t0 of [].concat(t)) { const u = (tt - t0) / dur; if (u > 0 && u < 1) k = 1 + amt * Math.sin(Math.PI * u); }
      g.setAttribute('transform', `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`);
    });
    return g;
  };
  const fadeOut = (g, t, dur = 0.35) => { dyn((tt) => { g.style.opacity = 1 - clamp01((tt - t) / dur); }); return g; };
  const dashD = (x1, y1, x2, y2, dash = 16, gap = 12) => {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    let d = '';
    for (let s = 0; s < L; s += dash + gap) {
      const e = Math.min(L, s + dash);
      d += `M ${(x1 + ux * s).toFixed(1)},${(y1 + uy * s).toFixed(1)} L ${(x1 + ux * e).toFixed(1)},${(y1 + uy * e).toFixed(1)} `;
    }
    return d;
  };

  // number that counts up/down on the page: counter(x, y, { from, to, t, dur, size, color, fmt })
  function counter(x, y, o) {
    const fmt = o.fmt || ((v) => String(Math.round(v)));
    let el;
    const g = group({}, (gg) => {
      el = mk('text', { x, y, 'font-family': 'Kalam', 'font-weight': 700, 'font-size': o.size || 90, 'text-anchor': o.anchor || 'middle', fill: o.color || INK }, gg);
    });
    dyn((tt) => {
      const u = clamp01((tt - o.t) / (o.dur || 0.8));
      el.textContent = fmt(lerp(o.from, o.to, ease.out(u)));
    });
    pop(g, x, y - (o.size || 90) * 0.35, o.t - 0.05);
    for (let i = 0; i < 5; i++) sfx('tick', o.t + (o.dur || 0.8) * i / 5, { pitch: i, gain: 0.7 });
    return g;
  }

  // ---- props that move (live in the character layer, on top of the drawing) ------------
  const TOKENS = {
    cash(g) {
      for (let i = 2; i >= 0; i--) {
        const y = -28 - i * 30, x = [-60, -52, -64][i];
        mk('rect', { x, y, width: 120, height: 28, rx: 4, fill: i === 2 ? C.greenL : '#4ADE80', stroke: INK, 'stroke-width': 3.6 }, g);
        mk('rect', { x: x + 48, y, width: 24, height: 28, fill: C.yellowL, stroke: INK, 'stroke-width': 3 }, g);
      }
    },
    coin(g, o) {
      mk('circle', { cy: -34, r: 34, fill: C.yellow, stroke: INK, 'stroke-width': 3.6 }, g);
      mk('text', { y: -18, 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 44, 'text-anchor': 'middle', fill: C.orangeD }, g).textContent = o.sym || '₹';
    },
    doc(g) {
      mk('path', { d: 'M -34,-92 L 16,-92 L 34,-74 L 34,0 L -34,0 Z', fill: '#FFFBEB', stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round' }, g);
      mk('path', { d: 'M -20,-62 L 20,-62 M -20,-44 L 20,-44 M -20,-26 L 8,-26', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.6 }, g);
    },
    box(g, o) { mk('rect', { x: -44, y: -80, width: 88, height: 80, rx: 8, fill: o.color || C.blue, stroke: INK, 'stroke-width': 3.6 }, g); },
    ball(g, o) { mk('circle', { cy: -30, r: 30, fill: o.color || C.orange, stroke: INK, 'stroke-width': 3.6 }, g); },
    stamp(g) {
      mk('path', { d: 'M -9,-56 C -16,-56 -16,-30 -9,-26 L -9,-12 L -26,-12 L -26,8 L 26,8 L 26,-12 L 9,-12 L 9,-26 C 16,-30 16,-56 9,-56 Z', fill: '#B45309', stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round' }, g);
      mk('rect', { x: -28, y: 6, width: 56, height: 9, fill: '#16A34A', stroke: INK, 'stroke-width': 3 }, g);
    },
  };
  // token('cash') → a small solid prop (origin = bottom centre). Move it with carry() / fly(), or put it in a hand:
  // token('stamp', {}, me.prop('L')).
  function token(kind, o = {}, parent) {
    if (!TOKENS[kind]) throw new Error(`unknown token "${kind}" — have: ${Object.keys(TOKENS).join(', ')}`);
    const g = mk('g', {}, parent || actorLayer());
    TOKENS[kind](g, o);
    return g;
  }
  // carry + throw in one: the prop appears in the actor's hand at tHold (pop), leaves at tThrow and lands on `to` at tLand.
  // o: { side: 'R', arc: 160, scale: [inHand, landed], spin: degrees, vanish: true → disappears on landing }
  function toss(g, actorH, to, tHold, tThrow, tLand, o = {}) {
    const side = o.side || 'R', [s0, s1] = o.scale || [0.9, 1.3];
    dyn((t) => {
      g.style.display = t >= tHold && !(o.vanish && t >= tLand) ? '' : 'none';
      const hp = actorH.handAt(side, Math.min(t, tThrow)), u = clamp01((t - tThrow) / (tLand - tThrow)), e = u * u * (3 - 2 * u);
      const x = lerp(hp[0], to[0], e), y = lerp(hp[1] + 4, to[1], e) - (o.arc ?? 160) * Math.sin(Math.PI * u);
      const sq = t > tLand ? 1 + 0.18 * Math.exp(-(t - tLand) * 9) * Math.cos((t - tLand) * 30) : 1;
      const k = lerp(s0, s1, e) * (0.4 + 0.6 * ease.back(clamp01((t - tHold) / 0.18)));
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((o.spin || 0) * u).toFixed(1)}) scale(${(k * sq).toFixed(3)} ${(k / sq).toFixed(3)})`);
    });
    sfx('pop', tHold); sfx('whoosh', tThrow, { gain: 0.5 }); sfx('thud', tLand, { gain: 0.9 });
    return g;
  }
  // squash-and-settle for something that just got hit / landed in (pivot = its base point)
  const squash = (g, px, py, t, amt = 0.16) => {
    dyn((tt) => {
      const dt = tt - t, q = dt > 0 ? amt * Math.exp(-dt * 8) * Math.cos(dt * 26) : 0;
      g.setAttribute('transform', `translate(${px} ${py}) scale(${(1 + q).toFixed(3)} ${(1 - q).toFixed(3)}) translate(${-px} ${-py})`);
    });
    return g;
  };

  const CONF = [C.blue, C.purple, C.green, C.orange, C.yellow];
  // short burst of paper confetti + a little fanfare — for the payoff moment, not every beat
  function confetti(cx, cy, t, n = 26, power = 1) {
    const layer = mk('g', {}, actorLayer());
    const bits = Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 2.6, v = (420 + 520 * rnd()) * power;
      const e = rnd() < 0.5
        ? mk('rect', { x: -9, y: -5, width: 18, height: 10, rx: 2, fill: CONF[i % 5] }, layer)
        : mk('circle', { r: 6.5, fill: CONF[i % 5] }, layer);
      return { e, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: (rnd() - 0.5) * 900, ph: rnd() * 6 };
    });
    dyn((tt) => {
      const dt = tt - t;
      layer.style.display = dt > 0 && dt < 1.7 ? '' : 'none';
      if (dt <= 0 || dt >= 1.7) return;
      for (const b of bits) {
        const drag = (1 - Math.exp(-2.2 * dt)) / 2.2;
        b.e.setAttribute('transform', `translate(${(cx + b.vx * drag + 22 * Math.sin(dt * 5 + b.ph)).toFixed(1)} ${(cy + b.vy * drag + 620 * dt * dt).toFixed(1)}) rotate(${(b.spin * dt).toFixed(0)})`);
        b.e.setAttribute('opacity', clamp01((1.7 - dt) / 0.5));
      }
    });
    sfx('tada', t, { gain: 0.9 * power });
  }

  // storyboard(() => { …scenes… }): wraps a scenes.js — waits for the handwriting font, builds, reports errors
  function storyboard(fn) {
    (async () => {
      await Promise.all([document.fonts.load('700 40px Kalam'), document.fonts.load('400 40px Kalam')]);
      await fn();
      if (!count) throw new Error('storyboard has no scene() — nothing to show');
      window.E.finalize();
      window.READY = true;
    })().catch((e) => { window.ERR = String((e && e.stack) || e); });
  }

  window.FX = { storyboard, scene, shot, frame, pop, popText, pulse, fadeOut, dashD, counter, token, toss, squash, confetti };
})();
