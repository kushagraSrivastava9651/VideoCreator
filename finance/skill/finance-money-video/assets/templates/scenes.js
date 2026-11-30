// Storyboard — replace this with the real one. See SKILL.md → "Story pattern" (the default spine), references/api.md
// (money kit + story kit), references/style.md and processing/_story-test/src/scenes.js (every story helper in 15 s).
const { W, H, C, T, Wd, seg, scene, actor, floor, nightstand, moneyTank, coin, flow, word, sfx, music, trans,
  shadow, led, line, tag, cone, shatter, cracks, dawn, endTitle } = E;
E.setFont('Inter');
const end = E.TL.duration, FY = 1300;

// 1 · the home set from frame 1 (no black open): the first spoken words as the line, red money readout, the character,
//     the shadow behind; running tag; the shadow's red line. Replace the line with the narration's own first words.
scene(0, Math.max(2, end - 5.5), { bg: C.bg }, () => {
  line('Your salary lands on the 1st', -0.4, 1.8);   // the first spoken words, on screen from frame 1
  // no tag here: tags only appear when the story jumps in time (MONTH 1 → MONTH 6 …), never as a static label
  floor(FY);
  nightstand(220, FY);
  const d = led(220, FY - 300, '₹50,000', { s: 0.75 });
  d.set(end * 0.4, '₹0');
  actor(500, FY, { s: 1.5, expr: 'tired' });
  shadow(820, FY, { s: 1.6, eyes: 'slit' }).eyes(end * 0.4, 'grin');
  line('just one more EMI…', 3, 5, { voice: 'shadow' });
});
// 3 · end title, then the subscribe card (below)
scene(Math.max(2, end - 5.5), Math.max(2.5, end - 3.5), { bg: '#0a0a0c' }, () =>
  endTitle('SAVINGS', 'Day one, or one day.', 'You decide.', Math.max(2, end - 5.5) + 0.05, null));
music(0, 'calm');

// ---- SUBSCRIBE (keep on every video — the user's standing request) ------------------------------------------------
// 1) Mid-video nudge: ONE small red "SUBSCRIBE" pill under the rail for ~2–3 s at the curiosity gap ("but why?",
//    ≈ 55–65 % in), never during the hook. Set tN0 / tN1 on real words: T('S11', 'why') + 0.2 … T('S12', 'imported').
{
  const tN0 = end * 0.58, tN1 = tN0 + 2.6;
  E.onHud(() => E.node(860, 250, {}, () => {
    E.rrect(-150, -34, 300, 68, 34, { fill: '#FF0000', glow: '#FF0000', gs: 8 });
    E.path('M -118,8 C -118,-12 -112,-18 -104,-18 C -96,-18 -90,-12 -90,8 L -86,12 L -122,12 Z', { fill: '#fff' });
    E.text('SUBSCRIBE', 26, 11, { size: 34, color: '#fff', weight: 800 });
  }).show(tN0, 'slideL', 0.22).pulse(tN0 + 0.4, tN1 - 0.3, 0.06, 1.5).hide(tN1, 'fade', 0.2));
  sfx('pop', tN0, { gain: 0.5 });
}
// 2) The last shot: the Subscribe end card. The script's last line is "Subscribe to DhanHelp for money explained simply."
//    Set tS = cut(seg('S<last>').start) and tTap on the channel name / "simply" (e.g. T('S20', 'money') - 0.1).
{
  const tS = Math.max(0, end - 3.5), tTap = end - 2.2;
  scene(tS, end, { bg: C.bgCold, cam: [540, 960, 1.0] }, () => {
    floor(1400);
    const a = actor(200, 1400, { s: 1.25, pose: 'wave', expr: 'happy' });
    a.pose(tTap - 0.6, 'point', 0.25).pose(tTap + 0.4, 'cheer', 0.25).expr(tTap + 0.4, 'excited');
    E.subscribeCard(480, 760, tS + 0.05, tTap, { channel: 'DhanHelp', line: 'money explained simply' });
    music(tS, 'end');
  });
}

E.finalize();
