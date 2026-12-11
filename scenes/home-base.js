// What every version of the home page shares: pure black, Geist 16 in white, one line centred in the window.
// Same values as src/pages/index.astro. LINE is Eric's wording (Dec 11, 2026).
window.EWHOME = {
  LINE: 'Eric Wang designs Antigravity at Google DeepMind.',
  css: `
  .scene { background: #000; color: #fff; font: 16px/1.4 "Geist", system-ui, -apple-system, sans-serif;
    letter-spacing: -0.01em; -webkit-font-smoothing: antialiased; text-align: center; }
  .pg { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 0 16px; }
  p { margin: 0; }
  .old { color: #8c8c8c; }`,
  // the stage draws a design zoomed; pointer maths needs the zoom
  local(root, e) { const r = root.getBoundingClientRect(), k = r.width / root.offsetWidth || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; },
};
