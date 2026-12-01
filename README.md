<div align="center">

# Better Re:ANIME

**A random anime picker and ten selectable skins for [reanime.cz](https://reanime.cz).**

![Manifest V3](https://img.shields.io/badge/manifest-v3-4c1?style=flat-square)
![Version](https://img.shields.io/badge/version-1.1.0-4c1?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

<img src="screenshots/preview-themes.jpg" alt="Nine skins: Christmas, Halloween, Sakura, Summer Matsuri, Momiji, Hatsumode, Neon District, Ink &amp; Halftone, Pastoral Dusk" width="100%">

</div>

---

## What it does

Two features, one extension:

### 🎲 Random picker

A dice button in the Re:ANIME header that rolls a random title from the site's catalogue.

- **Formats** — TV, movies, OVA, ONA, specials, any combination
- **Filters** — skip adult titles, avoid the last 40 picks, minimum rating (5.0 → 9.0)
- **Click behaviour** — open a preview card in place, or jump straight to the player
- **History** — <kbd>Alt</kbd>+<kbd>H</kbd> opens the last picks; <kbd>Alt</kbd>+<kbd>R</kbd> rerolls anywhere on the site

### 🎨 Themes

The site is skinned by swapping `<html>` state, so the whole page — header, posters, buttons,
badges, spinners, scrollbars — changes together. The extension's own popup and random card follow
the same palette.

| Theme | Group | What it changes |
| --- | --- | --- |
| **Site default** | Official | Nothing is injected; whatever the site is wearing stays. |
| **Christmas (Frost)** | Official | The site's own winter skin: icy chrome, snow-capped buttons, falling snow. |
| **Halloween** | Unofficial | Pumpkin and plum, cobwebbed poster corners, falling bats. |
| **Sakura** | Unofficial | Blossom pink, petals drifting down, a five-petal blossom in the poster corners. |
| **Summer Matsuri** | Unofficial | Indigo night; the CTA becomes a paper lantern with cord and tassel; fireflies rise; hanabi on hover. |
| **Momiji** | Unofficial | Maple dusk — rust and amber, turning leaves over the grid. |
| **Hatsumode** | Unofficial | Lacquer red and gold, a mizuhiki knot on the CTA, gold flecks, seigaiha waves along the fold. |
| **Neon District** | Unofficial | Cyan on black, magenta offset shadows, scanlines, a perspective grid horizon. |
| **Ink & Halftone** | Unofficial | Monochrome panels, a halftone screen, speed lines on hover, one red stamp. |
| **Pastoral Dusk** | Unofficial | Sage and cream, slow clouds, rounded cards, a soot sprite in the poster corner. |

The popup keeps them in two lists: skins **reanime.cz ships itself**, and the ones this extension
writes. Halloween sits in the unofficial list on purpose — the site has never shipped one.

<table>
<tr>
<td width="50%"><img src="screenshots/sakura.jpg" alt="Sakura"></td>
<td width="50%"><img src="screenshots/matsuri.jpg" alt="Summer Matsuri"></td>
</tr>
<tr>
<td><img src="screenshots/cyberpunk.jpg" alt="Neon District"></td>
<td><img src="screenshots/manga.jpg" alt="Ink &amp; Halftone"></td>
</tr>
<tr>
<td><img src="screenshots/hatsumode.jpg" alt="Hatsumode"></td>
<td><img src="screenshots/ghibli.jpg" alt="Pastoral Dusk"></td>
</tr>
</table>

<div align="center">
<img src="screenshots/popup-themes.jpg" alt="The theme picker, with its official and unofficial lists" width="300">
</div>

---

## Install

Not on the Chrome Web Store — load it unpacked:

1. Clone or download this repository.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode**.
4. **Load unpacked** → pick this repository's root folder (the one with `manifest.json`).
5. Reload reanime.cz.

Picking a theme applies instantly, no reload needed. The choice is stored in
`chrome.storage.local` and survives restarts.

---

## How it is built

```
manifest.json
lib/theme.js            theme registry: groups, labels, colour tokens
themes/apply.js         applies the selected theme, keeps it applied across SPA navigation
themes/fx.css           shared particle engine (tiling fall / rise / drift)
themes/<id>.css         one self-contained skin per theme
themes/img/             sprites and motifs (snow, frost, bats, petals, blossoms, maple,
                        hanabi, koban, manga burst, clouds, soot, vine, logos)
popup.html / popup.js   settings, theme lists, autosave
random.js / random.css  header buttons, preview card, history panel
harness.html            local preview harness (see below)
```

**One registry.** `lib/theme.js` holds a label, a one-line note, a group and eleven colour tokens
per theme. The site skin, the popup palette, the header buttons and the injected card all read it,
so they cannot disagree about what "Sakura" means.

**One CSS file per theme.** Each skin overrides the site's `--primary` / `--background` / `--card`
custom properties on `html[data-bra-theme="<id>"]`, then decorates the surfaces the site actually
exposes: `.header-cta`, poster cards, badges, progress ticks, the loader spinner, the scrollbar.

**One particle engine.** `themes/fx.css` supplies the fixed host, three pre-rotated depth planes
and a seamless tiling animation. A theme only declares layers:

```css
.sk-near {
  --brafx-tile: 430px;   /* tile size — also the travel distance, which is what
                            makes the loop seamless */
  --brafx-dur: 24s;
  background-image: url(img/sk-petals.svg);
  opacity: .7;
}
```

**It survives the SPA.** Re:ANIME is a Svelte app that rewrites `<html>` on navigation, so a
one-shot class toggle would be forgotten on the second click. The applier watches `<html>`'s
attributes, caches the choice in `localStorage` for a flash-free first paint, and re-asserts the
header logo once a second (the header is rebuilt on client-side navigation).

### Adding a theme

1. Add an entry to `THEMES` in `lib/theme.js` — `id`, `group`, `label`, `note`, and the eleven
   tokens (`acc`, `accAlt`, `accInk`, `accSoft`, `bg`, `panel`, `row`, `rowHi`, `glowA`, `glowB`,
   `swatch`).
2. Add `themes/<id>.css` — palette override, primary chrome, poster corners, loader, scrollbar.
3. If it needs particles, add one markup string to the `FX` map in `themes/apply.js`.
4. Add motifs to `themes/img/` if the corners need new art (SVG, so it stays crisp at any size).
5. Reload the extension and check it in the harness.

The popup picks the new theme up automatically — it builds its lists from the registry.

---

## Preview harness

The site is behind a login, so the repository ships a harness that dresses a page as the browsing
grid and runs the real `lib/theme.js` + `themes/apply.js` against it (chrome APIs stubbed):

```bash
python -m http.server 8790 --bind 127.0.0.1
# then open http://127.0.0.1:8790/harness.html?theme=sakura
```

Swap `?theme=` for any id: `default`, `xmas`, `halloween`, `sakura`, `matsuri`, `momiji`,
`hatsumode`, `cyberpunk`, `manga`, `ghibli`. Every screenshot in this README was taken that way.

---

## Notes

- **No network calls, no analytics, no account access.** The extension only stores your picker
  settings and theme choice in `chrome.storage.local`.
- **Unofficial themes are original work.** The Christmas skin and the site's logo files are the
  site's own assets, bundled so they keep working if the site retires them — see
  [THIRD-PARTY.md](THIRD-PARTY.md) for provenance.
- **`prefers-reduced-motion` is respected**: the falling/rising layers stop, static overlays stay.
- Only matches `reanime.cz` (and localhost for the harness), so nothing leaks onto other pages.

## Credits

- Built on [**ReAnimeRandom**](https://github.com/Cyhirae/ReAnimeRandom) — the original random
  picker this grew out of.
- Site assets and the Christmas skin belong to reanime.cz; details in
  [THIRD-PARTY.md](THIRD-PARTY.md).

## License

[MIT](LICENSE) © Cyhirae
