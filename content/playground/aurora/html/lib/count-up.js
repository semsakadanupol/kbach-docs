// <b data-count="40000" data-suffix="+">: counts up from 0 the first time it comes into view.
const format = new Intl.NumberFormat('en');

export function countUp(el) {
  const end = Number(el.dataset.count);
  const decimals = (el.dataset.count.split('.')[1] ?? '').length;
  const suffix = el.dataset.suffix ?? '';
  const show = (n) =>
    (el.textContent = (decimals ? n.toFixed(decimals) : format.format(Math.round(n))) + suffix);
  show(0);
  new IntersectionObserver((entries, seen) => {
    if (!entries[0].isIntersecting) return;
    seen.disconnect();
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 1400);
      show(end * (1 - Math.pow(1 - t, 4)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }).observe(el);
}
