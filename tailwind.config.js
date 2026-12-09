/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#071310',
        pine: {
          950: '#081712',
          900: '#0C2218',
          800: '#123123',
          700: '#1A4430',
          600: '#25593F',
          500: '#2F6B4C',
        },
        gold: {
          200: '#F7EBC6',
          300: '#F1DFA7',
          400: '#E5C36C',
          500: '#C9A227',
          600: '#A9861C',
        },
        cream: {
          50: '#FBF7EF',
          100: '#F5EDDC',
          200: '#EADFC8',
          300: '#DCCBAB',
        },
        wine: {
          400: '#8E2F43',
          500: '#7A2435',
          600: '#5E1F2A',
          700: '#461620',
        },
      },
      fontFamily: {
        serif: [
          '"Noto Serif SC"',
          '"Source Han Serif SC"',
          '"Songti SC"',
          'STSong',
          'Georgia',
          'serif',
        ],
        sans: [
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      keyframes: {
        sway: {
          '0%, 100%': { transform: 'rotate(-2.6deg)' },
          '50%': { transform: 'rotate(2.6deg)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        },
        glow: {
          '0%, 100%': { opacity: '0.5', transform: 'scale(0.96)' },
          '50%': { opacity: '0.95', transform: 'scale(1.05)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        flyIn: {
          '0%': { opacity: '0', transform: 'translateY(-30px) scale(0.3)' },
          '60%': { opacity: '1', transform: 'translateY(5px) scale(1.1)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.85)', opacity: '0.65' },
          '70%': { transform: 'scale(1.4)', opacity: '0' },
          '100%': { opacity: '0' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        sway: 'sway 6s ease-in-out infinite',
        twinkle: 'twinkle 3.2s ease-in-out infinite',
        glow: 'glow 4.5s ease-in-out infinite',
        rise: 'rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        flyIn: 'flyIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 8s linear infinite',
        pulseRing: 'pulseRing 2.8s ease-out infinite',
        floatSlow: 'floatSlow 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
