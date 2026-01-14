/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Deep, premium palette for 3D-printing / anime aesthetic
        background: '#020617',
        surface: '#020617',
        primary: {
          50: '#fff1f2',
          100: '#ffe4e6',
          500: '#e11d48',
          600: '#be123c',
          700: '#9f1239',
        },
        accent: {
          400: '#22c55e',
          500: '#16a34a',
        },
      },
      fontFamily: {
        sans: ['system-ui', 'SF Pro Text', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['system-ui', 'ui-rounded', 'sans-serif'],
      },
      boxShadow: {
        'soft-xl': '0 22px 45px rgba(15, 23, 42, 0.7)',
      },
      borderRadius: {
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};
