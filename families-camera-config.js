'use strict';
// Zoom 1.0 fits a 1300 × 731.25 world reference frame.
window.FamiliesCameraTuning = Object.freeze({
  minZoom: 0.19,      // Farthest view, lower values show more of the stage.
  maxZoom: 1.48,      // Closest view.
  follow: 0.095,     // Position lerp fraction per simulation tick.
  zoomOut: 0.19,     // Zoom-out lerp fraction per tick.
  zoomIn: 0.065,     // Zoom-in lerp fraction per tick.
  edgePadding: 0.075 // Fraction of each screen edge, measured on the actual game canvas.
});
