---
layout: default
title: Research
---

<section class="content-section"> <h2>Overview</h2> <p> The Cisneros
  Group develops and applies high-fidelity computational methods to
  study <strong>multi-physics flows</strong>. Our work includes direct
  numerical simulation (DNS), large-eddy simulation (LES), and reduced
  modeling, with a focus on regimes where compressibility, shock
  waves, and chemical kinetics interact at high Mach numbers.  </p>
  <p> Our solvers are developed for leadership-class HPC resources and
  leverage GPU acceleration to enable simulations at regimes that were
  previously inaccessible.  </p> </section>

<!-- ── Publications ───────────────────────────────────────── -->
<section class="content-section">
  <div class="section-label">Peer-Reviewed Articles</div>
  <h2>Publications</h2>

  {% bibliography %}
</section>

<!-- ── Current Projects ───────────────────────────────────── -->
<section class="content-section">
  <div class="section-label">Active Work</div>
  <h2>Current Projects</h2>

  <div class="project-grid">

    <!--
      Optional media at the top of a card — use ONE of these, placed right
      after <div class="project-card">. Files can live in assets/images/.

      Figure or GIF:
        <figure class="project-media">
          <img src="/assets/images/my-figure.png" alt="Short description">
        </figure>

      Movie (autoplays muted and loops, like a GIF; poster= is the still shown while loading):
        <figure class="project-media">
          <video src="/assets/images/my-movie.mp4" poster="/assets/images/my-movie.jpg"
                 autoplay muted loop playsinline preload="metadata"></video>
        </figure>

      Media is shown in a 16:9 frame so titles line up across cards; a
      differently shaped file is cropped from its centre. To keep its top or
      bottom instead, use class="project-media focus-top" (or focus-bottom).

      Optional links row, at the bottom of the card:
        <div class="project-links"><a href="...">Poster</a> <a href="...">Paper</a></div>
    -->

    <div class="project-card">
      <figure class="project-media focus-top">
        <video src="/talks/dfd-2026/media/results/3d/vid-crater-v-flat-stacked.mp4"
               poster="/talks/dfd-2026/media/results/3d/vid-crater-v-flat-stacked.jpg"
               autoplay muted loop playsinline preload="metadata"
               aria-label="Simulation of laser energy deposition over a flat wall and over a crater"></video>
      </figure>
      <h3>Laser-induced Aerodynamics over Craters</h3>
      <p>
        Lasers can disrupt hypersonic boundary layers, but much of
        what we know about flow response to laser energy deposition
        comes from quiescent gases. We study the flow response to
        laser-induced breakdown and ablation near walls with craters.
      </p>
      <!-- <p class="text-muted text-sm">Funded by: [Agency / Grant #]</p> -->
      <div class="project-links">
        <a href="/talks/dfd-2026/poster.html">APS DFD 2026 interactive poster &rarr;</a>
      </div>
    </div>

    <div class="project-card">
      <figure class="project-media">
        <img src="/assets/images/fig-turbulent-flame.png"
             alt="Simulation of a turbulent flame" loading="lazy">
      </figure>
      <h3>Supersonic Combustion Theory, Modeling &amp; UQ</h3>
      <p>
      Supersonic combustion promises more efficient power generation
      and propulsion. We seek to create computational combustion
      models with quantitative estimates of their error, to inform
      design beyond the laboratory.
      </p>
      <!-- <p class="text-muted text-sm">Funded by: [Agency / Grant #]</p> -->
    </div>

    <div class="project-card">
      <figure class="project-media focus-bottom">
        <video src="/assets/images/vid-peristalsis.mp4" poster="/assets/images/vid-peristalsis.jpg"
               autoplay muted loop playsinline preload="metadata"
               aria-label="Simulation of flow, nutrient, and bacteria concentration in a peristaltic channel"></video>
      </figure>
      <h3>Peristalsis in the Human Body</h3>
      <p>
Organs like the brain and the intestine pump material around through
peristalsis. We study how bacterial concentration changes with
different peristaltic inputs, and how it affects the tissue around the
pumping tubes.
      </p>
      <p class="text-muted text-sm">In collaboration with Mauro Rodriguez (Brown University)</p>
    </div>

    <div class="project-card">
      <figure class="project-media">
        <video src="/assets/images/vid-epidemic.mp4" poster="/assets/images/vid-epidemic.jpg"
               autoplay muted loop playsinline preload="metadata"
               aria-label="Simulation of airborne spore transport and soybean canopy infection over the southeastern United States"></video>
      </figure>
      <h3>The Fluid Mechanics of Crop Epidemics</h3>
      <p>
Crop disease can incur billions of dollars in losses. We investigate
the fluid flows that promote disease spread, with focus on sensing,
mitigation and treatment.
      </p>
      <p class="text-muted text-sm">In collaboration with Kaique Alves (Bayer AG)</p>
    </div>

    <!-- Add more project cards above this comment -->

  </div>
</section>
