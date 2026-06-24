/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Bright product-green accent — constant across both themes.
        brand: {
          50: "#e9fbf0",
          100: "#c9f6da",
          200: "#93ecb9",
          400: "#3ddc84",
          500: "#21c063",
          600: "#16a34a",
          700: "#15803d",
          // Text/icon colour that sits on top of the green accent.
          ink: "#04210f",
        },
        // Surface scale — driven by CSS variables so a single root class
        // (.light on <html>) repaints the whole app. Dark is the default.
        night: {
          950: "var(--surface)",
          900: "var(--panel-2)",
          850: "var(--panel)",
          800: "var(--elevate)",
          700: "var(--elevate-2)",
          border: "var(--line)",
        },
        // Semantic, theme-aware text colours.
        content: "var(--content)",
        muted: "var(--muted)",
        faint: "var(--faint)",
        accent: "var(--accent)",
        warn: "var(--warn)",
        danger: "var(--danger)",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.25)",
        glow: "0 0 0 1px rgba(33,192,99,0.4)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
    },
  },
  plugins: [],
};
