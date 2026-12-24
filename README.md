# Tapri Nine

A single-page, illustrated site for a fictional chai tapri. Plain HTML, CSS and JS; every
illustration is hand-authored SVG in one flat, teal-outlined style. No photos, no build step,
no backend.

- `index.html` — the page
- `styles.css` — mobile-first layout, palette, reveal animation
- `script.js` — scroll reveals (IntersectionObserver) and the order panel (steppers + live total)
- `img/` — the illustrations: hero, ingredient icons, the three process steps, footer ornament

The order panel is a demo: quantities and the total are real, the "Place the order" button only
switches to a confirmation state. Nothing is sent anywhere and no payment is taken.

Hosted as a static site on Render.
