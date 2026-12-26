/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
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
  },
  compose: {
    tile: 'rounded-3xl bg-tile p-5',
    caption: 'text-xs font-semibold tracking-widest text-dim uppercase',
  },
};
