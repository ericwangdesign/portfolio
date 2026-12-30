// The mouse pointer turns into the Antigravity mark within REACH px of the word, and back again further out.
// It is drawn, so it can grow in as it takes over, and it sits exactly under the mouse. Touch never shows it.
// Tuned in Atelier (scenes/home-h1.js).
const REACH = 24;

const root = document.querySelector("main");
const key = root.querySelector(".key");
const cursor = root.querySelector(".cursor");
const img = cursor.querySelector("img");
let at = null, raf = 0; // where the mouse is, while it is on the page

const show = () => {
  let near = false;
  if (at && img.naturalWidth) { // never hide the real pointer before the mark has loaded
    const r = key.getBoundingClientRect();
    near = Math.hypot(Math.max(r.left - at[0], 0, at[0] - r.right), Math.max(r.top - at[1], 0, at[1] - r.bottom)) <= REACH;
  }
  root.classList.toggle("near", near);
};

// A floating word can drift to or away from a mouse that isn't moving.
const watch = () => {
  show();
  raf = at ? requestAnimationFrame(watch) : 0;
};

const move = (e) => {
  if (e.pointerType !== "mouse") return;
  at = [e.clientX, e.clientY];
  cursor.style.transform = `translate(${at[0]}px, ${at[1]}px)`;
  show();
  if (!raf) raf = requestAnimationFrame(watch);
};
root.addEventListener("pointerenter", move);
root.addEventListener("pointermove", move);
root.addEventListener("pointerleave", () => { at = null; show(); });
