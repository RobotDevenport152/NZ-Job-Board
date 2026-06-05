import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e6f7f6',
          100: '#b3e8e5',
          200: '#80d9d3',
          300: '#4dcac2',
          400: '#26bfb6',
          500: '#00b5a8',
          600: '#009580',
          700: '#007a68',
          800: '#005f50',
          900: '#004438',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
