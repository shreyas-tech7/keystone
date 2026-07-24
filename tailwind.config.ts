import type { Config } from "tailwindcss";

/**
 * Keystone design tokens — see DESIGN.md.
 * Themeable colors are CSS variables (RGB channels) so opacity modifiers work,
 * e.g. `bg-evergreen/10`. Functional colors (priority/danger) are fixed.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        evergreen: "rgb(var(--evergreen) / <alpha-value>)",
        amber: "rgb(var(--amber) / <alpha-value>)",
        sage: "rgb(var(--sage) / <alpha-value>)",
        priority: {
          low: "#5B8A80",
          medium: "#C98A2A",
          high: "#C2543C",
        },
        danger: "#C2543C",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        soft: "0 1px 2px rgb(0 0 0 / 0.04), 0 1px 3px rgb(0 0 0 / 0.06)",
        raised: "0 6px 24px rgb(0 0 0 / 0.12)",
      },
      keyframes: {
        "streak-pop": {
          "0%": { transform: "scale(1)" },
          "45%": { transform: "scale(1.22)" },
          "100%": { transform: "scale(1)" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "streak-pop": "streak-pop 0.35s ease-out",
        "fade-in": "fade-in 0.2s ease-out",
        "slide-up": "slide-up 0.18s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
