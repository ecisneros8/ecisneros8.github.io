/* =========================================================================
   Site-wide configuration. Edit this file to set defaults once you know
   the venue monitor. Values chosen live in the display panel (".") are
   remembered per browser and override these defaults; use the panel's
   "Reset" button to return to them.
   ========================================================================= */
window.POSTER_CONFIG = {
  // "plasma" | "ember" | "lunar"
  palette: "ember",
  // "inter" | "jakarta" | "plex"
  font: "jakarta",
  // Global size multiplier (1 = auto from screen width). Typical range 0.8–1.5.
  scale: 1,

  // Section order drives prev/next buttons and arrow-key navigation.
  sections: [
    { file: "background.html",          title: "Background and Goal" },
    { file: "flow-configurations.html", title: "Flow Configuration" },
    { file: "numerical-solver.html",    title: "Numerical Solver" },
    { file: "results.html",             title: "Results" },
    { file: "takeaways.html",           title: "Key Take-aways & Ongoing Work" },
    { file: "acknowledgements.html",      title: "Acknowledgements" },
  ],
};
