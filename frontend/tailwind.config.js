/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          black: '#0A0A0A',
          charcoal: '#151515',
          white: '#FFFFFF',
          offwhite: '#F7F7F7',
          orange: '#FF6B00',
          orangeDark: '#E85D04',
          yellow: '#FFD60A',
          yellowLight: '#FFF3B0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(10, 10, 10, 0.06), 0 1px 2px rgba(10, 10, 10, 0.04)',
        elevated: '0 10px 30px -5px rgba(10, 10, 10, 0.08), 0 4px 10px -2px rgba(10, 10, 10, 0.04)',
      },
    },
  },
  plugins: [],
};
