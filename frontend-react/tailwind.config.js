/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#fffdf8',
        ink: '#1c1a16',
        navy: '#1f3a5f',
        brick: '#a63d2f',
        moss: '#4a6b3a',
        cream: '#f3efe4',
        rule: '#1c1a16',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        stamp: '0 2px 0 rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
};