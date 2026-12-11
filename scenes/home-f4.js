{
const H = window.EWHOME;
SCENES.push({
  id: 'home-f4', title: 'Home', version: 'F4 · The word',
  note: 'No button: the word Antigravity is the switch, underlined like a link. Tap it and the page loses its gravity; tap it again, wherever it has drifted, and everything settles back.',
  steps: [{ label: 'Page', dur: 4 }],
  html: `<div class="stack"><p class="bd l1">Eric Wang designs <span class="ag">Antigravity</span> at Google DeepMind.</p><p class="bd l2">${H.PREV}</p></div>`,
  css: H.css + H.zcss + `
  .ag { cursor: pointer; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; text-decoration-color: #5c5c5c; transition: text-decoration-color .15s; }
  .ag:hover, [data-mode="z"] .ag { text-decoration-color: #fff; }`,
  live(root) {
    const z = EWZERO(root, [...root.querySelectorAll('.bd')], { onTap: (b, t) => { if (t && t.closest && t.closest('.ag')) z.set(z.mode() === 'z' ? 'g' : 'z'); } });
    return z.reset;
  },
});
}
