// Highway dhaba v2 (annotated hook: the real dhaba, the bus pulling in, the driver's FREE plate) — a 1080×1920 DhanHelp Short (78 s), narration input/dhabha.mp3 (Kushagra's own recording, untouched:
// `cs new --voice raw --tail 0.4`; script input/dhaba-business.txt).
// Three acts: hook (₹9 lakh sold, ₹1,85,000 kept, "feeds the bus drivers for free — that's the business"), the
// waterfall (200 plates × ₹150 → six bills → ₹1,85,000 left), the aha (half the plates come off 4 buses; 2 free
// plates bring 25 paying; lose the buses → −₹70,000; "it sells a stop") and a hard cut to black on "next".
// One illustrative dhaba: every figure is the narrator's worked example (output/dhaba-business/script.md); the gas
// price is the real Delhi rate from 1 Nov 2026; crews eating free is a reported practice (Tribune).
// Real objects: the plates are a real steel-thali cut-out repeated to the spoken counts (200 / 4 × 25 / 2 vs 25).
// Transcript quirks: "dhaba" → "docker", "catch" → "goods", "eighty-five" → "35", "or juice" → "won't you".
const CS = window.CS, D = window.DOCU;
const { kicker, line, tape, stamp, cross, ring, logo, punch, thumbnail, sfx, music, stress, shake, ease, clamp01 } = CS;
// Narration = Kushagra's own recording (input/dhabha.mp3, `cs new --voice raw`: as recorded, no cuts, no speed-up).
// The storyboard was cued on the earlier 28-sentence transcript; OLD maps each of those words to its time in this
// recording (difflib word alignment), so T/S/E keep the old sentence ids.
const OLD = {"S1": [["This", 0.4, 0.68], ["highway", 0.68, 1.02], ["docker", 1.02, 1.56], ["sells", 1.56, 1.88], ["9", 1.88, 2.36], ["lakh", 2.36, 2.6], ["a", 2.6, 2.7], ["month", 2.7, 3.34], ["and", 3.34, 3.56], ["keeps", 3.56, 3.82], ["1", 3.82, 4.16], ["lakh", 4.16, 4.46], ["35", 4.46, 4.84], ["thousands", 4.84, 5.34], ["and", 5.9, 6.0], ["it", 6.0, 6.28], ["feeds", 6.28, 6.58], ["the", 6.58, 6.92], ["bus", 6.92, 7.1], ["drivers", 7.1, 7.46], ["for", 7.46, 7.82], ["free.", 7.82, 8.66]], "S2": [["That's", 8.66, 8.96], ["not", 8.96, 9.12], ["charity.", 9.12, 9.78]], "S3": [["That's", 9.78, 10.08], ["the", 10.08, 10.2], ["business.", 10.2, 10.7]], "S4": [["200", 11.2, 11.64], ["plates", 11.64, 11.96], ["a", 11.96, 12.18], ["day", 12.18, 12.66], ["at", 12.66, 12.86], ["150", 12.86, 13.5], ["rupees", 13.5, 13.9], ["each.", 13.9, 14.4]], "S5": [["That's", 15.0, 15.38], ["9", 15.38, 15.64], ["lakh", 15.64, 15.92], ["a", 15.92, 16.04], ["month.", 16.04, 16.94]], "S6": [["Now", 16.94, 17.1], ["the", 17.1, 17.28], ["bills.", 17.28, 17.78]], "S7": [["Groceries", 18.28, 18.88], ["3", 18.88, 19.42], ["lakh", 19.42, 19.8], ["60", 19.8, 20.04], ["thousand.", 20.04, 20.54]], "S8": [["10", 21.12, 21.36], ["cooks", 21.36, 21.6], ["and", 21.6, 21.9], ["helpers", 21.9, 22.46], ["1", 22.46, 22.76], ["lakh", 22.76, 23.18], ["50", 23.18, 23.46], ["thousand.", 23.46, 23.96]], "S9": [["The", 24.48, 24.7], ["land", 24.7, 24.88], ["and", 24.88, 25.06], ["the", 25.06, 25.26], ["truck", 25.26, 25.42], ["parking", 25.42, 26.16], ["1", 26.16, 26.5], ["lakh.", 26.5, 27.42]], "S10": [["Gas", 27.42, 27.74], ["and", 27.74, 27.92], ["tandoor", 27.92, 28.3], ["code", 28.3, 28.76], ["60", 28.76, 29.06], ["thousand.", 29.06, 29.6]], "S11": [["Electricity", 29.6, 30.1], ["and", 30.86, 31.08], ["the", 31.08, 31.26], ["generator", 31.26, 31.96], ["30", 31.96, 32.26], ["thousand.", 32.26, 32.76]], "S12": [["And", 33.28, 33.94], ["free", 33.94, 34.14], ["meals", 34.14, 34.88], ["for", 34.88, 35.02], ["the", 35.02, 35.24], ["drivers", 35.24, 35.98], ["15", 35.98, 36.28], ["thousand.", 36.28, 36.78]], "S13": [["7", 37.28, 37.6], ["lakh", 37.6, 37.78], ["15", 37.78, 38.06], ["thousand", 38.06, 38.38], ["out.", 38.38, 38.78]], "S14": [["1", 38.78, 39.02], ["lakh", 39.02, 39.18], ["85", 39.18, 39.48], ["thousand", 39.48, 39.82], ["left.", 39.82, 40.76]], "S15": [["Now", 40.76, 40.92], ["the", 40.92, 41.1], ["goods.", 41.1, 42.08]], "S16": [["Half", 42.08, 42.28], ["those", 42.28, 42.58], ["plates", 42.58, 42.84], ["come", 42.84, 43.16], ["off", 43.16, 43.32], ["for", 43.32, 43.58], ["buses", 43.58, 43.84], ["a", 43.84, 44.06], ["day.", 44.06, 44.52]], "S17": [["25", 44.52, 44.92], ["passengers", 44.92, 45.36], ["each.", 45.36, 45.86]], "S18": [["The", 46.38, 46.66], ["driver", 46.66, 46.88], ["stops", 46.88, 47.14], ["here", 47.14, 47.62], ["because", 47.62, 47.94], ["he", 47.94, 48.18], ["eats", 48.18, 48.44], ["free.", 48.44, 49.36]], "S19": [["Two", 49.36, 49.6], ["free", 49.6, 49.84], ["plates", 49.84, 50.18], ["bring", 50.18, 50.56], ["25", 50.56, 51.2], ["paying", 51.2, 51.52], ["ones.", 51.52, 52.02]], "S20": [["Lose", 52.56, 52.82], ["the", 52.82, 53.02], ["buses", 53.02, 53.32], ["and", 53.32, 53.9], ["100", 53.9, 54.2], ["plates", 54.58, 54.94], ["disappear.", 54.94, 55.44]], "S21": [["But", 56.16, 56.38], ["the", 56.38, 56.64], ["cooks,", 56.64, 57.16], ["the", 57.16, 57.44], ["land", 57.44, 57.84], ["and", 57.84, 58.04], ["the", 58.04, 58.38], ["stove", 58.38, 58.76], ["cost", 58.76, 59.0], ["the", 59.0, 59.22], ["same.", 59.22, 60.04]], "S22": [["4", 60.04, 60.24], ["and", 60.24, 60.38], ["a", 60.38, 60.44], ["half", 60.44, 60.6], ["lakh", 60.6, 60.84], ["in,", 60.84, 61.44], ["5", 61.44, 61.72], ["lakh", 61.72, 61.92], ["20", 61.92, 62.16], ["thousand", 62.16, 62.48], ["out.", 62.48, 63.42]], "S23": [["A", 63.42, 63.64], ["70", 63.64, 63.9], ["thousand", 63.9, 64.24], ["rupee", 64.24, 64.52], ["loss.", 64.52, 65.46]], "S24": [["So", 65.46, 65.76], ["a", 65.76, 66.2], ["highway", 66.2, 66.42], ["docker", 66.42, 66.76], ["doesn't", 66.76, 67.16], ["really", 67.16, 67.52], ["sell", 67.52, 67.72], ["food.", 67.72, 68.62]], "S25": [["It", 68.62, 68.82], ["sells", 68.82, 69.06], ["a", 69.06, 69.3], ["pit", 69.3, 69.52], ["stop.", 69.3, 69.52]], "S26": [["And", 69.52, 70.1], ["its", 70.1, 70.44], ["most", 70.44, 70.68], ["valuable", 70.68, 71.02], ["customer", 71.02, 71.76], ["is", 71.76, 71.96], ["the", 71.96, 72.08], ["one", 72.08, 72.2], ["who", 72.2, 72.36], ["eats", 72.36, 72.62], ["free.", 72.62, 73.58]], "S27": [["The", 73.58, 73.94], ["coaching", 73.58, 73.94], ["center", 73.94, 74.3], ["won't", 74.3, 74.58], ["you", 74.58, 74.86], ["shop?", 74.86, 75.74]], "S28": [["Which", 75.74, 76.0], ["business", 76.0, 76.36], ["should", 76.36, 76.6], ["I", 76.6, 76.82], ["break", 76.82, 76.98], ["down", 76.98, 77.16], ["next?", 77.16, 77.51]]};
const nrm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const T = (id, word, n = 0, edge = 's') => {
  const ws = OLD[id], ex = ws.filter((w) => nrm(w[0]) === nrm(word)), hits = ex.length ? ex : ws.filter((w) => nrm(w[0]).startsWith(nrm(word)));
  const h = hits[n]; if (!h) throw new Error(`word not found: ${id} "${word}" #${n}`);
  return edge === 'e' ? h[2] : h[1];
};
const { K: K0, headline, box, bleed, rack, num, source, panel, progress, hush, arrow } = D;
const { RED, GREEN, YEL, WHITE } = D.COLORS;

D.storyboard(async () => {
  const S = (id) => OLD[id][0][1];
  const E = (id) => OLD[id][OLD[id].length - 1][2];
  const P = (id) => 'assets/photos/' + id + '.png';
  const pop = (el, t, t0, d = 0.22) => { if (!el) return; const u = clamp01((t - t0) / d); el.style.opacity = u.toFixed(2); el.style.transform = `scale(${(0.6 + 0.4 * ease.out(u) + 0.12 * Math.sin(Math.PI * u)).toFixed(3)})`; };
  const bold = (l) => { l.el.style.fontWeight = 900; return l; };
  const END = E('S28') + 0.15;

  // extra beats so nothing sits still for more than 2.5 s — flushed onto the card they fall in
  const XB = [T('S8', 'thousand'), T('S9', 'The'), T('S10', 'thousand'), T('S11', 'Electricity'), T('S12', 'And'), T('S12', 'meals')].sort((a, b) => a - b);
  let xi = 0;
  const K = (t, bg, o) => { while (xi < XB.length && XB[xi] < t) punch(XB[xi++], 1.015); return K0(t, bg, o); };

  // a grid of real thali cut-outs; returns the <img> elements so a tick can light / fade them
  const plateGrid = (x, y, cols, n, cell, o = {}) => {
    const rows = Math.ceil(n / cols), W = cols * cell, H = rows * cell;
    let s = '';
    for (let i = 0; i < n; i++) s += `<img class="p${i}" src="${P('thali')}" style="position:absolute;left:${(i % cols) * cell + 1}px;top:${Math.floor(i / cols) * cell + 1}px;width:${cell - 2}px;height:${cell - 2}px;object-fit:contain;opacity:0">`;
    const a = box(x, y, W, H, `<div style="position:relative;width:${W}px;height:${H}px">${o.under || ''}${s}${o.over || ''}</div>`, { t: o.t, anim: 'fade' });
    return { a, els: [...Array(n).keys()].map((i) => a.el.querySelector('.p' + i)), W, H };
  };
  const lit = (e, u, base = 0.18) => {
    e.style.opacity = (base + (1 - base) * u).toFixed(2);
    e.style.filter = u < 1 ? `grayscale(${(1 - u).toFixed(2)}) brightness(${(0.6 + 0.4 * u).toFixed(2)})` : 'drop-shadow(0 3px 4px rgba(0,0,0,.4))';
  };

  // simple money rows (label left, value right) that light up as each line is spoken
  function receipt(x, y, w, rows, o = {}) {
    const rh = o.rh ?? 140, gap = o.gap ?? 20, fg = '#E9ECF3', bgc = 'rgba(255,255,255,.07)', hl = 'rgba(242,194,48,.18)';
    let h = '';
    rows.forEach((r, i) => {
      h += `<div class="r" style="position:absolute;left:0;top:${i * (rh + gap)}px;width:${w}px;height:${rh}px;display:flex;align-items:center;gap:26px;padding:0 32px;box-sizing:border-box;border-radius:22px;background:${bgc};opacity:0">
        <div style="flex:1;font:800 ${o.ls ?? 50}px Inter;color:${fg};line-height:1.1">${r.label}</div>
        <div class="v" style="font:900 ${o.vs ?? 84}px Inter;letter-spacing:-.03em;color:${r.color || RED};opacity:0;white-space:nowrap">${r.value}</div></div>`;
    });
    const H = rows.length * (rh + gap) - gap;
    const a = box(x, y, w, H, `<div style="position:relative;width:${w}px;height:${H}px">${h}</div>`, { t: o.t, anim: 'fade' });
    const R = [...a.el.querySelectorAll('.r')];
    a.it.tick = (t) => {
      let act = -1;
      rows.forEach((r, i) => { if (t >= r.lt - 0.05) act = i; });
      R.forEach((e, i) => {
        const r = rows[i], u = clamp01((t - (r.lt - 0.1)) / 0.25);
        e.style.opacity = (u * (act >= 0 && i < act ? 0.45 : 1)).toFixed(2);
        e.style.transform = `translateX(${((1 - ease.out(u)) * -60).toFixed(1)}px)`;
        e.style.background = i === act ? hl : bgc;
        pop(e.querySelector('.v'), t, r.vt);
      });
    };
    rows.forEach((r) => { sfx('pop', r.vt, { gain: 0.45 }); punch(r.vt, 1.025); });
    return a;
  }

  // bill rows with a real photo: photo left, the label over the big value right
  function bills(x, y, w, rows, o = {}) {
    const rh = o.rh ?? 210, gap = o.gap ?? 26, iw = Math.round((rh - 24) * 1.3), hl = 'rgba(242,194,48,.16)', bgc = 'rgba(255,255,255,.06)';
    let h = '';
    rows.forEach((r, i) => {
      h += `<div class="r" style="position:absolute;left:0;top:${i * (rh + gap)}px;width:${w}px;height:${rh}px;display:flex;align-items:center;gap:30px;padding:0 24px 0 12px;box-sizing:border-box;border-radius:24px;background:${bgc};opacity:0">
        <div style="width:${iw}px;height:${rh - 24}px;border-radius:16px;overflow:hidden;flex:none;background:${r.cut ? '#1B2440' : 'none'}"><img src="${P(r.img)}" style="width:100%;height:100%;object-fit:${r.cut ? 'contain' : 'cover'};object-position:${r.pos || '50% 50%'}"></div>
        <div style="flex:1;min-width:0"><div style="font:800 44px Inter;color:#C9D2E8;line-height:1.1">${r.label}</div>
        <div class="v" style="font:900 92px Inter;letter-spacing:-.035em;color:${RED};opacity:0;white-space:nowrap;line-height:1.05;transform-origin:left center">${r.value}</div></div></div>`;
    });
    const H = rows.length * (rh + gap) - gap;
    const a = box(x, y, w, H, `<div style="position:relative;width:${w}px;height:${H}px">${h}</div>`, { t: o.t, anim: 'fade' });
    const R = [...a.el.querySelectorAll('.r')];
    a.it.tick = (t) => {
      let act = -1;
      rows.forEach((r, i) => { if (t >= r.lt - 0.05) act = i; });
      R.forEach((e, i) => {
        const r = rows[i], u = clamp01((t - (r.lt - 0.1)) / 0.25), base = Math.max(u, 0.3 * clamp01((t - o.t) / 0.2));
        e.style.opacity = (base * (i < act ? 0.5 : 1)).toFixed(2);
        e.style.transform = `translateX(${((1 - ease.out(u)) * -40).toFixed(1)}px)`;
        e.style.background = i === act ? hl : bgc;
        pop(e.querySelector('.v'), t, r.vt);
      });
    };
    rows.forEach((r) => { sfx('pop', r.vt, { gain: 0.45 }); punch(r.vt, 1.025); });
    return a;
  }

  // the calculation, written out: terms land on their words, a rule, then "= result"
  function eq(y, terms, res, o = {}) {
    const fs = o.size ?? 96, rs = res.size ?? 170, gl = res.glow || 'transparent', ink = o.ink || WHITE;
    const row = terms.map(([tx, , col], i) => `<span class="q${i}" style="opacity:0;display:inline-block;color:${col || ink}">${tx}</span>`).join('<span style="display:inline-block;width:26px"></span>');
    const H = Math.round(fs * 1.15) + 34 + Math.round(rs * 1.05);
    const a = box(72, y, 828, H, `<div style="position:relative;width:828px;height:${H}px;font-family:Inter;font-weight:900;letter-spacing:-.03em;white-space:nowrap">
      <div style="font-size:${fs}px;line-height:1.15">${row}</div>
      <div class="rule" style="position:absolute;left:0;top:${Math.round(fs * 1.15) + 12}px;height:6px;width:0;border-radius:3px;background:${o.rule || 'rgba(255,255,255,.55)'}"></div>
      <div class="res" style="position:absolute;left:0;right:0;top:${Math.round(fs * 1.15) + 34}px;font-size:${rs}px;line-height:1;letter-spacing:-.045em;opacity:0;color:${res.color};text-shadow:0 0 40px ${gl}"><span style="color:${o.eqColor || 'rgba(255,255,255,.6)'}">=</span> ${res.text}</div></div>`, { t: o.t ?? terms[0][1], anim: 'fade', dur: 0.15 });
    const qs = terms.map((_, i) => a.el.querySelector('.q' + i)), rule = a.el.querySelector('.rule'), re = a.el.querySelector('.res');
    a.it.tick = (t) => {
      qs.forEach((q, i) => pop(q, t, terms[i][1]));
      rule.style.width = (828 * ease.out(clamp01((t - (res.t - 0.3)) / 0.3))).toFixed(1) + 'px';
      pop(re, t, res.t, 0.3);
    };
    terms.forEach(([, tt]) => sfx('pop', tt, { gain: 0.4 }));
    sfx('hit', res.t, { gain: 0.5 }); punch(res.t, 1.04);
    return a;
  }


  // the hook's stage: a real highway dhaba (Sainik Dhaba, NH 53), the bus that pulls in, the driver's plate
  function stage(x, y, w, h, o) {
    const html = `<div style="position:relative;width:${w}px;height:${h}px;border-radius:28px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.55);border:4px solid rgba(255,255,255,.2)">
      <img class="bg" src="${P('nh53')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 50%;transform-origin:45% 45%">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,11,22,.45),rgba(7,11,22,0) 38%,rgba(7,11,22,.12))"></div>
      <img class="bus" src="${P('bus')}" style="position:absolute;left:480px;top:${h - 300}px;width:330px;height:258px;object-fit:contain;filter:drop-shadow(0 18px 14px rgba(0,0,0,.65));opacity:0">
      <img class="pl" src="${P('thali')}" style="position:absolute;left:46px;top:${h - 250}px;width:170px;height:202px;object-fit:contain;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 12px 12px rgba(0,0,0,.6));opacity:0">
      <div style="position:absolute;right:14px;bottom:12px;font:700 20px Inter;color:#fff;background:rgba(200,16,46,.9);padding:4px 10px;border-radius:6px;letter-spacing:.04em">ILLUSTRATION · NH 53 PHOTO</div>
    </div>`;
    const a = box(x, y, w, h, html, { t: o.t, anim: 'fade' });
    const bg = a.el.querySelector('.bg'), bus = a.el.querySelector('.bus'), pl = a.el.querySelector('.pl');
    const t0 = o.t;
    a.it.tick = (t) => {
      bg.style.transform = `scale(${(1.03 + 0.07 * clamp01((t - t0) / 9)).toFixed(4)})`;
      const u = ease.out(clamp01((t - o.busT) / 0.75));
      bus.style.opacity = t >= o.busT ? 1 : 0;
      bus.style.transform = `translateX(${((1 - u) * 560).toFixed(1)}px) rotate(${((1 - u) * -2).toFixed(2)}deg)`;
      pop(pl, t, o.plT, 0.25);
    };
    if (o.busT > t0) { sfx('whoosh', o.busT, { gain: 0.6 }); sfx('pop', o.busT + 0.7, { gain: 0.35 }); }
    sfx('pop', o.plT, { gain: 0.45 });
    // card coordinates of the props, for arrows and stamps
    return { a, bus: { x: x + 480, y: y + h - 300, w: 330, h: 258 }, plate: { cx: x + 131, cy: y + h - 149, r: 90 } };
  }

  // ═══ MUSIC · VOICE · CHAPTERS ═══
  music(0, 'intro'); music(S('S4') - 0.12, 'light'); music(S('S6') - 0.14, 'full'); hush(T('S14', '1') - 0.45, 0.4);
  music(S('S15') - 0.14, 'drop'); music(S('S16') - 0.12, 'full'); hush(T('S23', '70') - 0.4, 0.35);
  music(S('S24') - 0.14, 'drop'); music(S('S27') - 0.14, 'intro');
  stress(T('S1', 'keeps'), T('S1', 'thousands', 0, 'e'), 2.5); stress(T('S1', 'feeds'), E('S1'), 2.5); stress(S('S3'), E('S3'), 3);
  stress(S('S14'), E('S14'), 2.5); stress(T('S18', 'eats'), E('S18'), 2.5); stress(S('S23'), E('S23'), 3);
  stress(T('S25', 'stop'), E('S25'), 3); stress(T('S26', 'eats'), E('S26'), 2.5);
  const c4 = S('S4') - 0.12, c5 = S('S6') - 0.14, c7 = S('S15') - 0.14, c12 = S('S24') - 0.14;
  progress([['Takings', c4], ['Spend', c5], ['Twist', c7], ['Lesson', c12]], { end: END });

  // ═══ ACT 1 · HOOK ═══════════════════════════════════════════════════════════════════════════════════════════
  // 1 · the hook = thumbnail d come alive: white poster, "THIS DHABA FEEDS / BUS DRIVERS FREE", the money tag, the real
  //     dhaba with the bus and the driver's plate; notes, ring, arrow and ₹0 stamp land on the spoken words
  // hierarchy: the claim (headline) → the money (green tag) → the proof (the scene) → handwritten notes → the stamp
  K(0, 'paper', { full: true, poster: true });
  {
    const { posterPage, posterClaim, moneyTag, scene, prop, note, POSTER } = D;
    posterPage(0);
    scene(P('nh53'), { t: 0, y: 640, h: 830, pos: '60% 50%' });
    const bus = prop(P('bus'), { t: 0, x: 470, y: 1095, w: 430, h: 337 });
    const plate = prop(P('thali'), { t: 0, x: 66, y: 1140, w: 250, h: 298 });
    posterClaim('THIS DHABA FEEDS', 'BUS DRIVERS FREE', { t: 0 });
    moneyTag('STILL KEEPS ₹1,85,000 / MONTH', { t: 0 });
    // notes on the words
    note('this one', { t: 0.4, x: 80, y: 680, size: 84 });
    arrow(230, 790, 420, 990, { t: 0.55, color: '#FFFFFF', width: 20 });
    arrow(230, 790, 420, 990, { t: 0.55, color: POSTER.INK, width: 10 });
    note('₹9 lakh in sales', { t: T('S1', '9') - 0.05, x: 560, y: 690 });
    ring({ t: T('S1', 'keeps'), x: 96, y: 528, w: 888, h: 130, color: POSTER.GREEN, width: 9 });
    arrow(bus.x + 50, bus.y + 85, plate.x + 264, plate.y + 110, { t: T('S1', 'drivers'), color: '#E5383B', width: 11 });
    stamp('₹0', { t: T('S1', 'free') - 0.05, cx: 165, y: 990, size: 104, rot: -10 });
    line('(illustration · NH 53 file photo, KSRTC bus)', { t: 0, x: 72, y: 1446, font: 'sans', size: 24, color: '#6B6B6B' });
  }
  sfx('hit', 0.05, { gain: 0.4 });
  punch(T('S1', '9'), 1.03);
  punch(T('S1', 'keeps'), 1.03);
  punch(T('S1', '35'), 1.05);
  punch(T('S1', 'and', 1), 1.02);
  punch(T('S1', 'feeds'), 1.04);
  punch(T('S1', 'free'), 1.06);
  thumbnail(0.5);

  // 2 · that's not charity — that's the business                                           [full-bleed footage]
  let c = T('S2', "That's") - 0.1;
  K(c, 'navy', { in: 'zoom' });
  const bi = bleed('clip:busin', { t: c, dir: 'none', dim: 0.42, tag: 'Mandya (file footage)' });
  const h2 = headline('not *charity.*', { at: [T('S2', 'not'), T('S2', 'charity')], y: 560, size: 160 });
  const x2 = cross({ t: T('S2', 'charity', 0, 'e') - 0.2, x: 72, y: 570, w: 828, h: 190 });
  h2.out(S('S3') - 0.06, { to: 'up' });
  if (x2 && x2.out) x2.out(S('S3') - 0.06);
  rack(bi, S('S3') - 0.1, { blur: 6, dim: 0.3 });
  headline("that's the\n*business.*", { t: S('S3') - 0.05, at: [T('S3', "That's"), T('S3', 'the'), T('S3', 'business')], y: 600, size: 160 });
  punch(T('S2', 'charity'), 1.04);
  punch(T('S3', 'business'), 1.07);

  // ═══ ACT 2 · THE WATERFALL ══════════════════════════════════════════════════════════════════════════════════
  // 4 · 200 plates a day × ₹150 × 30 days = ₹9,00,000                                   [200 real thalis + maths]
  c = c4;
  K(c, 'paper');
  headline('*200* plates a day.', { at: [T('S4', '200'), T('S4', 'plates'), T('S4', 'a'), T('S4', 'day')], size: 110 });
  {
    const t0 = T('S4', '200'), t1 = T('S4', 'day', 0, 'e'), n = 200;
    const g = plateGrid(72 + 4, 450, 20, n, 41, { t: c });
    g.a.it.tick = (t) => g.els.forEach((e, i) => lit(e, clamp01((t - (t0 + (i * (t1 - t0)) / n)) / 0.12), 0.12));
    for (let k = 0; k < 10; k++) sfx('pop', t0 + (k * (t1 - t0)) / 10, { gain: 0.22, pitch: 1 + k * 0.03 });
    eq(940, [['× ₹150', T('S4', '150'), '#1A1A1A'], ['× 30 days', S('S5'), 'rgba(0,0,0,.55)']],
      { text: '₹9,00,000', t: T('S5', '9') - 0.05, color: '#15925F', size: 146 }, { t: c, ink: '#1A1A1A', rule: 'rgba(0,0,0,.35)', eqColor: 'rgba(0,0,0,.4)' });
    line('(illustration)', { t: c + 0.3, x: 72, y: 1400, font: 'sans', size: 26, color: 'muted' });
  }
  punch(T('S4', '150'), 1.04);
  punch(T('S5', 'month'), 1.02);

  // 5 · now the bills: groceries · 10 cooks & helpers · land & truck parking                   [photo bill rows]
  c = c5;
  K(c, 'ink');
  headline('now the *bills.*', { at: [c + 0.02, T('S6', 'the'), T('S6', 'bills')], size: 116 });
  bills(72, 400, 828, [
    { img: 'veg', pos: '50% 55%', label: 'groceries', value: '₹3,60,000', lt: T('S7', 'Groceries') - 0.1, vt: T('S7', '3') },
    { img: 'cooks', pos: '50% 40%', label: '10 cooks & helpers', value: '₹1,50,000', lt: T('S8', '10') - 0.1, vt: T('S8', '1') },
    { img: 'truck', pos: '50% 50%', label: 'land & truck parking', value: '₹1,00,000', lt: T('S9', 'land') - 0.15, vt: T('S9', '1') },
  ], { t: c });
  tape('40 % of every plate', { t: T('S7', 'thousand') - 0.05, cx: 486, y: 1150, size: 52, rot: -3 });
  line('(illustration · file photos)', { t: c + 0.3, x: 72, y: 1400, font: 'sans', size: 24, color: 'muted' });
  punch(T('S8', 'helpers'), 1.02);
  punch(T('S9', 'truck'), 1.02);

  // 6 · gas & tandoor coal · electricity & generator · free meals for the drivers             [photo bill rows]
  c = S('S10') - 0.14;
  K(c, 'navy', { in: 'whip' });
  headline('keep it *running.*', { at: [c + 0.02, c + 0.1, T('S10', 'tandoor')], size: 116 });
  bills(72, 400, 828, [
    { img: 'tandoor', pos: '50% 55%', label: 'gas & tandoor coal', value: '₹60,000', lt: T('S10', 'Gas') - 0.1, vt: T('S10', '60') },
    { img: 'genset', pos: '45% 55%', label: 'electricity & generator', value: '₹30,000', lt: T('S11', 'Electricity') - 0.1, vt: T('S11', '30') },
    { img: 'thali', cut: true, label: 'free meals for drivers', value: '₹15,000', lt: T('S12', 'free') - 0.3, vt: T('S12', '15') },
  ], { t: c });
  source('Gas: ₹2,820 a 19 kg commercial cylinder, Delhi, 1 Nov 2026', c + 0.6, { y: 1290 });
  punch(T('S11', 'generator'), 1.02);
  punch(T('S12', 'drivers'), 1.03);

  // 7 · ₹7,15,000 out — ₹1,85,000 left                                                          [big maths rows]
  c = S('S13') - 0.14;
  K(c, 'cobalt', { in: 'zoom' });
  kicker('the owner keeps', { t: c + 0.02 });
  receipt(72, 330, 828, [
    { label: 'money in', value: '₹9,00,000', color: WHITE, lt: c, vt: c + 0.02 },
    { label: 'bills', value: '−₹7,15,000', color: '#FF6B6B', lt: T('S13', '7') - 0.05, vt: T('S13', '7') },
  ]);
  box(72, 660, 828, 6, '<div style="width:828px;height:6px;border-radius:3px;background:rgba(255,255,255,.55)"></div>', { t: T('S14', '1') - 0.35, anim: 'wipe', dur: 0.3 });
  num('₹1,85,000', { t: T('S14', '1') - 0.05, x: 72, y: 730, size: 178, color: YEL, glow: 'rgba(242,194,48,.5)' });
  bold(line('left.', { t: T('S14', 'left') - 0.05, y: 1000, font: 'sans', size: 80, color: WHITE }));
  source('₹9,00,000 − ₹7,15,000 · worked example', c + 0.6, { y: 1290 });
  punch(T('S13', 'out'), 1.03);
  punch(T('S14', '1'), 1.06);
  punch(T('S14', 'left'), 1.03);

  // ═══ ACT 3 · THE AHA ════════════════════════════════════════════════════════════════════════════════════════
  // 8 · now the catch — half those plates come off 4 buses a day, 25 passengers each       [thali grid, 4 blocks]
  c = c7;
  K(c, 'navy', { in: 'flash' });
  headline('now the *catch.*', { at: [c + 0.02, T('S15', 'the'), T('S15', 'goods')], size: 116 }).out(S('S16') - 0.08, { to: 'up' });
  headline('half the plates come\noff *4 buses.*', { t: S('S16') - 0.05, y: 236, at: [T('S16', 'Half'), T('S16', 'those'), T('S16', 'plates'), T('S16', 'come'), T('S16', 'off'), T('S16', 'for'), T('S16', 'buses')], size: 96 });
  {
    const cell = 41, X = 76, Y = 560;
    // the left half of the grid (10 × 10) is the bus plates, in four 5 × 5 blocks
    const blockOf = (i) => { const col = i % 20, row = Math.floor(i / 20); return col < 10 ? (row < 5 ? 0 : 2) + (col < 5 ? 0 : 1) : -1; };
    const frames = [0, 1, 2, 3].map((b) => `<div class="bf${b}" style="position:absolute;left:${(b % 2) * 5 * cell - 3}px;top:${Math.floor(b / 2) * 5 * cell - 3}px;width:${5 * cell + 6}px;height:${5 * cell + 6}px;border:5px solid ${YEL};border-radius:14px;box-sizing:border-box;box-shadow:0 0 24px rgba(242,194,48,.55);opacity:0"></div>`).join('');
    const g = plateGrid(X, Y, 20, 200, cell, { t: c, over: frames });
    const BF = [0, 1, 2, 3].map((b) => g.a.el.querySelector('.bf' + b));
    const tb = [T('S16', 'for'), T('S16', 'buses'), T('S16', 'a'), T('S16', 'day')];
    g.a.it.tick = (t) => {
      g.els.forEach((e, i) => { const b = blockOf(i); lit(e, b < 0 ? 0.25 : clamp01((t - tb[b]) / 0.15), b < 0 ? 0.55 : 0.3); });
      BF.forEach((e, b) => pop(e, t, tb[b], 0.2));
    };
    tb.forEach((tt, k) => sfx('pop', tt, { gain: 0.5, pitch: 1 + k * 0.06 }));
    stamp('25 each = 100', { t: T('S17', '25') - 0.05, cx: 486, y: 1050, size: 84, rot: -4 });
    line('(illustration)', { t: c + 0.3, x: 72, y: 1400, font: 'sans', size: 26, color: 'muted' });
  }
  punch(T('S15', 'goods'), 1.04);
  punch(T('S16', 'buses'), 1.04);
  punch(T('S17', 'passengers'), 1.02);

  // 9 · the driver stops here because he eats free                          [callback to the hook's scene]
  c = S('S18') - 0.12;
  K(c, 'ink', { in: 'whip' });
  headline('the driver\neats *free.*', { at: [T('S18', 'The'), T('S18', 'driver'), T('S18', 'eats'), T('S18', 'free')], size: 130 });
  {
    const st = stage(72, 610, 828, 720, { t: c, busT: c + 0.05, plT: T('S18', 'here') });
    const p = st.plate, b = st.bus;
    arrow(b.x + 40, b.y + 70, p.cx + 95, p.cy - 30, { t: T('S18', 'because'), color: '#FF4D52', width: 10 });
    stamp('₹0', { t: T('S18', 'free') - 0.05, cx: p.cx + 50, y: p.cy - 200, size: 96, rot: -10 });
  }
  punch(T('S18', 'stops'), 1.03);
  punch(T('S18', 'free'), 1.05);

  // 10 · two free plates bring 25 paying ones                                              [2 thalis vs 25 thalis]
  c = S('S19') - 0.12;
  K(c, 'paper');
  headline('*2* free plates,\n*25* paying.', { at: [T('S19', 'Two'), T('S19', 'free'), T('S19', 'plates'), T('S19', '25'), T('S19', 'paying')], size: 110 });
  {
    const tL = T('S19', 'Two'), tR0 = T('S19', '25'), tR1 = T('S19', 'ones', 0, 'e');
    const L = plateGrid(92, 640, 1, 2, 190, { t: c });
    L.a.it.tick = (t) => L.els.forEach((e, i) => lit(e, clamp01((t - (tL + i * 0.12)) / 0.15), 0));
    const R = plateGrid(470, 560, 5, 25, 86, { t: c });
    R.a.it.tick = (t) => R.els.forEach((e, i) => lit(e, clamp01((t - (tR0 + (i * (tR1 - tR0)) / 25)) / 0.12), 0.1));
    for (let k = 0; k < 6; k++) sfx('pop', tR0 + (k * (tR1 - tR0)) / 6, { gain: 0.25, pitch: 1 + k * 0.04 });
    num('₹0', { t: T('S19', 'plates') - 0.05, x: 120, y: 1030, size: 96, color: RED });
    num('₹3,750 paid', { t: T('S19', 'paying') - 0.05, x: 470, y: 1036, size: 72, color: '#15925F' });
  }
  arrow(300, 760, 455, 760, { t: T('S19', 'bring'), color: '#15925F', width: 9 });
  { const l = line('brings', { t: T('S19', 'bring'), x: 292, y: 690, font: 'hand', size: 50, color: '#15925F' }); void l; }
  source('2 × ₹60 food cost · 25 × ₹150 · worked example', c + 0.5, { y: 1290 });
  punch(T('S19', '25'), 1.04);

  // 11 · lose the buses — 100 plates disappear; the cooks, the land, the stove cost the same      [grid + chips]
  c = S('S20') - 0.14;
  K(c, 'navy', { in: 'whip' });
  headline('lose the *buses.*', { at: [c + 0.02, T('S20', 'the'), T('S20', 'buses')], size: 116 }).out(S('S21') - 0.08, { to: 'up' });
  headline('cooks, land, stove:\nthe *same* bill.', { t: S('S21') - 0.05, y: 236, at: [T('S21', 'cooks'), T('S21', 'land'), T('S21', 'stove'), T('S21', 'stove') + 0.12, T('S21', 'cost'), T('S21', 'cost') + 0.12], size: 96 });
  {
    const cell = 41, tGo = T('S20', '100'), tGone = T('S20', 'disappear', 0, 'e');
    const g = plateGrid(76, 470, 20, 200, cell, { t: c });
    g.a.it.tick = (t) => g.els.forEach((e, i) => {
      const bus = i % 20 < 10, v = bus ? ease.io(clamp01((t - (tGo + ((i % 10) * (tGone - tGo)) / 10)) / 0.3)) : 0;
      lit(e, 1 - v, 0.06);
      e.style.transform = `translateY(${(v * 26).toFixed(1)}px)`;
    });
    sfx('whoosh', tGo, { gain: 0.5 });
    stamp('−100 plates', { t: T('S20', 'disappear') - 0.05, cx: 282, y: 600, size: 70, rot: -8 });
    // the bills that don't move: same photos, same values
    const chip = (x, img, pos, val, tt) => {
      const a = box(x, 960, 264, 300, `<div style="width:264px;height:300px;border-radius:22px;overflow:hidden;background:rgba(255,255,255,.07);border:4px solid rgba(255,255,255,.18)">
        <img src="${P(img)}" style="width:100%;height:190px;object-fit:cover;object-position:${pos}">
        <div style="font:900 52px Inter;letter-spacing:-.03em;color:#FF6B6B;text-align:center;padding-top:22px">${val}</div></div>`, { t: tt - 0.05, anim: 'pop' });
      sfx('pop', tt, { gain: 0.4 });
      return a;
    };
    chip(72, 'cooks', '50% 40%', '₹1,50,000', T('S21', 'cooks'));
    chip(354, 'truck', '50% 50%', '₹1,00,000', T('S21', 'land'));
    chip(636, 'tandoor', '50% 55%', '₹60,000', T('S21', 'stove'));
  }
  punch(T('S20', 'buses'), 1.03);
  punch(T('S21', 'same'), 1.04);

  // 12 · ₹4,50,000 in, ₹5,20,000 out — a ₹70,000 loss                                         [big maths rows]
  c = S('S22') - 0.14;
  K(c, 'ink', { in: 'zoom' });
  kicker('without the buses', { t: c + 0.02 });
  receipt(72, 330, 828, [
    { label: 'money in', value: '₹4,50,000', color: WHITE, lt: c + 0.02, vt: T('S22', '4') },
    { label: 'bills', value: '−₹5,20,000', color: '#FF6B6B', lt: T('S22', '5') - 0.05, vt: T('S22', '5') },
  ], { t: c });
  box(72, 660, 828, 6, '<div style="width:828px;height:6px;border-radius:3px;background:rgba(255,255,255,.55)"></div>', { t: T('S23', '70') - 0.35, anim: 'wipe', dur: 0.3 });
  num('−₹70,000', { t: T('S23', '70') - 0.05, x: 72, y: 730, size: 180, color: RED, glow: 'rgba(229,56,59,.45)' });
  bold(line('a month, lost.', { t: T('S23', 'loss') - 0.05, y: 1010, font: 'sans', size: 76, color: WHITE }));
  source('groceries ₹1,80,000 + fixed ₹3,40,000 · worked example', c + 0.6, { y: 1290 });
  shake(T('S23', '70'), 10, 0.3);
  punch(T('S22', 'out'), 1.03);
  punch(T('S23', 'loss'), 1.04);

  // 13 · so a highway dhaba doesn't really sell food — it sells a stop                 [full-bleed footage]
  c = c12;
  K(c, 'cobalt', { in: 'flash' });
  const rt = bleed('clip:roti', { t: c, dir: 'none', dim: 0.5, seek: 5.6, tag: 'Old Delhi (file footage)' });
  kicker('a highway dhaba', { t: c + 0.02 });
  const h13 = headline("doesn't really\nsell *food.*", { at: [T('S24', 'doesn'), T('S24', 'really'), T('S24', 'sell'), T('S24', 'food')], size: 120 });
  const x13 = cross({ t: T('S24', 'food') + 0.15, x: 300, y: 400, w: 400, h: 130 });
  h13.out(S('S25') - 0.06, { to: 'up' });
  if (x13 && x13.out) x13.out(S('S25') - 0.06);
  rack(rt, S('S25') - 0.1, { blur: 8, dim: 0.5 });
  headline('it sells\na *stop.*', { t: S('S25') - 0.05, at: [T('S25', 'It'), T('S25', 'sells'), T('S25', 'a'), T('S25', 'stop')], y: 640, size: 190 });
  punch(T('S24', 'food'), 1.04);
  punch(T('S25', 'stop'), 1.07);

  // 14 · its most valuable customer — the one who eats free                         [the thali, ₹0 on the bill]
  c = T('S26', 'most') - 0.12;
  K(c, 'navy', { in: 'iris', at: [540, 1000] });
  headline('its most valuable\n*customer?*', { at: [c + 0.02, T('S26', 'most'), T('S26', 'valuable'), T('S26', 'customer')], size: 110 }).out(T('S26', 'is') + 0.05, { to: 'up' });
  headline('the one who\neats *free.*', { t: T('S26', 'one') - 0.05, y: 236, at: [T('S26', 'the'), T('S26', 'one'), T('S26', 'who'), T('S26', 'eats'), T('S26', 'free')], size: 120 });
  {
    const a = box(190, 620, 700, 780, `<div style="position:relative;width:700px;height:780px"><div style="position:absolute;left:50px;top:90px;width:600px;height:600px;border-radius:50%;background:radial-gradient(circle,rgba(242,194,48,.35) 0%,rgba(242,194,48,0) 70%)"></div>
      <img src="${P('thali')}" style="position:absolute;left:30px;top:0;width:640px;height:762px;object-fit:contain;filter:drop-shadow(0 24px 30px rgba(0,0,0,.6))"></div>`, { t: c, anim: 'fade' });
    void a;
  }
  stamp('₹0 bill', { t: T('S26', 'eats') - 0.05, cx: 540, y: 980, size: 110, rot: -8 });
  punch(T('S26', 'valuable'), 1.03);
  punch(T('S26', 'free'), 1.05);

  // 15 · coaching centre or juice shop? — which next                                     [identical split panels]
  c = T('S27', 'coaching') - 0.12;
  K(c, 'ink');
  headline('coaching centre\nor *juice shop?*', { at: [T('S27', 'coaching'), T('S27', 'center'), T('S27', 'won'), T('S27', 'you'), T('S27', 'shop')], size: 92 }).out(T('S27', 'shop') + 0.3, { to: 'up' });
  headline('which one should I\nbreak down *next?*', { t: S('S28') - 0.05, y: 236, at: [T('S28', 'Which'), T('S28', 'business'), T('S28', 'should'), T('S28', 'I'), T('S28', 'break'), T('S28', 'down'), T('S28', 'next')], size: 92 });
  panel(72, 560, 400, 640, { t: c, img: P('coaching'), imgH: 470, pos: '55% 50%', title: '', value: 'option 1', vsize: 64, border: YEL });
  panel(500, 560, 400, 640, { t: T('S27', 'won') - 0.05, img: P('juice'), imgH: 470, pos: '45% 50%', title: '', value: 'option 2', vsize: 64, border: YEL });
  tape('comment below ↓', { t: T('S28', 'next') + 0.05, x: 78, y: 1260, size: 64, rot: -3 });
  line('(file photos)', { t: c + 0.3, x: 72, y: 1400, font: 'sans', size: 24, color: 'muted' });
  punch(T('S27', 'shop'), 1.03);
  punch(T('S28', 'next'), 1.04);

  D.blackout(END);
});
