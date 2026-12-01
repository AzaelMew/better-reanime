# Changelog

All notable changes to this project. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[Semantic Versioning](https://semver.org/).

## [1.1.0] — 2026-12-01

Seven new skins, a theme list split into official/unofficial, and a shared particle engine.

### Added

- **Sakura** — blossom pink, drifting petals, five-petal blossoms in the poster corners.
- **Summer Matsuri** — indigo night; the header CTA becomes a paper lantern (ribs, dark caps, cord,
  tassel); fireflies rise; hanabi bursts on poster hover.
- **Momiji** — maple dusk, turning leaves over the grid, copper underglow on the header.
- **Hatsumode** — lacquer red and gold, mizuhiki knot on the CTA, gold corner brackets, rising gold
  flecks and a seigaiha band along the fold.
- **Neon District** — cyan on black, magenta offset shadows, scanlines, perspective grid horizon,
  glitching posters.
- **Ink & Halftone** — monochrome panels, permanent halftone screen, hover speed lines, red stamp.
- **Pastoral Dusk** — sage and cream, slow drifting clouds, rounded cards, a CSS soot sprite.
- `themes/fx.css` — one particle engine (fixed host, three pre-rotated depth planes, seamless
  tiling fall/rise/drift keyed off `--brafx-tile`, plus a reduced-motion kill switch).
- `harness.html` — local preview harness that runs the real theme applier against a stand-in page
  (chrome APIs stubbed), for checking skins without the login wall.
- Per-theme logo tinting via CSS filters, so a new skin needs no new logo artwork.

### Changed

- The popup's Themes tab now shows two lists — **Official reanime.cz** (Site default, Christmas) and
  **Unofficial** (everything written here). Halloween moved to Unofficial: the site has never shipped
  a Halloween skin.
- The popup palette is generated from the theme registry instead of hand-written per-theme CSS
  blocks, so a new theme repaints the panel with no extra wiring.
- `themes/apply.js` is table-driven (`FX`, `LOGO`, id → CSS file) instead of hard-coded branches for
  two themes.
- Scrollbars use themed `::-webkit-scrollbar` thumbs; the previous `scrollbar-color` shorthand was
  overriding them.
- Theme CSS sets `clip-path: none` on the header CTA where decorations deliberately hang past its
  edge — the site's chamfer was clipping them.

## [1.0.1] — 2026-12-01

### Fixed

- Restored the site's own Christmas skin when switching back to **Site default**.
- Theme applier survives the Svelte router rewriting `<html>` on navigation.

## [1.0.0] — 2026-12-01

### Added

- Random picker: formats, adult filter, recent-pick avoidance, rating floor, preview card or direct
  playback, history panel, <kbd>Alt</kbd>+<kbd>R</kbd> / <kbd>Alt</kbd>+<kbd>H</kbd>.
- **Christmas (Frost)** theme, driven from the extension so it keeps working if the site drops it.
- **Halloween** theme, original (the site never shipped one).
- Popup with autosaving settings and a theme picker.
