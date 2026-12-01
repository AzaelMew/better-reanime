# Contributing

Small hobby project, low ceremony. Bug reports and theme ideas are welcome.

## Before you open a PR

1. **Check it in the harness.** The site is login-walled, so this repository ships a stand-in page:

   ```bash
   python -m http.server 8790 --bind 127.0.0.1
   # http://127.0.0.1:8790/harness.html?theme=sakura
   ```

   It loads `lib/theme.js` and `themes/apply.js` unmodified against a page dressed as the site's
   browsing grid (header, poster cards, badges, progress ticks, loader). If a change looks right
   there, it looks right on the site.

2. **Reload the unpacked extension** (`chrome://extensions` → ⟳) before testing in the real site.
   Content scripts are cached until you do.

3. **Respect reduced motion.** Anything that moves belongs behind the `prefers-reduced-motion`
   guard already in `themes/fx.css`.

## Adding a theme

1. `lib/theme.js` — one entry in `THEMES`:

   ```js
   mytheme: {
     id: 'mytheme',
     group: 'unofficial',   // 'official' = the site ships it, 'unofficial' = we wrote it
     label: 'My theme',
     note: 'One line, shown under the label in the popup.',
     acc, accAlt, accInk, accSoft, bg, panel, row, rowHi, glowA, glowB, swatch
   }
   ```

   Add the id to `ORDER` too. Keep `accInk` dark — it is the text colour *on* the accent, and every
   accent here is light.

2. `themes/mytheme.css` — palette override on `html[data-bra-theme="mytheme"]:root`, then the
   primary chrome, poster corners, loader mask, scrollbar. Start from an existing skin; `sakura.css`
   is the tidiest example with particles, `manga.css` without.

3. Particles, if you want them — one markup string in the `FX` map in `themes/apply.js`, and layer
   classes in your CSS:

   ```css
   .mt-far { --brafx-tile: 620px; --brafx-dur: 48s; background-image: url(img/mt-confetti.svg); opacity: .34; }
   ```

   `--brafx-tile` drives both `background-size` and the travel distance in the keyframes. That is what
   makes the loop seamless — never change one without the other.

4. Art goes in `themes/img/` as SVG. It stays crisp at any tile size and doubles as a CSS mask for
   the spinner.

## Style

- Plain ES2020 in content scripts, no build step, no dependencies.
- CSS custom properties for every colour; no hard-coded hex outside the palette block.
- Comment the *why* in `apply.js` — the Svelte-router workarounds are not obvious.
- Commit messages: `theme: add …`, `fix: …`, `docs: …`.

## Reporting bugs

Include the theme id, what you expected, what happened, and — if it is visual — a screenshot and
your browser version. If it only happens on the real site, say which page you were on; Svelte
rebuilds parts of the DOM, and some bugs only appear after client-side navigation.
