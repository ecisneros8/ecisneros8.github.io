/* =========================================================================
   Shared behavior: display settings, section pager, keyboard shortcuts.
   Load in <head> right after config.js (no defer) so settings apply before
   first paint.

   Keys:  ← / →  previous / next slide, then section (also PageUp/PageDown
                 for presentation clickers, and Space)
                                              H or Esc  up: section → outline → home
          + / −  bigger / smaller text         0         reset size
          F      fullscreen                    .         display panel
          1–6    jump to section (from anywhere)
   ========================================================================= */
(function () {
  "use strict";
  var cfg = window.POSTER_CONFIG || {};
  var root = document.documentElement;
  var KEY = "dfd26-poster-display";
  var PALETTES = { plasma: "Plasma", ember: "Ember", lunar: "Lunar" };
  var FONTS = { inter: "Inter", jakarta: "Plus Jakarta Sans", plex: "IBM Plex Sans" };

  /* ---------- settings (config defaults ← saved ← URL params) ---------- */
  function load() {
    var s = { palette: cfg.palette || "plasma", font: cfg.font || "inter", scale: cfg.scale || 1 };
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) Object.assign(s, saved);
    } catch (e) {}
    try {
      var q = new URLSearchParams(location.search);
      if (q.get("palette")) s.palette = q.get("palette");
      if (q.get("font")) s.font = q.get("font");
      if (q.get("scale")) s.scale = parseFloat(q.get("scale")) || s.scale;
    } catch (e) {}
    if (!PALETTES[s.palette]) s.palette = "plasma";
    if (!FONTS[s.font]) s.font = "inter";
    return s;
  }
  var state = load();

  function apply() {
    root.setAttribute("data-palette", state.palette);
    root.setAttribute("data-font", state.font);
    root.style.setProperty("--scale", state.scale);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function set(k, v) {
    state[k] = v; apply(); save(); syncPanel();
  }
  function bumpScale(d) {
    set("scale", Math.round(Math.min(2.5, Math.max(0.5, state.scale + d)) * 100) / 100);
  }
  apply();

  /* ---------- paths ---------------------------------------------------- */
  var base = root.getAttribute("data-root") || ".";
  var sections = cfg.sections || [];
  function sectionHref(i) { return base + "/sections/" + sections[i].file; }
  function homeHref() { return base + "/index.html"; }
  function indexHref() { return base + "/presentation.html"; }   // the outline

  /* ---------- DOM wiring ----------------------------------------------- */
  var panel, outScale, selPal, selFont;

  function buildPager(cur) {
    var pager = document.querySelector("[data-pager]");
    if (!pager || cur < 0) return;
    var prev = cur > 0 ? sectionHref(cur - 1) : null;
    var next = cur < sections.length - 1 ? sectionHref(cur + 1) : null;
    pager.innerHTML =
      '<a class="btn" ' + (prev ? 'href="' + prev + '" title="' + sections[cur - 1].title + '"' : 'aria-disabled="true"') + ' aria-label="Previous section">&larr;</a>' +
      '<a class="btn" ' + (next ? 'href="' + next + '" title="' + sections[cur + 1].title + '"' : 'aria-disabled="true"') + ' aria-label="Next section">&rarr;</a>';
    var kicker = document.querySelector("[data-kicker]");
    if (kicker) kicker.textContent = "Section " + (cur + 1) + " / " + sections.length;
  }

  function opt(map, sel) {
    return Object.keys(map).map(function (k) {
      return '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + map[k] + "</option>";
    }).join("");
  }

  function buildPanel() {
    var btn = document.createElement("button");
    btn.className = "display-toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Display settings");
    btn.innerHTML = "&#9881;";
    panel = document.createElement("div");
    panel.className = "display-panel";
    panel.hidden = true;
    panel.innerHTML =
      "<h2>Display</h2>" +
      '<label class="display-row"><span>Palette</span><select data-k="palette">' + opt(PALETTES, state.palette) + "</select></label>" +
      '<label class="display-row"><span>Font</span><select data-k="font">' + opt(FONTS, state.font) + "</select></label>" +
      '<div class="display-row"><span>Size</span><span class="scale-ctl">' +
        '<button type="button" data-d="-0.05">&minus;</button><output></output><button type="button" data-d="0.05">+</button>' +
        '<button type="button" data-reset>Reset</button></span></div>' +
      '<p class="display-help"><kbd>&larr;</kbd> <kbd>&rarr;</kbd> slides &middot; <kbd>H</kbd> up one level &middot; <kbd>1</kbd>&ndash;<kbd>6</kbd> jump<br>' +
      "<kbd>+</kbd> <kbd>&minus;</kbd> <kbd>0</kbd> size &middot; <kbd>F</kbd> fullscreen &middot; <kbd>.</kbd> this panel</p>";
    document.body.appendChild(panel);
    document.body.appendChild(btn);

    selPal = panel.querySelector('[data-k="palette"]');
    selFont = panel.querySelector('[data-k="font"]');
    outScale = panel.querySelector("output");
    selPal.addEventListener("change", function () { set("palette", selPal.value); });
    selFont.addEventListener("change", function () { set("font", selFont.value); });
    panel.querySelectorAll("[data-d]").forEach(function (b) {
      b.addEventListener("click", function () { bumpScale(parseFloat(b.getAttribute("data-d"))); });
    });
    panel.querySelector("[data-reset]").addEventListener("click", function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      state = { palette: cfg.palette || "plasma", font: cfg.font || "inter", scale: cfg.scale || 1 };
      apply(); syncPanel();
    });
    btn.addEventListener("click", togglePanel);
    syncPanel();
  }
  function syncPanel() {
    if (!panel) return;
    selPal.value = state.palette;
    selFont.value = state.font;
    outScale.textContent = Math.round(state.scale * 100) + "%";
  }
  function togglePanel() { if (panel) panel.hidden = !panel.hidden; }

  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    else document.exitFullscreen && document.exitFullscreen();
  }

  /* ---------- slides within a section ----------------------------------
     Markup: <div class="slides"><section class="slide">…</section>…</div>
     URL hash #2 opens slide 2; #last opens the last one. */
  var slides = [], slideIdx = 0, slideNav = null;

  function showSlide(i) {
    if (!slides.length) return;
    var prev = slideIdx;
    slideIdx = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach(function (s, j) { s.classList.toggle("is-active", j === slideIdx); });
    if (slideIdx !== prev) {              // fade in only when switching
      var el = slides[slideIdx];
      el.classList.add("is-entering");
      el.addEventListener("animationend", function () { el.classList.remove("is-entering"); }, { once: true });
    }
    slides.forEach(function (s, j) {      // movies play only on the visible slide, from the start
      s.querySelectorAll("video").forEach(function (v) {
        if (j !== slideIdx) v.pause();
        else if (j !== prev || v.paused) { try { v.currentTime = 0; } catch (e) {} var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      });
    });
    try { history.replaceState(null, "", slideIdx ? "#" + (slideIdx + 1) : location.pathname + location.search); } catch (e) {}
    if (slideNav) {
      slideNav.querySelectorAll("[data-goto]").forEach(function (d, j) {
        d.setAttribute("aria-current", j === slideIdx ? "true" : "false");
      });
      slideNav.querySelector("[data-prev]").setAttribute("aria-disabled", slideIdx === 0);
      slideNav.querySelector("[data-next]").setAttribute("aria-disabled", slideIdx === slides.length - 1);
      slideNav.querySelector("output").textContent = (slideIdx + 1) + " / " + slides.length;
    }
  }

  function initSlides() {
    slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
    if (!slides.length) return;
    var h = location.hash.replace("#", "");
    var start = h === "last" ? slides.length - 1 : (parseInt(h, 10) || 1) - 1;
    slideNav = document.querySelector("[data-slide-nav]");
    if (slideNav && slides.length > 1) {
      var dots = slides.map(function (s, j) {
        return '<button type="button" class="slide-dot" data-goto="' + j + '" aria-label="Slide ' + (j + 1) + '"></button>';
      }).join("");
      slideNav.innerHTML =
        '<button type="button" class="btn slide-step" data-prev aria-label="Previous slide">&lsaquo;</button>' +
        '<span class="slide-dots">' + dots + "</span><output></output>" +
        '<button type="button" class="btn slide-step" data-next aria-label="Next slide">&rsaquo;</button>';
      slideNav.querySelector("[data-prev]").addEventListener("click", function () { showSlide(slideIdx - 1); });
      slideNav.querySelector("[data-next]").addEventListener("click", function () { showSlide(slideIdx + 1); });
      slideNav.querySelectorAll("[data-goto]").forEach(function (d) {
        d.addEventListener("click", function () { showSlide(+d.getAttribute("data-goto")); });
      });
    } else if (slideNav) {
      slideNav.remove(); slideNav = null;
    }
    slideIdx = Math.max(0, Math.min(slides.length - 1, start));
    showSlide(slideIdx);
  }

  /* ---------- tabs: <x data-tabs> with [data-tab] buttons, [data-pane] panels,
     and an optional [data-tab-link] whose href follows the active button's data-href */
  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (box) {
      var btns = box.querySelectorAll("[data-tab]");
      var link = box.querySelector("[data-tab-link]");
      function pick(b) {
        btns.forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        box.querySelectorAll("[data-pane]").forEach(function (p) {
          p.hidden = p.getAttribute("data-pane") !== b.getAttribute("data-tab");
          p.querySelectorAll("video").forEach(function (v) {   // play only the visible tab's movies, from the start
            if (p.hidden) v.pause();
            else { try { v.currentTime = 0; } catch (e) {} var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
          });
        });
        if (link && b.getAttribute("data-href")) link.setAttribute("href", b.getAttribute("data-href"));
      }
      btns.forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
      box.querySelectorAll("[data-pane][hidden] video").forEach(function (v) { v.pause(); });
    });
  }

  function forward(cur) {
    if (cur < -1) return;                 // home / poster: no paging
    if (slides.length && slideIdx < slides.length - 1) showSlide(slideIdx + 1);
    else if (cur < sections.length - 1) location.href = sectionHref(cur + 1);
  }
  function backward(cur) {
    if (cur < -1) return;
    if (slides.length && slideIdx > 0) showSlide(slideIdx - 1);
    else if (cur > 0) location.href = sectionHref(cur - 1) + "#last";
    else if (cur === 0) location.href = indexHref();
  }

  function onKey(cur) {
    return function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
      var k = e.key;
      if (k === "Escape" && panel && !panel.hidden) panel.hidden = true;
      else if (k === "ArrowRight" || k === "PageDown" || (k === " " && cur >= 0)) forward(cur);
      else if (k === "ArrowLeft" || k === "PageUp") backward(cur);
      else if ((k === "h" || k === "H" || k === "Escape") && cur >= 0) location.href = indexHref();
      else if ((k === "h" || k === "H" || k === "Escape") && cur < 0 && document.body.getAttribute("data-section") !== "home") location.href = homeHref();
      else if (/^[1-9]$/.test(k) && +k <= sections.length) location.href = sectionHref(+k - 1);
      else if (k === "+" || k === "=") bumpScale(0.05);
      else if (k === "-" || k === "_") bumpScale(-0.05);
      else if (k === "0") set("scale", cfg.scale || 1);
      else if (k === "f" || k === "F") fullscreen();
      else if (k === ".") togglePanel();
      else return;
      e.preventDefault();
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    var attr = document.body.getAttribute("data-section");
    // outline (presentation.html): -1, so → opens section 1; home / poster: -2, no paging
    var cur = attr === "outline" ? -1 : (attr === null || isNaN(parseInt(attr, 10))) ? -2 : parseInt(attr, 10);
    buildPager(cur);
    initSlides();
    initTabs();
    buildPanel();
    document.addEventListener("keydown", onKey(cur));
  });
})();
