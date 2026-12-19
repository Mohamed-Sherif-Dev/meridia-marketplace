import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/modules/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#101B2D",
          ivory: "#F4F0E8",
          gold: "#C6A978",
          white: "#FFFFFF",
          ink: "#263342",
          muted: "#788391",
        },
        surface: {
          canvas: "#F4F0E8",
          card: "#FFFFFF",
          dark: "#101B2D",
          subtle: "#EAE4D8",
        },
        border: {
          subtle: "#E2DDD3",
          strong: "#C9C2B6",
          gold: "#C6A978",
        },
        status: {
          success: "#1F5E43",
          warning: "#9A6B22",
          danger: "#8C2D2D",
          info: "#1D4E7A",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans-ar)",
          "var(--font-sans-en)",
          "system-ui",
          "sans-serif",
        ],
        serif: [
          "var(--font-serif-en)",
          "var(--font-serif-ar)",
          "Georgia",
          "serif",
        ],
      },
      boxShadow: {
        card: "0 2px 12px -2px rgba(16, 27, 45, 0.06)",
        editorial: "0 12px 32px -8px rgba(16, 27, 45, 0.10)",
        elevated: "0 20px 48px -12px rgba(16, 27, 45, 0.16)",
      },
      borderRadius: {
        sm: "0.375rem",
        md: "0.625rem",
        lg: "0.875rem",
        xl: "1.25rem",
      },
      maxWidth: {
        editorial: "1360px",
      },
    },
  },
  plugins: [],
};

export default config;