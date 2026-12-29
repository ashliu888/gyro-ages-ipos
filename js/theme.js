/* LIGHT / DARK TOGGLE - flips data-theme on <html> between two themes.
   Colors live in css/styles.css section 1. */
(function () {
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  var LIGHT = "periwinkle", DARK = "teal";      // which theme counts as light / dark

  // optional: start in dark if the visitor's device is in dark mode (delete this line to always start light)
  // if (window.matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = DARK;

  function mark() { btn.setAttribute("aria-pressed", root.dataset.theme === DARK); }
  btn.addEventListener("click", function () {
    root.dataset.theme = (root.dataset.theme === DARK) ? LIGHT : DARK;
    mark();
  });
  mark();
})();