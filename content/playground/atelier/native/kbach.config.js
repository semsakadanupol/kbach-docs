/** @type {import('@kbach/react-native').KbachConfig} */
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
    // On a phone a font file is one weight, so each has a name of its own: font-sans-semibold, not
    // font-semibold. App.tsx loads them.
    fontFamily: {
      serif: 'Fraunces_400Regular',
      'serif-italic': 'Fraunces_400Regular_Italic',
      'serif-light': 'Fraunces_300Light',
      'serif-light-italic': 'Fraunces_300Light_Italic',
      sans: 'Manrope_400Regular',
      'sans-semibold': 'Manrope_600SemiBold',
    },
  },
  compose: {
    kicker: 'font-sans-semibold text-xs leading-4 tracking-[3px] text-clay uppercase',
    title: 'font-serif-light text-5xl leading-[48px] text-ink',
    small: 'font-sans text-sm leading-5 text-ash',
  },
};
