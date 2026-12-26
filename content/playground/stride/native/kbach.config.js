/** @type {import('@kbach/react-native').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      // light and dark values: the app follows the phone's mode (the preview's moon button)
      screen: { light: '#f2f2ee', dark: '#0b0c0d' },
      tile: { light: '#ffffff', dark: '#17181a' },
      ink: { light: '#121314', dark: '#f4f4f1' },
      dim: { light: 'stone-7', dark: 'stone-5' },
      track: { light: 'stone-2', dark: '#26282b' },
      volt: '#d4f53c',
      // the hero card stays dark in both modes
      night: '#121314',
    },
    // On a phone a font file is one weight, so each has a name of its own: font-sans-heavy, not
    // font-extrabold. App.tsx loads them.
    fontFamily: {
      'sans-medium': 'Outfit_500Medium',
      sans: 'Outfit_600SemiBold',
      'sans-bold': 'Outfit_700Bold',
      'sans-heavy': 'Outfit_800ExtraBold',
    },
  },
  compose: {
    tile: 'rounded-3xl bg-tile p-5',
    caption: 'font-sans text-xs leading-4 tracking-[1.2px] text-dim uppercase',
  },
};
