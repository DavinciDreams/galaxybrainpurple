import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        galaxy: {
          50: "#f0f1fe",
          100: "#e2e4fd",
          200: "#c8ccfb",
          300: "#adb4f9",
          400: "#9599f4",
          500: "#7c7eee",
          600: "#6561e3",
          700: "#5a4ecd",
          800: "#4a41a5",
          900: "#3f3a83",
          950: "#24214d",
        },
        nebula: {
          50: "#f4f0fe",
          100: "#ebe0fd",
          200: "#dac5fb",
          300: "#c49af7",
          400: "#b06ef2",
          500: "#9d45e7",
          600: "#8a2fd0",
          700: "#7526ab",
          800: "#61238c",
          900: "#512173",
          950: "#320e4a",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-glow": {
          "0%, 100%": {
            boxShadow: "0 0 15px 5px rgba(124, 126, 238, 0.2)",
            transform: "scale(1)",
          },
          "50%": {
            boxShadow: "0 0 25px 10px rgba(124, 126, 238, 0.4)",
            transform: "scale(1.02)",
          },
        },
        "star-twinkle": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
        "star-twinkle": "star-twinkle 3s ease-in-out infinite",
      },
      backgroundImage: {
        "galaxy-gradient": "linear-gradient(to right, #4a41a5, #7c7eee, #9d45e7)",
        "nebula-pattern":
          "radial-gradient(circle at center, rgba(157, 69, 231, 0.15) 0%, rgba(124, 126, 238, 0.05) 50%, transparent 70%)",
        "star-field": "url('/star-field.png')",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
