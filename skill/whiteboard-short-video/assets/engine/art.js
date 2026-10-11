// Path helpers, a few hand-drawn props, and the artwork the character rigs are built from.
(() => {
  const { group, stroke, hatch, paint, grad, rnd, C } = window.E;

  // ---- path helpers ------------------------------------------------------
  const circ = (cx, cy, r) => `M ${cx - r},${cy} a ${r},${r} 0 1,1 ${2 * r},0 a ${r},${r} 0 1,1 ${-2 * r},0`;
  const rr = (x, y, w, h, r) => `M ${x + r},${y} L ${x + w - r},${y} Q ${x + w},${y} ${x + w},${y + r} L ${x + w},${y + h - r} Q ${x + w},${y + h} ${x + w - r},${y + h} L ${x + r},${y + h} Q ${x},${y + h} ${x},${y + h - r} L ${x},${y + r} Q ${x},${y} ${x + r},${y} Z`;
  // loose hand-drawn loop that overshoots its start, for circling things
  function loop(cx, cy, rx, ry, turns = 1.12, start = -200) {
    let d = '';
    const n = Math.round(44 * turns);
    for (let i = 0; i <= n; i++) {
      const a = (start + (360 * turns * i) / n) * Math.PI / 180;
      const k = 1 + 0.035 * Math.sin(i * 0.9) + 0.03 * (i / n);
      d += `${i ? 'L' : 'M'} ${(cx + rx * k * Math.cos(a)).toFixed(1)},${(cy + ry * k * Math.sin(a)).toFixed(1)} `;
    }
    return d;
  }
  function arrowD(x1, y1, cx, cy, x2, y2, head = 22) {
    const a = Math.atan2(y2 - cy, x2 - cx);
    const h = (da) => `${(x2 - head * Math.cos(a + da)).toFixed(1)},${(y2 - head * Math.sin(a + da)).toFixed(1)}`;
    return `M ${x1},${y1} Q ${cx},${cy} ${x2},${y2} M ${h(0.5)} L ${x2},${y2} L ${h(-0.5)}`;
  }
  function rays(cx, cy, r1, r2, n, a0 = 0, span = 360) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (a0 + (span * i) / (span === 360 ? n : n - 1)) * Math.PI / 180;
      const k = 0.85 + 0.3 * rnd();
      d += `M ${(cx + r1 * Math.cos(a)).toFixed(1)},${(cy + r1 * Math.sin(a)).toFixed(1)} L ${(cx + r2 * k * Math.cos(a)).toFixed(1)},${(cy + r2 * k * Math.sin(a)).toFixed(1)} `;
    }
    return d;
  }
  function starD(cx, cy, ro, ri, n, rot = -90) {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro * (0.92 + 0.16 * rnd());
      const a = (rot + (180 * i) / n) * Math.PI / 180;
      d += `${i ? 'L' : 'M'} ${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)} `;
    }
    return d + 'Z';
  }

  // ---- characters --------------------------------------------------------
  const ART = {
    customer: {
      eyeX: 24, eyeY: -10, browY: -31, mouthY: 44, hairAngle: -64,
      head: 'M -60,-34 C -64,6 -56,44 -34,64 C -16,80 16,80 34,64 C 56,44 64,6 60,-34',
      ears: 'M -61,-14 C -77,-22 -81,10 -62,14 M 61,-14 C 77,-22 81,10 62,14',
      hair: 'M -61,-30 C -76,-80 -44,-110 -8,-104 C 0,-122 22,-116 20,-104 C 52,-104 72,-78 62,-30 M 62,-30 C 52,-54 34,-64 14,-57 C -4,-67 -30,-59 -40,-49 C -50,-45 -57,-39 -61,-30',
      hairFill: 'M -61,-30 C -76,-80 -44,-110 -8,-104 C 0,-122 22,-116 20,-104 C 52,-104 72,-78 62,-30 C 52,-54 34,-64 14,-57 C -4,-67 -30,-59 -40,-49 C -50,-45 -57,-39 -61,-30 Z',
      face: 'M 3,4 C 9,13 8,21 -3,21',
      body: 'M -20,74 L -22,96 M 20,74 L 22,96 M -46,90 C -40,126 -14,142 0,142 C 14,142 40,126 46,90 M -46,94 C -86,102 -124,122 -134,176 C -139,206 -141,240 -142,270 M 46,94 C 86,102 124,122 134,176 C 139,206 141,240 142,270 M -13,139 L -16,188 M 13,139 L 16,188',
      bust: 'M -20,74 L -22,96 M 20,74 L 22,96 M -46,90 C -40,126 -14,142 0,142 C 14,142 40,126 46,90 M -46,94 C -84,102 -112,118 -122,158 M 46,94 C 84,102 112,118 122,158 M -134,160 L 134,160',
      shade: [],
      skin: '#F9CDA8', hairCol: '#6B4A36',
      skinD: 'M -60,-34 C -64,6 -56,44 -34,64 C -16,80 16,80 34,64 C 56,44 64,6 60,-34 L 56,-76 L -56,-76 Z M -61,-14 C -77,-22 -81,10 -62,14 Z M 61,-14 C 77,-22 81,10 62,14 Z',
      neck: 'M -20,68 L -22,98 L 22,98 L 20,68 Z',
      cloth: (bust) => [
        { d: bust
          ? 'M -46,94 C -84,102 -112,118 -122,158 L 122,158 C 112,118 84,102 46,94 L 46,90 C 40,126 14,142 0,142 C -14,142 -40,126 -46,90 Z'
          : 'M -46,94 C -86,102 -124,122 -134,176 C -139,206 -141,240 -142,270 L 142,270 C 141,240 139,206 134,176 C 124,122 86,102 46,94 L 46,90 C 40,126 14,142 0,142 C -14,142 -40,126 -46,90 Z',
          fill: () => grad('#A78BFA', '#7C3AED') },
        { d: 'M -46,90 C -40,126 -14,142 0,142 C 14,142 40,126 46,90 L 22,96 L -22,96 Z', fill: () => C.purpleD },
      ],
    },
    banker: {
      eyeX: 27, eyeY: -10, browY: -42, mouthY: 53, hairAngle: -40,
      head: 'M -62,-36 C -68,8 -60,48 -36,68 C -16,84 16,84 36,68 C 60,48 68,8 62,-36',
      ears: 'M -63,-14 C -79,-22 -83,10 -64,14 M 63,-14 C 79,-22 83,10 64,14',
      hair: 'M -63,-32 C -76,-82 -40,-108 0,-106 C 40,-108 76,-82 63,-32 M 63,-32 C 58,-58 40,-72 10,-72 C -18,-74 -38,-64 -49,-54 C -55,-47 -60,-40 -63,-32',
      hairFill: 'M -63,-32 C -76,-82 -40,-108 0,-106 C 40,-108 76,-82 63,-32 C 58,-58 40,-72 10,-72 C -18,-74 -38,-64 -49,-54 C -55,-47 -60,-40 -63,-32 Z',
      face: `${circ(-27, -10, 22)} ${circ(27, -10, 22)} M -5,-13 C -2,-17 2,-17 5,-13 M -49,-13 L -62,-17 M 49,-13 L 62,-17 M 3,8 C 10,17 9,25 -3,25 M -25,38 C -15,27 -5,30 0,34 C 5,30 15,27 25,38 C 13,36 6,40 0,38 C -6,40 -13,36 -25,38`,
      body: 'M -22,78 L -24,96 M 22,78 L 24,96 M -26,92 L -9,117 L 0,105 L 9,117 L 26,92 M -8,117 L 8,117 L 6,133 L -6,133 Z M -6,133 L -15,222 L 0,246 L 15,222 L 6,133 M -27,96 C -72,104 -130,118 -142,176 C -148,210 -150,244 -151,270 M 27,96 C 72,104 130,118 142,176 C 148,210 150,244 151,270 M -28,98 L -56,152 L -34,160 L -4,262 M 28,98 L 56,152 L 34,160 L 4,262 M 64,176 L 92,172 L 90,186 L 66,190 Z',
      bust: 'M -22,78 L -24,96 M 22,78 L 24,96 M -26,92 L -9,117 L 0,105 L 9,117 L 26,92 M -27,96 C -72,104 -116,116 -126,158 M 27,96 C 72,104 116,116 126,158 M -138,160 L 138,160',
      shade: [
        { d: 'M -25,38 C -15,27 -5,30 0,34 C 5,30 15,27 25,38 C 13,36 6,40 0,38 C -6,40 -13,36 -25,38 Z', gap: 3.2, o: 0.85, angle: -80, head: true },
        { d: 'M -8,117 L 8,117 L 6,133 L -15,222 L 0,246 L 15,222 L 6,133 Z', gap: 5.5, o: 0.7, angle: -35 },
        { d: 'M -27,96 C -72,104 -130,118 -142,176 C -148,210 -150,244 -151,270 L -4,262 L -34,160 L -56,152 L -28,98 Z', gap: 13, o: 0.38, angle: -58 },
        { d: 'M 27,96 C 72,104 130,118 142,176 C 148,210 150,244 151,270 L 4,262 L 34,160 L 56,152 L 28,98 Z', gap: 13, o: 0.38, angle: -58 },
      ],
      skin: '#F2C29B', hairCol: '#9AA1AE',
      skinD: 'M -62,-36 C -68,8 -60,48 -36,68 C -16,84 16,84 36,68 C 60,48 68,8 62,-36 L 58,-78 L -58,-78 Z M -63,-14 C -79,-22 -83,10 -64,14 Z M 63,-14 C 79,-22 83,10 64,14 Z',
      neck: 'M -22,72 L -24,98 L -9,117 L 0,105 L 9,117 L 24,98 L 22,72 Z',
      cloth: () => [
        { d: 'M -28,98 L -56,152 L -34,160 L -4,262 L 4,262 L 34,160 L 56,152 L 28,98 L 9,117 L 0,105 L -9,117 Z', fill: () => '#fff' },   // shirt
        { d: 'M -27,96 C -72,104 -130,118 -142,176 C -148,210 -150,244 -151,270 L -4,262 L -34,160 L -56,152 L -28,98 Z', fill: () => grad('#60A5FA', '#2563EB') },
        { d: 'M 27,96 C 72,104 130,118 142,176 C 148,210 150,244 151,270 L 4,262 L 34,160 L 56,152 L 28,98 Z', fill: () => grad('#60A5FA', '#2563EB') },
        { d: 'M -8,117 L 8,117 L 6,133 L 15,222 L 0,246 L -15,222 L -6,133 Z', fill: () => C.orange },
        { d: 'M 64,176 L 92,172 L 90,186 L 66,190 Z', fill: () => C.yellow },
      ],
    },
  };

  function mouthD(my, open, smile, oh) {
    const m = Math.max(open * 0.8, oh);
    const w = 19 - 6 * oh - 2 * open + 5 * Math.max(0, smile) * (1 - oh);
    if (m < 0.08) return { d: `M ${-w - 2},${my - smile * 5} Q 0,${my + smile * 15} ${w + 2},${my - smile * 5}`, open: false };
    const h = 4 + 17 * m, top = my - 1 - smile * 3;
    return { d: `M ${-w},${top} Q 0,${top - 2 - oh * 9} ${w},${top} Q ${w * 0.9},${top + h * 1.3} 0,${top + h} Q ${-w * 0.9},${top + h * 1.3} ${-w},${top} Z`, open: true };
  }

  // ---- props -------------------------------------------------------------
  // each: (x, y) anchor, s scale, t start, dur total draw time
  function local(x, y, s, fn, rot = 0) {
    return group({ transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` }, fn);
  }

  // stack of banded note bundles; (x, y) = top-left, 240 wide, 58 per bundle
  function cashStack(x, y, s, t, dur, n = 3, o = {}) {
    return local(x, y, s, () => {
      const step = dur / n;
      for (let i = 0; i < n; i++) {
        const yy = (n - 1 - i) * 58, xo = [0, 14, -8, 6][i % 4], tt = t + i * step;
        paint(rr(xo, yy, 240, 56, 7), { t: tt + step * 0.45, dur: Math.max(0.22, step * 0.7), fill: grad(C.greenL, '#4ADE80') });
        paint(`M ${xo + 98},${yy + 2} L ${xo + 142},${yy + 2} L ${xo + 142},${yy + 54} L ${xo + 98},${yy + 54} Z`, { t: tt + step * 0.8, dur: 0.2, fill: C.yellowL });
        stroke(rr(xo, yy, 240, 56, 7), { t: tt, dur: step * 0.6, w: 4 / s, sk: true, noPencil: o.noPencil });
        stroke(`M ${xo + 98},${yy + 2} L ${xo + 98},${yy + 54} M ${xo + 142},${yy + 54} L ${xo + 142},${yy + 2} M ${xo + 12},${yy + 16} L ${xo + 12},${yy + 40} M ${xo + 228},${yy + 40} L ${xo + 228},${yy + 16}`, { t: tt + step * 0.6, dur: step * 0.4, w: 3.4 / s, noPencil: o.noPencil });
        hatch(`M ${xo + 98},${yy + 2} L ${xo + 142},${yy + 2} L ${xo + 142},${yy + 54} L ${xo + 98},${yy + 54} Z`, { t: tt + step * 0.8, dur: step * 0.6, gap: 6, w: 2.2 / s, o: 0.6, noPencil: true });
      }
    });
  }

  // pot with a young plant; (x, y) = centre of the pot rim
  // o.sprout delays the plant itself (stem, leaves) until that time
  function plant(x, y, s, t, dur, o = {}) {
    const h = {};
    const t2 = o.sprout ?? t + dur * 0.4, d2 = o.sprout != null ? 0.55 : dur * 0.6;
    local(x, y, s, () => {
      paint('M -100,30 L -76,180 L 76,180 L 100,30 Z', { t: t + dur * 0.3, dur: 0.38, fill: grad(C.orangeL, C.orange) });
      paint('M -112,0 L 112,0 L 112,30 L -112,30 Z', { t: t + dur * 0.3, dur: 0.25, fill: '#EA580C' });
      stroke('M -112,0 L 112,0 L 112,30 L -112,30 Z M -100,30 L -76,180 L 76,180 L 100,30', { t, dur: dur * 0.4, w: 4 / s, sk: true });
      hatch('M -100,30 L -76,180 L 76,180 L 100,30 Z', { t: t + dur * 0.4, dur: dur * 0.5, gap: 12, w: 2.2 / s, o: 0.4, noPencil: true });
      h.top = group({}, () => {
        paint('M 0,-50 C -40,-62 -64,-90 -70,-120 C -36,-118 -8,-94 0,-50 Z', { t: t2 + d2 * 0.45, dur: 0.25, fill: grad(C.greenL, C.green), angle: 40 });
        paint('M 2,-80 C 38,-94 62,-120 66,-154 C 34,-148 8,-122 2,-80 Z', { t: t2 + d2 * 0.7, dur: 0.25, fill: grad(C.greenL, C.green), angle: -40 });
        paint('M 0,-140 C -18,-164 -14,-190 0,-210 C 14,-190 18,-164 0,-140 Z', { t: t2 + d2 * 0.95, dur: 0.25, fill: grad(C.greenL, C.green) });
        stroke('M 0,0 C -5,-50 7,-90 0,-140', { t: t2, dur: d2 * 0.25, w: 4.4 / s });
        stroke('M 0,-50 C -40,-62 -64,-90 -70,-120 C -36,-118 -8,-94 0,-50 M -62,-112 L -10,-62', { t: t2 + d2 * 0.25, dur: d2 * 0.25, w: 4 / s });
        stroke('M 2,-80 C 38,-94 62,-120 66,-154 C 34,-148 8,-122 2,-80 M 58,-146 L 12,-92', { t: t2 + d2 * 0.5, dur: d2 * 0.25, w: 4 / s });
        stroke('M 0,-140 C -18,-164 -14,-190 0,-210 C 14,-190 18,-164 0,-140', { t: t2 + d2 * 0.75, dur: d2 * 0.25, w: 4 / s });
        hatch('M 0,-50 C -40,-62 -64,-90 -70,-120 C -36,-118 -8,-94 0,-50 Z', { t: t2 + d2, dur: 0.3, gap: 7, w: 2 / s, o: 0.55, angle: 30, noPencil: true });
        hatch('M 2,-80 C 38,-94 62,-120 66,-154 C 34,-148 8,-122 2,-80 Z', { t: t2 + d2 + 0.1, dur: 0.3, gap: 7, w: 2 / s, o: 0.55, angle: -30, noPencil: true });
        hatch('M 0,-140 C -18,-164 -14,-190 0,-210 C 14,-190 18,-164 0,-140 Z', { t: t2 + d2 + 0.2, dur: 0.3, gap: 7, w: 2 / s, o: 0.55, angle: 80, noPencil: true });
      });
    });
    return h;
  }

  function bulb(x, y, s, t, dur) {
    return local(x, y, s, () => {
      paint('M -36,34 C -72,2 -64,-72 0,-76 C 64,-72 72,2 36,34 L 32,58 L -32,58 Z', { t: t + dur * 0.5, dur: 0.35, fill: grad(C.yellowL, C.yellow) });
      paint('M -32,58 L 32,58 L 28,70 L 24,82 L 12,94 L -12,94 L -24,82 L -28,70 Z', { t: t + dur * 0.9, dur: 0.2, fill: '#CBD5E1' });
      stroke('M -36,34 C -72,2 -64,-72 0,-76 C 64,-72 72,2 36,34 L 32,58 L -32,58 Z', { t, dur: dur * 0.6, w: 4 / s, sk: true });
      stroke('M -28,70 L 28,70 M 24,82 L -24,82 M -12,94 L 12,94', { t: t + dur * 0.6, dur: dur * 0.4, w: 4 / s });
    });
  }

  function bell(x, y, s, t, dur, o = {}) {
    return local(x, y, s, () => {
      paint('M -22,14 C -22,-8 -18,-26 0,-28 C 18,-26 22,-8 22,14 L 29,23 L -29,23 Z', { t: t + dur * 0.6, dur: 0.2, fill: C.yellow });
      stroke('M -22,14 C -22,-8 -18,-26 0,-28 C 18,-26 22,-8 22,14 L 29,23 L -29,23 Z M -7,27 C -5,35 5,35 7,27 M 0,-28 L 0,-35', { t, dur, w: 4 / s, noPencil: o.noPencil });
    });
  }

  window.ART = { DATA: ART, mouthD, circ, rr, loop, arrowD, rays, starD, cashStack, plant, bulb, bell, local };
})();
