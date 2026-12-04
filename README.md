# Cieden — proposal homepage

A static page (no build step) based on the content of `inside-build-cieden.vercel.app/home-a`,
with a full-screen dark hero. The header uses the same colour as the hero.

```
index.html              page markup
assets/css/styles.css   styles (hero colour: --hero-bg)
assets/js/main.js       menus, AI lab, "How we think" tabs, reviews, form
assets/js/scene.js      interactive 3D hero
assets/models/          studio.glb + studio.hdr
assets/vendor/three/    three.js r170 (MIT)
assets/img/             hero render, case images, review photos
assets/fonts/           Gilroy
```

Run locally: `python3 -m http.server` and open http://localhost:8000.
Deploys as-is to Vercel / Netlify / GitHub Pages.

## 3D hero

The hero is a live three.js scene (`assets/js/scene.js`) you can rotate, zoom and
explore floor by floor. `assets/models/studio.glb` is the assembled `home-a` studio
(meshopt + WebP compressed), lit with the original rig and `studio.hdr`.
three.js r170 is vendored in `assets/vendor/three/` (no CDN needed).

`assets/img/hero-building.webp` is shown while the model loads and stays as the
fallback when WebGL is unavailable.

## Variants

- `index.html` — the original homepage.
- `home-b.html` — variant B: adds the "AI in practice" cards and the "What makes complex product design work" tabs.
- `home-c.html` — variant C: B's system with a Qoves-like layer (`assets/css/variant-c.css`, scoped to `body.vc`),
  sections in the order of `inside-build-cieden.vercel.app`, and a tabbed client-reviews block
  (video / clients worldwide / what clients mention, `assets/js/variant-c.js`).
