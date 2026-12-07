# Project improvements

## Implemented

### Easier content maintenance
- Moved the collection metadata and project-page content into `data/projects.json`.
- Replaced repeated project overview markup with a shared renderer in `js/project-page.js`.
- Added a reusable project entry point to each collection page.

### More accessible navigation
- Added visible keyboard focus styles and support for reduced-motion preferences.
- Made gallery images keyboard operable and added an accessible modal dialog with focus return, image descriptions, navigation buttons, and a live counter.
- Added semantic labels and live status updates to the collection search and filters.

### Better collection browsing
- Added editable categories and tags, filtering, and sorting.
- Added browser-saved favorites and a favorites-only filter.
- Syncs active search and filters to the URL and provides a copy-link button.

## Image optimization tutorial

Image conversion was intentionally left for manual handling:

1. Keep the original images as source files.
2. Resize oversized images to the largest display size they actually need. For example, a 2400-pixel-wide source is usually unnecessary for a card displayed at roughly 400 pixels wide.
3. Export optimized WebP versions (or AVIF where your image tools support it). Keep a JPEG or PNG fallback if older browser support is important.
4. Measure image dimensions and add `width` and `height` attributes to each `<img>` using the exported file's real pixel dimensions. This lets the browser reserve space before the image loads.
5. Use `<picture>` with `<source type="image/avif">` and `<source type="image/webp">` when serving multiple formats, followed by a fallback `<img>`.
6. Use `loading="lazy"` for below-the-fold images; avoid lazy-loading the main above-the-fold cover.
7. Compare file sizes and visual quality before replacing the originals, then verify every updated image path.

## Notes

- Categories and tags live beside each project in `data/projects.json`, so they can be revised as the collection's themes become clearer.
- Favorites are stored locally in the current browser and are not synced across devices.
- A local web server is required because the pages fetch JSON data.
