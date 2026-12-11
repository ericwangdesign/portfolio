{
const H = window.EWHOME;
const words = (t, cls) => t.split(' ').map(w => `<span class="bd ${cls}">${w}</span>`).join(' ');
SCENES.push({
  id: 'home-f3', title: 'Home', version: 'F3 · Every word',
  note: 'Same page and pill as F2, but every word is its own object: Zero gravity takes the sentences apart, word by word, and Gravity puts them back together.',
  steps: [{ label: 'Page', dur: 4 }],
  html: `<div class="stack"><p>${words(H.LINE, 'l1')}</p><p>${words(H.PREV, 'l2')}</p></div><button class="zg">Zero gravity</button>`,
  css: H.css + H.zcss,
  live(root) {
    const btn = root.querySelector('.zg');
    const z = EWZERO(root, [...root.querySelectorAll('.bd')], { onMode: m => { btn.textContent = m === 'z' ? 'Gravity' : 'Zero gravity'; } });
    btn.addEventListener('click', () => z.set(z.mode() === 'z' ? 'g' : 'z'));
    return z.reset;
  },
});
}
