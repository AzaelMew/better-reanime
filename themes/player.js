/* Better Re:ANIME — player theme bridge
 *
 * The watch page embeds its player in a cross-origin flixcloud.cc iframe, so
 * the site skin cannot reach it. This content script runs inside that frame,
 * reads the same stored theme as the rest of the extension, and marks the
 * player document for themes/player.css. It also carries the extension's
 * animation switch into the frame so player hover transitions obey it.
 *
 * Official skins are a no-op: no attribute, no CSS, native player chrome.
 */
(() => {
  if (window.__braPlayerOn) return;

  const host = location.hostname;
  if (host !== 'flixcloud.cc' && !/\.flixcloud\.cc$/i.test(host)) return;

  const BRA = window.__bra;
  if (!BRA) return;
  window.__braPlayerOn = true;

  const root = document.documentElement;
  if (!root) return;

  const UNOFFICIAL = new Set(BRA.inGroup('unofficial'));

  function apply(theme) {
    const next = BRA.normalize(theme);

    if (!UNOFFICIAL.has(next)) {
      root.removeAttribute('data-bra-player');
      root.removeAttribute('data-bra-theme');
      for (const key of Object.keys(BRA.vars('default'))) root.style.removeProperty(key);
      return;
    }

    for (const [key, value] of Object.entries(BRA.vars(next))) {
      root.style.setProperty(key, value);
    }
    root.setAttribute('data-bra-player', 'on');
    root.setAttribute('data-bra-theme', next);
  }

  function applyAnim(value) {
    root.setAttribute('data-bra-anim', BRA.normalizeAnim(value));
  }

  apply(BRA.normalize((() => {
    try { return localStorage.getItem('bra_theme_cache'); } catch { return 'default'; }
  })()));
  BRA.get().then(apply);
  BRA.watch(apply);

  applyAnim('on');
  BRA.getAnim().then(applyAnim);
  BRA.watchAnim(applyAnim);

  /* Tell the host page when the picture is paused. The page-level theme FX sits
   * above the iframe, so the rounded skins can dim their decorative layers at
   * the same moment instead of leaving bright bands over a still frame. */
  function watchPause() {
    const video = document.querySelector('video');
    if (!video) { setTimeout(watchPause, 300); return; }
    const send = () => {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({
            source: 'better-reanime-player',
            paused: video.paused
          }, '*');
        }
      } catch { /* cross-origin parent; cosmetic only */ }
    };
    video.addEventListener('play', send);
    video.addEventListener('pause', send);
    video.addEventListener('ended', send);
    send();
  }
  watchPause();
})();
