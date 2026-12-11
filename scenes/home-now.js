{
const H = window.EWHOME;
SCENES.push({
  id: 'home-now', title: 'Home', version: 'Live now', size: [1440, 900],
  note: 'What ericwangdesign.com shows today, for comparison.',
  steps: [{ label: 'Page', dur: 3 }],
  html: `<div class="pg"><p>Eric Wang is a Designer at Google Maps.</p></div>`,
  css: H.css,
  live(root) { return () => {}; },
});
}
