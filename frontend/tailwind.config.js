/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Anek Latin Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(15 23 42 / 0.05)',
      },
      keyframes: {
        arrive: {
          '0%, 40%': { backgroundColor: '#e0e7ff' },
          '100%': { backgroundColor: 'transparent' },
        },
      },
      animation: {
        arrive: 'arrive 2.4s ease-out',
      },
    },
  },
  plugins: [],
}
