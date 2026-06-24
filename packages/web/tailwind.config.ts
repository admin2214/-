import type { Config } from 'tailwindcss'
import daisyui from 'daisyui'
import typography from '@tailwindcss/typography'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Noto Serif SC"', '"Source Han Serif SC"', '"STSong"', 'serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Consolas"', 'monospace'],
      },
      colors: {
        warm: {
          // 新版语义色调（UI 优化方案）
          peach: '#FFD8C9',
          sunlight: '#FFDA94',
          pink: '#FCA2A4',
          orange: '#FDA16B',
          // 兼容旧版数字色调
          50: '#fff5f5',
          100: '#ffe0e0',
          200: '#ffc2c2',
          300: '#ff9f9f',
          400: '#ff6b6b',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
        },
      },
      animation: {
        'bounce-in': 'bounceIn 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'gentle-shake': 'gentleShake 0.6s ease-in-out',
        'float': 'float 3s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'warm-glow': 'warmGlow 2s ease-in-out infinite',
      },
      keyframes: {
        bounceIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '50%': { transform: 'scale(1.02)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        gentleShake: {
          '0%, 100%': { transform: 'translateX(0) rotate(0)' },
          '20%': { transform: 'translateX(-3px) rotate(-1deg)' },
          '40%': { transform: 'translateX(3px) rotate(1deg)' },
          '60%': { transform: 'translateX(-2px) rotate(-0.5deg)' },
          '80%': { transform: 'translateX(2px) rotate(0.5deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        warmGlow: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(253, 161, 107, 0.2)' },
          '50%': { boxShadow: '0 0 25px rgba(253, 161, 107, 0.5)' },
        },
      },
    },
  },
  plugins: [typography, daisyui],
  daisyui: {
    themes: [
      {
        flower: {
          'primary': '#FDA16B',
          'primary-content': '#ffffff',
          'secondary': '#FFDA94',
          'secondary-content': '#5A4A42',
          'accent': '#FCA2A4',
          'accent-content': '#ffffff',
          'neutral': '#8A7B74',
          'neutral-content': '#ffffff',
          'base-100': '#FFFCFA',
          'base-200': '#FFD8C9',
          'base-300': '#FFDA94',
          'base-content': '#5A4A42',
          'info': '#FFDA94',
          'success': '#FDA16B',
          'warning': '#FFDA94',
          'error': '#FCA2A4',
          '--rounded-box': '1.5rem',
          '--rounded-btn': '0.75rem',
          '--rounded-badge': '1.9rem',
          '--animation-btn': '0.3s',
          '--animation-input': '0.3s',
          '--btn-focus-scale': '0.97',
        },
      },
    ],
  },
} satisfies Config
