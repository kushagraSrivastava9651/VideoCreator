// 2026 market crash — five dominoes. A 1920×1080 long-form DhanHelp documentary (8 min 40 s) on the case-study engine.
// v2 (review notes): varied compositions (split / mirrored split / full-bleed footage / centred type / full-width data),
// a slow zoom-and-pan on every still, real footage wherever Commons has it, faster type, 3D dominoes with icons,
// an intraday candle crash, an oil price-chain infographic, an FPI outflow counter and drain, a US-yield vs FPI-outflow
// chart from real data, and a real screen capture of the DhanHelp SIP calculator with a tapping thumb.
// Every figure on screen was checked (output/market-crash-2026/fact-check.md). Spoken figures that could not be
// confirmed are NOT shown (₹3.9 lakh crore on 19 Oct, "16 of 18", "$1 trillion" on 14 Oct, the Choice Wealth quote).
const CS = window.CS, D = window.DOCU;
const { kicker, line, big, tape, stamp, backdrop, cross, ring, icon, doc, barchart, logo, punch, thumbnail, T, seg, sfx, music, stress, shake, ease, clamp01 } = CS;
const { K, headline, box, pic, bleed, chip, arrow, num, counter, source, dominoes, tchart, series, scale, panel, check, ticker, phoneCapture, NEVER, PAST } = D;
const { RED, GREEN, YEL, WHITE, MUTED } = D.COLORS;

D.storyboard(async () => {
  const S = (id) => seg(id).start;
  const E = (id) => seg(id).end;
  const P = (id) => 'assets/photos/' + id + '.png';
  const ICON = window.ICONSET;
  // the chain device: the five reasons, in order
  const DLAB = ['WAR & OIL', 'THE RUPEE', 'FOREIGN SELLING', 'THE FED', 'THE AI TRADE'];
  const DICON = ['droplet', 'indian-rupee', 'globe', 'landmark', 'cpu'];
  const CHAIN = { labels: DLAB, icons: DICON };

  // ═══ MUSIC — tension builds through the crash, calms for the conclusion ═══════════════════════════════════════
  music(0, 'intro'); music(S('S4') - 0.2, 'light'); music(S('S9'), 'full'); music(S('S11') - 0.1, 'intro'); music(S('S12'), 'light');
  music(S('S14') - 0.1, 'drop'); music(S('S21'), 'light'); music(S('S27') - 0.1, 'drop'); music(S('S36'), 'light'); music(S('S41'), 'full');
  music(S('S46'), 'light'); music(S('S55'), 'full'); music(S('S61'), 'light'); music(S('S67'), 'full'); music(S('S69'), 'light');
  music(S('S75'), 'full'); music(S('S79'), 'light'); music(S('S81'), 'full'); music(S('S90') - 0.1, 'drop'); music(S('S95'), 'light');
  music(S('S99'), 'full'); music(S('S101'), 'light'); music(S('S108'), 'intro'); music(S('S116'), 'light'); music(E('S120') + 0.1, 'intro');

  const TICK = [['NIFTY 50', '22,331 · 30 MAR', false], ['USD/INR', '95.14 · 30 MAR · RECORD', false], ['BRENT', '~$110 · OCT', false],
    ['FPI OUTFLOW 2026', '₹3.12 LAKH CR', false], ['SENSEX', '−876 PTS · 19 OCT', false], ['KOSPI', '−7.57% · 15 OCT', false], ['US 10-YR', '5.31% · 5 OCT', true]];

  // ═══ COLD OPEN ══════════════════════════════════════════════════════════════════════════════════════════════
  // 1 · hook — real CENTCOM footage of the 28 Feb strikes                                     [full-bleed footage]
  K(0, 'ink');
  backdrop('clip:strike_hook', { t: 0, fade: 0.55, dim: 0.12, tag: 'U.S. CENTCOM footage · Operation Epic Fury · 28 Feb 2026' });
  kicker('28 February 2026', { t: 0 });
  headline('the first missiles\nhit *iran.*', { t: 0, stagger: 0, size: 112 });
  logo({ t: 0, cx: 1772, cy: 112, size: 96 });
  sfx('boom', T('S1', 'missiles'), { gain: 0.7 }); shake(T('S1', 'hit'), 10, 0.35);
  thumbnail(2.2);

  // 2 · Dalal Street, thousands of km away — Mumbai from the air + a glowing market ticker   [full-bleed footage]
  let c = S('S2') - 0.12;
  K(c, 'navy');
  bleed('clip:mumbai_aerial', { dir: 'bottom', fade: 0.5, dim: 0.18 });
  kicker('Mumbai · Dalal Street', { t: c + 0.02 });
  headline('thousands of\nkilometres *away.*', { at: [c + 0.05, T('S2', 'thousands'), T('S2', 'kilometers'), T('S2', 'away')], size: 104 });
  pic(P('bse'), { t: c + 0.25, x: 1290, y: 300, w: 520, h: 360, frame: 'plain', rot: 3, pos: '50% 35%', tag: 'BSE · Dalal Street' });
  ticker(TICK, { t: c });
  line('Mumbai (file footage)', { x: 96, y: 880, font: 'sans', size: 20, color: 'muted', t: c + 0.3 });

  // 3 · it didn't matter                                                                         [centred type]
  c = 7.9;
  K(c, 'ink', { in: 'flash', full: true });
  headline("it didn't *matter.*", { at: [c + 0.03, c + 0.08, T('S3', 'matter')], size: 170, align: 'center', y: 420 });
  sfx('hit', T('S3', 'matter'), { gain: 0.6 });

  // 4 · ₹28 lakh crore gone in eight weeks — the loss counts up as it is spoken              [full-width figure]
  c = S('S4') - 0.14;
  K(c, 'navy', { full: true });
  kicker('Eight months later', { t: c + 0.02, x: 96 });
  headline('indian investors have watched', { at: [c + 0.05, T('S4', 'Indian'), T('S4', 'investors'), T('S4', 'have'), T('S4', 'watched')], size: 64, y: 230, x: 96 });
  counter([[c + 0.1, 0], [T('S4', '28') + 0.2, 28]], { fmt: (v) => '₹' + Math.round(v) + ' lakh crore', x: 90, y: 330, size: 230, color: RED, glow: 'rgba(229,56,59,.45)' });
  sfx('riser', c + 0.1, { dur: T('S4', '28') - c - 0.1, gain: 0.35 }); sfx('boom', T('S4', '28'), { gain: 0.6 });
  headline('*disappear* in just eight weeks.', { at: [T('S4', 'disappear'), T('S4', 'in'), T('S4', 'just'), T('S4', 'eight'), T('S4', 'weeks')], size: 88, y: 600, x: 96 });
  source('Investor wealth lost over the Nifty 50’s eight-week losing streak (BSE market value), Aug–Sep 2026', T('S4', 'weeks'));
  punch(T('S4', '28'), 1.05); shake(T('S4', '28') + 0.05, 8, 0.3);
  stress(T('S4', 'more'), E('S4'), 2);

  // 5 · the longest losing streak in 25 years — eight weekly losses                       [mirrored split]
  c = S('S5') - 0.14;
  K(c, 'ink', { colX: 1060, colW: 760 });
  kicker('Nifty 50 · weekly closes', { t: c + 0.02 });
  headline('its longest losing\nstreak in *25 years.*', { sync: 'S5', size: 96 });
  {
    const n = 8, bw = 66, gp = 28;
    let s = '<svg width="820" height="660" style="overflow:visible">';
    for (let i = 0; i < n; i++) {
      const top = 40 + i * 54;
      s += `<g class="wk" opacity="0"><line x1="${i * (bw + gp) + bw / 2}" x2="${i * (bw + gp) + bw / 2}" y1="${top - 22}" y2="${top + 150}" stroke="${RED}" stroke-width="5"/><rect x="${i * (bw + gp)}" y="${top}" width="${bw}" height="120" rx="6" fill="${RED}" style="filter:drop-shadow(0 0 12px rgba(229,56,59,.6))"/><text x="${i * (bw + gp) + bw / 2}" y="${top + 200}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="24" fill="${MUTED}">W${i + 1}</text></g>`;
    }
    const a = box(110, 200, 820, 660, s + '</svg>', { t: c + 0.05, anim: 'fade', free: true });
    const ws = [...a.el.querySelectorAll('.wk')], t0 = c + 0.15, dt = (T('S5', 'years') - t0) / n;
    a.it.tick = (t) => ws.forEach((g, i) => g.setAttribute('opacity', clamp01((t - t0 - i * dt) / 0.15).toFixed(2)));
    for (let i = 0; i < n; i++) sfx('tick', t0 + i * dt, { gain: 0.7, pitch: -i * 0.4 });
    line('8 straight weekly losses', { x: 1064, y: 470, font: 'sans', size: 44, color: RED, t: T('S5', 'years') }).el.style.fontWeight = 900;
  }

  // 6 · not one bad day — a chain reaction                                                        [centred type]
  c = S('S6') - 0.14;
  K(c, 'navy', { full: true });
  headline("this wasn't one bad day.", { sync: 'S6', size: 96, align: 'center', y: 300 });
  headline('it was a *chain reaction.*', { sync: 'S7', t: S('S7') - 0.1, size: 130, align: 'center', y: 470 });
  punch(T('S7', 'chain'), 1.04);

  // 7 · five dominoes, each knocking over the next (reasons still hidden)                          [3D dominoes]
  c = S('S8') - 0.12;
  K(c, 'cobalt', { full: true });
  headline('*five* dominoes.', { at: [c + 0.05, T('S8', 'dominoes')], size: 110, align: 'center', y: 110 });
  {
    const f0 = T('S8', 'knocking') - 0.25;
    dominoes({ ...CHAIN, t: c + 0.05, y: 220, falls: [f0, f0 + 0.3, f0 + 0.6, f0 + 0.9, f0 + 1.2], reveal: [NEVER, NEVER, NEVER, NEVER, NEVER] });
  }

  // 8 · the last one fell in South Korea — Seoul's financial district                      [full-bleed footage]
  c = S('S9') - 0.12;
  K(c, 'ink');
  bleed('clip:seoul_view', { fade: 0.62, dim: 0.15, tag: 'Seoul, from the 63 Building (file footage)' });
  kicker('Last week · South Korea', { t: c + 0.02 });
  headline('the last one fell\nin *south korea.*', { at: [c + 0.05, T('S9', 'one'), T('S9', 'fell'), T('S9', 'in'), T('S9', 'South'), T('S9', 'Korea')], size: 100 });
  counter([[T('S9', 'market'), 0], [T('S9', '7') + 0.15, -7.57]], { fmt: (v) => 'KOSPI ' + (v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + '%', x: 96, y: 470, size: 120, color: RED, glow: 'rgba(229,56,59,.5)' });
  sfx('boom', T('S9', '7'), { gain: 0.5 });
  line('in a single day · 15 October 2026', { x: 100, y: 610, font: 'serif', size: 50, t: T('S9', 'single') });
  source('KOSPI close, 15 Oct 2026: 5,554.22 (−7.57%), Korea Exchange via Qatar News Agency', T('S9', 'single'));
  stress(T('S9', 'market'), E('S9'), 2);

  // 9 · nine minutes, every domino — and one number most investors ignore                     [3D row + card]
  c = S('S10') - 0.12;
  K(c, 'navy', { full: true });
  headline('every domino. and *one number*\nmost investors are ignoring.', { sync: 'S10', size: 80, y: 120 });
  dominoes({ ...CHAIN, t: T('S10', 'every') - 0.1, cx: 640, y: 360, scale: 0.85, ly: 860, labels: ['?', '?', '?', '?', '?'], reveal: [NEVER, NEVER, NEVER, NEVER, NEVER] });
  {
    const a = box(1380, 380, 380, 420, `<div style="width:380px;height:420px;border-radius:26px;background:${YEL};display:flex;align-items:center;justify-content:center;font:900 260px Inter;color:#111;box-shadow:0 0 60px rgba(242,194,48,.55)">?</div>`, { t: T('S10', 'number') - 0.1, anim: 'pop' });
    a.it.base = 'rotate(4deg)';
    sfx('ding', T('S10', 'number'), { gain: 0.6 });
    ring({ t: T('S10', 'ignoring') - 0.2, x: 1340, y: 340, w: 460, h: 500, color: RED });
  }

  // 10 · let's rewind                                                                              [centred type]
  c = S('S11') - 0.2;
  K(c, 'ink', { in: 'leak', full: true });
  sfx('record', c); sfx('stop', c, { dur: 0.9, gain: 0 });
  big("◀◀ let's rewind", { t: c + 0.05, size: 150, align: 'center', y: 420, color: 'acc' });

  // ═══ THE FALL — Nifty journey (full-width chart) ═════════════════════════════════════════════════════════════
  const NIFTY = (at) => ({
    x: 96, y: 300, w: 1728, h: 620, xmin: 0, xmax: 10, ymin: 20000, ymax: 29000, yticks: [22000, 24000, 26000, 28000], padL: 140,
    xticks: [[0.5, 'Jan'], [1.5, 'Feb'], [2.5, 'Mar'], [3.5, 'Apr'], [4.5, 'May'], [5.5, 'Jun'], [6.5, 'Jul'], [7.5, 'Aug'], [8.5, 'Sep'], [9.6, 'Oct']],
    pts: [
      { x: 0.3, y: 26373, label: '26,373', sub: 'record · January', at: at[0], dx: 60 },
      { x: 2.97, y: 22331, label: '22,331', sub: '30 Mar · −15%', at: at[1], pos: 'below' },
      { x: 6.5, y: 24200, label: '~24,200', sub: 'July', at: at[2] },
      { x: 9.0, y: 22422, label: '', sub: '8 weeks down', at: at[3], pos: 'below', dx: -80 },
      { x: 9.65, y: 22800, label: '~22,800', sub: '21 Oct', at: at[4], pos: 'above', dx: -30 },
    ],
  });

  // 11 · January: a record high; brokerages call for 28,000+
  c = S('S12') - 0.12;
  K(c, 'navy', { full: true });
  kicker('January 2026 · Nifty 50', { t: c + 0.02, x: 96 });
  headline('a *record high.*', { at: [c + 0.05, T('S12', 'record'), T('S12', 'record') + 0.1], size: 96, x: 96 });
  {
    const o = NIFTY([T('S12', '26'), NEVER, NEVER, NEVER, NEVER]);
    o.refs = [{ y: 28000, label: 'BROKERAGE TARGETS: 28,000+ BY DECEMBER', color: GREEN, at: T('S13', '28') - 0.1 }];
    o.t = c + 0.05;
    tchart(o);
  }
  tape('targets: 28,000+', { t: T('S13', '28'), x: 1180, y: 160, size: 52 });
  source('Nifty 50 closing levels, NSE · year-end 2026 targets: ICICI Direct, Citi, Goldman Sachs, Jefferies (Dec 2025)', T('S13', 'December'), { y: 960 });

  // 12 · then the war started                                                                [full-bleed footage]
  c = S('S14') - 0.12;
  K(c, 'ink', { in: 'flash' });
  backdrop('clip:strike_war', { t: c, fade: 0.5, dim: 0.1, tag: 'U.S. CENTCOM footage · 28 Feb 2026' });
  headline('then the war\n*started.*', { at: [c + 0.03, T('S14', 'the'), T('S14', 'war'), T('S14', 'started')], size: 130, y: 330 });
  sfx('boom', T('S14', 'war'), { gain: 0.8 }); shake(T('S14', 'started'), 12, 0.35);

  // 13 · 30 March −15% → July rebound → eight weeks down                                    [full-width chart]
  c = S('S15') - 0.14;
  K(c, 'navy', { full: true });
  kicker('Nifty 50 · 2026', { t: c + 0.02, x: 96 });
  const h15 = headline('by 30 march: down *15%.*', { at: [c + 0.05, T('S15', 'the'), T('S15', '30th'), T('S15', 'fallen'), T('S15', 'about'), T('S15', '15')], size: 88, x: 96 });
  h15.out(S('S16') - 0.1);
  const h16 = headline('a rebound by *july.*', { at: [T('S16', 'clawed'), T('S16', 'back'), T('S16', 'by'), T('S16', 'July')], size: 88, y: 190, x: 96 });
  h16.out(S('S17') - 0.1);
  headline('then eight weeks *down.*', { at: [T('S17', 'then'), T('S17', 'eight'), T('S17', 'straight'), T('S17', 'weeks')], size: 88, y: 190, x: 96 });
  tchart({ ...NIFTY([PAST, T('S15', '22') - 0.1, T('S16', '24'), T('S17', 'weeks'), NEVER]), t: c + 0.05 });
  source('Nifty 50 closing levels, NSE. Lines join the key points; ~24,200 (July) as narrated', c + 0.3, { y: 960 });
  stress(T('S15', 'fallen'), E('S15'), 2);

  // 14 · 19 October: Sensex −1,000+ points in a session                                     [full-bleed photo]
  c = S('S18') - 0.14;
  K(c, 'ink');
  bleed(P('bse'), { pos: '50% 40%', fade: 0.6, dim: 0.2 });
  CS.tag('BSE · Mumbai', { t: c + 0.35, x: 1580, y: 850 });
  kicker('19 October 2026', { t: c + 0.02 });
  headline('sensex: down\n*1,000+ points.*', { at: [c + 0.05, T('S18', 'Sensex'), T('S18', 'fell'), T('S18', 'thousand') - 0.1, T('S18', 'points')], size: 108 });
  line('in one session (intraday)', { x: 100, y: 470, font: 'serif', size: 56, t: T('S18', 'session') });
  stamp('−1,000+ pts', { t: T('S18', 'thousand'), x: 1180, y: 560, size: 96 }).el.style.background = 'rgba(255,255,255,.92)';
  ticker(TICK.slice(4).concat(TICK.slice(0, 4)), { t: c, y: 936 });

  // 15 · market value gone by mid-afternoon — clock + intraday candles (no figure: ₹3.9 lakh crore unconfirmed)
  c = S('S19') - 0.12;
  K(c, 'navy', { full: true });
  kicker('Same day · Sensex', { t: c + 0.02, x: 96 });
  headline('market value, *gone* by mid-afternoon.', { at: [c + 0.05, T('S19', 'value'), T('S19', 'gone'), T('S19', 'by'), T('S19', 'mid')], size: 74, x: 96 });
  CS.clock({ t: c + 0.05, cx: 330, cy: 580, r: 210, time: [9, 15], spin: 1.6, arc: [0, 30], arcColor: 'rgba(229,56,59,.45)' });
  {
    // intraday path: the real previous close (74,729) and close (73,853); the path between them is illustrative
    const N = 44, W = 1180, H = 600, lo = 73450, hi = 74950, Yv = (v) => 20 + (1 - (v - lo) / (hi - lo)) * (H - 60);
    let v = 74700, s = '', r = 11;
    const rnd = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (let i = 0; i < N; i++) {
      const target = i < 34 ? 74700 - (1050 * i) / 33 : 73650 + (203 * (i - 33)) / 10;
      const o_ = v, c_ = target + (rnd() - 0.5) * 70, h_ = Math.max(o_, c_) + rnd() * 40, l_ = Math.min(o_, c_) - rnd() * 40;
      v = c_;
      const x = 20 + i * ((W - 60) / N), up = c_ > o_, col = up ? GREEN : RED;
      s += `<g class="cd" opacity="0"><line x1="${x + 9}" x2="${x + 9}" y1="${Yv(h_)}" y2="${Yv(l_)}" stroke="${col}" stroke-width="3"/><rect x="${x}" y="${Yv(Math.max(o_, c_))}" width="18" height="${Math.max(3, Math.abs(Yv(o_) - Yv(c_)))}" fill="${col}"/></g>`;
    }
    const pc = `<line x1="0" x2="${W - 20}" y1="${Yv(74729)}" y2="${Yv(74729)}" stroke="${MUTED}" stroke-width="2" stroke-dasharray="10 8"/><text x="${W - 20}" y="${Yv(74729) - 10}" text-anchor="end" font-family="Inter" font-weight="800" font-size="24" fill="${MUTED}">PREV. CLOSE 74,729</text>
      <g class="cl" opacity="0"><line x1="0" x2="${W - 20}" y1="${Yv(73853)}" y2="${Yv(73853)}" stroke="${RED}" stroke-width="2" stroke-dasharray="10 8"/><text x="10" y="${Yv(73853) + 36}" text-anchor="start" font-family="Inter" font-weight="900" font-size="26" fill="${RED}">CLOSE 73,853 · −876</text></g>`;
    const a = box(640, 300, W, H, `<svg width="${W}" height="${H}" style="overflow:visible">${pc}${s}</svg>`, { t: c + 0.05, anim: 'fade' });
    const cds = [...a.el.querySelectorAll('.cd')], clo = a.el.querySelector('.cl'), t0 = c + 0.2, t1 = T('S19', 'mid') + 0.4;
    a.it.tick = (t) => { const k = Math.floor(clamp01((t - t0) / (t1 - t0)) * N); cds.forEach((g, i) => g.setAttribute('opacity', i < k ? 1 : 0)); clo.setAttribute('opacity', clamp01((t - t1) / 0.3)); };
    for (let i = 0; i < 12; i++) sfx('tick', t0 + (i * (t1 - t0)) / 12, { gain: 0.5, pitch: -i * 0.3 });
  }
  source('Sensex, 19 Oct 2026: previous close 74,729 → close 73,853 (−876; over −1,000 intraday). Candle path is illustrative.', c + 0.3);

  // 16 · two days later: Nifty near 22,800                                                   [full-width chart]
  c = S('S20') - 0.12;
  K(c, 'ink', { full: true });
  kicker('21 October 2026', { t: c + 0.02, x: 96 });
  headline('two days later: nifty near *22,800.*', { at: [c + 0.05, T('S20', 'days'), T('S20', 'later'), T('S20', 'Nifty'), T('S20', 'near'), T('S20', '22')], size: 80, x: 96 });
  tchart({ ...NIFTY([PAST, PAST, PAST, PAST, T('S20', '22')]), t: c + 0.05 });
  source('Nifty 50, NSE. 19 Oct close: 22,888.95', T('S20', '22'), { y: 960 });

  // 17 · so is this a crash? (over dimmed street footage)                                    [centred on footage]
  c = S('S21') - 0.14;
  K(c, 'navy', { full: true });
  backdrop('clip:mumbai_traffic', { t: c, dir: 'none', dim: 0.78 });
  headline('so is this\na *crash?*', { sync: 'S21', size: 170, align: 'center', y: 280 });
  sfx('riser', c, { dur: 1.1, gain: 0.6 });

  // 18 · correction vs bear market; India −13 %                                                 [full-width scale]
  c = S('S22') - 0.14;
  K(c, 'paper', { full: true });
  kicker('Technically', { t: c + 0.02, x: 96 });
  const h22 = headline('10% = correction.\n20% = *bear market.*', { at: [c + 0.05, T('S22', '10') - 0.05, T('S22', 'correction'), T('S22', '20') - 0.05, T('S22', '20'), T('S22', 'bear'), T('S22', 'market')], size: 92, x: 96 });
  h22.out(S('S24') - 0.15);
  headline('painful, but\n*not a collapse.*', { at: [T('S24', 'Painful'), T('S24', 'but'), T('S24', 'not'), T('S24', 'collapse')], size: 92, x: 96, y: 210 });
  scale({ x: 140, y: 560, w: 1640, t: c + 0.05, max: 0, min: -30,
    ticks: [{ v: -10, label: '−10%', sub: 'correction', at: T('S22', '10') }, { v: -20, label: '−20%', sub: 'bear market', at: T('S22', '20') }],
    marks: [{ v: -13, label: 'INDIA −13%', color: RED, at: T('S23', '13') }] });
  stamp('correction', { t: T('S24', 'collapse'), x: 1420, y: 180, size: 70, rot: -6 });
  source('Nifty 50 vs its January 2026 record (26,373). 19 Oct close: 22,889 → −13.2%', T('S23', '13'));

  // 19 · why did it happen? the first domino                                                       [3D dominoes]
  c = S('S25') - 0.14;
  K(c, 'cobalt', { full: true });
  headline('so why did it *happen?*', { sync: 'S25', size: 96, align: 'center', y: 100 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 220, falls: [T('S26', 'domino') - 0.2, null, null, null, null], reveal: [T('S26', 'first'), null, null, null, null], hi: 0, hiFallen: 0 });
  tape('domino 1 · war & oil', { t: T('S26', 'first'), x: 1300, y: 260, size: 54 });

  // ═══ DOMINO 1 — WAR & OIL ═════════════════════════════════════════════════════════════════════════════════════
  // 20 · 28 Feb: US and Israel strike Iran (real footage)                                      [mirrored split]
  c = S('S27') - 0.14;
  K(c, 'ink', { colX: 1080, colW: 750 });
  kicker('28 February 2026', { t: c + 0.02 });
  headline('the u.s. and\nisrael strike\n*iran.*', { at: [c + 0.05, T('S27', 'U'), T('S27', 'S'), T('S28', 'and'), T('S28', 'Israel'), T('S28', 'strikes'), T('S28', 'Iran')], size: 96 });
  pic('clip:strike_fire', { t: c + 0.05, x: 96, y: 200, w: 940, h: 600, frame: 'plain', rot: -1.5, tag: 'CENTCOM · Operation Epic Fury' });
  sfx('boom', T('S28', 'launched'), { gain: 0.6 });

  // 21 · Iran shuts the Strait of Hormuz — a fifth of the world's oil trade                  [full-bleed map]
  c = S('S29') - 0.12;
  K(c, 'navy');
  {
    const c0 = c;
    const MX = (x) => 0.96 * x + 250, MY = (y) => 0.96 * y - 150;
    const route = [[40, 760], [600, 700], [950, 640], [1180, 560], [1320, 500], [1420, 600], [1520, 850], [1620, 1080], [1700, 1300]].map(([x, y]) => [MX(x), MY(y)]);
    const d = 'M ' + route.map((p) => p.map((v) => v.toFixed(0)).join(' ')).join(' L ');
    const lab = (x, y, s, sz = 30) => `<div style="position:absolute;left:${MX(x) - 200}px;top:${MY(y) - sz / 2}px;width:400px;text-align:center;font:800 ${sz}px Inter;letter-spacing:.14em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.85)">${s}</div>`;
    const html = `<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden">
      <img class="map" src="${P('hormuz')}" style="position:absolute;left:250px;top:-150px;width:1920px;height:1496px;transform-origin:1267px 480px">
      <div style="position:absolute;inset:0;background:linear-gradient(to right, #0D1426 0%, rgba(13,20,38,.92) 22%, rgba(13,20,38,.25) 48%, rgba(13,20,38,.05) 70%)"></div>
      <svg class="ov" width="1920" height="1080" style="position:absolute;left:0;top:0;transform-origin:1517px 330px">
        <path class="rt" d="${d}" stroke="${YEL}" stroke-width="7" fill="none" stroke-dasharray="18 14" stroke-linecap="round" style="filter:drop-shadow(0 0 8px rgba(242,194,48,.7))"/>
        <g class="tk1"><circle r="13" fill="${WHITE}" stroke="#111" stroke-width="4"/></g><g class="tk2"><circle r="13" fill="${WHITE}" stroke="#111" stroke-width="4"/></g><g class="tk3"><circle r="13" fill="${WHITE}" stroke="#111" stroke-width="4"/></g>
        <path class="bl" d="M ${MX(1312)} ${MY(594)} L ${MX(1531)} ${MY(448)}" stroke="${RED}" stroke-width="16" stroke-linecap="round" style="filter:drop-shadow(0 0 12px rgba(229,56,59,.9))"/>
      </svg>
      <div class="lbs">${lab(980, 290, 'IRAN', 36)}${lab(560, 900, 'PERSIAN GULF', 28)}${lab(880, 1150, 'UAE', 30)}${lab(1235, 800, 'OMAN', 28)}${lab(1520, 1050, 'GULF OF OMAN', 26)}</div></div>`;
    const a = box(0, 0, 1920, 1080, html, { t: c, anim: 'fade', dur: 0.4, free: true });
    a.el.parentNode.insertBefore(a.el, a.el.parentNode.firstChild);
    const rt = a.el.querySelector('.rt'), bl = a.el.querySelector('.bl'), tks = [1, 2, 3].map((i) => a.el.querySelector('.tk' + i)), lbs = a.el.querySelector('.lbs'), mp = a.el.querySelector('.map'), ov = a.el.querySelector('.ov');
    const tShut = T('S29', 'shut'), tZoom = T('S29', 'Hormuz') - 0.3;
    a.it.tick = (t) => {
      const L = rt.getTotalLength(), u = ease.out(clamp01((t - c0 - 0.2) / 1.2));
      rt.style.strokeDasharray = u < 1 ? `${L * u} ${L}` : '18 14';
      rt.style.strokeDashoffset = u < 1 ? '0' : (-(t * 40) % 32).toFixed(1);
      rt.setAttribute('stroke', t > tShut ? 'rgba(242,194,48,.45)' : YEL);
      tks.forEach((g, i) => {
        let s = ((t - c0) * 0.07 + i * 0.33) % 1;
        if (t > tShut) s = Math.min(s, ((tShut - c0) * 0.07 + i * 0.33) % 1 > 0.55 ? s : 0.5 - i * 0.07);
        const p = rt.getPointAtLength(L * s);
        g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        g.style.opacity = clamp01((t - c0 - 0.6) / 0.4);
      });
      const v = ease.out(clamp01((t - tShut) / 0.25));
      bl.style.strokeDasharray = `${300 * v} 400`; bl.style.opacity = v > 0 ? 1 : 0;
      lbs.style.opacity = clamp01((t - c0 - 0.3) / 0.5);
      // a slow push into the strait, then ease back out for the "fifth of world oil" beat
      const z = 1 + 0.16 * ease.io(clamp01((t - tZoom) / 1.6)) - 0.12 * ease.io(clamp01((t - T('S30', 'carries')) / 1.4));
      mp.style.transform = ov.style.transform = `scale(${z.toFixed(4)})`;
    };
  }
  kicker('Within days', { t: c + 0.02 });
  headline('iran shuts the\n*strait of hormuz.*', { at: [c + 0.05, T('S29', 'shut'), T('S29', 'the'), T('S29', 'straight'), T('S29', 'of'), T('S29', 'Hormuz')], size: 82, w: 700 });
  line('to what it called "hostile" ships', { x: 100, y: 400, font: 'serif', size: 42, t: T('S29', 'hostile') - 0.1 });
  stamp('closed', { t: T('S29', 'shut') + 0.05, x: 1500, y: 600, size: 64, rot: -6 }).el.style.background = 'rgba(255,255,255,.9)';
  num('> 1/5', { t: T('S30', 'fifth') - 0.15, x: 100, y: 540, size: 150, color: YEL, sound: 'pop', glow: 'rgba(242,194,48,.4)' });
  line("of the world's oil trade", { x: 100, y: 700, font: 'sans', size: 46, t: T('S30', 'oil') }).el.style.fontWeight = 800;
  source('Map: NASA MODIS satellite image (public domain). Shipping route schematic.', c + 0.5);

  // 22 · IEA: the biggest supply disruption ever recorded                                        [split, paper]
  c = S('S31') - 0.08;
  K(c, 'paper');
  kicker('International Energy Agency · March 2026', { t: c + 0.02 });
  CS.quote('the largest supply disruption in the history of the global oil market.', { t: T('S31', 'described') - 0.3, size: 60, w: 820 });
  line('oil supply lost, million barrels a day', { x: 1040, y: 160, font: 'mono', size: 26, t: c + 0.1, color: 'muted' });
  barchart([{ label: '1978–79', value: 5.6, text: '5.6' }, { label: 'Mar 2026', value: 10.1, text: '10.1' }],
    { t: c + 0.1, at: [T('S31', 'biggest') - 0.6, T('S31', 'ever')], x: 1040, y: 210, w: 760, h: 660, color: RED });
  source('IEA Oil Market Report, Mar & Apr 2026 (10.1 mb/d lost in March). 1978–79 Iranian Revolution: 5.6 mb/d', T('S31', 'ever'));
  stress(T('S31', 'biggest'), E('S31'), 2);

  // 23 · ceasefire in April, collapsed in July                                                   [mirrored split]
  c = S('S32') - 0.14;
  K(c, 'ink', { colX: 1080, colW: 760 });
  kicker('2026', { t: c + 0.02 });
  headline('a ceasefire\nin april. gone\nby *july.*', { at: [c + 0.05, T('S32', 'ceasefire'), T('S32', 'in'), T('S32', 'April'), T('S33', 'collapsed'), T('S33', 'in'), T('S33', 'July')], size: 84 });
  chip(1084, 560, 'check', '8 APRIL · CEASEFIRE', { t: T('S32', 'April'), color: GREEN, icolor: GREEN, size: 36 });
  chip(1084, 680, 'x', '8 JULY · COLLAPSED', { t: T('S33', 'collapsed'), color: RED, icolor: RED, size: 36 });
  icon('handshake', { t: T('S32', 'ceasefire'), cx: 560, cy: 500, size: 360, color: GREEN, stroke: 1.6 });
  pic('clip:july', { t: T('S33', 'It') - 0.05, x: 120, y: 240, w: 900, h: 560, frame: 'plain', rot: -1.5, tag: 'CENTCOM strikes on Iran · 7 July 2026' });

  // 24 · this week: Brent crosses $110 — aerial tanker footage                               [full-bleed footage]
  c = S('S34') - 0.14;
  K(c, 'navy');
  bleed('clip:tanker_close', { fade: 0.6, dim: 0.14, tag: 'Crude oil tanker (file footage, US Coast Guard)' });
  kicker('This week · around the strait', { t: c + 0.02 });
  headline('brent crude:\n*$110* a barrel.', { at: [c + 0.05, T('S35', 'crude'), T('S35', '110') - 0.08, T('S35', 'a'), T('S35', 'barrel')], size: 104 });
  num('$110', { t: T('S35', '110') - 0.1, x: 96, y: 480, size: 250, color: RED, sound: 'boom', gain: 0.5, glow: 'rgba(229,56,59,.55)' });
  source('Brent ≈ $108–110 a barrel, 20–21 Oct 2026 (Gulf News, straits.live)', T('S35', 'barrel'));
  punch(T('S35', '110'), 1.04);

  // 25 · why does this hit India so hard?                                                          [centred type]
  c = S('S36') - 0.14;
  K(c, 'ink', { full: true });
  headline('why does this hit\n*india* so hard?', { sync: 'S36', size: 130, align: 'center', y: 290 });

  // 26 · India imports most of its oil                                                  [mirrored split, footage]
  c = S('S37') - 0.1;
  K(c, 'navy', { colX: 1080, colW: 760 });
  kicker('Because', { t: c + 0.02 });
  headline('india imports\n*most* of its oil.', { sync: 'S37', size: 96 });
  num('~88%', { t: T('S37', 'most'), x: 1076, y: 450, size: 200, color: YEL, sound: 'pop', glow: 'rgba(242,194,48,.35)' });
  line('of its crude oil needs', { x: 1084, y: 660, font: 'serif', size: 50, t: T('S37', 'oil') });
  pic('clip:tankers_wide', { t: c + 0.05, x: 96, y: 220, w: 920, h: 570, frame: 'plain', rot: -1.5, tag: 'Tankers at anchor (file footage)' });
  source('Share of crude imported: Reuters, May 2026', T('S37', 'uses'));

  // 27 · oil = the economy's gas cylinder → price chain to transport, fertiliser, cooking   [full-width infographic]
  c = S('S38') - 0.14;
  K(c, 'paper', { full: true });
  kicker('Think of it like this', { t: c + 0.02, x: 96 });
  headline("oil is the economy's *gas cylinder.*", { at: [c + 0.05, T('S38', 'as'), T('S38', 'the'), T('S38', "economy's"), T('S38', 'gas'), T('S38', 'cylinder')], size: 80, x: 96 });
  {
    const tE = T('S39', 'expensive'), nodes = [['truck', 'TRANSPORT', T('S39', 'transport')], ['sprout', 'FERTILISER', T('S39', 'fertilizer')], ['utensils', 'EVERYTHING "COOKED" WITH IT', T('S39', 'everything')]];
    const NY = [300, 500, 700];
    let s = `<svg width="1728" height="760" style="overflow:visible"><defs><linearGradient id="bar1" x1="0" x2="1"><stop offset="0" stop-color="#1b1b1f"/><stop offset=".5" stop-color="#3a3a42"/><stop offset="1" stop-color="#1b1b1f"/></linearGradient><linearGradient id="cyl1" x1="0" x2="1"><stop offset="0" stop-color="#8f1022"/><stop offset=".45" stop-color="#E5383B"/><stop offset="1" stop-color="#8f1022"/></linearGradient></defs>
      <g transform="translate(70 230)"><rect x="0" y="40" width="220" height="300" rx="26" fill="url(#bar1)"/><ellipse cx="110" cy="40" rx="110" ry="26" fill="#4a4a54"/>${[110, 200, 290].map((y) => `<rect x="-6" y="${y}" width="232" height="14" rx="7" fill="#55555f"/>`).join('')}<text x="110" y="230" text-anchor="middle" font-family="Inter" font-weight="900" font-size="46" fill="${WHITE}">OIL</text></g>
      <g class="eq" opacity="0"><text x="340" y="420" font-family="Inter" font-weight="900" font-size="70" fill="#7A766E">≈</text><g transform="translate(420 250)"><rect x="40" y="0" width="90" height="34" rx="10" fill="#6d0c1a"/><rect x="0" y="30" width="170" height="290" rx="70" fill="url(#cyl1)"/><rect x="0" y="150" width="170" height="16" fill="#8f1022" opacity=".8"/><text x="85" y="235" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#fff">LPG</text></g></g>
      <g class="tg" opacity="0" transform="translate(150 140) rotate(-6)"><rect x="-90" y="-36" width="250" height="72" rx="12" fill="${RED}"/><text x="35" y="14" text-anchor="middle" font-family="Inter" font-weight="900" font-size="38" fill="#fff">PRICE ↑</text></g>`;
    nodes.forEach(([ic, lb], i) => {
      const y = NY[i];
      s += `<path class="ln${i}" d="M 640 400 C 820 400, 820 ${y - 40}, 1000 ${y - 40}" stroke="#7A766E" stroke-width="5" fill="none" stroke-dasharray="14 12"/>
        <g class="nd${i}" opacity="0"><rect x="1000" y="${y - 100}" width="560" height="120" rx="22" fill="#fff" stroke="#d8d4ca" stroke-width="3"/><g transform="translate(1030 ${y - 76}) scale(3)" fill="none" stroke="#121212" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[ic]}</g>
        <text x="1120" y="${y - 28}" font-family="Inter" font-weight="900" font-size="${i === 2 ? 28 : 36}" fill="#121212">${lb}</text>
        <g class="pt${i}"><rect x="1580" y="${y - 88}" width="120" height="96" rx="16" fill="${RED}"/><text x="1640" y="${y - 22}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="54" fill="#fff">↑</text></g></g>`;
    });
    const a = box(96, 230, 1728, 760, s + '</svg>', { t: c + 0.05, anim: 'fade' });
    const eq = a.el.querySelector('.eq'), tg = a.el.querySelector('.tg'), lns = [0, 1, 2].map((i) => a.el.querySelector('.ln' + i)), nds = [0, 1, 2].map((i) => a.el.querySelector('.nd' + i)), pts = [0, 1, 2].map((i) => a.el.querySelector('.pt' + i));
    const tC = T('S38', 'gas');
    a.it.tick = (t) => {
      eq.setAttribute('opacity', clamp01((t - tC) / 0.3).toFixed(2));
      tg.setAttribute('opacity', clamp01((t - tE) / 0.2).toFixed(2));
      tg.setAttribute('transform', `translate(150 140) rotate(-6) scale(${(1 + 0.15 * Math.sin(Math.max(0, t - tE) * 6) * Math.exp(-Math.max(0, t - tE) * 2)).toFixed(3)})`);
      nodes.forEach((n_, i) => {
        const u = clamp01((t - n_[2] + 0.35) / 0.35);
        lns[i].style.opacity = u; lns[i].style.strokeDashoffset = (-(t * 60) % 26).toFixed(1);
        nds[i].setAttribute('opacity', clamp01((t - n_[2] + 0.1) / 0.25).toFixed(2));
        const g = Math.max(0, t - n_[2]), k = 1 + 0.22 * Math.exp(-g * 3) * Math.abs(Math.sin(g * 7));     // the price tag inflates as it lands
        pts[i].setAttribute('transform', `translate(${1640 * (1 - k)} ${(NY[i] - 40) * (1 - k)}) scale(${k.toFixed(3)})`);
      });
    };
    nodes.forEach((n_) => { sfx('pop', n_[2], { gain: 0.6 }); punch(n_[2], 1.015); });
    sfx('hit', tE, { gain: 0.4 });
  }

  // 28 · profits squeezed, earnings estimates cut                                                 [mirrored split]
  c = T('S40', 'profits') - 0.15;
  K(c, 'navy', { colX: 1060, colW: 780 });
  kicker('First half of this financial year', { t: c + 0.02 });
  headline('profits *squeezed.*\nestimates cut.', { at: [T('S40', 'Company'), T('S40', 'squeezed') - 0.1, T('S40', 'earnings'), T('S40', 'cut')], size: 100 });
  {
    const a = box(110, 260, 820, 500, `<svg width="820" height="500" style="overflow:visible">
      <g class="la"><path d="M 0 250 L 120 250" stroke="${RED}" stroke-width="16" stroke-linecap="round"/><path d="M 95 210 L 140 250 L 95 290" stroke="${RED}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
      <g class="ra"><path d="M 820 250 L 700 250" stroke="${RED}" stroke-width="16" stroke-linecap="round"/><path d="M 725 210 L 680 250 L 725 290" stroke="${RED}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
      <rect class="bar" x="170" y="170" width="480" height="160" rx="18" fill="${GREEN}" style="filter:drop-shadow(0 0 20px rgba(34,197,142,.5))"/>
      <text x="410" y="130" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" letter-spacing="2" fill="${WHITE}">COMPANY PROFITS</text></svg>`, { t: c + 0.1, anim: 'fade' });
    const bar = a.el.querySelector('.bar'), la = a.el.querySelector('.la'), ra = a.el.querySelector('.ra'), t0 = T('S40', 'squeezed') - 0.3;
    a.it.tick = (t) => {
      const u = ease.io(clamp01((t - t0) / 0.8)), k = 1 - 0.38 * u;
      bar.setAttribute('x', (410 - 240 * k).toFixed(1)); bar.setAttribute('width', (480 * k).toFixed(1));
      la.setAttribute('transform', `translate(${(90 * u).toFixed(1)} 0)`); ra.setAttribute('transform', `translate(${(-90 * u).toFixed(1)} 0)`);
    };
    sfx('groan', t0, { gain: 0.5 });
  }
  stamp('estimates cut', { t: T('S40', 'cut'), x: 1080, y: 500, size: 76 });

  // 29 · oil did something more dangerous — domino 2: the rupee                                  [3D dominoes]
  c = S('S41') - 0.14;
  K(c, 'cobalt', { full: true });
  headline('but oil did something\n*even more dangerous.*', { sync: 'S41', size: 80, align: 'center', y: 90 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 220, falls: [-1, T('S42', 'rupee') - 0.25, null, null, null], reveal: [-1, T('S42', 'pulling'), null, null, null], hi: 1, hiFallen: 1 });
  tape('domino 2 · the rupee', { t: T('S42', 'rupee'), x: 1330, y: 300, size: 54 });

  // ═══ DOMINO 2 — THE RUPEE ═════════════════════════════════════════════════════════════════════════════════════
  // 30 · to buy oil, India pays in dollars                                                      [full-bleed photo]
  c = S('S43') - 0.14;
  K(c, 'ink');
  bleed(P('usdfan'), { fade: 0.72, dim: 0.3, tag: 'US dollars' });
  kicker('How oil moves the rupee', { t: c + 0.02 });
  headline('to buy oil, india\npays in *dollars.*', { sync: 'S43', size: 104 });

  // 31 · oil ↑ → dollars needed ↑ → rupee ↓                                                     [full-width flow]
  c = S('S44') - 0.12;
  K(c, 'navy', { full: true });
  headline('more demand for dollars\nmeans a *weaker rupee.*', { at: [c + 0.05, T('S45', 'demand'), T('S45', 'for'), T('S45', 'dollars'), T('S45', 'means'), T('S45', 'a'), T('S45', 'weaker'), T('S45', 'rupee')], size: 84, align: 'center', y: 140 });
  chip(120, 520, 'droplet', 'OIL PRICE', { t: c + 0.15, tail: '↑', tailColor: RED, size: 48 });
  arrow(600, 572, 700, 572, { t: T('S44', 'country') - 0.2 });
  chip(720, 520, 'dollar-sign', 'DOLLARS NEEDED', { t: T('S44', 'needs'), tail: '↑', tailColor: RED, size: 48 });
  arrow(1355, 572, 1440, 572, { t: T('S45', 'means') - 0.1 });
  chip(1460, 520, 'indian-rupee', 'RUPEE', { t: T('S45', 'weaker'), tail: '↓', tailColor: RED, size: 48 });
  punch(T('S44', 'expensive'), 1.02);

  // 32 · the rupee: ~92 → past 95 → 96.5 → past 96                                                [split + chart]
  c = S('S46') - 0.14;
  K(c, 'ink');
  kicker('One US dollar, in rupees', { t: c + 0.02 });
  const h46 = headline('january:\n*₹91–92.*', { at: [c + 0.05, T('S46', '91')], size: 110 });
  h46.out(S('S47') - 0.1);
  const h47 = headline('march: past *₹95,*\nfirst time ever.', { at: [T('S47', 'March'), T('S47', 'crossed'), T('S47', '95'), T('S47', 'first'), T('S47', 'time'), T('S47', 'ever')], size: 96, y: 230 });
  h47.out(S('S48') - 0.1);
  headline('may: *₹96.5.*\nautumn: past 96.', { at: [T('S48', 'May'), T('S48', '96'), T('S48', 'autumn'), T('S48', 'past'), T('S48', '96', 1)], size: 100, y: 230 });
  tchart({ t: c + 0.05, x: 980, y: 140, w: 860, h: 760, xmin: 0, xmax: 10, ymin: 88, ymax: 99, yticks: [90, 92, 94, 96, 98], fmtY: (v) => '₹' + v, padL: 120,
    xticks: [[0.5, 'Jan'], [2.5, 'Mar'], [4.5, 'May'], [6.5, 'Jul'], [9.3, 'Oct']], upColor: RED, downColor: GREEN, areaColor: RED,
    pts: [
      { x: 0.7, y: 91.9, label: '₹91–92', sub: 'January', at: T('S46', '92'), pos: 'below', dx: 40 },
      { x: 2.97, y: 95.14, label: '₹95+', sub: '30 Mar · first time', at: T('S47', '95'), pos: 'below', dx: 70 },
      { x: 4.6, y: 96.5, label: '₹96.5', sub: 'May', at: T('S48', '96') },
      { x: 9.3, y: 96.1, label: '96+', sub: 'this autumn', at: T('S48', '96', 1), pos: 'below' },
    ] });
  line('higher = weaker rupee', { x: 100, y: 480, font: 'serif', size: 44, color: 'muted', t: c + 0.3 });
  source('USD/INR: 91.88 (23 Jan), 95.14 (30 Mar), 96.25–96.90 (18–20 May), past 96 (Oct) — Deccan Herald, Motilal Oswal, Outlook Money', T('S46', '92'));

  // 33 · May: PM Modi's appeal to save foreign exchange                                         [mirrored split]
  c = S('S49') - 0.14;
  K(c, 'paper', { colX: 860, colW: 960 });
  kicker('10 May 2026 · the Prime Minister’s appeal', { t: c + 0.02 });
  headline('save foreign *exchange.*', { at: [c + 0.05, T('S49', 'foreign'), T('S49', 'exchange')], size: 92 });
  pic(P('modi'), { t: c + 0.05, x: 110, y: 150, w: 620, h: 740, frame: 'plain', rot: -2, pos: '50% 20%', tag: 'PM Narendra Modi (file photo)', amp: 30 });
  chip(864, 380, 'fuel', 'use less fuel', { t: T('S49', 'use'), size: 46 });
  chip(864, 520, 'gem', 'hold off on gold', { t: T('S49', 'hold'), size: 46 });
  chip(864, 660, 'plane', 'skip that foreign holiday', { t: T('S49', 'skip'), size: 46 });
  source('PM Modi, Secunderabad rally, 10 May 2026 (Reuters, Khaleej Times)', T('S49', 'holiday'), { x: 864, w: 950 });

  // 34 · a weak rupee hurts in two ways                                                             [centred type]
  c = S('S50') - 0.14;
  K(c, 'ink', { full: true });
  headline('a weak rupee hurts\nin *two ways.*', { sync: 'S50', size: 120, align: 'center', y: 250 });

  // 35 · way 1: imports pricier, inflation sticky                                               [full-bleed photo]
  c = S('S51') - 0.14;
  K(c, 'navy');
  bleed(P('port'), { fade: 0.75, dim: 0.3, tag: 'Container terminal, Thoothukudi (file photo)' });
  kicker('Way 1', { t: c + 0.02 });
  headline('every import\ngets *pricier.*', { at: [c + 0.05, T('S51', 'imported'), T('S51', 'pricier')], size: 108 });
  chip(100, 470, 'trending-up', 'inflation stays sticky', { t: T('S51', 'inflation'), color: RED, icolor: RED, size: 44 });

  // 36 · way 2: it eats foreign investors' returns — the maths                                   [split, paper]
  c = S('S52') - 0.14;
  K(c, 'paper');
  kicker('Way 2 · the part most people miss', { t: c + 0.02 });
  headline("it eats foreign\ninvestors' *returns.*", { at: [c + 0.05, T('S52', 'eats'), T('S52', 'foreign'), T('S52', 'investors'), T('S52', 'returns')], size: 96 });
  chip(100, 470, 'dollar-sign', 'their profits are counted in dollars', { t: T('S53', 'counted'), size: 34 });
  {
    const row = (lab, val, col, cls) => `<div class="${cls}" style="display:flex;justify-content:space-between;align-items:baseline;padding:22px 0;border-bottom:2px solid rgba(0,0,0,.12)"><span style="font:700 40px Inter;color:#121212">${lab}</span><span style="font:900 72px Inter;letter-spacing:-.03em;color:${col}">${val}</span></div>`;
    const a = box(1000, 170, 800, 640, `<div style="font:800 26px Inter;letter-spacing:.1em;color:#7A766E">A FOREIGN INVESTOR'S MATHS · EXAMPLE</div>
      ${row('Rupee vs dollar', '−5%', RED, 'r1')}${row('Their return in dollars', '−5%', RED, 'r2')}${row('The stock, in rupees', '0%', '#121212', 'r3')}`, { t: c + 0.1, anim: 'rise' });
    const rs = ['.r1', '.r2', '.r3'].map((q) => a.el.querySelector(q)), at = [T('S54', '5'), T('S54', 'lose'), T('S54', 'stock')];
    a.it.tick = (t) => rs.forEach((r, i) => { r.style.opacity = 0.15 + 0.85 * clamp01((t - at[i]) / 0.2); });
    at.forEach((x) => { sfx('pop', x, { gain: 0.6 }); punch(x, 1.015); });
  }
  stamp('even if the stock never moves', { t: T('S54', 'move'), x: 1010, y: 820, size: 46, rot: -3 });

  // 37 · domino 3: foreign selling                                                                   [3D dominoes]
  c = S('S55') - 0.12;
  K(c, 'cobalt', { full: true });
  headline('domino number *3.*', { sync: 'S55', size: 100, align: 'center', y: 100 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 220, falls: [-1, -1, T('S55', '3') - 0.4, null, null], reveal: [-1, -1, T('S55', 'domino'), null, null], hi: 2, hiFallen: 2 });

  // ═══ DOMINO 3 — FOREIGN SELLING ═══════════════════════════════════════════════════════════════════════════════
  // 38 · who FPIs are                                                                              [mirrored split]
  c = S('S56') - 0.12;
  K(c, 'ink', { colX: 1060, colW: 780 });
  kicker('Foreign portfolio investors (FPIs)', { t: c + 0.02 });
  headline('big global\nfunds that buy\n*indian shares.*', { at: [c + 0.05, T('S56', 'global'), T('S56', 'funds'), T('S56', 'that'), T('S56', 'buy'), T('S56', 'Indian'), T('S56', 'shares')], size: 88 });
  chip(1064, 580, 'globe', 'FPIs', { t: T('S56', "FPI's"), size: 44 });
  pic(P('nse'), { t: c + 0.05, x: 100, y: 210, w: 900, h: 600, rot: -2, pos: '50% 45%', tag: 'National Stock Exchange, Mumbai' });

  // 39 · they've been selling: a running 2026 outflow counter + April / October bars                 [split]
  c = S('S57') - 0.14;
  K(c, 'navy');
  kicker('FPI net selling of Indian shares · 2026', { t: c + 0.02 });
  headline("they've been selling.\n*a lot.*", { at: [c + 0.05, T('S57', 'been'), T('S57', 'selling'), T('S57', 'lot')], size: 96 });
  {
    const lab = line('2026 SO FAR · TO 30 APRIL', { x: 100, y: 470, font: 'mono', size: 26, color: 'muted', t: c + 0.2 });
    counter([[c + 0.2, 0], [T('S58', 'April') + 0.2, 1.92], [T('S59', 'October'), 1.92], [T('S59', '52') + 0.3, 3.12]],
      { fmt: (v) => '−₹' + v.toFixed(2) + ' lakh cr', x: 96, y: 520, size: 104, color: RED, glow: 'rgba(229,56,59,.4)' });
    const tSw = T('S59', 'October'), prev = lab.it.tick;
    lab.it.tick = (t) => { if (prev) prev(t); lab.el.textContent = t < tSw ? '2026 SO FAR · TO 30 APRIL' : '2026 SO FAR · TO 18 OCTOBER'; };
  }
  barchart([{ label: 'April', value: -60847, text: '−₹60,847 cr' }, { label: '1–18 Oct', value: -52100, text: '−₹52,100 cr' }],
    { t: c + 0.1, at: [T('S58', '60') - 0.1, T('S59', '52') - 0.1], x: 1000, y: 160, w: 820, h: 720, color: RED, hi: [0, 1], size: 52 });
  punch(T('S58', '60'), 1.03); punch(T('S59', '52'), 1.03);
  source('NSDL (Jan–Apr: ₹1.92 lakh cr) and CDSL data to 18 Oct, via Outlook Business and OrissaPOST', T('S59', 'total'));

  // 40 · ₹3.12 lakh crore out this year — money draining from Dalal Street                   [full-width diagram]
  c = S('S60') - 0.1;
  K(c, 'ink', { full: true });
  kicker('Pulled out of Indian stocks · 2026 so far', { t: c + 0.02, x: 96 });
  counter([[c + 0.05, 2.6], [T('S60', '3') + 0.3, 3.12]], { fmt: (v) => '₹' + v.toFixed(2) + ' lakh crore', x: 90, y: 200, size: 150, color: RED, glow: 'rgba(229,56,59,.45)' });
  sfx('boom', T('S60', '3'), { gain: 0.6 });
  line('all of 2025: ₹1.66 lakh crore', { x: 1180, y: 250, font: 'serif', size: 50, t: T('S60', 'stocks') });
  {
    const W = 1728, H = 520, A = [250, 280], B = [1480, 280], c0 = c;
    const path = `M ${A[0] + 120} ${A[1]} C 700 60, 1030 60, ${B[0] - 120} ${B[1]}`;
    const a = box(96, 430, W, H, `<svg width="${W}" height="${H}" style="overflow:visible"><defs><radialGradient id="gl1"><stop offset="0" stop-color="${RED}" stop-opacity=".55"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient><clipPath id="cpa"><circle cx="${A[0]}" cy="${A[1]}" r="130"/></clipPath></defs>
      <circle cx="${A[0]}" cy="${A[1]}" r="230" fill="url(#gl1)" class="pl"/><image href="${P('bse')}" x="${A[0] - 200}" y="${A[1] - 140}" width="400" height="280" preserveAspectRatio="xMidYMid slice" clip-path="url(#cpa)"/><circle cx="${A[0]}" cy="${A[1]}" r="130" fill="none" stroke="${RED}" stroke-width="6"/>
      <text x="${A[0]}" y="${A[1] + 190}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" letter-spacing="2" fill="${WHITE}">DALAL STREET</text>
      <path class="pth" d="${path}" stroke="${MUTED}" stroke-opacity=".5" stroke-width="4" fill="none" stroke-dasharray="10 12"/>
      <g transform="translate(${B[0] - 110} ${B[1] - 110}) scale(9.2)" fill="none" stroke="${YEL}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON.vault || ICON.landmark}</g>
      <text x="${B[0]}" y="${B[1] + 190}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" letter-spacing="2" fill="${WHITE}">SAFER DOLLAR ASSETS</text>
      <g class="ps" font-family="Inter" font-weight="900" font-size="46" fill="${YEL}">${Array.from({ length: 9 }, () => '<text text-anchor="middle">₹</text>').join('')}</g></svg>`, { t: c + 0.1, anim: 'fade' });
    const pth = a.el.querySelector('.pth'), ps = [...a.el.querySelectorAll('.ps text')], pl = a.el.querySelector('.pl');
    a.it.tick = (t) => {
      const L = pth.getTotalLength();
      pth.style.strokeDashoffset = (-(t * 50) % 22).toFixed(1);
      ps.forEach((e, i) => { const s = ((t - c0) * 0.42 + i / ps.length) % 1, p = pth.getPointAtLength(L * s); e.setAttribute('x', p.x.toFixed(1)); e.setAttribute('y', (p.y + 16).toFixed(1)); e.setAttribute('opacity', (Math.min(1, s * 6, (1 - s) * 6) * clamp01((t - c0 - 0.3) / 0.4)).toFixed(2)); });
      pl.setAttribute('opacity', (0.6 + 0.4 * Math.sin(t * 4)).toFixed(2));
    };
  }
  source('CDSL data via NewsBytes / OrissaPOST, to 18 Oct 2026', T('S60', 'year'));
  stress(S('S60'), E('S60'), 2);

  // 41 · in their shoes: a safe 5 % in dollars vs falling shares and a shrinking rupee         [split panels]
  c = S('S61') - 0.12;
  K(c, 'navy', { full: true });
  headline('put yourself in *their shoes.*', { sync: 'S61', size: 80, y: 110, align: 'center' });
  panel(140, 250, 780, 580, { t: c + 0.15, img: P('treasury'), pos: '50% 40%', title: 'US government bond', value: '5%+ in dollars', vcolor: GREEN, vAt: T('S62', '5'), sub: 'almost no risk', sAt: T('S62', 'almost'), border: 'rgba(34,197,142,.6)', glow: 'rgba(34,197,142,.25)' });
  panel(1000, 250, 780, 580, { t: c + 0.35, img: P('bse'), pos: '50% 35%', title: 'Indian shares', value: 'falling', vcolor: RED, vAt: T('S63', 'falling'), sub: 'and the rupee shrinks the return', sAt: T('S63', 'shrinking'), border: 'rgba(229,56,59,.6)', glow: 'rgba(229,56,59,.25)' });
  punch(T('S62', '5'), 1.03); punch(T('S63', 'falling'), 1.02); punch(T('S63', 'shrinking'), 1.02);
  tape('why stay?', { t: T('S64', 'Why'), cx: 960, y: 845, size: 84, rot: -3 });

  // 42 · they sell what they own most — the private banks; over half the Sensex fall on 19 Oct     [split]
  c = S('S65') - 0.12;
  K(c, 'ink');
  kicker('19 October 2026', { t: c + 0.02 });
  const h65 = headline('they sell what\nthey own *most.*', { sync: 'S65', size: 100 });
  h65.out(S('S66') + 0.9);
  headline('three private banks:\n*over half* the fall.', { at: [T('S66', 'three'), T('S66', 'private'), T('S66', 'banks'), T('S66', 'more'), T('S66', 'half'), T('S66', 'the'), T('S66', 'fall')], size: 90, y: 230 });
  icon('building-2', { t: c + 0.1, cx: 1400, cy: 400, size: 320, color: 'rgba(255,255,255,.10)', stroke: 1.2, quiet: true }).out(T('S66', 'HDFC') - 0.1, { dur: 0.2 });
  pic(P('hdfc'), { t: T('S66', 'HDFC') - 0.1, x: 990, y: 190, w: 270, h: 380, frame: 'plain', rot: -2, pos: '30% 50%', tag: 'HDFC Bank', amp: 20 });
  pic(P('icici'), { t: T('S66', 'ICICI') - 0.1, x: 1270, y: 230, w: 270, h: 380, frame: 'plain', rot: 1.5, pos: '28% 50%', tag: 'ICICI Bank', amp: 20 });
  pic(P('axis'), { t: T('S66', 'Axis') - 0.1, x: 1550, y: 190, w: 270, h: 380, frame: 'plain', rot: -1, pos: '50% 50%', tag: 'Axis Bank', amp: 20 });
  stamp('more than half the sensex fall', { t: T('S66', 'half'), x: 1010, y: 690, size: 52, rot: -3 });
  source('Share of the Sensex decline at 3:24 pm IST, 19 Oct 2026 (Univest). Sensex closed −876 points.', T('S66', 'day'));

  // 43 · but why are US bonds paying so much?                                                  [full-bleed photo]
  c = S('S67') - 0.14;
  K(c, 'navy');
  bleed(P('treasury'), { pos: '50% 45%', fade: 0.78, dim: 0.38, tag: 'US Treasury, Washington DC' });
  kicker('The next question', { t: c + 0.02 });
  headline('why are us bonds\npaying *so much?*', { sync: 'S67', size: 104 });

  // 44 · to Washington — domino 4: the Fed                                                           [3D dominoes]
  c = S('S68') - 0.1;
  K(c, 'cobalt', { full: true });
  headline('we have to go to *washington.*', { sync: 'S68', size: 88, align: 'center', y: 100 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 220, falls: [-1, -1, -1, T('S68', 'Washington') - 0.25, null], reveal: [-1, -1, -1, T('S68', 'go'), null], hi: 3, hiFallen: 3 });

  // ═══ DOMINO 4 — THE FED ═══════════════════════════════════════════════════════════════════════════════════════
  // 45 · markets expected two cuts; cheap money flows to India                                   [mirrored split]
  c = S('S69') - 0.14;
  K(c, 'ink', { colX: 1060, colW: 780 });
  kicker('Start of 2026', { t: c + 0.02 });
  headline('markets expected\n*two rate cuts.*', { at: [c + 0.05, T('S69', 'expected'), T('S69', 'cut'), T('S69', 'interest'), T('S69', 'twice')], size: 92 });
  chip(1064, 430, 'arrow-down', 'cut', { t: T('S69', 'cut'), color: GREEN, icolor: GREEN, size: 40 });
  chip(1264, 430, 'arrow-down', 'cut', { t: T('S69', 'twice'), color: GREEN, icolor: GREEN, size: 40 });
  chip(1064, 570, 'banknote', 'cheaper money', { t: T('S70', 'Cheaper'), size: 40 });
  arrow(1482, 612, 1572, 612, { t: T('S70', 'flows') });
  chip(1592, 570, null, 'india', { t: T('S70', 'India') - 0.1, size: 40, color: GREEN });
  pic(P('fed'), { t: c + 0.05, rot: -2, x: 100, y: 200, w: 900, h: 600, pos: '50% 60%', tag: 'Federal Reserve, Washington DC' });

  // 46 · that was the plan; the war wrecked it                                                       [centred type]
  c = S('S71') - 0.12;
  K(c, 'navy', { full: true });
  headline('that was the plan.', { sync: 'S71', size: 90, align: 'center', y: 160 });
  big('2 rate cuts', { t: c + 0.1, size: 220, align: 'center', y: 380, color: 'fg' });
  cross({ t: T('S72', 'wrecked'), x: 330, y: 360, w: 1260, h: 300 });
  headline('the war *wrecked it.*', { sync: 'S72', t: S('S72') - 0.1, size: 90, align: 'center', y: 760 });

  // 47 · expensive oil pushed US inflation back up                                             [full-bleed photo]
  c = S('S73') - 0.12;
  K(c, 'ink');
  bleed(P('gasstation'), { fade: 0.8, dim: 0.42, tag: 'US petrol station (file photo)' });
  kicker('In America', { t: c + 0.02 });
  headline('expensive oil pushed\ninflation *back up.*', { at: [c + 0.05, T('S73', 'oil'), T('S73', 'pushed'), T('S73', 'inflation'), T('S73', 'back'), T('S73', 'up')], size: 96 });

  // 48 · PCE above 4 % in May — double the 2 % target                                               [split + bars]
  c = S('S74') - 0.1;
  K(c, 'navy');
  kicker("The Fed's preferred inflation gauge (PCE)", { t: c + 0.02 });
  headline('above *4%* in may.\ndouble the target.', { at: [c + 0.05, T('S74', 'above'), T('S74', '4') - 0.05, T('S74', 'in'), T('S74', 'May'), T('S74', 'double'), T('S74', 'the'), T('S74', 'target')], size: 96 });
  barchart([{ label: 'Fed target', value: 2, text: '2%' }, { label: 'May 2026', value: 4.1, text: '4.1%' }],
    { t: c + 0.1, at: [c + 0.3, T('S74', '4') - 0.1], x: 1000, y: 160, w: 800, h: 720, color: RED, hi: 1 });
  source('US PCE price index, May 2026: 4.1% y/y (BEA, via Trading Economics)', T('S74', 'target'));

  // 49 · 16 Sept: the Fed raised — first hike since 2023                                         [mirrored split]
  c = S('S75') - 0.1;
  K(c, 'ink', { colX: 1060, colW: 780 });
  kicker('16 September 2026', { t: c + 0.02 });
  headline('instead of\ncutting, the fed\n*raised.*', { at: [T('S75', 'instead'), T('S75', 'of'), T('S75', 'cutting'), T('S75', 'the'), T('S75', 'Fed'), T('S75', 'raised')], size: 90 });
  pic(P('fomc'), { t: c + 0.05, x: 100, y: 170, w: 880, h: 520, rot: -1.5, pos: '50% 50%', tag: 'FOMC meeting room (file photo)' });
  chip(100, 780, null, '3.50–3.75%', { t: T('S75', 'raised'), size: 44, color: MUTED });
  arrow(440, 828, 540, 828, { t: T('S75', '3') - 0.2, color: RED });
  chip(560, 780, null, '3.75–4.00%', { t: T('S75', '3'), size: 44, color: RED, border: RED });
  stamp('first hike since 2023', { t: T('S75', 'since'), x: 1070, y: 560, size: 60, rot: -4 });
  source('Federal Reserve, FOMC statement 16 Sep 2026: target range raised 25 bp to 3.75–4.00%', T('S75', '3'), { x: 1064, w: 760 });

  // 50 · more hikes signalled (the spoken "16 of 18" could not be confirmed, so it is not shown) [full-bleed photo]
  c = S('S76') - 0.14;
  K(c, 'navy');
  bleed(P('fed'), { pos: '40% 55%', fade: 0.78, dim: 0.36, tag: 'Federal Reserve, Washington DC' });
  kicker("Fed officials' projections", { t: c + 0.02 });
  headline('at least one more\nhike *signalled.*', { at: [c + 0.05, T('S76', 'least'), T('S76', 'one'), T('S76', 'more'), T('S76', 'hike'), T('S76', 'signaled')], size: 100 });
  line('median projection: one more 25 bp hike in 2026', { x: 100, y: 470, font: 'serif', size: 46, t: T('S76', 'hike') });
  source('September 2026 Summary of Economic Projections: median year-end rate 4.1%', T('S76', 'ends'));

  // 51 · 14 Oct: CPI 3.7 %, hotter than expected                                                    [split, paper]
  c = S('S77') - 0.12;
  K(c, 'paper');
  kicker('14 October 2026 · US consumer prices', { t: c + 0.02 });
  headline('inflation: *3.7%.*\nhotter than expected.', { at: [c + 0.05, T('S77', '3') - 0.1, T('S77', 'hotter'), T('S77', 'than'), T('S77', 'expected')], size: 96 });
  chip(100, 470, null, 'expected 3.6%', { t: T('S77', 'expected'), size: 44, color: '#7A766E' });
  chip(460, 470, null, 'actual 3.7%', { t: T('S77', '3'), size: 44, color: RED, border: RED });
  tape('markets brace for more hikes', { t: T('S78', 'bracing'), x: 100, y: 640, size: 58 });
  pic(P('nysefloor'), { t: c + 0.05, rot: 2, pos: '50% 50%', tag: 'NYSE trading floor (file photo)' });
  source('US CPI, September 2026: 3.7% y/y vs 3.6% expected (XTB, investingLive)', T('S77', '3'));

  // 52 · the rule: US yields climb while foreign money leaves India — real data, side by side  [full-width charts]
  c = S('S79') - 0.14;
  K(c, 'ink', { full: true });
  kicker('The rule to remember', { t: c + 0.02, x: 96 });
  headline('when us rates rise, money tilts *toward america.*', { sync: 'S79', size: 64, x: 96 });
  {
    const UST10 = [[0.033, 4.19], [0.164, 4.18], [0.361, 4.19], [0.493, 4.24], [0.624, 4.3], [0.821, 4.22], [0.953, 4.26], [1.084, 4.28], [1.281, 4.22], [1.413, 4.04], [1.544, 4.05], [1.741, 4.03], [1.873, 3.97], [2.004, 4.06], [2.201, 4.12], [2.332, 4.28], [2.464, 4.2], [2.661, 4.34], [2.792, 4.44], [2.924, 4.3], [3.121, 4.34], [3.252, 4.31], [3.384, 4.26], [3.581, 4.26], [3.712, 4.31], [3.844, 4.36], [4.041, 4.45], [4.172, 4.38], [4.304, 4.46], [4.501, 4.61], [4.632, 4.56], [4.763, 4.5], [4.961, 4.47], [5.092, 4.55], [5.223, 4.53], [5.42, 4.47], [5.65, 4.51], [5.782, 4.38], [5.913, 4.44], [6.11, 4.48], [6.242, 4.56], [6.373, 4.58], [6.57, 4.6], [6.702, 4.69], [6.833, 4.61], [7.03, 4.7], [7.162, 4.65], [7.293, 4.7], [7.49, 4.72], [7.622, 4.74], [7.753, 4.64], [7.95, 4.75], [8.081, 4.78], [8.213, 4.8], [8.41, 4.97], [8.541, 5.01], [8.673, 4.96], [8.87, 5.24], [9.001, 5.28], [9.1, 5.31], [9.231, 5.24], [9.363, 5.21], [9.56, 5.15], [9.593, 5.12]];
    const XT = [[0.5, 'JAN'], [2.5, 'MAR'], [4.5, 'MAY'], [6.5, 'JUL'], [8.5, 'SEP'], [9.5, 'OCT']];
    const t0 = T('S79', 'when'), t1 = T('S79', 'India');
    series({ t: c + 0.05, x: 96, y: 300, w: 1728, h: 320, xmin: 0, xmax: 9.8, ymin: 3.8, ymax: 5.5, yticks: [4, 4.5, 5], fmtY: (v) => v.toFixed(1) + '%', pts: UST10, color: YEL,
      title: 'US 10-YEAR TREASURY YIELD · DAILY', xticks: XT, t0, t1, refs: [{ y: 5.2, label: '5.2%', color: RED, at: T('S79', 'rise') }], end: { x: 9.1, y: 5.31, label: '5.31% · 5 OCT', at: t1, dx: -20, dy: -20 } });
    series({ t: c + 0.05, x: 96, y: 650, w: 1728, h: 290, xmin: 0, xmax: 9.8, ymin: -3.5, ymax: 0.3, base: 0, yticks: [0, -1, -2, -3], fmtY: (v) => (v ? '−₹' + Math.abs(v) : '₹0'), pts: [[0, 0], [3.97, -1.92], [4.97, -2.25], [8.97, -2.6], [9.56, -3.12]], color: RED,
      title: 'FPI NET SELLING OF INDIAN SHARES · 2026 CUMULATIVE (₹ LAKH CR)', xticks: XT, t0: t0 + 0.4, t1: t1 + 0.4, end: { x: 9.56, y: -3.12, label: '−₹3.12 lakh cr', at: t1 + 0.4, dx: -30, dy: -26 } });
  }
  source('US 10-yr yield: Federal Reserve H.15 via FRED. FPI flows: NSDL/CDSL via news reports; line joins reported points (May ≈ ₹33,000 cr).', T('S79', 'India'), { y: 958 });

  // 53 · the 10-year Treasury above 5.2 % — a magnet on Dalal Street money                     [full-bleed photo]
  c = S('S80') - 0.14;
  K(c, 'navy');
  bleed(P('treasury'), { pos: '50% 50%', fade: 0.66, dim: 0.35, tag: 'US Treasury, Washington DC' });
  kicker('US 10-year Treasury yield', { t: c + 0.02 });
  num('5.2%+', { t: T('S80', '5') - 0.1, x: 96, y: 230, size: 220, color: YEL, sound: 'pop', glow: 'rgba(242,194,48,.45)' });
  headline('a magnet pulling money\nout of *dalal street.*', { at: [T('S80', 'magnet') - 0.1, T('S80', 'magnet'), T('S80', 'pulling'), T('S80', 'money'), T('S80', 'out'), T('S80', 'of'), T('S80', 'Dalal'), T('S80', 'Street')], size: 80, y: 520 });
  {
    const c0 = c;
    const a = box(1000, 220, 820, 560, `<svg width="820" height="560" style="overflow:visible"><g class="cs" font-family="Inter" font-weight="900" font-size="64" fill="${YEL}">${[0, 1, 2, 3, 4].map((i) => `<text class="co" x="0" y="${200 + (i % 3) * 90}">₹</text>`).join('')}</g></svg>`, { t: c + 0.1, anim: 'fade', free: true });
    icon('magnet', { t: T('S80', 'magnet'), cx: 1660, cy: 480, size: 260, color: RED, stroke: 2.4 });
    const cs = [...a.el.querySelectorAll('.co')];
    a.it.tick = (t) => cs.forEach((e, i) => { const s = ((t - c0) * 0.45 + i * 0.2) % 1; e.setAttribute('x', (40 + 520 * ease.in(s)).toFixed(1)); e.setAttribute('opacity', (s < 0.85 ? 1 : (1 - s) / 0.15).toFixed(2)); });
  }
  source('10-yr US Treasury: 5.24% (1–9 Oct), 5.21% (13 Oct 2026) — Federal Reserve H.15 via FRED', T('S80', '5'));

  // 54 · domino 5: the most hyped stocks on the planet                                              [3D dominoes]
  c = S('S81') - 0.14;
  K(c, 'cobalt', { full: true });
  headline('one more victim: the most\n*hyped stocks* on the planet.', { at: [c + 0.05, T('S81', 'more'), T('S81', 'victim'), T('S81', 'the'), T('S81', 'most'), T('S81', 'hyped'), T('S81', 'stocks'), T('S81', 'on'), T('S81', 'the', 1), T('S81', 'planet')], size: 76, align: 'center', y: 80 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 220, falls: [-1, -1, -1, -1, T('S81', 'victim') - 0.2], reveal: [-1, -1, -1, -1, T('S81', 'hyped')], hi: 4, hiFallen: 4 });

  // ═══ DOMINO 5 — THE AI TRADE ══════════════════════════════════════════════════════════════════════════════════
  // 55 · the hottest trade: AI                                                                   [full-bleed photo]
  c = S('S82') - 0.06;
  K(c, 'ink');
  bleed(P('datacenter'), { fade: 0.6, dim: 0.2, tag: 'Data centre server racks (file photo)' });
  kicker('For two years', { t: c + 0.02 });
  headline('the hottest trade:\n*artificial intelligence.*', { at: [c + 0.05, T('S82', 'trade'), T('S82', 'artificial'), T('S82', 'intelligence')], size: 88 });

  // 56 · chipmakers nearly doubled — everyone on the same bus                              [mirrored split, footage]
  c = S('S83') - 0.14;
  K(c, 'navy', { colX: 1060, colW: 780 });
  kicker('2026', { t: c + 0.02 });
  const h83 = headline('chip stocks\nnearly *doubled.*', { at: [c + 0.05, T('S83', 'stocks'), T('S83', 'nearly'), T('S83', 'doubled')], size: 100 });
  h83.out(S('S84') - 0.05);
  headline('everyone on\nthe *same bus.*', { sync: 'S84', t: S('S84') - 0.1, size: 100, y: 200 });
  icon('bus', { t: T('S84', 'bus') - 0.1, cx: 1260, cy: 560, size: 200, color: YEL });
  pic('clip:fab_robot', { t: c + 0.05, x: 100, y: 210, w: 900, h: 560, frame: 'plain', rot: -1.5, tag: 'Chip assembly line, STMicroelectronics (file footage)' });
  source('Philadelphia Semiconductor Index: still +73% for 2026 after its 5 June fall (Tiger Brokers)', T('S83', 'alone'));

  // 57 · 5 June: the first crack                                                                         [split]
  c = S('S85') - 0.12;
  K(c, 'ink');
  kicker('5 June 2026', { t: c + 0.02 });
  headline('the first\n*crack.*', { sync: 'S85', size: 120 });
  chip(100, 470, 'cpu', 'an AI chipmaker’s outlook disappoints', { t: T('S86', 'outlook'), size: 34 });
  chip(100, 590, 'trending-up', 'rate-hike fears return', { t: T('S86', 'rate'), size: 34, color: RED, icolor: RED });
  pic(P('gpus'), { t: c + 0.05, rot: 2, pos: '60% 60%', tag: 'AI accelerator chips (file photo)' });
  box(1000, 260, 820, 600, `<svg width="820" height="600" style="overflow:visible"><path d="M 380 0 L 420 120 L 360 210 L 450 320 L 400 420 L 470 600" stroke="#fff" stroke-width="9" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px rgba(0,0,0,.8))"/></svg>`, { t: T('S85', 'crack'), anim: 'fade', free: true });
  sfx('crash', T('S85', 'crack'), { gain: 0.45 });

  // 58 · SOX −10.3 % in a day, worst since COVID, ~$1.3 trillion gone                              [full-width figures]
  c = S('S87') - 0.14;
  K(c, 'navy', { full: true });
  kicker("America's main chip index · 5 June 2026", { t: c + 0.02, x: 96 });
  counter([[c + 0.1, 0], [T('S87', '10') + 0.25, -10.3]], { fmt: (v) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '%', x: 96, y: 250, size: 260, color: RED, glow: 'rgba(229,56,59,.5)' });
  sfx('boom', T('S87', '10'), { gain: 0.6 });
  line('in a single day', { x: 110, y: 540, font: 'serif', size: 58, t: T('S87', 'day') });
  tape('worst since covid', { t: T('S88', 'worse'), x: 110, y: 660, size: 60 });
  num('$1.3 trillion', { t: T('S89', '1') - 0.1, x: 1000, y: 300, size: 150, color: YEL, w: 820, glow: 'rgba(242,194,48,.35)' });
  line('of chip-stock market value, gone', { x: 1005, y: 480, font: 'serif', size: 50, t: T('S89', 'vanished') });
  source('Philadelphia Semiconductor Index, 5 Jun 2026: −10.3%, steepest since March 2020; ~$1.3 tn lost (Herald Corp, Tiger Brokers)', T('S89', '1'));
  stress(S('S87'), E('S89'), 2);

  // 59 · then came October — the US tech sell-off (the spoken "$1 trillion" is not shown)   [full-bleed footage]
  c = S('S90') - 0.14;
  K(c, 'ink', { in: 'flash' });
  bleed('clip:manhattan', { fade: 0.6, dim: 0.12, tag: 'Lower Manhattan at night (file footage)' });
  kicker('14 October 2026', { t: c + 0.02 });
  const h90 = headline('then came\n*october.*', { sync: 'S90', size: 120 });
  h90.out(S('S91') + 0.3);
  headline('a hot inflation report.\nus tech *sells off.*', { at: [T('S91', 'hot'), T('S91', 'inflation'), T('S91', 'report'), T('S91', 'US'), T('S91', 'tech'), T('S91', 'stocks'), T('S91', 'lost')], size: 88, y: 230 });
  chip(100, 480, 'trending-down', 'Nasdaq, Nvidia, AMD, Broadcom lower', { t: T('S91', 'lost'), color: RED, icolor: RED, size: 34 });

  // 60 · the next morning, Asia cracked: KOSPI −7.57 %                                            [mirrored split]
  c = S('S92') - 0.12;
  K(c, 'navy', { colX: 1060, colW: 780 });
  kicker('15 October 2026 · Seoul', { t: c + 0.02 });
  headline('the next morning,\n*asia cracked.*', { sync: 'S92', size: 92 });
  chip(1064, 420, 'cpu', 'KOSPI · packed with chipmakers', { t: T('S93', 'packed'), size: 32 });
  counter([[T('S93', 'KOSPI'), 0], [T('S93', '7') + 0.2, -7.57]], { fmt: (v) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + '%', x: 1060, y: 540, size: 180, color: RED, glow: 'rgba(229,56,59,.5)' });
  sfx('boom', T('S93', '7'), { gain: 0.6 });
  line('in one session', { x: 1070, y: 740, font: 'serif', size: 50, t: T('S93', 'session') });
  pic(P('seoul'), { t: c + 0.05, x: 100, y: 200, w: 900, h: 600, rot: -2, pos: '60% 50%', tag: 'Yeouido, Seoul' });
  source('KOSPI close 15 Oct 2026: 5,554.22, −7.57% (Korea Exchange via Qatar News Agency, Tiger Brokers)', T('S93', '7'));

  // 61 · ~41 % below June peak, worst week since 2008                                                [split + chart]
  c = S('S94') - 0.14;
  K(c, 'ink');
  kicker('KOSPI · June peak to 15 October', { t: c + 0.02 });
  headline('about *41%* below\nits june peak.', { at: [c + 0.05, T('S94', 'about'), T('S94', '41'), T('S94', 'below'), T('S94', 'its'), T('S94', 'June'), T('S94', 'peak')], size: 100 });
  tchart({ t: c + 0.05, x: 980, y: 140, w: 860, h: 760, xmin: 5, xmax: 10.2, ymin: 4000, ymax: 10500, yticks: [5000, 7000, 9000], padL: 130,
    xticks: [[5.5, 'Jun'], [7.5, 'Aug'], [9.5, 'Oct']],
    pts: [{ x: 5.6, y: 9385.59, label: '9,386', sub: 'June peak', at: c + 0.4 }, { x: 9.5, y: 5554.22, label: '5,554', sub: '15 Oct · −41%', at: T('S94', '41') + 0.3, pos: 'below', dx: -40, draw: 1.2 }] });
  stamp('worst week since 2008', { t: T('S94', 'worst'), x: 100, y: 520, size: 62, rot: -4 });
  source('KOSPI record 9,385.59 (June 2026) vs 5,554.22 close (15 Oct): −40.8% · weekly fall biggest since Oct 2008 (Reuters via The Star)', T('S94', '41'));

  // 62 · India doesn't make many AI chips                                                    [centred type, paper]
  c = S('S95') - 0.1;
  K(c, 'paper', { full: true });
  headline("india doesn't make\nmany *ai chips.*", { sync: 'S95', size: 120, align: 'center', y: 260 });

  // 63 · global funds cut risk everywhere — emerging markets first                                [full-width flow]
  c = S('S96') - 0.14;
  K(c, 'navy', { full: true });
  headline('when global funds lose big,\nthey *cut risk everywhere.*', { sync: 'S96', size: 80, x: 96, y: 120 });
  chip(140, 450, 'trending-down', 'LOSSES IN SEOUL', { t: T('S96', 'Seoul') - 0.1, color: RED, icolor: RED, size: 40 });
  chip(140, 580, 'trending-down', 'LOSSES IN NEW YORK', { t: T('S96', 'New') - 0.05, color: RED, icolor: RED, size: 40 });
  arrow(760, 580, 980, 580, { t: T('S96', 'cut') });
  panel(1010, 420, 760, 300, { t: T('S97', 'emerging') - 0.1, title: 'First on the sell list', value: 'emerging markets', vsize: 70, vcolor: YEL, sub: 'like India', sAt: T('S97', 'India'), border: YEL, glow: 'rgba(242,194,48,.25)' });

  // 64 · a chip crash in Korea ends up in your mutual fund statement                            [mirrored split]
  c = S('S98') - 0.14;
  K(c, 'ink', { colX: 960, colW: 870 });
  kicker('From Seoul to your portfolio', { t: c + 0.02 });
  headline('a chip crash in korea →\nyour *mutual fund statement.*', { at: [c + 0.05, T('S98', 'chip'), T('S98', 'crash'), T('S98', 'in'), T('S98', 'Korea'), T('S98', 'ends'), T('S98', 'your'), T('S98', 'mutual'), T('S98', 'fund'), T('S98', 'statement')], size: 70 });
  doc({ t: c + 0.15, cx: 480, cy: 560, w: 520, h: 640, rot: -4, title: 'MF STATEMENT', lines: 8, stamp: 'VALUE ▼' });
  chip(964, 420, 'cpu', 'chip crash in Seoul', { t: T('S98', 'crash'), color: RED, icolor: RED, size: 38 });
  chip(964, 550, 'globe', 'global funds sell emerging markets', { t: T('S98', 'ends'), size: 38 });
  chip(964, 680, 'file-text', 'your mutual fund NAV', { t: T('S98', 'mutual'), tail: '↓', tailColor: RED, size: 38 });

  // ═══ THE CHAIN ════════════════════════════════════════════════════════════════════════════════════════════════
  c = S('S99') - 0.14;
  K(c, 'cobalt', { full: true });
  headline("so that's the *chain.*", { sync: 'S99', size: 96, align: 'center', y: 90 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 230, labels: ['WAR → OIL', 'OIL → RUPEE', 'MONEY OUT', 'US RATES', 'AI CRACK'],
    falls: [T('S100', 'war'), T('S100', 'sank'), T('S100', 'pushed'), T('S100', 'pushed') + 0.3, T('S100', 'cracking')],
    reveal: [T('S100', 'war'), T('S100', 'sank'), T('S100', 'foreign'), T('S100', 'high'), T('S100', 'cracking')] });
  ['war', 'sank', 'pushed', 'cracking'].forEach((w) => punch(T('S100', w), 1.02));
  tape('global funds: even more nervous', { t: T('S100', 'nervous') - 0.3, x: 1180, y: 220, size: 40 });

  // ═══ PERSPECTIVE ══════════════════════════════════════════════════════════════════════════════════════════════
  // 66 · India −13 % vs Korea −41 %                                                                  [split + bars]
  c = S('S101') - 0.14;
  K(c, 'navy');
  kicker('Now, some perspective', { t: c + 0.02 });
  headline('india: −13%.\nkorea: *−41%.*', { at: [c + 0.05, T('S102', '13'), T('S103', 'Korea'), T('S103', '41')], size: 110 });
  barchart([{ label: 'India · Nifty 50', value: -13, text: '−13%' }, { label: 'Korea · KOSPI', value: -41, text: '−41%' }],
    { t: c + 0.1, at: [T('S102', '13') - 0.1, T('S103', '41') - 0.1], x: 1000, y: 150, w: 820, h: 760, color: RED, hi: 1, max: 41 });
  source('Fall from 2026 highs: Nifty 50 to 19 Oct close, KOSPI to 15 Oct close', T('S103', '41'));

  // 67 · earlier long losing streaks: −20 % to −33 %, then new highs                          [mirrored split + bars]
  c = S('S104') - 0.1;
  K(c, 'ink', { colX: 1060, colW: 780 });
  kicker('Earlier long losing streaks · Nifty', { t: c + 0.02 });
  headline('falls of\n*20–33%.*', { at: [c + 0.05, T('S104', '20'), T('S104', '33')], size: 110 });
  barchart([{ label: '2001', value: -20.5, text: '−20.5%' }, { label: '2008', value: -22.1, text: '−22.1%' }, { label: '2020', value: -33.3, text: '−33.3%' }],
    { t: c + 0.1, at: [T('S104', '2001'), T('S104', '2008'), T('S104', '2020')], x: 100, y: 150, w: 860, h: 700, color: RED, hi: [0, 1, 2], size: 48 });
  chip(1064, 470, 'trending-up', 'new highs after each one', { t: T('S104', 'new'), color: GREEN, icolor: GREEN, size: 40 });
  source('Nifty falls during the seven-week streaks ending Sep 2001, Jul 2008 and Apr 2020 (Outlook Money)', T('S104', '2020'));

  // 68 · a valuation correction, not a breakdown — Mumbai at night (attribution not shown)    [full-bleed footage]
  c = S('S105') - 0.14;
  K(c, 'navy');
  bleed('clip:sealink', { fade: 0.62, dim: 0.12, tag: 'Mumbai at night (file footage)' });
  kicker("An analyst's view", { t: c + 0.02 });
  headline('a valuation correction —\n*not a breakdown.*', { at: [c + 0.05, T('S105', 'valuation'), T('S105', 'correction'), T('S105', 'not'), T('S105', 'a', 1), T('S105', 'breakdown')], size: 84 });
  chip(100, 450, 'globe', 'caused by forces outside India', { t: T('S105', 'forces'), size: 38 });
  chip(100, 570, 'shield', "India's economy: not broken", { t: T('S105', 'breakdown'), size: 38, color: GREEN, icolor: GREEN });

  // 69 · the signal to watch: oil — crude toward $90 eases the pressure                          [full-width gauge]
  c = S('S106') - 0.14;
  K(c, 'ink', { full: true });
  kicker('The key signal to watch', { t: c + 0.02, x: 96 });
  headline('watch *oil.*', { at: [c + 0.05, T('S106', 'oil')], size: 130, x: 96 });
  headline('if crude cools toward $90,\npressure *eases.*', { at: [T('S107', 'crude'), T('S107', 'cools'), T('S107', 'toward'), T('S107', '90'), T('S107', 'pressure'), T('S107', 'eases')], size: 72, x: 96, y: 330 });
  {
    const X = (v) => 80 + ((v - 80) / 40) * 1440;
    const a = box(200, 600, 1600, 340, `<svg width="1600" height="340" style="overflow:visible">
      <rect x="80" y="150" width="1440" height="24" rx="12" fill="${WHITE}" fill-opacity=".14"/>
      ${[80, 90, 100, 110, 120].map((v) => `<text x="${X(v)}" y="230" text-anchor="middle" font-family="Inter" font-weight="700" font-size="30" fill="${MUTED}">$${v}</text>`).join('')}
      <g class="now"><path d="M ${X(110) - 20} 104 L ${X(110) + 20} 104 L ${X(110)} 140 Z" fill="${RED}"/><text x="${X(110)}" y="86" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="${RED}">NOW ~$110</text></g>
      <g class="tg" opacity="0"><line x1="${X(90)}" x2="${X(90)}" y1="120" y2="200" stroke="${GREEN}" stroke-width="6" stroke-dasharray="10 8"/><text x="${X(90)}" y="290" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="${GREEN}">$90: PRESSURE EASES</text></g>
      <path class="ar" d="M ${X(108)} 162 L ${X(92)} 162" stroke="${GREEN}" stroke-width="10" stroke-linecap="round" opacity="0" style="filter:drop-shadow(0 0 10px rgba(34,197,142,.7))"/></svg>`, { t: c + 0.1, anim: 'fade' });
    const tg = a.el.querySelector('.tg'), ar = a.el.querySelector('.ar'), t0 = T('S107', '90');
    a.it.tick = (t) => { tg.setAttribute('opacity', clamp01((t - t0) / 0.3).toFixed(2)); ar.setAttribute('opacity', clamp01((t - t0 - 0.2) / 0.4).toFixed(2)); };
    sfx('pop', t0, { gain: 0.6 });
  }
  source('Brent crude, US$ a barrel. ~$110 on 21 Oct 2026', T('S106', 'oil'));

  // ═══ THE NUMBER MOST PEOPLE IGNORE — SIPs ═════════════════════════════════════════════════════════════════════
  // 70 · and now, the number                                                                         [centred]
  c = S('S108') - 0.12;
  K(c, 'cobalt', { full: true });
  headline('the number most people\nare *ignoring.*', { sync: 'S108', size: 96, align: 'center', y: 180 });
  {
    const a = box(770, 470, 380, 420, `<div style="width:380px;height:420px;border-radius:26px;background:${YEL};display:flex;align-items:center;justify-content:center;font:900 260px Inter;color:#111;box-shadow:0 0 70px rgba(242,194,48,.6)">?</div>`, { t: c + 0.1, anim: 'pop' });
    a.it.base = 'rotate(-3deg)';
    a.pulse(T('S108', 'ignoring'), 0.08);
  }
  sfx('riser', c, { dur: 2.3, gain: 0.5 });

  // 71 · foreign funds dumped, Indian families did the opposite                                       [split panels]
  c = S('S109') - 0.1;
  K(c, 'ink', { full: true });
  headline('they sold. indian families\ndid the *opposite.*', { at: [c + 0.05, T('S109', 'dumping'), T('S109', 'Indian', 1), T('S109', 'families'), T('S109', 'did'), T('S109', 'the'), T('S109', 'opposite')], size: 80, align: 'center', y: 100 });
  panel(160, 340, 760, 560, { t: c + 0.15, img: P('nysefloor'), imgH: 220, title: 'Foreign funds', value: 'SELLING', vcolor: RED, vsize: 104, vAt: T('S109', 'dumping'), sub: 'dumping Indian shares', border: RED, glow: 'rgba(229,56,59,.3)' });
  panel(1000, 340, 760, 560, { t: T('S109', 'Indian', 1) - 0.1, img: P('mumbai'), imgH: 220, title: 'Indian families', value: 'BUYING', vcolor: GREEN, vsize: 104, sub: 'every month, through SIPs', border: GREEN, glow: 'rgba(34,197,142,.3)' });

  // 72 · ₹32,490 crore — an all-time record in September (the counter steps through Jul → Aug → Sep)   [split]
  c = S('S110') - 0.14;
  K(c, 'navy');
  kicker('Monthly SIP investments', { t: c + 0.02 });
  counter([[c + 0.1, 31961], [T('S110', 'SIP'), 32297], [T('S110', '32') + 0.1, 32490]], { fmt: (v) => '₹' + Math.round(v).toLocaleString('en-IN') + ' cr', x: 90, y: 230, size: 180, color: GREEN, w: 880, glow: 'rgba(34,197,142,.45)' });
  {
    const mo = line('JULY 2026', { x: 100, y: 430, font: 'mono', size: 30, color: 'muted', t: c + 0.1 });
    const p = mo.it.tick;
    mo.it.tick = (t) => { if (p) p(t); mo.el.textContent = t < T('S110', 'SIP') ? 'JULY 2026' : t < T('S110', '32') ? 'AUGUST 2026' : 'SEPTEMBER 2026'; };
  }
  sfx('tada', T('S110', '32'), { gain: 0.5 });
  tape('all-time record', { t: T('S110', 'record'), x: 100, y: 500, size: 66 });
  barchart([{ label: 'Jul', value: 31961, text: '31,961' }, { label: 'Aug', value: 32297, text: '32,297' }, { label: 'Sep', value: 32490, text: '32,490' }],
    { t: c + 0.1, at: [c + 0.15, T('S110', 'SIP'), T('S110', '32')], x: 1000, y: 170, w: 820, h: 700, color: GREEN, hi: 2, size: 46, max: 34000 });
  line('₹ crore a month', { x: 1010, y: 140, font: 'mono', size: 24, color: 'muted', t: c + 0.3 });
  source('AMFI monthly data, Oct 2026 · third straight monthly rise', T('S110', '32'));
  stress(S('S110'), E('S110'), 3);

  // 73 · fewer people stopped their SIPs                                                       [mirrored split + bars]
  c = S('S111') - 0.14;
  K(c, 'ink', { colX: 1060, colW: 780 });
  kicker('SIPs stopped or completed', { t: c + 0.02 });
  headline('fewer people\n*stopped.*', { sync: 'S111', size: 110 });
  barchart([{ label: 'August', value: 53.82, text: '53.8 lakh' }, { label: 'September', value: 49.68, text: '49.7 lakh' }],
    { t: c + 0.05, at: [c + 0.25, T('S111', 'before') - 0.3], x: 100, y: 160, w: 860, h: 720, color: GREEN, hi: 1, size: 50 });
  source('AMFI: SIP stoppage ratio fell to 78.5% in Sep from 81.1% in Aug', T('S111', 'before'), { x: 1064, w: 760 });

  // 74 · ordinary Indians kept buying every month, at lower prices (illustration)                     [split, paper]
  c = S('S112') - 0.12;
  K(c, 'paper');
  kicker('Every single month', { t: c + 0.02 });
  headline('ordinary indians\nkept *buying.*', { at: [c + 0.05, T('S112', 'Indians'), T('S112', 'kept'), T('S112', 'buying')], size: 104 });
  line('at lower prices', { x: 100, y: 450, font: 'serif', size: 60, color: 'acc', t: T('S112', 'lower') });
  {
    const xs = [0, 1, 2, 3, 4, 5, 6], ys = [120, 170, 150, 250, 230, 320, 360];
    const X = (i) => 60 + i * 120, Y = (v) => v + 40;
    const a = box(1010, 220, 820, 560, `<svg width="820" height="560" style="overflow:visible">
      <path d="M ${xs.map((i) => `${X(i)} ${Y(ys[i])}`).join(' L ')}" stroke="${RED}" stroke-width="7" fill="none" stroke-linejoin="round"/>
      ${xs.map((i) => `<g class="by" opacity="0"><circle cx="${X(i)}" cy="${Y(ys[i])}" r="20" fill="${GREEN}" stroke="#EFEDE7" stroke-width="6"/><text x="${X(i)}" y="${Y(ys[i]) + 70}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="24" fill="#121212">SIP</text></g>`).join('')}
      <text x="0" y="530" font-family="Inter" font-weight="800" font-size="24" letter-spacing="2" fill="#7A766E">ILLUSTRATION · PRICE FALLING, MONTHLY BUYS</text></svg>`, { t: c + 0.05, anim: 'fade' });
    const bs = [...a.el.querySelectorAll('.by')], t0 = T('S112', 'kept'), dt = 0.42;
    a.it.tick = (t) => bs.forEach((g, i) => g.setAttribute('opacity', clamp01((t - t0 - i * dt) / 0.15).toFixed(2)));
    xs.forEach((i) => sfx('pop', t0 + i * dt, { gain: 0.4 }));
  }

  // 75 · steady buying from home is why India fell far less than Korea                    [mirrored split, footage]
  c = S('S113') - 0.12;
  K(c, 'navy', { colX: 1060, colW: 780 });
  kicker('Why India held up better', { t: c + 0.02 });
  headline('steady buying\nfrom *home.*', { at: [c + 0.05, T('S113', 'buying'), T('S113', 'from'), T('S113', 'home')], size: 100 });
  line('a big part of why India fell far less than Korea', { x: 1064, y: 420, font: 'serif', size: 40, t: T('S113', 'India'), w: 760, wrap: true });
  chip(1064, 560, null, 'India −13%', { t: T('S113', 'India'), size: 44, color: WHITE });
  chip(1420, 560, null, 'Korea −41%', { t: T('S113', 'Korea'), size: 44, color: RED, border: RED });
  pic('clip:mumbai_street', { t: c + 0.05, x: 100, y: 210, w: 900, h: 560, frame: 'plain', rot: -1.5, tag: 'Mumbai (file footage)' });

  // 76 · discipline: keep SIPs going, keep an emergency fund, stay away from leverage                    [split]
  c = S('S114') - 0.14;
  K(c, 'ink');
  kicker('If you are a long-term investor', { t: c + 0.02 });
  headline('this is when\n*discipline* pays.', { sync: 'S114', size: 104 });
  check(1000, 220, true, 'Keep your SIPs going', T('S115', 'Keep'), { size: 48 });
  check(1000, 380, true, 'Keep an emergency fund', T('S115', 'keep', 1), { size: 48 });
  check(1000, 540, false, 'Stay away from leverage', T('S115', 'stay'), { size: 48 });
  line("SIPs don't guarantee profits or protect against losses. This is not investment advice.", { x: 96, y: 930, font: 'sans', size: 26, color: 'muted', t: T('S115', 'Keep') });

  // ═══ CLOSE ════════════════════════════════════════════════════════════════════════════════════════════════════
  // 77 · markets rarely fall for just one reason                                                 [centred, paper]
  c = S('S116') - 0.14;
  K(c, 'paper', { full: true });
  headline("markets don't fall for no reason —\nand rarely for *just one.*", { sync: 'S116', size: 90, align: 'center', y: 330 });

  // 78 · 2026: all five at once                                                                      [3D dominoes]
  c = S('S117') - 0.12;
  K(c, 'cobalt', { full: true });
  headline('2026: all at *once.*', { at: [c + 0.05, T('S117', 'all'), T('S117', 'once')], size: 96, align: 'center', y: 90 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 220, lsize: 24, labels: ['WAR-DRIVEN OIL SHOCK', 'RECORD-LOW RUPEE', 'FOREIGN EXODUS', 'FED U-TURN', 'AI BUBBLE CRACKS'],
    falls: [T('S117', 'shock') - 0.2, T('S117', 'rupee') - 0.2, T('S117', 'exodus') - 0.2, T('S117', 'turn') - 0.2, T('S117', 'bubble') - 0.2],
    reveal: [T('S117', 'war'), T('S117', 'record'), T('S117', 'foreign'), T('S117', 'Fed'), T('S117', 'cracking')] });
  ['shock', 'rupee', 'exodus', 'turn', 'bubble'].forEach((w) => punch(T('S117', w), 1.02));

  // 79 · which domino worries you most? comment                                                      [3D dominoes]
  c = S('S118') - 0.12;
  K(c, 'navy', { full: true });
  headline('which domino worries\nyou *the most?*', { sync: 'S118', size: 92, align: 'center', y: 80 });
  dominoes({ ...CHAIN, t: c + 0.05, y: 230, labels: ['OIL', 'RUPEE', 'FPIs', 'FED', 'AI'], reveal: [-1, -1, -1, -1, -1] });
  tape('tell me in the comments ↓', { t: T('S119', 'Tell'), x: 1230, y: 330, size: 50 });

  // 80 · try the SIP Calculator on dhanhelp.in — a real screen capture, ₹10,000 a month                [split]
  c = S('S120') - 0.1;
  K(c, 'ink');
  kicker('See what staying invested can do', { t: c + 0.02 });
  headline('try the\n*SIP calculator*', { at: [T('S120', 'try'), T('S120', 'the'), T('S120', 'SIP'), T('S120', 'Calculator')], size: 110 });
  num('dhanhelp.in', { t: T('S120', 'DhanHelp') - 0.1, x: 96, y: 470, size: 120, color: YEL, sound: 'ding', gain: 0.5, glow: 'rgba(242,194,48,.35)' });
  tape('link in the description', { t: T('S120', 'link'), x: 100, y: 660, size: 56 });
  num('₹10,000 a month', { t: c + 1.0, x: 96, y: 230, size: 96, sound: 'pop', gain: 0.4 }).out(T('S120', 'try') - 0.25, { to: 'up' });
  num('→ ₹50,45,760', { t: c + 2.45, x: 96, y: 360, size: 96, color: GREEN, sound: 'ding', gain: 0.4, glow: 'rgba(34,197,142,.4)' }).out(T('S120', 'try') - 0.25, { to: 'up' });
  line('in 15 years, if returns average 12% a year', { x: 100, y: 480, font: 'serif', size: 42, t: c + 2.7 }).out(T('S120', 'try') - 0.25);
  phoneCapture({ id: 'sipcap', t: c, cx: 1440, cy: 540, w: 450 });
  sfx('ding', c + 2.5, { gain: 0.5 });
  source('Live DhanHelp SIP calculator: ₹10,000 a month for 15 years at an assumed 12% a year. Returns are not guaranteed.', c + 0.3, { w: 1000 });

  // 81 · outro — DhanHelp                                                                                [centred]
  c = E('S120') + 0.15;
  K(c, 'navy', { in: 'fade', full: true, watermark: false });
  logo({ t: c + 0.1, cx: 960, cy: 300, size: 190 });
  box(96, 440, 1728, 140, `<div style="text-align:center;font:900 124px Inter;letter-spacing:-.045em;color:${WHITE}">Dhan<span style="color:${YEL}">Help</span></div>`, { t: c + 0.35, anim: 'rise', free: true });
  line('Smart Personal Finance, Made Simple.', { y: 600, font: 'serif', size: 64, align: 'center', t: c + 0.7 });
  line('dhanhelp.in', { y: 700, font: 'sans', size: 52, align: 'center', color: YEL, t: c + 1.0 }).el.style.fontWeight = 800;
  tape('subscribe', { t: c + 1.4, cx: 960, y: 800, size: 60, rot: -2 });
  punch(c + 3.2, 1.02);

});
