/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        marine: {
          dark: '#0f172a', // Dark Slate
          blue: '#1e40af', // Ocean Blue
          light: '#38bdf8', // Light Blue
        }
      }
    },
  },
  plugins: [],
}
