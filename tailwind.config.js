/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0B1C2C',
          light: '#142A40',
          dark: '#06111A'
        },
        teal: {
          DEFAULT: '#0ABFBC',
          hover: '#09A5A3'
        },
        status: {
          red: '#E84040',
          amber: '#F5A623',
          green: '#2ECC71'
        }
      },
      boxShadow: {
        'clinical': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
      }
    }
  },
  plugins: [],
}
