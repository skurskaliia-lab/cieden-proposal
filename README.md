# Cieden — proposal homepage

A static page (no build step) based on the content of `inside-build-cieden.vercel.app/home-a`,
with a full-screen dark hero. The header uses the same colour as the hero.

```
index.html              page markup
assets/css/styles.css   styles (hero colour: --hero-bg)
assets/js/main.js       menus, AI lab, "How we think" tabs, reviews, form
assets/img/             hero render, case images, review photos
assets/fonts/           Gilroy
```

Run locally: `python3 -m http.server` and open http://localhost:8000.
Deploys as-is to Vercel / Netlify / GitHub Pages.

The hero building is a still render of the interactive 3D scene from `home-a`
(`assets/img/hero-building.webp`, transparent background).
