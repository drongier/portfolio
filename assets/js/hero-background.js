// Topographic ASCII background behind the home page hero (asciify-engine kit).
//
// One renderer for the page's lifetime:
// - the engine is loaded lazily; if it fails to load or WebGL/2D is missing,
//   the hero simply stays plain (the text never depends on it);
// - the kit pauses itself off screen and holds a still frame under
//   prefers-reduced-motion; we also pause while the tab is hidden;
// - everything is destroyed on pagehide and rebuilt if the page comes back
//   from the back/forward cache.

const hero = document.querySelector('#hero');
const copy = hero && hero.querySelector('.copy');
const engineUrl = new URL('../vendor/asciify/asciify-kit.js', import.meta.url);

let bg = null;
let mounting = null;
let active = false; // false between pagehide and the next pageshow

function onVisibility() {
  if (!bg) return;
  if (document.hidden) bg.pause();
  else bg.play();
}

async function mount() {
  if (!hero || !copy) return;
  active = true;
  if (bg || mounting) return;
  mounting = (async () => {
    try {
      const { background, topographic } = await import(engineUrl.href);
      // pagehide may have fired while the engine was loading
      if (!active || bg) return;
      bg = background(hero, {
        preset: topographic,
        clear: copy,
        palette: 'wrapped-hyper',
        finish: 'prism',
        charset: ' ._:;+/>=][{}*$#@',
        cursor: 'lantern',
        opacity: 1,
      });
      hero.classList.add('has-bg');
      document.addEventListener('visibilitychange', onVisibility);
      onVisibility();
    } catch (err) {
      // Loading failure: keep the plain hero, never break the page.
      console.warn('[hero-background] disabled:', err);
      bg = null;
    } finally {
      mounting = null;
    }
  })();
  return mounting;
}

function unmount() {
  active = false;
  document.removeEventListener('visibilitychange', onVisibility);
  if (bg) {
    bg.destroy();
    bg = null;
  }
  if (hero) hero.classList.remove('has-bg');
}

window.addEventListener('pagehide', unmount);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) mount();
});

mount();
