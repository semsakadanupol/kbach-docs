/** @type {import('@kbach/react').KbachConfig} */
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
    // (the web versions' font; a phone keeps its own)
    fontFamily: { sans: 'Nunito, system-ui, sans-serif' },
  },
  compose: {
    chip: 'h-11 justify-center rounded-full px-4',
    heading: 'text-xl font-extrabold text-ink',
  },
};
