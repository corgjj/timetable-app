/**
 * iOS Home Screen (standalone) bug: with `black-translucent`, the page is drawn
 * under the status bar but the viewport iOS reports (100%, 100vh, 100dvh,
 * innerHeight, `inset: 0`) is still one status-bar height short of the real
 * bottom of the screen, leaving a strip below the bottom nav.
 *
 * When that happens on an iPhone, this sets `--app-height` to the true screen
 * height; full-screen layers (`.full-height` in index.css) use it. Everywhere
 * else the variable is never set and they fall back to `100%`.
 */
export function installIosStandaloneHeightFix() {
  const nav = navigator as Navigator & { standalone?: boolean };
  if (nav.standalone !== true || !/iPhone|iPod/.test(navigator.userAgent)) return;

  const root = document.documentElement;
  const apply = () => {
    // iOS reports screen size in portrait regardless of rotation.
    const long = Math.max(screen.width, screen.height);
    const short = Math.min(screen.width, screen.height);
    const screenHeight = window.innerHeight >= window.innerWidth ? long : short;
    const missing = screenHeight - window.innerHeight;
    // Only correct the status-bar-sized shortfall (status bars are 20–62pt).
    if (missing > 0 && missing <= 80) root.style.setProperty('--app-height', `${screenHeight}px`);
    else root.style.removeProperty('--app-height');
  };

  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 300));
}
