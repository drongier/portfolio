// Topographic ASCII background behind the whole page (asciify-engine kit).
//
// It draws into the fixed, viewport-sized .ascii-bg layer, so its cost does
// not depend on the page length. Strength and fading under the text column are
// pure CSS (see .ascii-bg in style.css).
//
// One renderer for the page's lifetime:
// - the engine is loaded lazily; if it fails to load or WebGL/2D is missing,
//   the page simply stays plain (the text never depends on it);
// - the kit holds a still frame under prefers-reduced-motion; we also pause
//   while the tab is hidden;
// - everything is destroyed on pagehide and rebuilt if the page comes back
//   from the back/forward cache.

const layer = document.querySelector('.ascii-bg');
const engineUrl = new URL('../vendor/asciify/asciify-kit.js', import.meta.url);

let bg = null;
let mounting = null;
let active = false; // false between pagehide and the next pageshow

function onVisibility() {
  if (!bg) return;
  if (document.hidden) bg.pause();
  else bg.play();
}

// The layer sits behind the content and never receives the pointer itself, so
// replay real pointer events on it. Listening in the bubble phase matters: the
// kit listens on window in the capture phase and reads the original event as
// "pointer left", so the replay has to come after it.
function forwardPointer(e) {
  if (!e.isTrusted) return;
  layer.dispatchEvent(new PointerEvent(e.type, {
    clientX: e.clientX,
    clientY: e.clientY,
    pointerId: e.pointerId,
    pointerType: e.pointerType,
    isPrimary: e.isPrimary,
    button: e.button,
    buttons: e.buttons,
  }));
}

async function mount() {
  if (!layer) return;
  active = true;
  if (bg || mounting) return;
  mounting = (async () => {
    try {
      const { background, topographic } = await import(engineUrl.href);
      // pagehide may have fired while the engine was loading
      if (!active || bg) return;
      bg = background(layer, {
        preset: topographic,
        palette: 'wrapped-hyper',
        finish: 'prism',
        charset: ' ._:;+/>=][{}*$#@',
        cursor: 'lantern',
        opacity: 1,
      });
      window.addEventListener('pointermove', forwardPointer, { passive: true });
      window.addEventListener('pointerdown', forwardPointer, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      onVisibility();
    } catch (err) {
      // Loading failure: keep the plain page, never break it.
      console.warn('[ascii-background] disabled:', err);
      bg = null;
    } finally {
      mounting = null;
    }
  })();
  return mounting;
}

function unmount() {
  active = false;
  window.removeEventListener('pointermove', forwardPointer);
  window.removeEventListener('pointerdown', forwardPointer);
  document.removeEventListener('visibilitychange', onVisibility);
  if (bg) {
    bg.destroy();
    bg = null;
  }
}

window.addEventListener('pagehide', unmount);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) mount();
});

mount();
