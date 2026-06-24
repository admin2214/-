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
        flower: {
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
        // warm 作为 flower 的别名，保持现有代码兼容
        warm: {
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
        'shake': 'shake 0.5s ease-in-out',
        'gentle-shake': 'gentleShake 0.6s ease-in-out',
        'float': 'float 3s ease-in-out infinite',
        'sparkle': 'sparkle 0.6s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'warm-pulse': 'warmPulse 1.5s ease-in-out infinite',
        'petal-drift': 'petalDrift 4s ease-in-out infinite',
        'soft-glow': 'softGlow 2s ease-in-out infinite',
      },
      keyframes: {
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-8px)' },
          '40%': { transform: 'translateX(8px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        gentleShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '15%': { transform: 'translateX(-4px)' },
          '30%': { transform: 'translateX(4px)' },
          '45%': { transform: 'translateX(-3px)' },
          '60%': { transform: 'translateX(3px)' },
          '75%': { transform: 'translateX(-1px)' },
          '90%': { transform: 'translateX(1px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        sparkle: {
          '0%': { transform: 'scale(0) rotate(0deg)', opacity: '0' },
          '50%': { transform: 'scale(1.2) rotate(180deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(360deg)', opacity: '0.8' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        warmPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(244, 63, 94, 0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(244, 63, 94, 0)' },
        },
        petalDrift: {
          '0%': { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: '0.8' },
          '50%': { transform: 'translateY(-10px) translateX(4px) rotate(15deg)', opacity: '1' },
          '100%': { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: '0.8' },
        },
        softGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(244, 63, 94, 0.2)' },
          '50%': { boxShadow: '0 0 20px rgba(244, 63, 94, 0.45)' },
        },
      },
    },
  },
  plugins: [typography, daisyui],
  daisyui: {
    themes: [
      {
        flower: {
          // 主色调：温暖玫瑰红
          'primary': '#f43f5e',
          'primary-content': '#ffffff',
          // 辅助色：暖金黄
          'secondary': '#fbbf24',
          'secondary-content': '#1f2937',
          // 强调色：粉红
          'accent': '#ec4899',
          'accent-content': '#ffffff',
          // 中性色
          'neutral': '#3d4451',
          'neutral-content': '#ffffff',
          // 背景层级 — 暖粉白底
          'base-100': '#fffbfb',
          'base-200': '#fff0f0',
          'base-300': '#ffe0e0',
          'base-content': '#1f2937',
          // 功能色
          'info': '#3b82f6',
          'info-content': '#ffffff',
          'success': '#22c55e',
          'success-content': '#ffffff',
          'warning': '#f59e0b',
          'warning-content': '#1f2937',
          'error': '#ef4444',
          'error-content': '#ffffff',
          // 圆角
          '--rounded-box': '1rem',
          '--rounded-btn': '0.5rem',
          '--rounded-badge': '1.9rem',
          // 动画
          '--animation-btn': '0.25s',
          '--animation-input': '0.2s',
          '--btn-focus-scale': '0.95',
          '--tab-radius': '0.5rem',
        },
      },
    ],
  },
} satisfies Config
