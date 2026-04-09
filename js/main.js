/**
 * main.js — Entry point
 * =======================
 * Builds data from config, renders the map, runs load animation.
 */

// Build data from PILLARS (defined in config.js)
const D = buildData(PILLARS);

// Initial viewBox
initVB();
window.addEventListener("resize", initVB);

// Render all rings
renderMap(D);

// ─── Load animation (ring-by-ring fade in) ───
const ringGroups = [
  { sel: "#center-hub",              delay: 0 },
  { sel: '.nd[data-nid^="s_"]',      delay: 200 },
  { sel: '.nd[data-nid^="n_"]',      delay: 450 },
  { sel: '.nd[data-nid^="bl_"]',     delay: 700 },
  { sel: '.nd[data-nid^="bar_"]',    delay: 850 },
  { sel: '.nd[data-nid^="d_"]',      delay: 1000 },
];

ringGroups.forEach(rg => {
  document.querySelectorAll(rg.sel).forEach(el => el.classList.add("ring-anim"));
});

requestAnimationFrame(() => {
  ringGroups.forEach(rg => {
    setTimeout(() => {
      document.querySelectorAll(rg.sel).forEach(el => {
        el.style.opacity = "1";
        const cleanup = () => { el.style.removeProperty("opacity"); el.classList.remove("ring-anim"); };
        el.addEventListener("transitionend", function handler() { cleanup(); el.removeEventListener("transitionend", handler); });
        setTimeout(cleanup, 800);
      });
    }, rg.delay);
  });
});
