/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        board: '#1D4ED8',
        'board-dark': '#1E3A8A',
        p1: '#EF4444',
        p2: '#FACC15',
      },
    },
  },
  plugins: [],
};
