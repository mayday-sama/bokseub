import { vars } from 'nativewind';

/**
 * Color tokens, single source of truth.
 *
 * Tailwind classes (bg-surface, text-muted...) read CSS variables, see tailwind.config.js.
 * `vars()` sets those variables on the root view, so switching theme only swaps
 * one object. JavaScript code that needs a raw color (navigation header, icons,
 * animations) reads the same values through `rgb()`.
 */
export const palette = {
  light: {
    background: '250 248 245',
    surface: '255 255 255',
    border: '228 224 218',
    text: '28 25 23',
    muted: '110 104 98',
    primary: '37 99 235',
    'on-primary': '255 255 255',
    again: '220 38 38',
    hard: '217 119 6',
    good: '22 163 74',
    easy: '37 99 235',
  },
  dark: {
    background: '18 17 16',
    surface: '32 30 28',
    border: '55 52 48',
    text: '245 243 240',
    muted: '168 162 155',
    primary: '96 165 250',
    'on-primary': '15 23 42',
    again: '248 113 113',
    hard: '251 191 36',
    good: '74 222 128',
    easy: '96 165 250',
  },
} as const;

export type Scheme = keyof typeof palette;
export type ColorToken = keyof (typeof palette)['light'];

export function rgb(scheme: Scheme, token: ColorToken, alpha = 1): string {
  const [r, g, b] = palette[scheme][token].split(' ');
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function toCssVariables(colors: Record<ColorToken, string>) {
  return vars(
    Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--color-${name}`, value])),
  );
}

export const themeVariables = {
  light: toCssVariables(palette.light),
  dark: toCssVariables(palette.dark),
};
