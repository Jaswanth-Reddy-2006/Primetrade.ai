/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-canvas)',
        surface: 'var(--color-surface)',
        cobalt: 'var(--color-primary)',
        cyanAccent: 'var(--color-accent)',
        steel: 'var(--color-border)',
        emeraldSuccess: 'var(--color-success)',
        crimsonError: 'var(--color-error)',
        lavenderBg: 'var(--color-lavender-bg)',
        muted: 'var(--color-muted)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        smooth: '0 4px 6px -1px rgba(75, 0, 130, 0.05), 0 2px 4px -1px rgba(75, 0, 130, 0.03)',
        smoothLg: '0 10px 15px -3px rgba(75, 0, 130, 0.07), 0 4px 6px -2px rgba(75, 0, 130, 0.04)',
        smoothPurple: '0 8px 30px rgba(75, 0, 130, 0.08)',
      }
    },
  },
  plugins: [],
}
