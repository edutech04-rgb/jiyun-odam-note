import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        sky: {
          50: '#f0faff',
          100: '#dff3ff',
          200: '#b9e4ff',
          300: '#8cd3ff',
          400: '#5cbeff',
          500: '#33a8ff',
          600: '#1c8be0',
          700: '#136bb0',
          800: '#0d4d80',
          900: '#073052',
        },
        chick: {
          yellow: '#ffe066',
          deep: '#ffb703',
          beak: '#ff9100',
          cheek: '#ffb3c6',
        },
      },
      fontFamily: {
        cute: ['"Gaegu"', '"Gowun Dodum"', '"Comic Sans MS"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cloud: '0 8px 24px rgba(51, 168, 255, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
