/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F8FA',
        ink: '#172033',
        muted: '#687386',
        line: '#E5E8EF',
        accent: { DEFAULT: '#3157A4', dark: '#274787' },
        success: { DEFAULT: '#16845B', dark: '#116A49' },
        warning: '#C58A24',
        danger: '#C74747',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        arrive: {
          '0%, 40%': { backgroundColor: 'rgb(49 87 164 / 0.14)' },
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
