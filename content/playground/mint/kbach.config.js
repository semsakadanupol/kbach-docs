/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      screen: { light: '#f5f6f4', dark: '#0a0b0b' },
      panel: { light: '#ffffff', dark: '#161818' },
      ink: { light: '#0f1111', dark: '#f2f4f3' },
      dim: { light: 'zinc-7', dark: 'zinc-5' },
      hush: { light: 'zinc-2', dark: '#232626' },
      mint: { light: 'emerald-6', dark: 'emerald-4' },
    },
    // (the web versions' font; a phone keeps its own)
    fontFamily: { sans: 'Manrope, system-ui, sans-serif' },
  },
  compose: {
    heading: 'text-lg font-extrabold text-ink',
  },
};
