/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "light-primary": "#4F46E5",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#EEF2FF",
        "light-on-primary-container": "#3730A3",
        "light-secondary": "#4F46E5",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#F3E8FF",
        "light-on-secondary-container": "#6B21A8",
        "light-error": "#DC2626",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FEF2F2",
        "light-on-error-container": "#991B1B",
        "light-background": "#F3F4F6",
        "light-on-background": "#1F2937",
        "light-surface": "#F3F4F6",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F9FAFB",
        "light-surface-container": "#F3F4F6",
        "light-surface-container-high": "#E5E7EB",
        "light-on-surface": "#1F2937",
        "light-on-surface-variant": "#4B5563",
        "light-outline": "#6B7280",
        "light-outline-variant": "#E5E7EB",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "8px",
        lg: "8px",
        xl: "12px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "40px",
        "page-margin": "24px",
      },
      fontFamily: {
        display: ['"Afacad Flux"', "sans-serif"],
        headline: ['"Afacad Flux"', "sans-serif"],
        title: ['"Afacad Flux"', "sans-serif"],
        body: ['"Instrument Sans"', "sans-serif"],
        label: ['"Instrument Sans"', "sans-serif"],
        mono: ['"Source Code Pro"', "monospace"],
      },
      fontSize: {
        "display-md": [
          "36px",
          { lineHeight: "44px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "headline-lg": [
          "28px",
          { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-md": [
          "20px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.25px", fontWeight: "500" },
        ],
        "mono-sm": [
          "13px",
          { lineHeight: "18px", letterSpacing: "0px", fontWeight: "500" },
        ],
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "200ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
};
