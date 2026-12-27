/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Values live in src/index.css so that themes can override them.
      colors: {
        night: 'var(--night)',
        panel: 'var(--panel)',
        raised: 'var(--raised)',
        edge: 'var(--edge)',
        cream: 'var(--cream)',
        mist: 'var(--mist)',
        ink: 'var(--ink)',
        team1: 'var(--team1)',
        team2: 'var(--team2)',
        bronze: 'var(--bronze)',
        silver: 'var(--silver)',
        gold: 'var(--gold)',
      },
      fontFamily: {
        display: ['Unbounded', 'system-ui', 'sans-serif'],
        sans: ['Onest', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
