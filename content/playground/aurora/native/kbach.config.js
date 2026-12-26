/** @type {import('@kbach/react-native').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    colors: {
      // each has a light and a dark value: the app needs no dark: class for them
      canvas: { light: '#fbfaff', dark: '#07060d' },
      panel: { light: '#ffffff', dark: '#120f1f' },
      ink: { light: 'mauve-12', dark: '#f5f2ff' },
      soft: { light: 'mauve-8', dark: 'mauve-5' },
      edge: { light: 'mauve-3', dark: '#2a2440' },
      glow: { light: 'violet-6', dark: 'violet-4' },
    },
    // On a phone a font file is one weight, so each has a name of its own: font-sans-semibold, not
    // font-semibold. App.tsx loads them.
    fontFamily: {
      sans: 'Inter_400Regular',
      'sans-medium': 'Inter_500Medium',
      'sans-semibold': 'Inter_600SemiBold',
      display: 'InstrumentSerif_400Regular',
      'display-italic': 'InstrumentSerif_400Regular_Italic',
    },
  },
  // a name for a set of classes, used like one class (Kbach's answer to @apply)
  compose: {
    glass: 'border border-edge bg-panel/70',
    btn: 'h-11 flex-row items-center justify-center gap-2 rounded-full px-5',
    'btn-text': 'font-sans-semibold text-sm leading-5',
    eyebrow: 'font-sans-semibold text-xs leading-4 tracking-[2.4px] text-glow uppercase',
    title: 'font-sans-semibold text-4xl leading-10 tracking-[-0.9px] text-ink',
  },
};
