{
const H = window.EWHOME;
SCENES.push({
  id: 'home-f2', title: 'Home', version: 'F2 · Switch',
  note: 'The line and "Previously at Google Maps." sit still under gravity. One pill, Zero gravity, lifts them off: they drift, turn and can be thrown. Gravity puts them back. Grabbing a line also turns gravity off.',
  steps: [{ label: 'Page', dur: 4 }],
  html: `<div class="stack"><p class="bd l1">${H.LINE}</p><p class="bd l2">${H.PREV}</p></div><button class="zg">Zero gravity</button>`,
  css: H.css + H.zcss,
  live(root) {
    const btn = root.querySelector('.zg');
    const z = EWZERO(root, [...root.querySelectorAll('.bd')], { onMode: m => { btn.textContent = m === 'z' ? 'Gravity' : 'Zero gravity'; } });
    btn.addEventListener('click', () => z.set(z.mode() === 'z' ? 'g' : 'z'));
    return z.reset;
  },
});
}
