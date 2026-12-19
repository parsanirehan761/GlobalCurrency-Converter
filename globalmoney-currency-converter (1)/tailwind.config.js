/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'sans-serif'],
      },
      colors: {
        // Theme tokens come from CSS variables (see index.css) so both
        // themes share the same utility classes.
        bg: 'rgb(var(--bg) / <alpha-value>)',
        bg2: 'rgb(var(--bg2) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        elevated: 'rgb(var(--elevated) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        mute: 'rgb(var(--mute) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        accent2: 'rgb(var(--accent2) / <alpha-value>)',
        onaccent: 'rgb(var(--on-accent) / <alpha-value>)',
        success: '#16834A',
        danger: '#D64545',
        warn: '#C98A1F',
      },
      boxShadow: {
        // Soft, natural elevation — a Wise-style card shadow, not a colored glow.
        soft: '0 2px 8px rgb(var(--shadow) / 0.06), 0 24px 48px -24px rgb(var(--shadow) / 0.28)',
        glow: '0 10px 24px -10px rgb(var(--accent) / 0.6)',
      },
      keyframes: {
        float1: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(40px,30px,0) scale(1.1)' },
        },
        float2: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(-50px,-30px,0) scale(1.15)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        float1: 'float1 18s ease-in-out infinite',
        float2: 'float2 22s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
