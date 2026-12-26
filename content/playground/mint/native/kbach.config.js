/** @type {import('@kbach/react-native').KbachConfig} */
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
    // On a phone a font file is one weight, so each has a name of its own: font-sans-heavy, not
    // font-extrabold. App.tsx loads them.
    fontFamily: {
      sans: 'Manrope_600SemiBold',
      'sans-bold': 'Manrope_700Bold',
      'sans-heavy': 'Manrope_800ExtraBold',
    },
  },
  compose: {
    heading: 'font-sans-heavy text-lg leading-7 text-ink',
    small: 'font-sans text-xs leading-4 text-dim',
  },
};
