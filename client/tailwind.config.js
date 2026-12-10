/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        creme: '#EEE4DA',
        sand: '#DBC4AC',
        dusty: '#C9A4A5',
        burgundy: '#6D0E13',
        ink: '#2B1A1A',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 24px -6px rgba(43, 26, 26, 0.08)',
      },
    },
  },
  plugins: [],
};
