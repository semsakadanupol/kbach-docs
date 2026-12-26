// What's playing and where in it: the clock ticks while playing, and the next song starts when one
// ends. There's no sound: it's the state a real player keeps around its <audio>. A component calls
// player.watch(fn), and fn runs now and after every change.
import { TRACKS } from './tracks.js';

const watchers = new Set();
const changed = () => watchers.forEach((fn) => fn());

export const player = {
  index: 0,
  playing: true,
  position: 42,
  get track() {
    return TRACKS[this.index];
  },
  watch(fn) {
    watchers.add(fn);
    fn();
  },
  play(i) {
    this.index = (i + TRACKS.length) % TRACKS.length;
    this.position = 0;
    this.playing = true;
    changed();
  },
  toggle() {
    this.playing = !this.playing;
    changed();
  },
  /** play this song (the same one: pause or go on) */
  select(i) {
    if (i === this.index) this.toggle();
    else this.play(i);
  },
  next() {
    this.play(this.index + 1);
  },
  previous() {
    if (this.position > 3) this.seek(0);
    else this.play(this.index - 1);
  },
  seek(seconds) {
    this.position = Math.min(this.track.length - 1, Math.max(0, seconds));
    changed();
  },
};

setInterval(() => {
  if (!player.playing) return;
  player.position++;
  if (player.position >= player.track.length) player.next();
  else changed();
}, 1000);

/** Sets an attribute only when it changes, so an icon isn't drawn again every second. */
export const setAttr = (el, name, value) => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};
