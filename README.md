# Tapri Nine

A single-page site for a fictional chai tapri. Plain HTML, CSS and JS, no build step and no
backend.

- `index.html` — the page
- `styles.css` — mobile-first layout, palette, reveal animation
- `script.js` — scroll reveals (IntersectionObserver), the order panel (steppers + live total),
  and the scroll-scrubbed process film
- `img/` — the painted illustrations (webp): hero scene, four ingredient medallions, the central
  glass, the second-glass block, the footer ornament and the film's poster frame
- `video/chai-scrub.mp4` — 4 seconds, 24fps, every frame a keyframe so seeking is instant. Its
  playback position is driven by scroll progress through the process section; it never autoplays
  and never loops. A still of the same frame sits underneath as the fallback.

The order panel is a demo: quantities and the total are real, the "Place the order" button only
switches to a confirmation state. Nothing is sent anywhere and no payment is taken.

Hosted as a static site on Render.
