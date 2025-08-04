import daisyui from "daisyui";
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        linkedin: {
          primary: "#2E7D32",
          secondary: "#F4F8F4", // White
          accent: "#FF7F50",
          neutral: "#000000", // Black (for text)
          "base-100": "#F5EFE6", // Light Gray (background)
          info: "#A89F91", // Dark Gray (for secondary text)
          success: "#057642", // Dark Green (for success messages)
          warning: "#F5C75D", // Yellow (for warnings)
          error: "#CC1016", // Red (for errors)
        },
      },
    ],
  },
};
