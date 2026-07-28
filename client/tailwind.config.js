/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg0: '#05070d',
        bg1: '#0a0f1a',
        bg2: '#10182b',
        accent: {
          cyan: '#4fd8ff',
          violet: '#9b7cff',
          pink: '#ff7ce0',
          amber: '#ffc14f',
          green: '#4ade80',
          red: '#ff6b6b',
        },
        ink: {
          0: '#f2f5fb',
          1: '#c3cbdb',
          2: '#8993ab',
        },
      },
      fontFamily: {
        display: ['Sora', 'Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        sm: '10px',
        md: '18px',
        lg: '28px',
      },
      backdropBlur: {
        glass: '20px',
      },
      boxShadow: {
        glass: '0 1px 0 rgba(255,255,255,0.08) inset, 0 8px 32px rgba(0,0,0,0.35)',
        'glass-hover': '0 1px 0 rgba(255,255,255,0.12) inset, 0 20px 50px rgba(0,0,0,0.5)',
      },
      keyframes: {
        blob1: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(60px,80px) scale(1.12)' },
          '66%': { transform: 'translate(-40px,40px) scale(0.92)' },
        },
        blob2: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(-70px,50px) scale(0.9)' },
          '66%': { transform: 'translate(30px,-60px) scale(1.15)' },
        },
        blob3: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '50%': { transform: 'translate(50px,-70px) scale(1.1)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'page-in': {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.995)', filter: 'blur(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)', filter: 'blur(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0 50%' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        blob1: 'blob1 22s ease-in-out infinite',
        blob2: 'blob2 26s ease-in-out infinite',
        blob3: 'blob3 30s ease-in-out infinite',
        'page-in': 'page-in 0.5s cubic-bezier(0.16,1,0.3,1)',
        shimmer: 'shimmer 1.4s ease infinite',
        'toast-in': 'toast-in 0.35s ease',
      },
    },
  },
  plugins: [],
};
