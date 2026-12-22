/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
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
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        // Authentic Spotify Surface & Brand Palette
        "spotify-green": {
          DEFAULT: "#1db954",
          50: "rgba(29, 185, 84, 0.5)",
          30: "rgba(29, 185, 84, 0.3)",
          20: "rgba(29, 185, 84, 0.2)",
        },
        "spotify-green-hover": "#1ed760",
        "spotify-canvas": "#000000",
        "spotify-black": "#121212",
        "spotify-gray": {
          DEFAULT: "#181818",
          80: "rgba(24, 24, 24, 0.85)",
        },
        "spotify-elevated": "#1f1f1f",
        "spotify-light-gray": "#282828",
        "spotify-hover": "#2a2a2a",
        "spotify-text-gray": "#b3b3b3",
        "spotify-text-subdued": "#a7a7a7",
        "spotify-white": "#ffffff",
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
        fadeIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in-up": "fadeIn 0.25s ease-out",
        "slide-in-left": "fadeIn 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
