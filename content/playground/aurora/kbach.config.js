/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
  // the preview's moon button puts .dark on <html>
  darkMode: 'class',
  extend: {
    colors: {
      // each has a light and a dark value: the page needs no dark: class for them
      canvas: { light: '#fbfaff', dark: '#07060d' },
      panel: { light: '#ffffff', dark: '#120f1f' },
      ink: { light: 'mauve-12', dark: '#f5f2ff' },
      soft: { light: 'mauve-8', dark: 'mauve-5' },
      edge: { light: 'mauve-3', dark: '#2a2440' },
      glow: { light: 'violet-6', dark: 'violet-4' },
    },
    fontFamily: {
      display: '"Instrument Serif", Georgia, serif',
      sans: '"Inter", system-ui, sans-serif',
    },
    // each name in animation is a class (animate-drift) and brings its @keyframes along
    keyframes: {
      drift: {
        '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
        '50%': { transform: 'translate(6%, -8%) scale(1.2)' },
      },
      caret: { '50%': { opacity: 0 } },
      marquee: { to: { transform: 'translateX(-50%)' } },
    },
    animation: {
      drift: 'drift 16s ease-in-out infinite',
      'drift-slow': 'drift 24s ease-in-out infinite reverse',
      caret: 'caret 1s steps(1) infinite',
      marquee: 'marquee 38s linear infinite',
    },
  },
  // a name for a set of classes, used like one class (Kbach's answer to @apply)
  // pointer-coarse: is a finger (a phone, a tablet): there a button is at least 44px tall, and tap
  // grows a small link's hit area past its edges without moving anything (an ::after)
  compose: {
    tap: 'relative after:absolute after:-inset-3',
    glass: 'border border-edge bg-panel/70 backdrop-blur-xl',
    'btn-primary': [
      'inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-canvas pointer-coarse:min-h-11',
      'transition hover:(-translate-y-0.5 shadow-lg shadow-glow/30) active:scale-95',
    ],
    'btn-ghost': [
      'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-ink pointer-coarse:min-h-11',
      'transition hover:bg-ink/5 active:scale-95',
    ],
    eyebrow: 'text-xs font-semibold tracking-[0.2em] text-glow uppercase',
  },
};
