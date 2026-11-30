// Money props for the finance channel: coins, notes, stacks, a cash tank, wallet, piggy bank, bank, card, house,
// shop, gold, bills, an EMI calendar, price tags and a growing bar chart — drawn flat and dark like the rooms, with the
// one glow per shot coming from the money itself (gold = money / savings, green = money in, red = money out / debt).
// Every helper returns a node (show / hide / to / pulse work). Origins are centres unless noted "(floor)".
(() => {
  const { mk, node, path, circle, ellipse, rect, rrect, text, C, lerp, clamp01, ease, dyn, halo, grad, rgrad, sfx } = E;
  Object.assign(C, { gold: '#F5C542', goldD: '#B8860B', goldL: '#FFE7A0', cash: '#6CCB7A', cashD: '#2F7D45', cashL: '#BDF0C4', debt: '#FF4545' });
  let mid = 0;
  const keyed = (v0) => {                                   // a value that animates through .key(t, v, dur) calls
    const keys = [{ t: -1, v: v0, d: 0 }];
    const at = (t) => { let v = keys[0].v; for (const k of keys) { if (t < k.t) break; v = lerp(v, k.v, k.d ? ease.io(clamp01((t - k.t) / k.d)) : 1); } return v; };
    const add = (t, v, d) => { keys.push({ t, v, d }); keys.sort((a, b) => a.t - b.t); };
    return { at, add };
  };

  // coin(x, y, {s, symbol}): a gold ₹ coin, ≈ 120 across
  function coin(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, r: o.r ?? 0, parent: o.parent }, () => {
      circle(0, 6, 60, { fill: C.goldD });
      circle(0, 0, 60, { fill: grad(C.goldL, C.gold, 120), stroke: C.goldD, w: 4 });
      circle(0, 0, 46, { stroke: C.goldD, w: 3, o: 0.6 });
      text(o.symbol || '₹', 0, 4, { size: 64, color: C.goldD, weight: 800 });
    });
  }
  // note(x, y, {s, value, r}): a green rupee note, ≈ 240 × 120
  function note(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, r: o.r ?? 0, parent: o.parent }, () => {
      rrect(-120, -60, 240, 120, 10, { fill: grad('#9BE3A6', '#3E9A57', 160), stroke: C.cashD, w: 4 });
      rrect(-104, -46, 208, 92, 6, { stroke: '#2F7D45', w: 2, o: 0.6 });
      circle(-58, 0, 30, { stroke: '#2F7D45', w: 3, o: 0.7 });
      text('₹' + (o.value || '500'), 46, 10, { size: 44, color: '#1E5A33', weight: 800 });
    });
  }
  // coinStack(x, y, {s, n, max}) (floor): a stack of coins; .count(t, n, dur) grows / shrinks it
  function coinStack(x, y, o = {}) {
    const max = o.max ?? 14, k = keyed(o.n ?? 6);
    const els = [];
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      for (let i = 0; i < max; i++) {
        const g = mk('g', {}, E.here());
        E.into(g, () => { ellipse(0, -14 - i * 18, 58, 16, { fill: C.goldD }); ellipse(0, -20 - i * 18, 58, 16, { fill: grad(C.goldL, C.gold), stroke: C.goldD, w: 3 }); });
        els.push(g);
      }
    });
    dyn((t) => { const v = k.at(t); els.forEach((e, i) => { e.style.display = i < Math.round(v) ? '' : 'none'; }); });
    n.count = (t, v, d = 0.8) => { k.add(t, v, d); return n; };
    return n;
  }
  // moneyTank(x, y, {s, level, label}): a glass vault filled with gold coins; turns red under 30 %.
  //   .level(t, v, dur) — the cash running in / out
  function moneyTank(x, y, o = {}) {
    const k = keyed(o.level ?? 0.8);
    let fillR, coinsG;
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, (g) => {
      const id = 'mt' + mid++;
      const shape = 'M -110,-150 L 110,-150 L 110,120 Q 110,150 80,150 L -80,150 Q -110,150 -110,120 Z';
      mk('path', { d: shape }, mk('clipPath', { id }, E.defs));
      path(shape, { fill: 'rgba(245,197,66,0.06)' });
      const cg = mk('g', { 'clip-path': `url(#${id})` }, g);
      fillR = rect(-120, 0, 240, 320, { fill: grad('#FFE08A', '#C9921E'), parent: cg });
      coinsG = mk('g', {}, cg);
      E.into(coinsG, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) circle(-90 + i * 23 + (j % 2) * 11, 6 + j * 26, 11, { fill: '#FFE7A0', o: 0.35 }); });
      path(shape, { stroke: C.goldL, w: 5, glow: C.gold, gs: 8 });
      rrect(-124, -170, 248, 26, 8, { fill: '#2a2a31', stroke: C.lineL, w: 3 });
      text('₹', 0, -60, { size: 80, color: C.goldL, o: 0.25 });
      if (o.label) text(o.label, 0, 205, { size: 42, color: C.text });
    });
    const low = grad('#FF8A7A', '#B3202A'), full = grad('#FFE08A', '#C9921E');
    dyn((t) => {
      const v = k.at(t), yy = 150 - 300 * v + 3 * Math.sin(t * 3);
      fillR.setAttribute('y', yy.toFixed(1)); coinsG.setAttribute('transform', `translate(0 ${(yy).toFixed(1)})`);
      fillR.setAttribute('fill', v < 0.3 ? low : full);
    });
    n.level = (t, v, d = 1) => { k.add(t, v, d); return n; };
    return n;
  }
  // wallet(x, y, {s, notes}): a brown wallet with notes peeking out; .empty(t) / .refill(t)
  function wallet(x, y, o = {}) {
    let notesG;
    const n = node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      notesG = mk('g', {}, E.here());
      E.into(notesG, () => { for (let i = 0; i < (o.notes ?? 3); i++) rrect(-96 + i * 14, -112 - i * 8, 180, 80, 6, { fill: grad('#9BE3A6', '#3E9A57', 160), stroke: C.cashD, w: 3 }); });
      rrect(-130, -80, 260, 170, 22, { fill: grad('#8A5A34', '#5A3620', 90), stroke: '#B07B4E', w: 4 });
      rrect(40, -30, 104, 70, 16, { fill: '#6E4527', stroke: '#B07B4E', w: 4 });
      circle(110, 5, 10, { fill: C.gold });
    });
    const k = keyed(1);
    dyn((t) => { const v = k.at(t); notesG.setAttribute('opacity', v.toFixed(2)); notesG.setAttribute('transform', `translate(0 ${((1 - v) * 60).toFixed(1)})`); });
    n.empty = (t, d = 0.5) => { k.add(t, 0, d); return n; };
    n.refill = (t, d = 0.5) => { k.add(t, 1, d); return n; };
    return n;
  }
  // piggy(x, y, {s}): a piggy bank with a coin slot (savings)
  function piggy(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      ellipse(0, 0, 150, 110, { fill: grad('#F7B6C6', '#D9748F', 120), stroke: '#FFD0DC', w: 4 });
      ellipse(140, 0, 34, 40, { fill: '#E58EA4', stroke: '#FFD0DC', w: 4 });
      circle(130, -8, 5, { fill: '#8E3550' }); circle(150, -8, 5, { fill: '#8E3550' });
      path('M -60,-100 L -30,-150 L -10,-104 Z', { fill: '#E58EA4' });
      circle(70, -40, 9, { fill: '#2a2a31' });
      rrect(-40, -114, 80, 12, 6, { fill: '#8E3550' });
      for (const lx of [-90, -30, 40, 100]) rrect(lx - 18, 80, 36, 60, 10, { fill: '#D9748F' });
    });
  }
  // bank(x, y, {s, name}) (floor): a bank building with columns
  function bank(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      path('M -230,-360 L 0,-470 L 230,-360 Z', { fill: '#24242b', stroke: C.lineL, w: 4 });
      rect(-220, -360, 440, 40, { fill: '#2b2b33', stroke: C.lineL, w: 3 });
      for (let i = 0; i < 5; i++) rect(-190 + i * 90, -320, 40, 280, { fill: '#2b2b33', stroke: C.lineL, w: 3 });
      rect(-240, -40, 480, 40, { fill: '#2b2b33', stroke: C.lineL, w: 3 });
      text(o.name || 'BANK', 0, -398, { size: 40, color: C.text, ls: 4 });
    });
  }
  // card(x, y, {s, label, r}): a credit / debit card
  function card(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, r: o.r ?? 0, parent: o.parent }, () => {
      rrect(-170, -105, 340, 210, 22, { fill: grad(o.color || '#3A4F9C', o.color2 || '#1B2550', 140), stroke: '#8FA6F0', w: 3 });
      rrect(-130, -40, 64, 48, 8, { fill: grad(C.goldL, C.goldD) });
      text(o.label || 'CREDIT', 70, -60, { size: 30, color: '#D9E2FF', ls: 3 });
      text('•••• 4021', -10, 62, { size: 34, color: '#D9E2FF', ls: 2 });
    });
  }
  // house(x, y, {s}) (floor): a simple house (home loan, rent, property)
  function house(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      path('M -190,-230 L 0,-380 L 190,-230 Z', { fill: '#5a3a2a', stroke: '#9b6b52', w: 4 });
      rect(-160, -230, 320, 230, { fill: '#26262d', stroke: C.lineL, w: 4 });
      rect(-40, -120, 80, 120, { fill: '#3a2a20', stroke: C.lineL, w: 3 });
      rect(-130, -190, 70, 60, { fill: o.lit ? C.amber : '#1b1b20', stroke: C.lineL, w: 3, glow: o.lit ? C.amber : null });
      rect(60, -190, 70, 60, { fill: o.lit ? C.amber : '#1b1b20', stroke: C.lineL, w: 3, glow: o.lit ? C.amber : null });
    });
  }
  // shop(x, y, {s, name}) (floor): a small storefront with a striped awning
  function shop(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rect(-220, -320, 440, 320, { fill: '#22222a', stroke: C.lineL, w: 4 });
      rrect(-200, -300, 400, 60, 8, { fill: '#1b1b20', stroke: C.amber, w: 3, glow: C.amber });
      text(o.name || 'SHOP', 0, -258, { size: 40, color: C.amber, ls: 3 });
      for (let i = 0; i < 8; i++) path(`M ${-220 + i * 55},-230 L ${-165 + i * 55},-230 L ${-165 + i * 55},-190 Q ${-192 + i * 55},-170 ${-220 + i * 55},-190 Z`, { fill: i % 2 ? '#E9E3D5' : '#C2412E' });
      rect(-180, -150, 200, 110, { fill: 'rgba(255,181,71,0.12)', stroke: C.lineL, w: 3 });
      rect(60, -150, 100, 150, { fill: '#2b2b33', stroke: C.lineL, w: 3 });
    });
  }
  // goldBar(x, y, {s}): a gold bar
  function goldBar(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, r: o.r ?? 0, parent: o.parent }, () => {
      path('M -120,40 L -80,-40 L 80,-40 L 120,40 Z', { fill: grad(C.goldL, C.goldD, 120), stroke: C.goldD, w: 4 });
      path('M -80,-40 L 80,-40 L 60,-60 L -60,-60 Z', { fill: C.goldL, stroke: C.goldD, w: 3 });
      text('999', 0, 12, { size: 34, color: C.goldD, weight: 800 });
    });
  }
  // billDoc(x, y, {s, title, amount, r, stamp}): a paper bill / invoice / loan letter
  function billDoc(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, r: o.r ?? -4, parent: o.parent }, () => {
      rrect(-150, -190, 300, 380, 14, { fill: '#EDE6D6', stroke: '#BFB49C', w: 4 });
      text(o.title || 'BILL', 0, -120, { size: 48, color: '#2b2b33', weight: 800 });
      for (let i = 0; i < 4; i++) rrect(-105, -60 + i * 44, 210 - (i % 2) * 60, 12, 6, { fill: '#B9AF98' });
      if (o.amount) text(o.amount, 0, 150, { size: 48, color: C.redD, weight: 800 });
      if (o.stamp) { rrect(-120, 20, 240, 70, 8, { stroke: C.red, w: 6, o: 0.9 }); text(o.stamp, 0, 55, { size: 44, color: C.red, weight: 800, o: 0.9 }); }
    });
  }
  // calendar(x, y, {s, month, mark}): a month page; `mark` = the day circled red (an EMI date)
  function calendar(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => {
      rrect(-170, -190, 340, 380, 16, { fill: '#EDE6D6', stroke: '#BFB49C', w: 4 });
      rrect(-170, -190, 340, 70, 16, { fill: C.redD });
      text(o.month || 'MONTH', 0, -155, { size: 38, color: '#fff', ls: 3 });
      for (let d = 1; d <= 30; d++) {
        const cx = -135 + ((d - 1) % 7) * 45, cy = -85 + Math.floor((d - 1) / 7) * 52;
        text(String(d), cx, cy, { size: 26, color: '#3a3a40', weight: 600 });
        if (d === o.mark) circle(cx, cy - 8, 24, { stroke: C.red, w: 5 });
      }
    });
  }
  // priceTag(x, y, {s, price, r}): a hanging tag
  function priceTag(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, r: o.r ?? -12, parent: o.parent }, () => {
      path('M -90,-60 L 80,-60 L 120,0 L 80,60 L -90,60 Z', { fill: C.amber, stroke: C.amberD, w: 4 });
      circle(84, 0, 10, { fill: '#2a2a31' });
      text(o.price || '₹99', -10, 14, { size: 46, color: '#2a1a00', weight: 800 });
    });
  }
  // bars(x, y, w, h, vals, t0, {colors, labels, max, gap, dur}) (bottom-left origin): bars that grow one after another
  function bars(x, y, w, h, vals, t0, o = {}) {
    const max = o.max ?? Math.max(...vals), n = vals.length, gap = o.gap ?? 30, bw = (w - gap * (n - 1)) / n, dur = o.dur ?? 0.5;
    const els = [];
    const g = node(x, y, { parent: o.parent }, () => {
      path(`M 0,0 L ${w},0`, { stroke: '#4a4a55', w: 3 });
      vals.forEach((v, i) => {
        const col = (o.colors && o.colors[i]) || C.gold;
        els.push({ r: rect(i * (bw + gap), 0, bw, 0, { fill: col, glow: col, gs: 6 }), v, i });
        if (o.labels) text(o.labels[i], i * (bw + gap) + bw / 2, 40, { size: 30, weight: 400, color: C.dim });
      });
    });
    dyn((t) => els.forEach(({ r, v, i }) => {
      const at = (o.at && o.at[i]) ?? t0 + i * (dur * 0.8), u = ease.out(clamp01((t - at) / dur)), hh = (v / max) * h * u;
      r.setAttribute('y', (-hh).toFixed(1)); r.setAttribute('height', hh.toFixed(1));
    }));
    return g;
  }
  // rupee(x, y, {s, color}): a big glowing ₹ sign
  function rupee(x, y, o = {}) {
    return node(x, y, { s: o.s ?? 1, parent: o.parent }, () => text('₹', 0, 40, { size: 220, color: o.color || C.gold, glow: o.color || C.gold, weight: 800 }));
  }

  Object.assign(E, { coin, note, coinStack, moneyTank, wallet, piggy, bank, card, house, shop, goldBar, billDoc, calendar, priceTag, bars, rupee });
})();
