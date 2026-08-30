/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        bubble: ['"Fredoka One"', '"Nunito"', 'cursive', 'sans-serif'],
        kids: ['"Nunito"', 'sans-serif'],
        admin: ['"Inter"', 'sans-serif'],
      },
      colors: {
        game: {
          purple: '#6C3DFF',
          blue: '#1E88E5',
          teal: '#00BFA5',
          pink: '#FF4081',
          yellow: '#FFD700',
          orange: '#FF6D00',
          green: '#00C853',
          red: '#FF3333',
          bg: '#1A0B2E',
        }
      },
      animation: {
        'float-slow': 'float 4s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'bounce-gentle': 'bounceGentle 1.5s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(3deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.08)' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
}
