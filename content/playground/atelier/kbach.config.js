/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      bone: { light: '#f5f1ea', dark: '#13110f' },
      ink: { light: '#1d1a16', dark: '#efe9df' },
      ash: { light: 'stone-7', dark: 'stone-5' },
      seam: { light: '#e2dbd0', dark: '#2a2622' },
      clay: { light: '#b4532a', dark: '#e07a4f' },
      // clay where the page turns to its opposite color (bg-ink)
      ember: { light: '#e07a4f', dark: '#b4532a' },
    },
    fontFamily: {
      serif: 'Fraunces, Georgia, serif',
      sans: 'Manrope, system-ui, sans-serif',
    },
  },
  // pointer-coarse: is a finger: there a button is at least 44px tall, and tap grows a small
  // link's hit area past its edges without moving anything (an ::after)
  compose: {
    tap: 'relative after:absolute after:-inset-3',
    kicker: 'text-xs font-semibold tracking-[0.25em] text-clay uppercase',
    // a form's input: a line under it, red once what was typed is wrong
    field: [
      'mt-2 block w-full border-b-2 border-seam bg-transparent py-2 text-lg outline-none transition',
      'placeholder:text-ash/50 focus:border-clay user-invalid:border-rose-6',
    ],
    chip: [
      'shrink-0 rounded-full border border-seam px-4 py-1.5 text-sm transition pointer-coarse:min-h-11',
      'hover:border-ink aria-pressed:(border-ink bg-ink text-bone)',
    ],
  },
};
