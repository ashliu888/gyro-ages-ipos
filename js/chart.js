/* =====================================================================
   CHART CODE  - draws the plot and handles hover / click.
   You normally only edit js/config.js. Edit here to change behavior.
   Sections:
     1. SETUP              - read data + settings
     2. HELPERS            - small utility functions
     3. CLASSIFY           - decides each dot's category (good / bad / out)
     4. HOVER BOX TEXT     - what the tooltip says
     5. DRAW THE PLOT      - grid, lanes, dots
     6. HIGHLIGHT / PIN    - ring + dashed line across lanes
     7. START
   ===================================================================== */
(function () {

  /* ---------- 1. SETUP ---------- */
  var D = window.HOSTS, C = window.CONFIG, N = D.length;
  var M = C.methods, CH = C.chart, AX = C.axis.max;
  var svg = document.getElementById("chart");
  var tip = document.getElementById("tip");
  var hint = document.getElementById("hint");
  var pinned = null;      // id of the clicked star
  var dots = {};          // star id -> its dots in every lane


  /* ---------- 2. HELPERS ---------- */
  // age (Gyr) -> x position. Ages beyond axis.max stick to the right edge.
  function X(age) {
    return CH.leftMargin + (CH.width - CH.leftMargin - CH.rightMargin) * Math.min(age, AX) / AX;
  }
  // make an SVG element: el("circle", {cx: 5}, parent, "css-class")
  function el(name, attrs, parent, cls) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (cls) e.setAttribute("class", cls);
    if (parent) parent.appendChild(e);
    return e;
  }
  // number format: 2 decimals under 1 Gyr, 1 decimal above
  function fmt(x) { return x < 1 ? x.toFixed(2) : x.toFixed(1); }
  // place the hover box next to an element
  function placeTip(target) {
    var r = target.getBoundingClientRect(), x = r.left + r.width + 8;
    if (x + 270 > window.innerWidth) x = r.left - 270;
    tip.style.left = Math.max(4, x) + "px";
    tip.style.top = Math.max(4, r.top - 10) + "px";
  }


  /* ---------- 3. CLASSIFY ----------
     "none" = no age for this star in this method (no dot drawn)
     "out"  = age outside the method's calibrated range (gray-blue)
     "good" = in range and fractional uncertainty <= threshold (green)
     "bad"  = in range but more uncertain (orange)                      */
  function classify(star, m) {
    var v = star[m.key], age = v[0], frac = v[3];
    if (age == null) return "none";
    if (m.low != null && (age < m.low || age > m.high)) return "out";
    return (frac != null && frac <= C.precisionThreshold) ? "good" : "bad";
  }
  D.forEach(function (s, i) {
    s.cat = {};
    M.forEach(function (m) { s.cat[m.key] = classify(s, m); });
    // stable pseudo-random vertical scatter (same every reload)
    var h = Math.sin(i * 12.9898) * 43758.5453;
    s.jitter = (h - Math.floor(h)) - 0.5;
  });


  // asymmetric bar: v = [age, +error, -error]. Missing side = not drawn.
  function errorBar(v, y, parent) {
    var age = v[0], hi = age + Math.abs(v[1] || 0), lo = Math.max(0, age - Math.abs(v[2] || 0));
    var g = el("g", {}, parent, "err"), x1 = X(lo), x2 = X(hi);
    el("line", { x1: x1, x2: x2, y1: y, y2: y }, g);
    function cap(x) { el("line", { x1: x, x2: x, y1: y - 6, y2: y + 6 }, g); }
    if (v[2] != null && lo <= AX) cap(x1);
    if (hi > AX) el("path", { d: "M" + x2 + " " + (y - 5) + "l8 5l-8 5" }, g);
    else if (v[1] != null) cap(x2);
  }


  /* ---------- 4. HOVER BOX TEXT ---------- */
  function tooltipHTML(star, m, v, cat) {
    var up = v[1] != null ? "+" + fmt(v[1]) : "n/a";
    var lo = v[2] != null ? "−" + fmt(Math.abs(v[2])) : "n/a";
    return "<b>" + star.id + "</b> · " + star.np + " planet" + (star.np > 1 ? "s" : "") + "<br>" +
      m.label + ": " + fmt(v[0]) + " Gyr (" + up + " / " + lo + ")<br>" +
      "Fractional uncertainty: " + (v[3] != null ? Math.round(v[3] * 100) + "%" : "n/a") + "<br>" +
      C.text.categories[cat] + "<br>" +
      "<span class='faint'>Prot " + (star.p != null ? star.p : "?") + " d · Teff " +
      (star.t != null ? Math.round(star.t) : "?") + " K · " +
      (star.d != null ? star.d.toFixed(1) : "?") + " pc</span>";
  }


  /* ---------- 5. DRAW THE PLOT ---------- */
  function draw() {
    svg.innerHTML = ""; dots = {};

    var lastLaneY = CH.firstLaneY + (M.length - 1) * CH.laneSpacing;
    var gridBottom = lastLaneY + CH.laneHalfHeight + 10;
    svg.setAttribute("viewBox", "0 0 " + CH.width + " " + (gridBottom + 46));

    // vertical grid lines + numbers
    for (var g = 0; g <= AX; g += C.axis.tickEvery) {
      el("line", { x1: X(g), x2: X(g), y1: 14, y2: gridBottom }, svg, "grid-line");
      el("text", { x: X(g), y: gridBottom + 22, "text-anchor": "middle" }, svg, "tick-label").textContent = g;
    }
    el("text", { x: CH.leftMargin + (CH.width - CH.leftMargin - CH.rightMargin) / 2, y: gridBottom + 42, "text-anchor": "middle" },
      svg, "axis-title").textContent = C.axis.title;

    // one lane per method
    M.forEach(function (m, j) {
      var cy = CH.firstLaneY + j * CH.laneSpacing;
      var lane = el("g", { style: "--lane:var(" + m.laneVar + ")" }, svg);

      if (m.low != null) {                                   // shaded calibrated range
        var w = X(m.high) - X(m.low), top = cy - CH.laneHalfHeight, h = CH.laneHalfHeight * 2;
        el("rect", { x: X(m.low), y: top, width: w, height: h, rx: 6 }, lane, "range-fill");
        el("rect", { x: X(m.low), y: top, width: w, height: h, rx: 6 }, lane, "range-edge");
      }
      el("text", { x: 6, y: cy + 5 }, lane, "lane-name").textContent = m.label;

      var missing = D.filter(function (s) { return s.cat[m.key] === "none"; }).length;
      if (missing) el("text", { x: 6, y: cy + 24 }, lane, "lane-note").textContent = missing + " with no age";

      D.forEach(function (s) {
        var cat = s.cat[m.key]; if (cat === "none") return;
        var v = s[m.key], cx = X(v[0]), cyDot = cy + s.jitter * CH.jitterSpread;
        var r = v[0] > AX ? CH.dotRadiusOffAxis : CH.dotRadius;
        var c = el("circle", { cx: cx, cy: cyDot, r: r, tabindex: 0 }, lane, "dot cat-" + cat);
        (dots[s.id] = dots[s.id] || []).push({ el: c, cx: cx, cy: cyDot, v: v });

        function show() { tip.innerHTML = tooltipHTML(s, m, v, cat); tip.style.display = "block"; placeTip(c); }
        function hide() { tip.style.display = "none"; highlight(pinned); }
        c.addEventListener("mouseenter", function () { show(); highlight(s.id); });
        c.addEventListener("focus",      function () { show(); highlight(s.id); });
        c.addEventListener("click",      function () { pinned = (pinned === s.id) ? null : s.id; show(); highlight(pinned || s.id); updateHint(); });
        c.addEventListener("mouseleave", hide);
        c.addEventListener("blur",       hide);
        c.addEventListener("keydown",    function (e) {      // Enter / Space = click
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault(); c.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        });
      });
    });
  }


  /* ---------- 6. HIGHLIGHT / PIN ----------
     Draws a ring on the star's dot in every lane, joined by a dashed line,
     with its age next to each ring. Other stars fade. (styles: css section 7) */
  function highlight(id) {
    var old = svg.querySelector("#overlay"); if (old) old.remove();
    Object.keys(dots).forEach(function (k) {
      dots[k].forEach(function (d) { d.el.style.opacity = (!id || k === id) ? 1 : 0.25; });
    });
    var key = document.querySelector(".err-key");
    key.hidden = !(id && id === pinned);      // legend entry only while bars show
    if (!id || !dots[id]) return;

    var g = el("g", { id: "overlay", "pointer-events": "none" }, svg), list = dots[id];
    el("polyline", { points: list.map(function (d) { return d.cx + "," + d.cy; }).join(" ") }, g, "link-line");
    // error bars: only for the clicked (pinned) host, drawn over the faded dots
    if (id === pinned) list.forEach(function (d) {
      errorBar(d.v, d.cy, g);
      el("circle", { cx: d.cx, cy: d.cy, r: CH.dotRadius }, g, d.el.getAttribute("class"));
    });
    list.forEach(function (d) {
      el("circle", { cx: d.cx, cy: d.cy, r: CH.ringRadius }, g, "halo-ring");
      var right = d.cx > CH.width - 130;
      var t = el("text", { x: right ? d.cx - 15 : d.cx + 15, y: d.cy - 13, "text-anchor": right ? "end" : "start" }, g, "halo-label");
      t.textContent = fmt(d.v[0]) + " Gyr";
    });
  }

  function updateHint() { hint.textContent = pinned ? C.text.hintPinned(pinned) : C.text.hintDefault; }

  // click on empty plot space clears the pin
  svg.addEventListener("click", function (e) {
    if (!e.target.classList.contains("dot")) { pinned = null; highlight(null); updateHint(); }
  });


  /* ---------- 7. START ---------- */
  var count = document.getElementById("n-hosts"); if (count) count.textContent = N;
  draw(); updateHint();
})();
