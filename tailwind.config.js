/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pizza: {
          red: '#C41E3A',
          darkRed: '#8B0000',
          orange: '#E87040',
          cream: '#FFF8E7',
          gold: '#DAA520',
          green: '#2D5016',
          brown: '#3E2723',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
