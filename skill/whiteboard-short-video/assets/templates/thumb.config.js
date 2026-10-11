// Thumbnail text and look for this video — edit, then run: wb thumb <name>
// Keep it to ONE message: who/what in the headline, the open question in the banners.
window.THUMB = {
  headline: ['TOPIC', 'HERE'],          // two short words or names (≤ 8 letters each reads best); top colour / bottom colour
  badge: '',                            // small round badge beside the first word, e.g. 'VS' ('' = none)
  question: ['BIG QUESTION', 'IN 2 LINES?'],   // two stacked banners: black on gold, red on white (≤ 10 characters each)
  colors: { top: ['#2F6BFF', '#0B2A9C'], bottom: ['#F0322F', '#B3121A', '#5E0A12'], edge: '#FFD21E' },
  presenter: { gesture: 'shock', mood: 'shock' },   // any actor gesture / mood from references/api.md
  // optional picture beside the presenter: SVG markup drawn around (0,0), roughly 360 wide.
  // Fills available: url(#panel) blue, url(#body) white-grey, url(#gold); outline colour #0A0F24.
  // Top-level elements get a white sticker outline; add class="plain" to one that should not (thin lines, glows).
  prop: '',
};
