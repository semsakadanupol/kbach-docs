/** @type {import('@kbach/react-native').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      cream: { light: '#fbf7f0', dark: '#11100d' },
      plate: { light: '#ffffff', dark: '#1c1a16' },
      ink: { light: '#1f1b16', dark: '#f6f0e6' },
      dim: { light: 'stone-7', dark: 'stone-5' },
      crumb: { light: '#efe7da', dark: '#2a2722' },
      basil: { light: 'green-7', dark: 'green-4' },
      tomato: '#ef5a3c',
    },
    // On a phone a font file is one weight, so each has a name of its own: font-sans-heavy, not
    // font-extrabold. App.tsx loads them.
    fontFamily: {
      sans: 'Nunito_400Regular',
      'sans-semibold': 'Nunito_600SemiBold',
      'sans-bold': 'Nunito_700Bold',
      'sans-heavy': 'Nunito_800ExtraBold',
    },
  },
  compose: {
    chip: 'h-11 justify-center rounded-full px-4',
    heading: 'font-sans-heavy text-xl leading-7 text-ink',
    small: 'font-sans-semibold text-xs leading-4 text-dim',
  },
};
