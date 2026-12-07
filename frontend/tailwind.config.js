/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        pilahrasa: {
          pink: "#efa0c5",
          soft: "#fff3f8",
          purple: "#c9b2e9",
          ink: "#382b43",
          muted: "#887b91",
        },
      },
    },
  },
  plugins: [],
};