{
const H = window.EWHOME;
SCENES.push({
  id: 'home-d', title: 'Home', version: 'D · Lift',
  note: 'Opens on the old line. Google Maps drops out under gravity; Antigravity rises into its place and keeps hovering a hair above the line, the one word that never lands.',
  steps: [{ label: 'Lift', dur: 4 }],
  html: `<div class="pg"><p>Eric Wang designs <span class="slot"><span class="w o">Google Maps</span><span class="w n">Antigravity</span></span> at Google DeepMind.</p></div>`,
  css: H.css + `
  .slot { position: relative; display: inline-block; vertical-align: bottom; white-space: nowrap; transition: width 700ms cubic-bezier(.65,0,.35,1); }
  .w { display: inline-block; }
  .o { position: absolute; left: 0; top: 0; }
  .n { opacity: 0; transform: translateY(40px); }
  .go .o { animation: fall 900ms cubic-bezier(.55,0,1,.45) forwards; }
  .go .n { animation: rise 1100ms cubic-bezier(.2,.8,.2,1) 300ms forwards, hov 5s ease-in-out 1400ms infinite alternate; }
  @keyframes fall { to { transform: translateY(60vh) rotate(9deg); opacity: 0; } }
  @keyframes rise { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(-2px); } }
  @keyframes hov { from { opacity: 1; transform: translateY(-2px); } to { opacity: 1; transform: translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { .o { display: none; } .n { opacity: 1; transform: translateY(-2px); animation: none !important; } }`,
  live(root) {
    const pg = root.querySelector('.pg'), slot = root.querySelector('.slot'), o = root.querySelector('.o'), n = root.querySelector('.n');
    let t1, t2;
    const play = () => {
      clearTimeout(t1); clearTimeout(t2); pg.classList.remove('go');
      slot.style.transition = 'none'; slot.style.width = o.offsetWidth + 'px'; void slot.offsetWidth; slot.style.transition = '';
      t1 = setTimeout(() => { pg.classList.add('go'); t2 = setTimeout(() => { slot.style.width = n.offsetWidth + 'px'; }, 250); }, 700);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(play);
    return play;
  },
});
}
