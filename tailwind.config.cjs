/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          25: '#f0fffe',
          50: '#e6fffc',
          100: '#ccfff9',
          200: '#99fff3',
          300: '#66ffed',
          400: '#33ffe7',
          500: '#22c1b6',
          600: '#00b7a6',
          700: '#0b6c64',
          800: '#094d47',
          900: '#062e2a',
        }
      }
    },
  },
  plugins: [],
}
