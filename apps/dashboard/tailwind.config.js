/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        neri: {
          bg0: '#07111A',
          bg1: '#08141F',
          bg2: '#0B1823',
          teal: '#00D2C6',
          'teal-soft': '#1FE3D8',
          orange: '#F06423',
          'orange-soft': '#FF8146',
          silver: '#E8EDF2',
          mute: '#93A4B4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'grad-teal': 'linear-gradient(135deg, #00D2C6 0%, #1FE3D8 100%)',
        'grad-orange': 'linear-gradient(135deg, #F06423 0%, #FF8146 100%)',
        'grad-hero': 'radial-gradient(ellipse at 50% 0%, rgba(0,210,198,0.18) 0%, rgba(0,210,198,0) 55%), linear-gradient(180deg, #07111A 0%, #08141F 60%, #0B1823 100%)',
      },
      boxShadow: {
        'glow-teal': '0 0 40px rgba(0,210,198,0.35), 0 0 80px rgba(0,210,198,0.15)',
        'glow-orange': '0 8px 32px rgba(240,100,35,0.4)',
        card: '0 20px 60px -20px rgba(0,0,0,0.6)',
      },
      animation: {
        'neri-float': 'neri-float 6s ease-in-out infinite',
        'neri-orb': 'neri-orb-pulse 4s ease-in-out infinite',
        'rotate-slow': 'neri-rotate 40s linear infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-ring': 'pulseRing 2s ease-out infinite',
      },
      keyframes: {
        'neri-float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'neri-orb-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.04)', opacity: '0.92' },
        },
        'neri-rotate': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(2)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}
