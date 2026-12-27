/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1c2c",
        abyss: "#0f2a3d",
        teal: { DEFAULT: "#529286", dark: "#0a5757", light: "#e8f0ed" },
        sand: "#c49b72",
        mist: "#e8eceb",
        slatey: "#5b6b7d",
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"],
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
