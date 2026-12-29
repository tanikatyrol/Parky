import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#FFF1F6",
        pale: "#FFE4EF",
        "pale-high": "#FFD9E1",
        surface: "#FFFFFF",
        pink: {
          DEFAULT: "#F45B91",
          soft: "#FF8FB5",
        },
        berry: {
          DEFAULT: "#B0245D",
          600: "#9E1F53",
          700: "#871945",
        },
        ink: {
          DEFAULT: "#29252B",
          variant: "#574146",
          secondary: "#85818A",
        },
        outline: "#85818A",
        line: "#F2D6E0",
        success: "#36B87A",
        "success-strong": "#1B7A4E",
        warning: "#FFB45C",
        error: "#BA1A1A",
      },
      fontFamily: {
        display: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: [
          "Spline Sans Mono",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      fontSize: {
        "display-lg": [
          "36px",
          { lineHeight: "42px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.4px", fontWeight: "700" },
        ],
        "headline-lg": [
          "26px",
          { lineHeight: "32px", letterSpacing: "-0.3px", fontWeight: "700" },
        ],
        "headline-lg-mobile": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.2px", fontWeight: "700" },
        ],
        "headline-md": [
          "18px",
          { lineHeight: "24px", letterSpacing: "-0.1px", fontWeight: "600" },
        ],
        "title-md": ["16px", { lineHeight: "22px", fontWeight: "700" }],
        "body-lg": ["15px", { lineHeight: "22px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "label-lg": [
          "14px",
          { lineHeight: "18px", letterSpacing: "0.1px", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" },
        ],
        "mono-md": [
          "13px",
          { lineHeight: "18px", letterSpacing: "0.3px", fontWeight: "600" },
        ],
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "page-margin": "20px",
        section: "28px",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "14px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        full: "9999px",
      },
      boxShadow: {
        ambient: "0 8px 24px -4px rgba(244, 91, 145, 0.10)",
        soft: "0 4px 14px rgba(41, 37, 43, 0.05)",
        card: "0 1px 2px rgba(0, 0, 0, 0.05)",
      },
      transitionTimingFunction: {
        enter: "cubic-bezier(0.2, 0, 0, 1)",
        exit: "cubic-bezier(0.3, 0, 1, 1)",
      },
      maxWidth: {
        app: "448px",
      },
    },
  },
  plugins: [],
};

export default config;
