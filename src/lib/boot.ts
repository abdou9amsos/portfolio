/** The two questions that decide the layout. Experience.tsx asks them again whenever the window changes. */
export const STILL = "(prefers-reduced-motion: reduce)";
export const ROOMY = "(min-width: 1024px) and (min-height: 540px)";

/**
 * Runs in <head>, before anything is drawn.
 *
 * data-mode is the layout. Chosen here, the page opens in its final form. Chosen later, by React,
 * the visitor would watch the page being rearranged on every load.
 *
 * data-hold is set when the visit starts further down: after a refresh its value is the scroll
 * position to return to, for a link with a #section it is empty. The sections stay hidden until
 * ScrollController has the right one in place, so the home page does not flash up first.
 * (0.7 of a screen is where the flight out of the home page begins.)
 *
 * If one of the site's own scripts cannot be loaded, the ordinary layout shows everything without it.
 */
export const BOOT = `(function (root) {
  var mode = matchMedia("${STILL}").matches ? "still" : matchMedia("${ROOMY}").matches && window.WebGL2RenderingContext ? "pinned" : "flow";
  root.dataset.mode = mode;
  try {
    var visit = performance.getEntriesByType("navigation")[0];
    var y = +sessionStorage.getItem("scroll");
    if (!visit || visit.type === "navigate") location.hash.length > 1 && (root.dataset.hold = "");
    else if (mode === "pinned" && y > innerHeight * 0.7) root.dataset.hold = y;
  } catch (e) {}
  addEventListener("pagehide", function () { try { sessionStorage.setItem("scroll", scrollY); } catch (e) {} });
  addEventListener("error", function (e) { if (e.target.tagName === "SCRIPT" && e.target.src.indexOf("/_next/") > 0) root.dataset.mode = "flow"; }, true);
})(document.documentElement)`;
