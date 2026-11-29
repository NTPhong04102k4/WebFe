/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [
    require("../../packages/shared/tailwind.preset.js"),
    require("@ntphong04102k4/core-sdk/tailwind-preset"),
  ],
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "../../packages/shared/src/**/*.{js,jsx,ts,tsx}",
    "../../node_modules/@ntphong04102k4/core-sdk/dist/**/*.{js,cjs}",
  ],
};
