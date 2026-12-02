# Third-party notices

MIT covers the code in this repository. The assets below are either the author's own earlier work
or belong to reanime.cz; they are bundled for compatibility, not relicensed.

## ReAnimeRandom — the picker this grew out of

The random picker (header buttons, roll logic, preview card, history panel) is adapted from
[**Cyhirae/ReAnimeRandom**](https://github.com/Cyhirae/ReAnimeRandom), MIT licence — the same
author as this repository. The extension icons were redrawn for this build: the lime-on-black
chamfered tile is carried over, the die is replaced by an angular "R". The editable master is
`icons/source/r-mark.photon` with its 1024 px render beside it.

Changes since that build: the whole UI is themed through `--bra-*` custom properties driven by the
theme setting, the card follows the site's palette per theme, a dead cover URL removes the image
instead of showing a broken-image icon, and the picker was folded into one extension that also
ships the theme engine.

## reanime.cz — the site's own assets

`themes/xmas.css` and the snow/frost sprites in `themes/img/` are copied from reanime.cz's own
Christmas ("frost") skin: the seasonal CSS shipped in the site's main bundle plus its `XmasSnow`
component stylesheet, and the `/xmas/*.webp` assets. They are bundled unchanged apart from rewritten
asset paths, so the skin keeps working if the site retires it.

`themes/img/logo-default-480.webp` and `logo-xmas-480.webp` are the site's logo files, included so
the theme applier can swap the header `<picture>` — the site picks its Christmas logo server-side
from the `xmasTheme` cookie, which a client-side theme cannot influence.

None of the above is MIT-licensed by this repository; it remains reanime.cz's.

## Everything else is original

**Halloween.** Listed with the site's skins in the picker, but the CSS is this repository's own. The
site's Halloween look was live for roughly three weeks one October (archive.org
captures bracket it: 15 October predates the theme system entirely, 12 November has no Halloween CSS
left, nothing in between), so there was nothing to copy. `themes/halloween.css` is an original skin
built to match the architecture of the site's seasonal skins: palette override on `<html>`,
primary-button chrome with a drip edge, cobweb poster corners and a three-layer particle overlay.

**Sakura, Summer Matsuri, Momiji, Hatsumode, Neon District, Ink & Halftone, Pastoral Dusk.** All
original; reanime.cz has never shipped any of them. Every motif is drawn here as a vector in
`themes/img/` — petals, blossoms, maple leaves, hanabi, the koban coin, the manga burst, clouds, the
soot sprite, the vine sprig — and driven from CSS. No third-party artwork, icon font or library is
involved. The particle engine in `themes/fx.css` is original too.

Their header logo is not a separate asset: each of these themes repaints the site's own lime logo —
an accent mask by its missing blue channel, filled with the theme's colour on a canvas — so the
letterforms stay exactly as the site drew them and the accent takes the theme's colour (a second
colour on hover). The painting code is original; the artwork is the site's.

## Fonts

No font files are bundled. The popup uses the system UI stack and the injected card inherits the
site's `Inter`.
