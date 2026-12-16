import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#ea580c",
          dark: "#c2410c",
          light: "#fff7ed",
        },
        wa: { DEFAULT: "#22c55e", dark: "#16a34a" },
        ink: "#0f172a",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px rgba(15,23,42,0.08)",
        card: "0 2px 12px rgba(15,23,42,0.07)",
      },
    },
  },
  plugins: [],
};
export default config;
