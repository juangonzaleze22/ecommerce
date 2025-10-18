module.exports = {
  content: [
    './src/**/*.{html,ts}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#162D5D', // principal oscuro
        },
        secondary: {
          DEFAULT: '#7F8CAA', // azul grisáceo
        },
        accent: {
          DEFAULT: '#B8CFCE', // acento suave
        },
        background: {
          DEFAULT: '#EAEFEF', // fondo claro
        },
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        roboto: ['Roboto', 'sans-serif'],
        arial: ['Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
} 