import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pestikor: {
          ink: "#102235",
          ocean: "#0B6C74",
          mint: "#18A99B",
          sun: "#F59E45",
          blush: "#FFF7F0",
          fog: "#F4F8F8",
        },
      },
      boxShadow: {
        card: "0 16px 40px rgba(16, 34, 53, 0.08)",
        lift: "0 24px 60px rgba(16, 34, 53, 0.16)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
