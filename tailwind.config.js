/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'media',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // All driven by CSS variables set from src/config/cafe.config.ts
        primary: 'rgb(var(--c-primary) / <alpha-value>)',
        'on-primary': 'rgb(var(--c-on-primary) / <alpha-value>)',
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        'on-accent': 'rgb(var(--c-on-accent) / <alpha-value>)',
        surface: 'rgb(var(--c-bg) / <alpha-value>)',
        card: 'rgb(var(--c-card) / <alpha-value>)',
        ink: 'rgb(var(--c-text) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        veg: '#1a8f3c',
        nonveg: '#c0392b',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px -12px rgb(0 0 0 / 0.18)',
        lift: '0 2px 4px rgb(0 0 0 / 0.06), 0 18px 40px -18px rgb(0 0 0 / 0.30)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.86)' },
          '70%': { opacity: '1', transform: 'scale(1.04)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'count-pulse': {
          '0%': { opacity: '0', transform: 'scale(0.5)' },
          '35%': { opacity: '1', transform: 'scale(1)' },
          '100%': { opacity: '0.15', transform: 'scale(1.5)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'arrival-out': {
          from: { opacity: '1', transform: 'scale(1)' },
          to: { opacity: '0', transform: 'scale(1.06)' },
        },
        rise: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.32s cubic-bezier(0.22,1,0.36,1) both',
        'pop-in': 'pop-in 0.38s cubic-bezier(0.22,1,0.36,1) both',
        'slide-in': 'slide-in 0.26s cubic-bezier(0.22,1,0.36,1) both',
        'count-pulse': 'count-pulse 1s ease-out both',
        'arrival-out': 'arrival-out 0.5s cubic-bezier(0.4,0,1,1) both',
        'rise-1': 'rise 0.5s cubic-bezier(0.22,1,0.36,1) 0.05s both',
        'rise-2': 'rise 0.5s cubic-bezier(0.22,1,0.36,1) 0.18s both',
        'rise-3': 'rise 0.5s cubic-bezier(0.22,1,0.36,1) 0.31s both',
        'rise-4': 'rise 0.5s cubic-bezier(0.22,1,0.36,1) 0.44s both',
      },
    },
  },
  plugins: [],
}
