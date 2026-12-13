/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: { 950: "#101828", 900: "#18243b" },
        coral: { 200: "#ffb9a6", 300: "#ff9f87", 400: "#f47d68" },
        teal: { 700: "#087f78", 800: "#08645f" },
      },
    },
  },
  plugins: [],
}

