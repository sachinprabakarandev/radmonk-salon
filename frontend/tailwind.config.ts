import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#171412",
        cream: "#f8f1e7",
        porcelain: "#fffaf3",
        blush: "#d88a7b",
        berry: "#8e3555",
        moss: "#6f7458",
        gold: "#c59d5f"
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 24px 80px rgba(23, 20, 18, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
