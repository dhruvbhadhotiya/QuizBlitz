/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace']
      },
      colors: {
        paper: '#f5f0e5',
        cream: '#fbf7ee',
        ink: {
          DEFAULT: '#1c1915',
          soft: '#544c42',
          muted: '#756b5e',
          line: '#d9cfbe'
        },
        accent: {
          DEFAULT: '#b93a22',
          dark: '#972d18',
          soft: '#f2d7cd'
        },
        stage: {
          DEFAULT: '#16120e',
          raised: '#211b15',
          line: '#3b3128',
          text: '#f4ecdc',
          muted: '#a99c89'
        },
        signal: {
          red: '#b23a2b',
          blue: '#2f5d9e',
          gold: '#8f620e',
          green: '#3f6b47'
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
