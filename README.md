# Kavinda Kalum — Portfolio

Personal portfolio site built from my Figma design. Plain HTML, CSS and JavaScript with no build step, so it runs directly on GitHub Pages.

## Structure

```
index.html          page markup
css/style.css       all styles (desktop design + tablet/mobile breakpoints)
js/main.js          mobile menu, active nav, scroll reveal, particle sphere
assets/img/         kavinda.png (hero photo)
assets/             put Kavinda-Kalum-CV.pdf here for the "Download CV" button
.nojekyll           tells GitHub Pages to serve files as-is
```

## Host on GitHub Pages

1. Create a new public repo on GitHub, e.g. `kavinda-kalum.github.io` (gives you `https://kavinda-kalum.github.io`) or any name (gives `https://<username>.github.io/<repo>`).
2. Push these files:
   ```bash
   git init
   git add .
   git commit -m "Portfolio site"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Wait a minute, then open the URL shown on that page.

## Things to update

- CV is at `assets/Kavinda-Kalum-CV.pdf` (replace the file to update it).
- GitHub links: search `github.com/kavinda-kalum` in `index.html` and point each project card to its repo.
- Streamflix card links to the Figma prototype.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
