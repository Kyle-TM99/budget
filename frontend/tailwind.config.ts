import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9eaff',
          200: '#b6d6ff',
          300: '#85b8ff',
          400: '#5191ff',
          500: '#2f6df3',
          600: '#1f53d4',
          700: '#1c44ab',
          800: '#1c3b88',
          900: '#1c356d',
        },
        income: '#16a34a',
        expense: '#dc2626',
      },
      fontFamily: {
        sans: [
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
