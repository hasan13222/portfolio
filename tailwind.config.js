/** @type {import('tailwindcss').Config} */

// "Sage" soft UI. Every value points at a CSS variable in src/app/globals.css, where the light
// tokens and their dark twins live. Change a colour or shadow there to restyle the whole site.
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        surface: "var(--color-surface)", // the page AND every element: one moulded material
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        hint: "var(--color-hint)", // placeholders
        well: "var(--color-well)", // inputs
        plate: "var(--color-plate)", // behind tech logos
        accent: {
          DEFAULT: "var(--color-accent)", // fills, with white text
          hover: "var(--color-accent-hover)",
          ink: "var(--color-accent-ink)", // accent-coloured text (passes AA on the surface)
        },
        success: "var(--color-success)",
        danger: "var(--color-danger)",
      },
      boxShadow: {
        "raised-lg": "var(--shadow-raised-lg)",
        raised: "var(--shadow-raised)",
        inset: "var(--shadow-inset)",
        pressed: "var(--shadow-pressed)", // a clay control while hovered
        "pressed-deep": "var(--shadow-pressed-deep)", // a clay control while clicked
        "inset-sm": "var(--shadow-inset-sm)", // small chips
        field: "var(--shadow-field)", // inputs
        dialog: "var(--shadow-dialog)",
        "raised-accent": "var(--shadow-raised-accent)",
        "pressed-accent": "var(--shadow-pressed-accent)",
      },
      borderRadius: {
        bar: "20px",
        tile: "16px",
        well: "14px",
        card: "34px",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      transitionDuration: {
        DEFAULT: "200ms",
      },
    },
  },
  plugins: [],
};
