import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#05070d",
          900: "#0a0e17",
          800: "#111827",
          700: "#1c2333",
        },
        accent: {
          400: "#5eead4",
          500: "#22d3ee",
          600: "#0891b2",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        // Page-level enter animation (components/PageTransition.tsx). Ends at
        // opacity 1 so a page can never be left invisible.
        "page-in": "pageIn 0.3s ease-out both",
        blob: "blob 18s infinite ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // Opacity only - deliberately no `transform`. The page wrapper is an
        // ancestor of each page's `position: fixed` sidebar, and *any*
        // non-`none` transform on an ancestor (even the identity matrix that
        // `translateY(0)` leaves behind under `fill-mode: both`) makes fixed
        // elements resolve against that ancestor instead of the viewport - so
        // the sidebar would scroll away with the content after navigating.
        pageIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        blob: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(30px, -40px) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.95)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
