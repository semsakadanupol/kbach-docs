/** @type {import('@kbach/react').KbachConfig} */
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
    fontFamily: { sans: 'Inter, system-ui, sans-serif' },
  },
  // pointer-coarse: is a finger (a phone, a tablet): there a button is at least 44px tall
  compose: {
    pill: 'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold',
    'tool-btn':
      'inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted transition hover:(bg-ink/5 text-ink) pointer-coarse:h-11',
  },
};
