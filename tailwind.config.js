import typography from '@tailwindcss/typography';
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { navy: { DEFAULT: '#0b2a55', 700: '#123a73', 900: '#071b3a' }, ink: '#1c1f26', paper: '#faf9f6', rule: '#dcd8cf', accent: '#c1121f', gold: '#c9a24a' },
      fontFamily: { serif: ['"Source Serif 4"', '"Noto Serif Devanagari"', 'Georgia', 'serif'], head: ['"Playfair Display"', '"Noto Serif Devanagari"', 'Georgia', 'serif'], sans: ['Inter', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'] },
  keyframes: { shimmer: { '0%': { backgroundPosition: '0% 50%' }, '100%': { backgroundPosition: '200% 50%' } }, float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } } },
      animation: { shimmer: 'shimmer 8s linear infinite', float: 'float 4s ease-in-out infinite' },
    },
  },
  plugins: [typography],
};
