// What every version of the home page shares: pure black, Geist 16 in white, one line centred in the window.
// Same values as src/pages/index.astro. LINE is Eric's wording (Dec 11, 2026).
window.EWHOME = {
  LINE: 'Eric Wang designs Antigravity at Google DeepMind.',
  PREV: 'Previously at Google Maps.',
  // every word its own object: a span per word, spaces kept between them (so the lines read normally at rest)
  words: (t, cls, mark = {}) => t.split(' ').map(w => `<span class="bd ${cls}${mark[w] ? ' ' + mark[w] : ''}">${w}</span>`).join(' '),
  css: `
  .scene { background: #000; color: #fff; font: 16px/1.4 "Geist", system-ui, -apple-system, sans-serif;
    letter-spacing: -0.01em; -webkit-font-smoothing: antialiased; text-align: center; }
  .pg { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 0 16px; }
  p { margin: 0; }
  .old { color: #8c8c8c; }`,
  // the F versions: a stack of lines you can throw, and the one control on the page
  zcss: `
  .scene { container-type: inline-size; }
  .stack { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0 16px; }
  .bd { display: inline-block; cursor: grab; user-select: none; -webkit-user-select: none; touch-action: none; will-change: transform; }
  .bd.held { cursor: grabbing; }
  .l2 { color: #8c8c8c; }
  .zg { position: absolute; left: 50%; bottom: calc(var(--safe-bottom, 0px) + 32px); transform: translateX(-50%);
    height: 36px; padding: 0 16px; border: 0; border-radius: 999px; background: #1a1a1a; color: #fff;
    font: 14px/1 "Geist", system-ui, sans-serif; letter-spacing: -0.01em; cursor: pointer; transition: background .15s, transform .15s; }
  .zg:hover { background: #262626; }
  .zg:active { transform: translateX(-50%) scale(.97); }
  .zg:focus-visible { outline: 2px solid #4da6ff; outline-offset: 2px; }
  @container (max-width: 600px) { .zg { height: 44px; padding: 0 20px; font-size: 15px; } }`,
  // the stage draws a design zoomed; pointer maths needs the zoom
  local(root, e) { const r = root.getBoundingClientRect(), k = r.width / root.offsetWidth || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; },
};
