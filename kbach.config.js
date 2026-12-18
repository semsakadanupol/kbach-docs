// The headings' font, then the reader's own fonts sized to match it (src/styles/fonts.css).
const FRAUNCES =
  '"Fraunces", "Fraunces Fallback", "Fraunces Fallback Android", "Fraunces Fallback Times", "Fraunces Fallback Linux", "Noto Serif Khmer", "Kantumruy Pro", ui-serif, Georgia, serif';

// Colors come from the Kbach logo: the gold of the letter and the
// blue-gray slate behind it.
/** @type {import('@kbach/react').KbachConfig} */
module.exports = {
  darkMode: 'class',
  extend: {
    fontFamily: {
      // Khmer (the /km pages; Geist and Fraunces have no Khmer letters): Kantumruy Pro for
      // text, Noto Serif Khmer for headings (a serif beside Fraunces). src/khmer.css
      // The "… Fallback" ones are the reader's own fonts, sized to match (src/styles/fonts.css).
      sans: '"Geist", "Geist Fallback", "Geist Fallback Android", "Geist Fallback Linux", "Kantumruy Pro", ui-sans-serif, system-ui, sans-serif',
      display: FRAUNCES,
      // the home page's headline: its letters come inside the CSS (src/styles/hero-font.css)
      hero: '"Fraunces Hero", ' + FRAUNCES,
      mono: '"Geist Mono", "Geist Mono Fallback", "Geist Mono Fallback Windows", ui-monospace, SFMono-Regular, Menlo, monospace',
    },
    colors: {
      // Always the same, whatever the mode.
      gold: '#c7a25d',
      bronze: '#8d6938',
      ember: '#e2c27f',
      logo: '#2e393f',
      scrim: '#0d1113', // behind dialogs

      // Page surfaces
      page: { light: '#faf7f0', dark: '#1a2125' },
      panel: { light: '#f4efe4', dark: '#1e272c' },
      card: { light: '#ffffff', dark: '#243036' },
      raised: { light: '#ede6d6', dark: '#2b383f' },
      line: { light: '#e4dccb', dark: '#33424a' },

      // Text
      ink: { light: '#1f272b', dark: '#ece6d8' },
      muted: { light: '#5b676d', dark: '#9aa8ae' },
      // AA (4.5:1) on page, panel and card in both themes; until 2026-12-17 #727c82 / #6f7f86,
      // 3.7–4.3 / 3.3–3.9 (PageSpeed flagged the footer). Not on bg-raised: muted there.
      faint: { light: '#626d73', dark: '#8a999f' },

      // Gold accent: deeper on light pages so text stays readable.
      accent: { light: '#87642f', dark: '#d6b46f' },
      'accent-ink': { light: '#ffffff', dark: '#1a1b1b' },

      // The playground's editor stays dark slate in both modes, like the logo.
      code: { light: '#222b30', dark: '#151b1e' },
      'code-line': { light: '#33414a', dark: '#2a363c' },
      'code-ink': { light: '#e3ded1', dark: '#e3ded1' },

      // Code blocks in the docs follow the page: warm paper in light mode,
      // the dark slate in dark mode.
      snippet: { light: '#fdfbf6', dark: '#151b1e' },
      'snippet-bar': { light: '#f4efe4', dark: '#1b2226' },
      'snippet-ink': { light: '#26303a', dark: '#e3ded1' },
      'snippet-muted': { light: '#76828a', dark: '#7f9198' },
    },
    // The live examples on "Custom animations" (content/animations.md),
    // the same config that page shows.
    keyframes: {
      wiggle: {
        '0%, 100%': { transform: 'rotate(-3deg)' },
        '50%': { transform: 'rotate(3deg)' },
      },
      // The 404 page's robot (components/site/NotFound.tsx, 2026-12-01): it jumps to push the
      // fallen 0 back into "404", almost makes it, wobbles at the top and drops back down.
      // nf-jump moves the robot and the 0 together (the same keyframes, started together).
      'nf-jump': {
        '0%, 100%': { transform: 'translateY(0)' },
        '30%': { transform: 'translateY(-62px)' },
        '38%': { transform: 'translateY(-60px) rotate(-3deg)' },
        '46%': { transform: 'translateY(-62px) rotate(3deg)' },
        '54%': { transform: 'translateY(-60px)' },
        '76%': { transform: 'translateY(0)' },
        '84%': { transform: 'translateY(-5px)' },
      },
      // its shadow on the ground shrinks and fades while it's in the air
      'nf-shadow': {
        '0%, 76%, 100%': { transform: 'scaleX(1)', opacity: '0.35' },
        '30%, 54%': { transform: 'scaleX(0.55)', opacity: '0.15' },
      },
      // a sweat drop flies off at the top of the jump
      'nf-sweat': {
        '0%, 28%': { opacity: '0', transform: 'translate(0, 0)' },
        '40%': { opacity: '1', transform: 'translate(4px, -4px)' },
        '62%, 100%': { opacity: '0', transform: 'translate(14px, 8px)' },
      },
      // the dashed outline where the 0 belongs
      'nf-slot': {
        '0%, 100%': { opacity: '0.3' },
        '50%': { opacity: '0.75' },
      },
      // the robot blinks
      'nf-blink': {
        '0%, 90%, 100%': { transform: 'scaleY(1)' },
        '94%': { transform: 'scaleY(0.1)' },
      },
      // clicked: the 0 is in, and the robot keeps celebrating: two hops for joy, a breath, again,
      // while stars keep popping
      'nf-hop': {
        '0%, 32%, 64%, 100%': { transform: 'translateY(0)' },
        '16%': { transform: 'translateY(-18px) rotate(-4deg)' },
        '48%': { transform: 'translateY(-11px) rotate(4deg)' },
      },
      // its shadow, with the hops
      'nf-hop-shadow': {
        '0%, 32%, 64%, 100%': { transform: 'scaleX(1)', opacity: '0.35' },
        '16%': { transform: 'scaleX(0.75)', opacity: '0.2' },
        '48%': { transform: 'scaleX(0.85)', opacity: '0.25' },
      },
      'nf-pop': {
        '0%': { opacity: '0', transform: 'scale(0.2) rotate(0deg)' },
        '35%': { opacity: '1', transform: 'scale(1.2) rotate(25deg)' },
        '100%': { opacity: '0', transform: 'scale(0.8) rotate(60deg)' },
      },
      // The home page's closing arrow: it keeps nudging right while its link is hovered.
      nudge: {
        '0%, 100%': { transform: 'translateX(0)' },
        '50%': { transform: 'translateX(10px)' },
      },
    },
    animation: {
      wiggle: 'wiggle 1s ease-in-out infinite',
      'spin-slow': 'spin 3s linear infinite',
      'nf-jump': 'nf-jump 2.6s ease-in-out infinite',
      'nf-shadow': 'nf-shadow 2.6s ease-in-out infinite',
      'nf-sweat': 'nf-sweat 2.6s ease-out infinite',
      'nf-slot': 'nf-slot 1.6s ease-in-out infinite',
      'nf-blink': 'nf-blink 3.4s ease-in-out infinite',
      'nf-hop': 'nf-hop 1.4s ease-out infinite',
      'nf-hop-shadow': 'nf-hop-shadow 1.4s ease-out infinite',
      'nf-pop': 'nf-pop 1.4s ease-out infinite both',
      nudge: 'nudge 1s ease-in-out infinite',
    },
  },
};
