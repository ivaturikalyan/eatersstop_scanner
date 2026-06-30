/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      spacing: {
        13: "3.25rem", // h-13 input/button height
      },
      colors: {
        // ── EatersStop brand: bold black / red / golden-yellow ───────────────
        brand: {
          // Red — primary actions, progress, focus
          50: "#fff1f1",
          100: "#ffdfe0",
          200: "#ffc5c7",
          300: "#ff9d9f",
          400: "#fb6469",
          500: "#f23a41",
          600: "#e11d2a", // primary
          700: "#bd1320",
          800: "#9c141d",
          900: "#81161d",
        },
        gold: {
          // Golden-yellow — accents, highlights, celebratory
          50: "#fffaeb",
          100: "#fff1c6",
          200: "#ffe188",
          300: "#ffce4a",
          400: "#fcbc15",
          500: "#f5b301", // accent
          600: "#d98c02",
          700: "#b66c06",
          800: "#94560c",
          900: "#7a480d",
        },
        ink: {
          // Near-black — text, dark surfaces
          50: "#f6f6f7",
          100: "#e1e2e4",
          200: "#c2c4c8",
          300: "#979aa1",
          400: "#6b6e76",
          500: "#4a4d54",
          600: "#36383e",
          700: "#26282d",
          800: "#1b1d21",
          900: "#141416", // ink
        },
        cream: "#fff8ee", // warm background
      },
      fontFamily: {
        // Display = Anton (logo-like bold display), Body = Plus Jakarta Sans
        display: ["Anton", "Impact", "system-ui", "sans-serif"],
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        brand: "0 10px 30px -10px rgba(225, 29, 42, 0.45)",
        "brand-sm": "0 6px 16px -6px rgba(225, 29, 42, 0.35)",
        card: "0 1px 2px rgba(20,20,22,0.04), 0 8px 24px -12px rgba(20,20,22,0.12)",
        "card-hover":
          "0 1px 2px rgba(20,20,22,0.04), 0 16px 40px -16px rgba(20,20,22,0.22)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #e11d2a 0%, #f23a41 50%, #f5b301 130%)",
        "cream-radial":
          "radial-gradient(120% 80% at 50% -10%, #fff8ee 0%, #fff8ee 55%, #ffe9cf 100%)",
      },
      keyframes: {
        "pop-in": {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "60%": { transform: "scale(1.04)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        "pop-in": "pop-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        shimmer: "shimmer 1.6s infinite",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
