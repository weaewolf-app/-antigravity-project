/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Shippori Mincho"', '"Outfit"', 'sans-serif'],
      },
      colors: {
        misty: {
          dark: '#0f172a',
          card: 'rgba(30, 41, 59, 0.9)',
          bubble: 'rgba(30, 41, 59, 0.9)',
          accent: '#3b82f6',
        }
      }
    },
  },
  plugins: [],
}
