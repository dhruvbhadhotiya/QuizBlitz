/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace']
      },
      colors: {
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        cream: 'rgb(var(--color-cream) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--color-ink) / <alpha-value>)',
          soft: 'rgb(var(--color-ink-soft) / <alpha-value>)',
          muted: 'rgb(var(--color-ink-muted) / <alpha-value>)',
          line: 'rgb(var(--color-ink-line) / <alpha-value>)'
        },
        accent: {
          DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)',
          dark: 'rgb(var(--color-accent-dark) / <alpha-value>)',
          soft: 'rgb(var(--color-accent-soft) / <alpha-value>)',
          ink: 'rgb(var(--color-accent-ink) / <alpha-value>)'
        },
        onaccent: 'rgb(var(--color-onaccent) / <alpha-value>)',
        danger: {
          DEFAULT: 'rgb(var(--color-danger) / <alpha-value>)',
          dark: 'rgb(var(--color-danger-dark) / <alpha-value>)'
        },
        success: {
          DEFAULT: 'rgb(var(--color-success) / <alpha-value>)',
          dark: 'rgb(var(--color-success-dark) / <alpha-value>)'
        },
        signal: {
          red: 'rgb(var(--color-signal-red) / <alpha-value>)',
          blue: 'rgb(var(--color-signal-blue) / <alpha-value>)',
          gold: 'rgb(var(--color-signal-gold) / <alpha-value>)',
          green: 'rgb(var(--color-signal-green) / <alpha-value>)'
        },
        stage: {
          DEFAULT: '#16120e',
          raised: '#211b15',
          line: '#3b3128',
          text: '#f4ecdc',
          muted: '#a99c89'
        }
      },
      borderRadius: {
        control: '9px',
        card: '14px',
        panel: '18px'
      },
      boxShadow: {
        sheet: '0 1px 2px rgba(28, 25, 21, 0.05), 0 18px 40px rgba(28, 25, 21, 0.08)',
        tile: 'inset 0 2px 0 rgba(255, 255, 255, 0.14), 0 4px 0 rgba(0, 0, 0, 0.32)'
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        stamp: {
          from: { opacity: '0', transform: 'scale(0.7) rotate(-6deg)' },
          to: { opacity: '1', transform: 'scale(1) rotate(0)' }
        }
      },
      animation: {
        rise: 'rise 300ms cubic-bezier(0.22, 1, 0.36, 1) both',
        stamp: 'stamp 300ms cubic-bezier(0.22, 1, 0.36, 1) both'
      }
    }
  },
  plugins: []
};
