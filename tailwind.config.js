/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sci: ['Orbitron', 'sans-serif'],
        jp: ['"Noto Sans JP"', 'sans-serif'],
        sans: ['Inter', 'sans-serif']
      },
      colors: {
        space: {
          950: '#070B19',
          900: '#0F172A',
          800: '#1E293B'
        },
        neon: {
          cyan: '#00F0FF',
          purple: '#8B5CF6',
          pink: '#FF2A5F',
          green: '#10B981',
          amber: '#F59E0B'
        }
      }
    }
  },
  plugins: []
};
