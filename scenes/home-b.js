{
const H = window.EWHOME;
SCENES.push({
  id: 'home-b', title: 'Home', version: 'B · Struck',
  note: 'Google Maps stays in the line, grey and struck through; a strike draws across it once on load. Built and checked in the worktree.',
  steps: [{ label: 'Strike', dur: 2 }],
  html: `<div class="pg"><p>Eric Wang designs <span class="mv"><span class="old st">Google Maps</span> Antigravity</span> at Google DeepMind.</p></div>`,
  css: H.css + `
  .mv { white-space: nowrap; }
  .st { position: relative; }
  .st::after { content: ""; position: absolute; left: 0; right: 0; top: 55%; height: 1px; background: currentColor;
    transform: scaleX(0); transform-origin: left; transition: transform 600ms cubic-bezier(.2,0,0,1) 300ms; }
  .on .st::after { transform: scaleX(1); }`,
  live(root) {
    const pg = root.querySelector('.pg');
    const play = () => { pg.classList.remove('on'); void pg.offsetWidth; requestAnimationFrame(() => pg.classList.add('on')); };
    play();
    return play;
  },
});
}
