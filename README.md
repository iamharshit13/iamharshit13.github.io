# Harshit Agrawal — Portfolio

Personal static portfolio website hosted on GitHub Pages at [iamharshit13.github.io](https://iamharshit13.github.io/).

## Highlights

- **Dark / Light Theme:** Persistent toggle (`localStorage` + `prefers-color-scheme` fallback) with WCAG AA-verified color palettes.
- **Interactive Hero Showcase:** Tabbed `production.ai` console (`Pipeline`, `Stack`, `Certs`), neural constellation canvas, rotating kinetic headline, and animated stat counters.
- **Experience Deep-Dive:** Resume-aligned **EY (Ernst & Young)** and **Persistent Systems** cards with `Impact` / `Tech Details` switches and a scroll-linked timeline progress bar.
- **Projects & Architecture Explorer:** Filterable project cards plus an interactive **System Architecture** blueprint (`EY Email Engine` & `Microverse Platform`) with node-level design rationales.
- **Polish & Accessibility:** Global cursor spotlight, copy-email button with toast feedback, accessible mobile nav, roving tab keyboard navigation, reduced-motion support, and themed `404.html`.

## Structure

- `index.html` — Single-page markup, SEO/Open Graph metadata, and sections (About, Experience, Projects & Publications, System Architecture, Skills, Contact)
- `style.css` — Dark & Light theme tokens, responsive layouts, animations, and reduced-motion rules
- `script.js` — Theme persistence, global spotlight, canvas mesh, counters, tabs, filters, architecture explorer, and copy-to-clipboard
- `404.html` — Theme-aware fallback page for GitHub Pages
- `robots.txt` & `sitemap.xml` — Crawler and sitemap hints for search indexing

## Local Preview

No build step or dependencies required. Serve the directory with any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deployment

Pushing to the `master` branch deploys automatically via GitHub Pages.
