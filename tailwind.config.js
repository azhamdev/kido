/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        rounded: [
          'ui-rounded',
          'SF Pro Rounded',
          'Segoe UI',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        kido: {
          ink: '#24324A',
          sky: '#BDEBFF',
          cloud: '#F4FBFF',
          sun: '#FFD166',
          grass: '#7BD389',
          leaf: '#3FA96B',
          water: '#5BC0EB',
          berry: '#FF6B9A',
          grape: '#9B7BFF',
          coral: '#FF8A5B',
        },
      },
      boxShadow: {
        block: '0 6px 0 rgba(36, 50, 74, 0.18)',
        card: '0 18px 50px rgba(36, 50, 74, 0.14)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        wiggle: 'wiggle 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
