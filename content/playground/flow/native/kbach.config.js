/** @type {import('@kbach/react-native').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      paper: { light: '#f4f4f6', dark: '#0e0f12' },
      sheet: { light: '#ffffff', dark: '#191a1f' },
      lane: { light: '#ebebef', dark: '#141519' },
      ink: { light: '#18181b', dark: '#f4f4f5' },
      muted: { light: 'zinc-7', dark: 'zinc-5' },
      hairline: { light: '#e2e2e7', dark: '#26272d' },
      accent: { light: 'indigo-6', dark: 'indigo-4' },
    },
    // On a phone a font file is one weight, so each has a name of its own: font-sans-semibold, not
    // font-semibold. App.tsx loads them.
    fontFamily: {
      sans: 'Inter_400Regular',
      'sans-medium': 'Inter_500Medium',
      'sans-semibold': 'Inter_600SemiBold',
      'sans-bold': 'Inter_700Bold',
    },
  },
  compose: {
    small: 'font-sans text-xs leading-4 text-muted',
  },
};
