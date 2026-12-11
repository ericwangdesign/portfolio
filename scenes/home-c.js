{
const H = window.EWHOME;
SCENES.push({
  id: 'home-c', title: 'Home', version: 'C · Weightless',
  note: 'Each word drifts a pixel or two on its own; the pointer nudges nearby words away and they float back.',
  steps: [{ label: 'Float', dur: 6 }],
  html: `<div class="pg"><p class="ln"></p></div>`,
  css: H.css + `.ln span { display: inline-block; will-change: transform; }`,
  live(root) {
    const p = root.querySelector('.ln'); p.textContent = '';
    const L = H.LINE.split(' ').map((w, i, a) => {
      const s = document.createElement('span'); s.textContent = w; p.append(s); if (i < a.length - 1) p.append(' ');
      return { s, ph: Math.random() * 6.28, sp: .35 + Math.random() * .3, x: 0, y: 0, vx: 0, vy: 0 };
    });
    let mx = -1e4, my = -1e4;
    root.addEventListener('pointermove', e => { [mx, my] = H.local(root, e); });
    root.addEventListener('pointerleave', () => { mx = my = -1e4; });
    const tick = t => {
      if (!root.isConnected) return;
      const k = t / 1000;
      L.forEach(l => {
        const cx = l.s.offsetLeft + l.s.offsetWidth / 2 + p.offsetLeft, cy = l.s.offsetTop + l.s.offsetHeight / 2 + p.offsetTop;
        const fx = Math.sin(k * l.sp + l.ph) * .6, fy = Math.cos(k * l.sp * .8 + l.ph) * 1.8;
        const dx = cx + l.x - mx, dy = cy + l.y - my, d = Math.hypot(dx, dy);
        let px = 0, py = 0; if (d < 80) { const f = (1 - d / 80) ** 2 * .9; px = dx / (d || 1) * f; py = dy / (d || 1) * f; }
        l.vx = (l.vx + px + (fx - l.x) * .02) * .9; l.vy = (l.vy + py + (fy - l.y) * .02) * .9; l.x += l.vx; l.y += l.vy;
        l.s.style.transform = `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px)`;
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => {};
  },
});
}
