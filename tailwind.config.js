/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        saffron: {
          50:  "#fff8ed", 100: "#ffefd4", 200: "#ffdaa8",
          300: "#ffc06d", 400: "#ff9c33", 500: "#ff7d0a",
          600: "#e86200", 700: "#c44a00", 800: "#9c3b06", 900: "#7e3208",
        },
        india: { green: "#138808", white: "#FFFFFF", saffron: "#FF9933", navy: "#000080" },
      },
      fontFamily: {
        sans:  ["'Noto Sans'", "system-ui", "sans-serif"],
        hindi: ["'Noto Sans Devanagari'", "'Noto Sans'", "sans-serif"],
      },
      animation: {
        'fade-in':    'fadeIn 0.25s ease-out both',
        'slide-up':   'slideUp 0.3s ease-out both',
        'slide-down': 'slideDown 0.25s ease-out both',
        'scale-in':   'scaleIn 0.2s ease-out both',
        'bounce-in':  'bounceIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
        'spin-slow':  'spin 2s linear infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'progress':   'progress 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { '0%': { opacity:'0' }, '100%': { opacity:'1' } },
        slideUp:   { '0%': { transform:'translateY(20px)', opacity:'0' }, '100%': { transform:'translateY(0)', opacity:'1' } },
        slideDown: { '0%': { transform:'translateY(-20px)', opacity:'0' }, '100%': { transform:'translateY(0)', opacity:'1' } },
        scaleIn:   { '0%': { transform:'scale(0.94)', opacity:'0' }, '100%': { transform:'scale(1)', opacity:'1' } },
        bounceIn:  { '0%': { transform:'scale(0.85)', opacity:'0' }, '60%': { transform:'scale(1.04)' }, '100%': { transform:'scale(1)', opacity:'1' } },
        pulseSoft: { '0%,100%': { opacity:'1' }, '50%': { opacity:'0.6' } },
        progress:  { '0%': { transform:'translateX(-100%)' }, '100%': { transform:'translateX(400%)' } },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
