/* Better Re:ANIME — site theme applier
 *
 * Runs at document_start on reanime.cz. Reads the selected theme, puts the
 * site into that look before first paint where possible, and keeps it there:
 * the site is a Svelte SPA that re-writes <html class> on navigation, so a
 * one-shot class toggle would be forgotten on the second click.
 *
 *   default    -> touch nothing; whatever the site itself does stays.
 *   xmas       -> <html class="xmas" data-xmas-style="frost"> + themes/xmas.css
 *                 (a verbatim copy of the site's own Christmas skin) + snow.
 *   everything else -> <html data-bra-theme="<id>"> + themes/<id>.css + that
 *                 theme's particle/decor layer from FX below.
 *
 * Adding a theme = one entry in lib/theme.js, one themes/<id>.css and (if it
 * has a particle layer) one markup string in FX.
 */
(() => {
  if (window.top !== window) return;
  // Localhost is allowed so the skin can be previewed against a static harness
  // page (the site itself is login-walled for automation). The injected CSS only
  // matches site markup, so nothing happens on an unrelated local page.
  const localHarness = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  if (!localHarness && !/(^|\.)reanime\.cz$/.test(location.hostname)) return;

  const BRA = window.__bra;
  if (!BRA || window.__braThemeOn) return;
  window.__braThemeOn = true;

  const LINK_ID = 'bra-theme-css';
  const FX_ID = 'bra-theme-fx';
  const CACHE_KEY = 'bra_theme_cache';
  const OUR_CLASSES = ['xmas', 'xmas-arrive', 'xmas-swap', 'xf-caps'];

  let theme = 'default';

  /* ------------------------------------------------------------------ markup */

  const XMAS_FX = `
    <div id="${FX_ID}" aria-hidden="true" class="xs c-1lu0cs7 xs-deep" style="--xs-len: 9000ms; --xs-peak: 1.00;">
      <div class="xs-veil c-1lu0cs7">
        <div class="xs-tilt xs-tilt-a c-1lu0cs7"><div class="xs-fall xs-far c-1lu0cs7"></div></div>
        <div class="xs-tilt xs-tilt-b c-1lu0cs7"><div class="xs-fall xs-mid c-1lu0cs7"></div><div class="xs-fall xs-flurry c-1lu0cs7"></div></div>
        <div class="xs-tilt xs-tilt-c c-1lu0cs7"><div class="xs-fall xs-near c-1lu0cs7"></div></div>
      </div>
    </div>`;

  const HW_FX = `
    <div id="${FX_ID}" class="brahw" aria-hidden="true">
      <div class="brahw-tilt brahw-tilt-a"><div class="brahw-fall brahw-bats"></div></div>
      <div class="brahw-tilt brahw-tilt-b"><div class="brahw-fall brahw-embers"></div></div>
      <div class="brahw-tilt brahw-tilt-c"><div class="brahw-fall brahw-leaves"></div></div>
    </div>`;

  const layer = (cls) => `<div class="brafx-sway"><div class="brafx-fall ${cls}"></div></div>`;

  const FX = {
    xmas: XMAS_FX,
    halloween: HW_FX,

    /* three depths of blossom petals, each swaying on its own timer */
    sakura: `
      <div id="${FX_ID}" class="brafx brafx-sk" aria-hidden="true">
        <div class="brafx-tilt brafx-a">${layer('sk-far')}</div>
        <div class="brafx-tilt brafx-b">${layer('sk-mid')}</div>
        <div class="brafx-tilt brafx-c">${layer('sk-near')}</div>
      </div>`,

    /* fireflies rise out of the fold; nothing falls */
    matsuri: `
      <div id="${FX_ID}" class="brafx brafx-ma" aria-hidden="true">
        <div class="brafx-tilt brafx-a"><div class="brafx-fall brafx-up ma-flies"></div></div>
        <div class="brafx-tilt brafx-b"><div class="brafx-fall brafx-up ma-haze"></div></div>
      </div>`,

    momiji: `
      <div id="${FX_ID}" class="brafx brafx-mj" aria-hidden="true">
        <div class="brafx-tilt brafx-a">${layer('mj-far')}</div>
        <div class="brafx-tilt brafx-b">${layer('mj-mid')}</div>
        <div class="brafx-tilt brafx-c">${layer('mj-near')}</div>
      </div>`,

    hatsumode: `
      <div id="${FX_ID}" class="brafx brafx-hs" aria-hidden="true">
        <div class="brafx-tilt brafx-a"><div class="brafx-fall brafx-up hs-flecks"></div></div>
        <div class="brafx-tilt brafx-b"><div class="brafx-fall brafx-up hs-sparks"></div></div>
        <div class="hs-wave"></div>
      </div>`,

    cyberpunk: `
      <div id="${FX_ID}" class="brafx brafx-cy" aria-hidden="true">
        <div class="cy-grid"></div>
        <div class="cy-scan"></div>
        <div class="cy-sweep"></div>
      </div>`,

    manga: `
      <div id="${FX_ID}" class="brafx brafx-mg" aria-hidden="true">
        <div class="mg-dots"></div>
        <div class="mg-burst"></div>
      </div>`,

    ghibli: `
      <div id="${FX_ID}" class="brafx brafx-gb" aria-hidden="true">
        <div class="brafx-tilt brafx-a"><div class="brafx-drift gb-clouds-far"></div></div>
        <div class="brafx-tilt brafx-b"><div class="brafx-drift gb-clouds-near"></div></div>
        <div class="brafx-tilt brafx-c"><div class="brafx-drift gb-soot"></div></div>
      </div>`
  };

  /* Themes whose header logo is a bundled image rather than a CSS tint. */
  const LOGO = {
    xmas: 'logo-xmas-480.webp',
    halloween: 'logo-halloween-480.webp'
  };

  /* The particle engine is pulled in by `@import url("fx.css")` at the top of
   * each theme file. That is one request and keeps the theme files readable,
   * but if a future CSP ever blocks @import from an extension stylesheet the
   * layers would render as unstyled blocks — so the same file is also injected
   * as a plain <link>. Identical rules, so the duplication is invisible. */
  function ensureFxBase() {
    const id = 'bra-fx-css';
    let href = '';
    try { href = chrome.runtime.getURL('themes/fx.css'); } catch { return; }
    const existing = document.getElementById(id);
    if (existing && existing.getAttribute('href') === href) return;
    if (existing) existing.remove();
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.type = 'text/css';
    link.href = href;
    (document.head || document.documentElement).appendChild(link);
  }

  /* ---------------------------------------------------------------- helpers */

  function ensureLink(id) {
    let href = '';
    try { href = chrome.runtime.getURL(`themes/${id}.css`); } catch { return; }
    const existing = document.getElementById(LINK_ID);
    if (existing && existing.getAttribute('href') === href) return;
    if (existing) existing.remove();
    const link = document.createElement('link');
    link.id = LINK_ID;
    link.rel = 'stylesheet';
    link.type = 'text/css';
    link.href = href;
    (document.head || document.documentElement).appendChild(link);
  }

  function ensureFx(markup) {
    if (!markup) return;
    const existing = document.getElementById(FX_ID);
    if (existing && existing.dataset.braTheme === theme) return;
    if (existing) existing.remove();
    const host = document.createElement('div');
    host.innerHTML = markup.trim();
    const node = host.firstElementChild;
    if (!node) return;
    node.dataset.braTheme = theme;
    document.documentElement.appendChild(node);
  }

  function dropOurStuff() {
    const link = document.getElementById(LINK_ID);
    if (link) link.remove();
    const fxBase = document.getElementById('bra-fx-css');
    if (fxBase) fxBase.remove();
    const fx = document.getElementById(FX_ID);
    if (fx) fx.remove();
    const root = document.documentElement;
    for (const key of Object.keys(BRA.vars('default'))) root.style.removeProperty(key);
  }

  /* Only remove classes that exist: classList.remove() rewrites the class
   * attribute even when nothing matches, and this observer watches that
   * attribute — an unconditional remove() is an infinite mutation loop that
   * locks the page up. */
  function stripXmasClasses() {
    const list = document.documentElement.classList;
    for (const key of OUR_CLASSES) {
      if (list.contains(key)) list.remove(key);
    }
  }

  /* The site keeps its own Christmas switch (cookie `xmasTheme` + the
   * `project_r_xmas_theme` key). "Site default" means follow that switch, so
   * after another theme has been on, the site's own skin has to be put back —
   * otherwise the extension silently leaves the site's theme switched off. */
  function siteWantsXmas() {
    try {
      const m = document.cookie.match(/(?:^|;\s*)xmasTheme=([01])/);
      if (m) return m[1] === '1';
      return localStorage.getItem('project_r_xmas_theme') === '1';
    } catch { return false; }
  }

  function restoreSiteTheme() {
    if (!siteWantsXmas()) return;
    let style = 'frost';
    try { style = localStorage.getItem('project_r_xmas_style') || 'frost'; } catch {}
    document.documentElement.classList.add('xmas');
    document.documentElement.setAttribute('data-xmas-style', style);
  }

  /* The Christmas logo is chosen server-side from the `xmasTheme` cookie, so a
   * client-side theme never inherits it. Swap the header <picture> by hand and
   * remember what the server rendered, so "Site default" can put it back. */
  function headerLogo() {
    const link = document.querySelector('header a[href="/home"], header a[href$="/home"]');
    const scope = link || document.querySelector('header');
    if (!scope) return null;
    const img = scope.querySelector('picture img, img');
    if (!img) return null;
    const picture = img.closest('picture');
    return { img, source: picture ? picture.querySelector('source') : null };
  }

  function logoUrl(file) {
    try { return chrome.runtime.getURL('themes/img/' + file); } catch { return ''; }
  }

  function syncLogo(id) {
    const els = headerLogo();
    if (!els) return;
    const { img, source } = els;

    if (img.dataset.braLogoOriginal === undefined) {
      img.dataset.braLogoOriginal = img.getAttribute('src') || '';
      if (source) source.dataset.braLogoOriginal = source.getAttribute('srcset') || '';
    }
    const origSrc = img.dataset.braLogoOriginal;
    const origSet = source ? source.dataset.braLogoOriginal : '';

    const file = LOGO[id] || '';
    const url = file ? logoUrl(file) : '';

    if (url) {
      if (source && source.getAttribute('srcset') !== url) source.setAttribute('srcset', url);
      if (img.getAttribute('src') !== url) img.setAttribute('src', url);
      img.dataset.braLogo = id;
    } else {
      if (source && origSet && source.getAttribute('srcset') !== origSet) source.setAttribute('srcset', origSet);
      if (origSrc && img.getAttribute('src') !== origSrc) img.setAttribute('src', origSrc);
      delete img.dataset.braLogo;
    }
  }

  /* ------------------------------------------------------------------- paint */

  /* Idempotent: safe to call once a second from the enforcement timer. */
  function paint() {
    const root = document.documentElement;
    if (!root || theme === 'default') return;

    syncLogo(theme);

    if (theme === 'xmas') {
      if (!root.classList.contains('xmas')) root.classList.add('xmas');
      if (root.getAttribute('data-xmas-style') !== 'frost') root.setAttribute('data-xmas-style', 'frost');
      if (root.hasAttribute('data-bra-theme')) root.removeAttribute('data-bra-theme');
      ensureLink('xmas');
      ensureFx(FX.xmas);
      return;
    }

    if (root.classList.contains('xmas')) stripXmasClasses();
    if (root.hasAttribute('data-xmas-style')) root.removeAttribute('data-xmas-style');
    if (root.getAttribute('data-bra-theme') !== theme) root.setAttribute('data-bra-theme', theme);
    ensureFxBase();
    ensureLink(theme);
    ensureFx(FX[theme]);
  }

  /* ------------------------------------------------------------------- apply */

  function apply(next) {
    theme = BRA.normalize(next);
    const root = document.documentElement;
    if (!root) return;

    try { localStorage.setItem(CACHE_KEY, theme); } catch {}

    // extension-owned CSS variables (header buttons, any injected markup)
    const vars = BRA.vars(theme);
    if (theme === 'default') {
      for (const key of Object.keys(vars)) root.style.removeProperty(key);
    } else {
      for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value);
    }

    if (theme === 'default') {
      // leave the site exactly as it found it, including its own skin
      dropOurStuff();
      root.removeAttribute('data-bra-theme');
      root.removeAttribute('data-xmas-style');
      restoreSiteTheme();
      return;
    }

    paint();
  }

  /* -------------------------------------------------------------------- boot */

  function start() {
    // A document_start injection can land before <html> exists (CDP
    // addScriptToEvaluateOnNewDocument does exactly that); everything below
    // needs the root element.
    if (!document.documentElement) { setTimeout(start, 0); return; }

    try {
      const observer = new MutationObserver(() => { if (theme !== 'default') paint(); });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-xmas-style'] });
    } catch { /* observation is a nicety, the theme still applies */ }

    // Synchronous first pass from the cache so the page does not flash the
    // wrong skin while chrome.storage answers.
    let cached = 'default';
    try { cached = BRA.normalize(localStorage.getItem(CACHE_KEY)); } catch {}
    apply(cached);
    theme = cached;

    BRA.get().then((stored) => { if (stored !== theme) apply(stored); });
    BRA.watch((next) => apply(next));

    // The header (and its logo) is re-created on client-side navigation; cheap
    // enough to re-assert once a second instead of observing the whole tree.
    setInterval(() => { if (theme !== 'default') paint(); }, 1500);
  }

  start();
})();
