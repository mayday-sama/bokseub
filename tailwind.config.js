/**
 * Design tokens. Colors point to CSS variables defined in src/global.css,
 * so one class name (bg-surface, text-muted...) works in light and dark mode.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--color-background) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        text: 'rgb(var(--color-text) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        'on-primary': 'rgb(var(--color-on-primary) / <alpha-value>)',
        again: 'rgb(var(--color-again) / <alpha-value>)',
        hard: 'rgb(var(--color-hard) / <alpha-value>)',
        good: 'rgb(var(--color-good) / <alpha-value>)',
        easy: 'rgb(var(--color-easy) / <alpha-value>)',
      },
      borderRadius: { card: '20px' },
    },
  },
  plugins: [],
};
