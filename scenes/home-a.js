{
const H = window.EWHOME;
SCENES.push({
  id: 'home-a', title: 'Home', version: 'A · Same line',
  note: "Today's page with the new words. Nothing else changes, nothing moves.",
  steps: [{ label: 'Page', dur: 3 }],
  html: `<div class="pg"><p>${H.LINE}</p></div>`,
  css: H.css,
  live(root) { return () => {}; },
});
}
