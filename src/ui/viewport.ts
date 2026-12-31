// iPhone home-screen app: iOS can report the page one status bar shorter than the screen and leave an
// empty strip at the bottom. Only there, size the game to the real screen (as Rooftop Acres does).
export function viewSize(): { w: number; h: number } {
  const w = innerWidth, h = innerHeight;
  if ((navigator as Navigator & { standalone?: boolean }).standalone === true) {
    const full = h > w ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    if (full - h >= 0 && full - h <= 80) return { w, h: full };
  }
  return { w, h };
}
export function watchViewport(apply: (w: number, h: number) => void) {
  let last = '';
  const run = () => {
    const { w, h } = viewSize();
    if (!w || !h || last === `${w}x${h}@${devicePixelRatio}`) return;
    last = `${w}x${h}@${devicePixelRatio}`;
    document.documentElement.style.setProperty('--h', `${h}px`);
    document.body.classList.toggle('portrait', h > w);
    apply(w, h);
  };
  run();
  addEventListener('resize', run); addEventListener('pageshow', run);
  addEventListener('orientationchange', () => setTimeout(run, 300));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(run, 100); });
  for (const t of [250, 1000, 2500]) setTimeout(run, t);
}
