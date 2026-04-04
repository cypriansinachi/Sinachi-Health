import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";
import tailwindScrollbarHide from "tailwind-scrollbar-hide";
import tailwindScrollbar from "tailwind-scrollbar";
import tailwindContainerQueries from "@tailwindcss/container-queries";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        satoshi: [
          "satoshi",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        inter: ["Inter", "sans-serif"],
      },
      colors: {
        /* Core Brand - derived from CSS variables in theme.css */
        brand: {
          primary: "var(--brand-primary)",
          "primary-hover": "var(--brand-primary-hover)",
          secondary: "var(--brand-secondary)",
          "secondary-hover": "var(--brand-secondary-hover)",
          accent: "var(--brand-accent)",
        },
        /* UI Semantics */
        background: "var(--background)",
        foreground: "var(--foreground)",
        border: "var(--border)",
        surface: "var(--surface)",
        /* Feedback */
        success: "var(--success)",
        error: "var(--error)",
        warning: "var(--warning)",
        info: "var(--info)",
        /* Text variants */
        text: {
          dark: "var(--text-dark)",
          medium: "var(--text-medium)",
          muted: "var(--text-muted)",
          light: "var(--text-light)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        premium: "0 8px 32px 0 rgba(0, 0, 0, 0.05)",
        "premium-dark": "0 8px 32px 0 rgba(0, 0, 0, 0.2)",
      },
      animation: {
        "gradient-shift": "gradient-shift 6s ease infinite",
        shimmer: "shimmer 2.5s infinite linear",
        float: "float 3s ease-in-out infinite",
        "fade-in": "fade-in 0.5s ease-out forwards",
      },
      zIndex: {
        "95": "95",
        "110": "110",
      },
      spacing: {
        "68": "68px",
        "208": "208px",
      },
    },
  },
  plugins: [
    tailwindcssAnimate,
    tailwindScrollbarHide,
    tailwindScrollbar({ nocompatible: true }),
    tailwindContainerQueries,
  ],
};
export default config;
