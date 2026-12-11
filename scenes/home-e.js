{
const H = window.EWHOME;
SCENES.push({
  id: 'home-e', title: 'Home', version: 'E · Ceiling',
  note: 'Gravity points up. The line has fallen to the top of the window and rests there; the past lies on the floor in grey. Nothing moves.',
  steps: [{ label: 'Page', dur: 3 }],
  html: `<p class="up">${H.LINE}</p><p class="down old">Previously Google Maps.</p>`,
  css: H.css + `
  .up, .down { position: absolute; left: 16px; right: 16px; }
  .up { top: calc(var(--safe-top, 0px) + 24px); }
  .down { bottom: calc(var(--safe-bottom, 0px) + 24px); }`,
  live(root) { return () => {}; },
});
}
