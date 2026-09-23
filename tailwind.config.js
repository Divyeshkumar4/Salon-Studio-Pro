/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#faf0d3',
          100: '#f1deac',
          200: '#f1deac',
          300: '#e9c87e',
          400: '#ddb85c',
          500: '#d4a853',
          600: '#b78a2e',
          700: '#8a6722',
          800: '#5c4517',
          900: '#2e230b',
          950: '#1a1408',
        },
        gold: {
          100: '#faf0d3',
          200: '#f1deac',
          300: '#e9c87e',
          400: '#ddb85c',
          500: '#d4a853',
          600: '#b78a2e',
          700: '#8a6722',
        },
        noir: {
          700: '#322a22',
          800: '#221d18',
          850: '#1a1613',
          900: '#141110',
          950: '#0c0a09',
        },
        cream: {
          100: '#f5efe3',
          200: '#ede6d6',
          300: '#cfc3af',
          500: '#8d8272',
        }
      }
    },
  },
  plugins: [],
}
