import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const colors = require('tailwindcss/colors')

/** @type {import('tailwindcss').Config} */
export default {
  content: [],
  theme: {
    extend: {
      colors: {
        // Semantic aliases for the palette used across the site.
        // Existing slate/sky/neutral classes continue to work unchanged.
        brand: colors.sky, // accent / interactive (buttons, links, highlights)
        surface: colors.slate, // backgrounds, borders, UI chrome
        muted: colors.neutral, // subdued / secondary text
      },
    },
  },
  plugins: [],
}
