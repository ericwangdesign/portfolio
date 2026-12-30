{
const H = window.EWHOME;
SCENES.push({
  id: 'home-now', title: 'Home', version: 'Until Dec 25', size: [1440, 900],
  note: 'What ericwangdesign.com showed until December 25, 2026.',
  steps: [{ label: 'Page', dur: 3 }],
  html: `<div class="pg"><p>Eric Wang is a Designer at Google Maps.</p></div>`,
  css: H.css,
  live(root) { return () => {}; },
});
}
