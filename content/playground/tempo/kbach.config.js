/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      stage: { light: '#f3f1ee', dark: '#09090b' },
      deck: { light: '#ffffff', dark: '#141417' },
      ink: { light: '#111113', dark: '#f5f5f4' },
      faint: { light: 'stone-7', dark: 'stone-5' },
      hairline: { light: '#e7e4df', dark: '#232327' },
      pulse: { light: 'rose-6', dark: 'rose-5' },
    },
    fontFamily: { sans: 'Outfit, system-ui, sans-serif' },
    keyframes: {
      // one bar of the equalizer, growing and shrinking
      eq: { '0%, 100%': { transform: 'scaleY(0.3)' }, '50%': { transform: 'scaleY(1)' } },
    },
    animation: { eq: 'eq 900ms ease-in-out infinite' },
  },
  // pointer-coarse: is a finger (a phone, a tablet): there a button is at least 44px
  compose: {
    'ctrl-btn':
      'grid size-9 place-items-center rounded-full text-faint transition hover:(text-ink scale-110) active:scale-90 pointer-coarse:size-11',
  },
};
