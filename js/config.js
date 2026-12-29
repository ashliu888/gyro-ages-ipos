/* =====================================================================
   SETTINGS  - the numbers you are most likely to want to change.
   (Colors, fonts and glass effects live in css/styles.css, not here.)
   ===================================================================== */
window.CONFIG = {

  /* --- A. METHODS = the lanes, top to bottom ----------------------------
     key    must match the field name in data/hosts.js
     label  name shown on the plot and in the hover box
     low/high  calibrated age range in Gyr (shaded bar). null = no bar.
     laneVar   CSS color variable for the lane (css/styles.css section 1)  */
  methods: [
    { key: "arch", label: "Archival",    low: null,  high: null, laneVar: "--m0" },
    { key: "gi",   label: "gyro-interp", low: 0.08,  high: 4,    laneVar: "--m1" },
    { key: "gn",   label: "GyroNet",     low: 0.002, high: 3.87, laneVar: "--m2" },
    { key: "gp",   label: "GPgyro",      low: 0.67,  high: 14,   laneVar: "--m3" }
  ],

  /* --- B. PRECISION CUT ---------------------------------------------------
     A dot counts as "precise" (green) if fractional uncertainty <= this.   */
  precisionThreshold: 0.2,

  /* --- C. AGE AXIS -------------------------------------------------------- */
  axis: {
    max: 16,            // right edge of the axis (Gyr). Older stars sit on the edge.
    tickEvery: 2,       // grid line / number spacing (Gyr)
    title: "Age (Gyr)"
  },

  /* --- D. PLOT GEOMETRY (units of the 900-wide drawing) ------------------- */
  chart: {
    width: 900,
    leftMargin: 120,    // room for lane names
    rightMargin: 24,
    firstLaneY: 58,     // vertical center of the top lane
    laneSpacing: 92,    // distance between lane centers
    laneHalfHeight: 40, // half the height of the shaded range bar
    jitterSpread: 66,   // how far dots scatter up/down inside a lane
    dotRadius: 5.5,
    dotRadiusOffAxis: 6.5,    // radius for ages beyond axis.max
    ringRadius: 10.5        // pinned-star ring
  },

  /* --- E. TEXT in the hover box / hint line ------------------------------- */
  text: {
    hintDefault: "Hover for details. Click or tap a dot to show its error bars.",
    hintPinned: function (name) { return "Pinned: " + name + ". Click the dot again, or empty space, to clear."; },
    categories: {
      good: "Age uncertainty ≤ 20%",
      bad:  "Age uncertainty > 20%",
      out:  "Outside method’s range"
    }
  }
};
