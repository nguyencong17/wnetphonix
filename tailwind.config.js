/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  prefix: "",
  theme: {
    // Full width trên mọi màn hình (không giới hạn max-width); khoảng đệm hai bên
    // tăng dần theo màn hình, xem plugin "container-padding" bên dưới.
    container: {
      center: true,
      padding: "1rem",
      screens: {},
    },
    extend: {
      screens: {
        '3xl': '2400px',
        '2xl': '1800px',
        'xl': '1200px',
        'lg': '992px',
        'md': '768px',
        'sm': '576px',
      },
      colors: {
        'bgbuttonsecondary': '#56575b',
        'gray': '#999999',
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: "var(--primary)",
        'skeleton': "var(--skeleton)", 
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      borderColor: {
        DEFAULT: "var(--border)",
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
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate"),
    function ({ addUtilities }) {
      const newUtilities = {
          ".no-scrollbar::-webkit-scrollbar": {
              display: "none",
          },
          ".no-scrollbar": {
              "-ms-overflow-style": "none",
              "scrollbar-width": "none",
          },
      };
      addUtilities(newUtilities);
  },
    // container-padding
    function ({ addComponents, theme }) {
      addComponents({
        ".container": {
          [`@media (min-width: ${theme("screens.lg")})`]: { paddingLeft: "2rem", paddingRight: "2rem" },
          [`@media (min-width: ${theme("screens.3xl")})`]: { paddingLeft: "3rem", paddingRight: "3rem" },
        },
      });
    },
  ],
}