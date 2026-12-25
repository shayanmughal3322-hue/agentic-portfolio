/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B1F3A',
          deep: '#071426',
          soft: '#102A4C',
        },
        royal: {
          DEFAULT: '#173B63',
          light: '#1E4D80',
        },
        cyan: {
          brand: '#22D3EE',
          glow: '#06B6D4',
        },
        violet: {
          soft: '#A78BFA',
        },
        cloud: '#F8FAFC',
        ink: '#111827',
        gold: '#D6A85A',
      },
      fontFamily: {
        sans: ['Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'Montserrat', 'serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #0B1F3A 0%, #173B63 55%, #22D3EE 100%)',
        'brand-accent': 'linear-gradient(135deg, #173B63 0%, #22D3EE 100%)',
        'hero-radial':
          'radial-gradient(ellipse 80% 60% at 70% 25%, rgba(34, 211, 238, 0.14), transparent 60%), radial-gradient(ellipse 60% 50% at 20% 80%, rgba(167, 139, 250, 0.08), transparent 60%)',
      },
      boxShadow: {
        'cyan-soft': '0 0 28px -8px rgba(34, 211, 238, 0.35)',
        'card-dark': '0 10px 30px -15px rgba(2, 6, 23, 0.7)',
        'card-light': '0 10px 30px -18px rgba(11, 31, 58, 0.16)',
      },
    },
  },
  plugins: [],
};
