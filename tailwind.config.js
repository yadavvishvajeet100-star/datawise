/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace"],
      },
      colors: {
        ink: {
          50:  "#f4f3f0",
          100: "#e8e5de",
          200: "#d1ccbc",
          300: "#b5ae97",
          400: "#968d75",
          500: "#7d7460",
          600: "#655d4e",
          700: "#4e4840",
          800: "#363130",
          900: "#1e1b1a",
          950: "#110f0f",
        },
        gold: {
          300: "#f5d87a",
          400: "#efc84a",
          500: "#e5b523",
          600: "#c99a10",
        },
        jade: {
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
        },
        rose: {
          400: "#fb7185",
          500: "#f43f5e",
        }
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease forwards",
        "fade-in": "fadeIn 0.3s ease forwards",
        "shimmer": "shimmer 1.5s infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
