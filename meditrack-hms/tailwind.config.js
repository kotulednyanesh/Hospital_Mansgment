/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        clinical: "#0F3D3E",
        teal: "#0D9488",
        mist: "#F4F7F8",
        border: "#DCE6E7"
      }
    }
  },
  plugins: []
};
