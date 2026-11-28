/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("../../packages/shared/tailwind.preset.js")],
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "../../packages/shared/src/**/*.{js,jsx,ts,tsx}",
  ],
};
