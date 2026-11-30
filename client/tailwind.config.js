/** @type {import('tailwindcss').Config} */
// Colours are CSS variables from src/styles.scss (see DESIGN.md).
const v = n => `rgb(var(--${n}) / <alpha-value>)`;
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'), surface: v('surface'), raised: v('raised'), line: v('line'),
        ink: { DEFAULT: v('ink'), muted: v('ink-muted'), faint: v('ink-faint') },
        accent: { DEFAULT: v('accent'), hover: v('accent-hover'), ink: v('accent-ink') },
        up: v('up'), down: v('down'), mark: v('mark'),
      },
      fontFamily: {
        sans: ['"Public Sans Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Public Sans Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: { '2xs': ['12px', '16px'] },
      borderRadius: { card: '8px' },
      maxWidth: { page: '1360px' },
    },
  },
  plugins: [],
};
