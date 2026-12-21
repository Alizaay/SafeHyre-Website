/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Manrope"', '"IBM Plex Sans"', "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "sans-serif"],
        display: ['"Manrope"', '"Outfit"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      colors: {
        brand: {
          DEFAULT: "#0AA5A0",
          hover: "#088F8B",
          light: "#EAF8F7",
          border: "#B5E6E3",
        },
        navy: "#0B1F35",
      },
    },
  },
  plugins: [],
};
