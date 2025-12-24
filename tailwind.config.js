/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      colors: {
        board: {
          light: '#f0d9b5',
          dark: '#b58863',
          highlight: '#829769',
          selected: '#baca44',
        },
        wood: {
          50: '#faf6f1',
          100: '#f0e6d9',
          200: '#e0cdb3',
          300: '#cdb08a',
          400: '#ba9366',
          500: '#a47d4f',
          600: '#8a6642',
          700: '#6f5038',
          800: '#5c4232',
          900: '#4d382c',
        }
      },
      animation: {
        'piece-move': 'pieceMove 0.2s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        pieceMove: {
          '0%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(186, 147, 102, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(186, 147, 102, 0.6)' },
        },
      },
    },
  },
  plugins: [],
}

