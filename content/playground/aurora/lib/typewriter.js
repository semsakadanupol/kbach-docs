// Types each line into the element, letter by letter, waits, rubs it out and types the next:
// the app window's sentence that Aurora suggests.
export function typewriter(el, lines, { speed = 38, hold = 2200 } = {}) {
  if (!el) return;
  let line = 0;
  let at = 0;
  let back = false;
  const tick = () => {
    const text = lines[line];
    at += back ? -1 : 1;
    el.textContent = text.slice(0, at);
    if (!back && at === text.length) {
      back = true;
      return setTimeout(tick, hold);
    }
    if (back && at === 0) {
      back = false;
      line = (line + 1) % lines.length;
    }
    setTimeout(tick, back ? speed / 2 : speed + Math.random() * 40);
  };
  tick();
}
