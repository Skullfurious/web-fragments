# web-fragments

Zero-dependency, dark-mode-only hub for interactive web fragments. Automatically indexes every project folder on push via GitHub Actions and deploys to GitHub Pages.

## Adding a New Fragment

1. Create a top-level folder containing an `index.html` (e.g. `my-fragment/index.html`).
2. *(Optional)* Add a `fragment.json` inside the folder to override auto-detected metadata:
   ```json
   {
     "title": "My Fragment",
     "description": "Short summary shown on the hub card.",
     "tags": ["Canvas", "CSS"],
     "featured": false,
     "hidden": false
   }
   ```
   If omitted, the build script automatically extracts `<title>`, `<meta name="description">`, `README.md`, file-extension tags, and `git log` dates.
3. *(Optional)* Drop a `preview.webp` / `preview.png` / `preview.svg` into the folder for a card thumbnail.
4. Push to `main` — `.github/workflows/deploy.yml` regenerates `projects.json` and publishes to GitHub Pages.

## Local Build & Preview

```bash
node scripts/build-manifest.mjs
python -m http.server 8000
```
Then open `http://localhost:8000`.

## GitHub Pages Setup

In your GitHub repo: **Settings → Pages → Source → GitHub Actions**.
