// Icon + chart library. Every icon is centred on (x, y) and fits a 200 × 200 box at scale 1.
//   ICON.coin(x, y, scale, t, { mode, dur, … })
// mode 'draw' (default): the pencil sketches the outline over `dur` seconds and colour is brushed in.
// mode 'pop': the finished icon lands with a bounce (use for fast beats and for things "appearing").
(() => {
  const { group, stroke, text, paint, hatch, grad, dyn, ease, clamp01, sfx, C } = window.E;
  const { circ, rr, bulb: artBulb, bell: artBell } = window.ART;
  const { pop } = window.FX;

  function make(build) {
    return (x, y, s = 1, t = 0, o = {}) => {
      const popped = o.mode === 'pop', d = popped ? 0.01 : (o.dur ?? 0.5), t0 = popped ? t - 0.02 : t;
      const np = popped || !!o.noPencil, at = (a) => t0 + d * a;
      const k = {
        o,
        line: (path, a = 0, b = 1, e = {}) => stroke(path, { t: at(a), dur: Math.max(0.01, d * (b - a)), w: (e.w || 4) / s, color: e.color, o: e.o, sk: e.sk, noPencil: np || e.np }),
        fill: (path, fill, a = 0.4, e = {}) => paint(path, { t: at(a), dur: popped ? 0.01 : Math.max(0.18, d * 0.5), fill, o: e.o, rule: e.rule }),
        txt: (str, tx, ty, size, e = {}) => text(str, tx, ty, { t: at(e.a ?? 0.7), dur: popped ? 0.01 : Math.max(0.1, d * 0.3), size, anchor: 'middle', color: e.color, weight: e.weight, noPencil: true }),
        hatch: (path, a = 0.8, e = {}) => hatch(path, { t: at(a), dur: popped ? 0.01 : 0.3, gap: e.gap || 9, o: e.o ?? 0.3, w: 2.2 / s, noPencil: true }),
      };
      const inner = () => group({ transform: `translate(${x} ${y}) scale(${s})` }, () => build(k));
      if (!popped) return inner();
      const g = group({}, inner);
      pop(g, x, y, t, 0.22);
      if (!o.quiet) sfx('pop', t);
      return g;
    };
  }
  const star5 = (ro, ri) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? ri : ro, a = (-90 + 36 * i) * Math.PI / 180;
      d += `${i ? 'L' : 'M'} ${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)} `;
    }
    return d + 'Z';
  };
  const gearD = (() => {
    let d = '';
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 62 : 86, a0 = (i * 22.5 - 7) * Math.PI / 180, a1 = (i * 22.5 + 7) * Math.PI / 180;
      d += `${i ? 'L' : 'M'} ${(r * Math.cos(a0)).toFixed(1)},${(r * Math.sin(a0)).toFixed(1)} L ${(r * Math.cos(a1)).toFixed(1)},${(r * Math.sin(a1)).toFixed(1)} `;
    }
    return d + 'Z';
  })();

  const ICON = {
    // ---- money ----
    coin: make((k) => {
      k.fill(circ(0, 0, 80), grad(C.yellowL, C.yellow));
      k.line(circ(0, 0, 80), 0, 0.5, { sk: true });
      k.line(circ(0, 0, 62), 0.5, 0.7, { w: 2.6, o: 0.7, np: true });
      k.txt(k.o.sym || '₹', 0, 32, 96, { color: C.orangeD });
    }),
    note: make((k) => {
      k.fill(rr(-110, -60, 220, 120, 10), grad(C.greenL, '#4ADE80'));
      k.line(rr(-110, -60, 220, 120, 10), 0, 0.5, { sk: true });
      k.line(rr(-96, -46, 192, 92, 6), 0.5, 0.7, { w: 2.6, o: 0.6, np: true });
      k.fill(circ(0, 0, 32), C.yellowL, 0.6);
      k.line(circ(0, 0, 32), 0.7, 0.85, { w: 3, np: true });
      k.txt(k.o.sym || '₹', 0, 16, 46, { color: C.greenD });
    }),
    bag: make((k) => {
      const sack = 'M -30,-70 C -50,-40 -90,0 -90,45 C -90,85 -50,98 0,98 C 50,98 90,85 90,45 C 90,0 50,-40 30,-70 Z';
      const top = 'M -30,-70 C -46,-94 -20,-102 0,-90 C 20,-102 46,-94 30,-70 Z';
      k.fill(sack, grad('#F5DDB8', '#D9A871'));
      k.fill(top, '#E3B982', 0.5);
      k.line(sack, 0, 0.6, { sk: true });
      k.line(top + ' M -34,-70 L 34,-70', 0.6, 0.8);
      k.txt(k.o.sym || '₹', 0, 62, 84, { color: C.greenD });
    }),
    wallet: make((k) => {
      k.fill('M -72,-80 L 52,-80 L 52,-50 L -72,-50 Z', C.greenL, 0.2);
      k.line('M -72,-52 L -72,-80 L 52,-80 L 52,-52', 0, 0.2, { w: 3.4 });
      k.fill(rr(-95, -55, 190, 125, 16), grad('#D6A46A', '#B45309'));
      k.line(rr(-95, -55, 190, 125, 16), 0.2, 0.7, { sk: true });
      k.fill(rr(38, -10, 62, 46, 12), '#F5DDB8', 0.7);
      k.line(rr(38, -10, 62, 46, 12), 0.7, 0.9);
      k.fill(circ(60, 13, 8), C.yellow, 0.8);
    }),
    card: make((k) => {
      const c = k.o.color || [C.purpleL, C.purple];
      k.fill(rr(-105, -65, 210, 130, 14), grad(c[0], c[1], 30));
      k.fill('M -105,-36 L 105,-36 L 105,-10 L -105,-10 Z', '#3B2A6B', 0.5, { o: 0.75 });
      k.line(rr(-105, -65, 210, 130, 14), 0, 0.6, { sk: true });
      k.fill(rr(-82, 12, 42, 30, 5), C.yellow, 0.7);
      k.line(rr(-82, 12, 42, 30, 5) + ' M -20,40 L 80,40', 0.7, 1, { w: 3 });
    }),
    bank: make((k) => {
      k.fill('M -100,-40 L 0,-95 L 100,-40 Z', grad(C.blueL, C.blue));
      k.fill('M -92,-40 L 92,-40 L 92,-22 L -92,-22 Z', '#E2E8F0', 0.45);
      k.fill('M -100,60 L 100,60 L 100,84 L -100,84 Z', '#CBD5E1', 0.6);
      k.line('M -100,-40 L 0,-95 L 100,-40 Z M -92,-22 L 92,-22', 0, 0.35, { sk: true });
      for (const [i, px] of [-78, -30, 18, 66].entries()) {
        k.fill(`M ${px},-22 L ${px + 14},-22 L ${px + 14},60 L ${px},60 Z`, '#fff', 0.5);
        k.line(`M ${px},-22 L ${px},60 M ${px + 14},60 L ${px + 14},-22`, 0.35 + i * 0.1, 0.45 + i * 0.1, { w: 3.4 });
      }
      k.line('M -100,60 L 100,60 L 100,84 L -100,84 Z', 0.75, 1);
    }),
    // ---- paperwork & time ----
    doc: make((k) => {
      const sheet = 'M -70,-95 L 40,-95 L 70,-65 L 70,95 L -70,95 Z';
      k.fill(sheet, grad('#FFFBEB', '#FEF3C7'));
      k.fill('M 40,-95 L 40,-65 L 70,-65 Z', '#FCD34D', 0.6);
      k.line(sheet + ' M 40,-95 L 40,-65 L 70,-65', 0, 0.6, { sk: true });
      if (k.o.title) k.txt(k.o.title, -6, -40, 34, { color: C.blueD, a: 0.6 });
      k.line(`M -45,${k.o.title ? -18 : -40} L 45,${k.o.title ? -18 : -40} M -45,10 L 45,10 M -45,38 L 45,38 M -45,66 L 10,66`, 0.6, 1, { w: 3, o: 0.6, np: true });
    }),
    calendar: make((k) => {
      k.fill(rr(-85, -70, 170, 160, 12), '#fff');
      k.fill('M -85,-58 Q -85,-70 -73,-70 L 73,-70 Q 85,-70 85,-58 L 85,-28 L -85,-28 Z', k.o.color || C.blue, 0.5);
      k.line(rr(-85, -70, 170, 160, 12) + ' M -85,-28 L 85,-28', 0, 0.6, { sk: true });
      k.line('M -45,-90 L -45,-56 M 45,-90 L 45,-56', 0.6, 0.8, { w: 7 });
      k.txt(k.o.label || '1', 0, 66, k.o.label && k.o.label.length > 2 ? 52 : 84);
    }),
    clock: make((k) => {
      k.fill(circ(0, 0, 85), grad('#fff', C.blueXL));
      k.line(circ(0, 0, 85), 0, 0.5, { w: 6, sk: true });
      k.line('M 0,-72 L 0,-60 M 72,0 L 60,0 M 0,72 L 0,60 M -72,0 L -60,0', 0.5, 0.7, { w: 3.4, np: true });
      k.line('M 0,0 L 0,-50 M 0,0 L 34,18', 0.7, 1, { w: 6 });
      k.fill(circ(0, 0, 7), C.orange, 0.9);
    }),
    hourglass: make((k) => {
      const glass = 'M -55,-78 C -55,-30 -12,-12 -12,0 C -12,12 -55,30 -55,78 L 55,78 C 55,30 12,12 12,0 C 12,-12 55,-30 55,-78 Z';
      k.fill(glass, '#fff');
      k.fill('M -38,-46 L 38,-46 C 26,-26 8,-14 0,-6 C -8,-14 -26,-26 -38,-46 Z', C.yellow, 0.5);
      k.fill('M -46,78 C -40,54 -14,44 0,40 C 14,44 40,54 46,78 Z', C.yellow, 0.6);
      k.fill('M -62,-94 L 62,-94 L 62,-78 L -62,-78 Z M -62,78 L 62,78 L 62,94 L -62,94 Z', '#B45309', 0.7);
      k.line(glass, 0, 0.6, { sk: true });
      k.line('M -62,-94 L 62,-94 L 62,-78 L -62,-78 Z M -62,78 L 62,78 L 62,94 L -62,94 Z', 0.6, 1);
    }),
    mail: make((k) => {
      k.fill(rr(-100, -65, 200, 130, 10), '#fff');
      k.line(rr(-100, -65, 200, 130, 10), 0, 0.6, { sk: true });
      k.line('M -98,-58 L 0,14 L 98,-58 M -98,60 L -30,-6 M 98,60 L 30,-6', 0.6, 1, { w: 3.4 });
    }),
    book: make((k) => {
      const l = 'M 0,-60 C -30,-80 -70,-80 -100,-66 L -100,66 C -70,52 -30,52 0,72 Z', r = 'M 0,-60 C 30,-80 70,-80 100,-66 L 100,66 C 70,52 30,52 0,72 Z';
      k.fill(l, '#fff'); k.fill(r, '#F1F5F9', 0.5);
      k.line(l, 0, 0.4, { sk: true }); k.line(r, 0.4, 0.8, { sk: true });
      k.line('M -78,-40 C -55,-48 -35,-46 -18,-36 M -78,-12 C -55,-20 -35,-18 -18,-8 M -78,16 C -55,8 -35,10 -18,20 M 78,-40 C 55,-48 35,-46 18,-36 M 78,-12 C 55,-20 35,-18 18,-8', 0.8, 1, { w: 2.8, o: 0.6, np: true });
    }),
    // ---- devices & places ----
    phone: make((k) => {
      k.fill(rr(-58, -100, 116, 200, 20) + ' ' + rr(-46, -78, 92, 150, 6), grad('#475569', '#1E293B'), 0.4, { rule: 'evenodd' });
      k.fill(rr(-46, -78, 92, 150, 6), grad('#F8FAFC', '#E0EDFF'), 0.5);
      k.line(rr(-58, -100, 116, 200, 20), 0, 0.6, { w: 5, sk: true });
      k.line(rr(-46, -78, 92, 150, 6), 0.6, 0.9, { w: 3 });
      k.line('M -14,-89 L 14,-89', 0.9, 1, { w: 4, color: '#CBD5E1', np: true });
    }),
    laptop: make((k) => {
      k.fill(rr(-80, -70, 160, 108, 8) + ' ' + rr(-68, -58, 136, 84, 4), grad('#475569', '#1E293B'), 0.4, { rule: 'evenodd' });
      k.fill(rr(-68, -58, 136, 84, 4), grad('#F8FAFC', '#E0EDFF'), 0.5);
      k.fill('M -105,40 L 105,40 L 92,62 L -92,62 Z', '#CBD5E1', 0.6);
      k.line(rr(-80, -70, 160, 108, 8), 0, 0.5, { sk: true });
      k.line(rr(-68, -58, 136, 84, 4), 0.5, 0.7, { w: 3 });
      k.line('M -105,40 L 105,40 L 92,62 L -92,62 Z', 0.7, 1);
    }),
    house: make((k) => {
      k.fill('M -78,-10 L 78,-10 L 78,90 L -78,90 Z', '#FFFBEB');
      k.fill('M -100,-10 L 0,-95 L 100,-10 Z', grad(C.orangeL, C.orange), 0.5);
      k.fill(rr(-18, 30, 36, 60, 4), C.blue, 0.7);
      k.fill(rr(34, 6, 30, 30, 3), C.blueL, 0.75);
      k.line('M -100,-10 L 0,-95 L 100,-10 Z', 0, 0.35, { sk: true });
      k.line('M -78,-10 L -78,90 L 78,90 L 78,-10', 0.35, 0.7, { sk: true });
      k.line(rr(-18, 30, 36, 60, 4) + ' ' + rr(34, 6, 30, 30, 3), 0.7, 1, { w: 3.4 });
    }),
    globe: make((k) => {
      k.fill(circ(0, 0, 85), grad(C.blueL, C.blue));
      k.line(circ(0, 0, 85), 0, 0.5, { sk: true });
      k.line('M 0,-85 C -50,-40 -50,40 0,85 M 0,-85 C 50,-40 50,40 0,85 M -85,0 L 85,0 M -72,-45 C -30,-32 30,-32 72,-45 M -72,45 C -30,32 30,32 72,45', 0.5, 1, { w: 3, color: '#fff', np: true });
    }),
    briefcase: make((k) => {
      k.line('M -32,-40 L -32,-66 Q -32,-78 -20,-78 L 20,-78 Q 32,-78 32,-66 L 32,-40', 0, 0.25, { w: 7 });
      k.fill(rr(-95, -40, 190, 125, 14), grad('#D6A46A', '#B45309'));
      k.line(rr(-95, -40, 190, 125, 14), 0.25, 0.75, { sk: true });
      k.line('M -95,10 L 95,10', 0.75, 0.9, { w: 3.4 });
      k.fill(rr(-14, -2, 28, 24, 4), C.yellow, 0.85);
      k.line(rr(-14, -2, 28, 24, 4), 0.9, 1, { w: 3 });
    }),
    // ---- ideas, goals, status ----
    lock: make((k) => {
      k.line('M -38,-18 L -38,-52 C -38,-104 38,-104 38,-52 L 38,-18', 0, 0.35, { w: 15, color: '#64748B' });
      k.fill(rr(-62, -20, 124, 108, 14), grad(C.yellowL, C.yellow));
      k.line(rr(-62, -20, 124, 108, 14), 0.35, 0.8, { sk: true });
      k.fill(circ(0, 24, 12), '#2b2a28', 0.8);
      k.line('M 0,32 L 0,56', 0.85, 1, { w: 9 });
    }),
    shield: make((k) => {
      const d = 'M 0,-95 L 80,-65 L 80,0 C 80,50 40,82 0,98 C -40,82 -80,50 -80,0 L -80,-65 Z';
      k.fill(d, grad(C.greenL, C.green));
      k.line(d, 0, 0.7, { sk: true });
      k.line('M -36,2 L -8,32 L 42,-30', 0.7, 1, { w: 15, color: '#fff' });
    }),
    heart: make((k) => {
      const d = 'M 0,82 C -112,10 -96,-80 -42,-80 C -16,-80 0,-60 0,-44 C 0,-60 16,-80 42,-80 C 96,-80 112,10 0,82 Z';
      k.fill(d, grad('#FCA5A5', C.red));
      k.line(d, 0, 1, { sk: true });
    }),
    star: make((k) => { k.fill(star5(94, 40), grad(C.yellowL, C.yellow)); k.line(star5(94, 40), 0, 1, { sk: true }); }),
    trophy: make((k) => {
      const cup = 'M -55,-85 L 55,-85 L 50,-20 C 46,22 -46,22 -50,-20 Z';
      k.line('M -55,-70 C -102,-70 -96,-10 -48,-8 M 55,-70 C 102,-70 96,-10 48,-8', 0, 0.25, { w: 8 });
      k.fill(cup, grad(C.yellowL, C.yellow));
      k.fill('M -10,12 L 10,12 L 10,54 L -10,54 Z', C.yellow, 0.6);
      k.fill(rr(-48, 54, 96, 28, 6), '#B45309', 0.7);
      k.line(cup, 0.25, 0.65, { sk: true });
      k.line('M -10,14 L -10,54 M 10,54 L 10,14 ' + rr(-48, 54, 96, 28, 6), 0.65, 1);
    }),
    target: make((k) => {
      k.fill(circ(0, 0, 90), '#fff'); k.fill(circ(0, 0, 62), '#FCA5A5', 0.45); k.fill(circ(0, 0, 34), '#fff', 0.5); k.fill(circ(0, 0, 13), C.red, 0.55);
      k.line(circ(0, 0, 90), 0, 0.35, { sk: true });
      k.line(circ(0, 0, 62) + ' ' + circ(0, 0, 34), 0.35, 0.7, { w: 3.2, np: true });
      k.line('M 6,-6 L 92,-92 M 92,-92 L 60,-90 M 92,-92 L 90,-60', 0.7, 1, { w: 7 });
    }),
    magnifier: make((k) => {
      k.line('M 28,28 L 86,86', 0, 0.25, { w: 17, color: '#B45309' });
      k.fill(circ(-18, -18, 62), grad('#fff', C.blueXL));
      k.line(circ(-18, -18, 62), 0.25, 1, { w: 8, sk: true });
    }),
    gear: make((k) => {
      k.fill(gearD + ' ' + circ(0, 0, 28), grad('#E2E8F0', '#94A3B8'), 0.4, { rule: 'evenodd' });
      k.line(gearD, 0, 0.75, { sk: true });
      k.line(circ(0, 0, 28), 0.75, 1);
    }),
    rocket: make((k) => {
      const body = 'M 0,-100 C 45,-60 45,10 30,50 L -30,50 C -45,10 -45,-60 0,-100 Z';
      k.fill('M -18,50 C -24,82 0,102 0,102 C 0,102 24,82 18,50 Z', grad(C.yellow, C.orange), 0.3);
      k.fill('M -32,6 L -72,62 L -30,50 Z M 32,6 L 72,62 L 30,50 Z', C.purple, 0.4);
      k.fill(body, grad('#fff', '#E2E8F0'), 0.45);
      k.fill('M 0,-100 C 22,-80 32,-58 36,-40 L -36,-40 C -32,-58 -22,-80 0,-100 Z', C.red, 0.55);
      k.fill(circ(0, -6, 18), C.blueL, 0.65);
      k.line(body, 0, 0.45, { sk: true });
      k.line('M -32,6 L -72,62 L -30,50 M 32,6 L 72,62 L 30,50 M -36,-40 L 36,-40', 0.45, 0.7);
      k.line(circ(0, -6, 18) + ' M -18,50 C -24,82 0,102 0,102 C 0,102 24,82 18,50', 0.7, 1, { w: 3.4 });
    }),
    warning: make((k) => {
      const d = 'M 0,-90 L 98,78 L -98,78 Z';
      k.fill(d, grad(C.yellowL, C.yellow));
      k.line(d, 0, 0.7, { w: 6, sk: true });
      k.txt('!', 0, 62, 124);
    }),
    check: make((k) => {
      k.fill(circ(0, 0, 85), grad(C.greenL, C.green));
      k.line(circ(0, 0, 85), 0, 0.6, { sk: true });
      k.line('M -40,4 L -10,36 L 46,-32', 0.6, 1, { w: 17, color: '#fff' });
    }),
    cross: make((k) => {
      k.fill(circ(0, 0, 85), grad('#FCA5A5', C.red));
      k.line(circ(0, 0, 85), 0, 0.6, { sk: true });
      k.line('M -34,-34 L 34,34 M 34,-34 L -34,34', 0.6, 1, { w: 17, color: '#fff' });
    }),
    up: make((k) => {
      const d = 'M 0,-95 L 72,-12 L 30,-12 L 30,92 L -30,92 L -30,-12 L -72,-12 Z';
      k.fill(d, grad(C.greenL, C.green)); k.line(d, 0, 1, { sk: true });
    }),
    down: make((k) => {
      const d = 'M 0,95 L 72,12 L 30,12 L 30,-92 L -30,-92 L -30,12 L -72,12 Z';
      k.fill(d, grad('#FCA5A5', C.red)); k.line(d, 0, 1, { sk: true });
    }),
    graph: make((k) => {
      k.line('M -90,-85 L -90,80 L 95,80', 0, 0.35, { w: 5 });
      k.line('M -70,50 L -30,18 L 5,34 L 45,-22 L 84,-62 M 84,-62 L 56,-58 M 84,-62 L 80,-34', 0.35, 1, { w: 8, color: k.o.color || '#16A34A' });
    }),
    // ---- people & talk ----
    user: make((k) => {
      const sh = 'M -80,92 C -80,32 -40,14 0,14 C 40,14 80,32 80,92 Z';
      k.fill(sh, k.o.color || C.blue); k.fill(circ(0, -40, 42), '#F9CDA8', 0.5);
      k.line(circ(0, -40, 42), 0, 0.5, { sk: true }); k.line(sh, 0.5, 1, { sk: true });
    }),
    bubble: make((k) => {
      const d = 'M -110,-70 Q -130,-70 -130,-50 L -130,30 Q -130,50 -110,50 L -70,50 L -90,92 L -24,50 L 110,50 Q 130,50 130,30 L 130,-50 Q 130,-70 110,-70 Z';
      k.fill(d, '#fff'); k.line(d, 0, 1, { sk: true });
      if (k.o.label) k.txt(k.o.label, 0, 8, k.o.size || 50, { color: k.o.color });
    }),
    cloud: make((k) => {
      const d = 'M -80,40 C -128,40 -128,-20 -84,-24 C -84,-70 -24,-84 0,-52 C 24,-88 92,-70 86,-22 C 128,-16 124,40 82,40 Z';
      k.fill(d, '#fff'); k.line(d, 0, 0.8, { sk: true });
      k.line(circ(-70, 68, 12) + ' ' + circ(-96, 92, 7), 0.8, 1, { w: 3.4 });
      if (k.o.label) k.txt(k.o.label, 0, 12, k.o.size || 48, { color: k.o.color });
    }),
    play: make((k) => {
      k.fill(rr(-100, -68, 200, 136, 34), grad('#F87171', C.redD));
      k.line(rr(-100, -68, 200, 136, 34), 0, 0.7, { sk: true });
      k.fill('M -26,-36 L 40,0 L -26,36 Z', '#fff', 0.8);
    }),
    // pill button with a label, e.g. ICON.button(x, y, 1, t, { label: 'SUBSCRIBE', color: [light, dark] })
    button: make((k) => {
      const c = k.o.color || ['#F87171', C.redD];
      k.fill(rr(-150, -46, 300, 92, 46), grad(c[0], c[1]));
      k.line(rr(-150, -46, 300, 92, 46), 0, 0.6, { w: 5, sk: true });
      k.txt(k.o.label || 'FOLLOW', 0, 16, k.o.size || 44, { color: '#fff' });
    }),
  };
  // the two hand-drawn props from art.js, wrapped to the same call shape (centre ≈ middle of the glass / bell)
  ICON.bulb = (x, y, s = 1, t = 0, o = {}) => artBulb(x, y, s * 1.2, t, o.dur ?? 0.5);
  ICON.bell = (x, y, s = 1, t = 0, o = {}) => artBell(x, y, s * 2.4, t, o.dur ?? 0.3, { noPencil: o.noPencil });

  // ---- charts -------------------------------------------------------------
  // bars(x, y, w, h, values, { t, step, labels, colors, hi, gap }): bars shoot up one by one from the baseline (x, y).
  // Returns { tops: [[cx, topY], …], done } so you can point at them or put a label above the last one.
  function bars(x, y, w, h, values, o = {}) {
    const n = values.length, max = Math.max(...values), slot = w / n, bw = slot * (1 - (o.gap ?? 0.28)), step = o.step ?? 0.16;
    stroke(`M ${x - 20},${y} L ${x + w + 10},${y}`, { t: o.t, dur: 0.18, w: 5, sk: true, noPencil: o.noPencil });
    const tops = [];
    values.forEach((v, i) => {
      const bx = x + slot * i + (slot - bw) / 2, top = y - (v / max) * h, tb = o.t + 0.25 + i * step;
      const d = `M ${bx},${y} L ${bx},${top} L ${bx + bw},${top} L ${bx + bw},${y}`;
      const hi = o.hi === i || (o.hi === 'last' && i === n - 1);
      const col = (o.colors && o.colors[i]) || (hi ? [C.greenL, C.green] : [C.blueL, C.blue]);
      const bar = group({}, () => {
        paint(d + ' Z', { t: tb - 0.02, dur: 0.01, fill: grad(col[0], col[1]), o: hi || o.colors ? 1 : 0.55 + 0.45 * i / Math.max(1, n - 1) });
        stroke(d, { t: tb - 0.02, dur: 0.01, w: 4, sk: true, noPencil: true });
        hatch(d + ' Z', { t: tb + 0.1, dur: 0.3, gap: 12, o: 0.22, noPencil: true });
      });
      dyn((t) => {
        const u = clamp01((t - tb) / 0.22);
        bar.style.opacity = u <= 0 ? 0 : 1;
        bar.setAttribute('transform', `translate(0 ${y}) scale(1 ${Math.max(0.001, ease.back(u)).toFixed(3)}) translate(0 ${-y})`);
      });
      sfx('tick', tb, { pitch: i });
      if (o.labels && o.labels[i] != null) text(String(o.labels[i]), bx + bw / 2, y + 46, { t: tb + 0.05, dur: 0.1, size: o.labelSize || 36, weight: 400, anchor: 'middle', noPencil: true });
      tops.push([bx + bw / 2, top]);
    });
    return { tops, done: o.t + 0.25 + n * step + 0.22 };
  }
  // line(x, y, w, h, values, { t, dur, color }): the pencil draws a trend line across the box whose bottom-left is (x, y)
  function line(x, y, w, h, values, o = {}) {
    const max = Math.max(...values), min = Math.min(0, ...values), n = values.length;
    const pts = values.map((v, i) => [x + (w * i) / (n - 1), y - ((v - min) / (max - min || 1)) * h]);
    stroke(`M ${x},${y - h - 20} L ${x},${y} L ${x + w + 20},${y}`, { t: o.t, dur: 0.25, w: 5, sk: true });
    stroke(pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), { t: o.t + 0.3, dur: o.dur ?? 0.9, w: 8, color: o.color || '#16A34A' });
    sfx('swish', o.t + 0.3);
    return { pts, done: o.t + 0.3 + (o.dur ?? 0.9) };
  }
  // pie(cx, cy, r, fractions, { t, step, colors }): wedges brushed in one after another
  function pie(cx, cy, r, fracs, o = {}) {
    const cols = o.colors || [C.blue, C.orange, C.green, C.purple, C.yellow];
    let a = -Math.PI / 2;
    const mids = [];
    fracs.forEach((f, i) => {
      const b = a + 2 * Math.PI * f, big = f > 0.5 ? 1 : 0, tt = o.t + i * (o.step ?? 0.3);
      const d = `M ${cx},${cy} L ${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)} A ${r},${r} 0 ${big},1 ${(cx + r * Math.cos(b)).toFixed(1)},${(cy + r * Math.sin(b)).toFixed(1)} Z`;
      paint(d, { t: tt + 0.1, dur: 0.3, fill: cols[i % cols.length] });
      stroke(d, { t: tt, dur: 0.25, w: 4 });
      sfx('tick', tt, { pitch: i });
      mids.push([cx + r * 0.6 * Math.cos((a + b) / 2), cy + r * 0.6 * Math.sin((a + b) / 2)]);
      a = b;
    });
    return { mids, done: o.t + fracs.length * (o.step ?? 0.3) + 0.3 };
  }

  // plunge(x, y, w, h, { t, dur, ref, color }): a price falling away from a reference level. A dashed line at (x, y)
  // runs w wide with the `ref` label above it; the price starts on that line and drops h by the right-hand end, the gap
  // shaded as it goes. Only the end point means anything — the wiggles on the way down are decoration.
  // Returns { end: [x, y], done } — put the figure ("27%") beside `end`.
  function plunge(x, y, w, h, o = {}) {
    const col = o.color || '#DC2626', dur = o.dur ?? 0.9, t = o.t;
    let dash = '';
    for (let a = x; a < x + w; a += 30) dash += `M ${a},${y} L ${Math.min(a + 18, x + w)},${y} `;
    stroke(dash, { t: t - 0.25, dur: 0.22, w: 4, color: '#64748B', noPencil: true });
    if (o.ref) text(o.ref, x + 4, y - 16, { t: t - 0.2, dur: 0.2, size: o.refSize || 40, color: '#475569', noPencil: true });
    const K = [[0, 0], [0.1, 0.02], [0.2, 0.2], [0.29, 0.14], [0.44, 0.5], [0.53, 0.43], [0.7, 0.82], [0.8, 0.76], [1, 1]];
    const pts = K.map(([u, v]) => [x + 16 + (w - 16) * u, y + h * v]);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    paint(`${d} L ${(x + w).toFixed(1)},${y} Z`, { t: t + dur * 0.35, dur: dur * 0.7, fill: '#FECACA', o: 0.75, angle: 60 });
    stroke(d, { t, dur, w: 9, color: col, noPencil: o.noPencil });
    const end = pts[pts.length - 1];
    const dot = group({}, () => { paint(circ(end[0], end[1], 15), { t: t + dur - 0.02, dur: 0.01, fill: col }); });
    pop(dot, end[0], end[1], t + dur, 0.2);
    sfx('swish', t, { gain: 0.8 });
    return { end, done: t + dur };
  }

  window.ICON = ICON;
  window.CHART = { bars, line, pie, plunge };
})();
