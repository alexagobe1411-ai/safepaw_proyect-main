/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        'fan-spin': {
          to: { transform: 'rotate(360deg)' },
        },
        'flame-alert': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(244,63,94,0)', borderColor: 'rgba(244,63,94,0.3)' },
          '50%': { boxShadow: '0 0 48px 6px rgba(244,63,94,0.55)', borderColor: 'rgba(244,63,94,0.95)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-12deg)' },
          '50%': { transform: 'rotate(12deg)' },
        },
      },
      animation: {
        'fan-spin': 'fan-spin 0.6s linear infinite',
        'flame-alert': 'flame-alert 1s ease-in-out infinite',
        wiggle: 'wiggle 0.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
