/** @type {import('@kbach/react-native').KbachConfig} */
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
    // On a phone a font file is one weight, so each has a name of its own: font-sans-semibold, not
    // font-semibold. App.tsx loads them.
    fontFamily: {
      sans: 'Outfit_400Regular',
      'sans-medium': 'Outfit_500Medium',
      'sans-semibold': 'Outfit_600SemiBold',
      'sans-heavy': 'Outfit_800ExtraBold',
    },
  },
  compose: {
    'ctrl-btn': 'size-11 items-center justify-center rounded-full active:scale-90',
  },
};
