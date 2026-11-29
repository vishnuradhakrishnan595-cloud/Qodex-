/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0B1120',
          secondary: '#111827',
          card: '#172033'
        },
        accent: {
          primary: '#6366F1',
          secondary: '#8B5CF6'
        },
        status: {
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444'
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8'
        },
        border: {
          DEFAULT: '#273449'
        }
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem'
      }
    }
  },
  plugins: []
}
