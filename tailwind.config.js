/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./*.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#38bdf8",
        "primary-fixed-dim": "#0284c7",
        "silver": "#cbd5e1",
        "silver-light": "#f1f5f9",
        "silver-dark": "#64748b",
        "on-surface": "#f8fafc",
        "on-surface-variant": "#94a3b8",
        "surface-container-low": "#0d1117",
        "surface-container-highest": "#161d28",
        "background": "#06080c",
        "surface": "#06080c",
        "outline-variant": "#232d3d"
      },
      fontFamily: {
        "display-lg": ["Manrope", "Cairo", "sans-serif"],
        "label-sm": ["JetBrains Mono", "Cairo", "monospace"],
        "body-md": ["Manrope", "Cairo", "sans-serif"],
        "label-caps": ["Manrope", "Cairo", "sans-serif"],
        "display-lg-mobile": ["Manrope", "Cairo", "sans-serif"],
        "body-lg": ["Manrope", "Cairo", "sans-serif"],
        "headline-md": ["Manrope", "Cairo", "sans-serif"],
        "cairo": ["Cairo", "Manrope", "sans-serif"]
      },
      keyframes: {
        floatUp: {
          '0%': { opacity: '1', transform: 'translateY(0) scale(0.8)' },
          '100%': { opacity: '0', transform: 'translateY(-60px) scale(1.2)' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-50px)' },
          to: { opacity: '1', transform: 'translateX(0)' }
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(100px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        }
      },
      animation: {
        'float-up': 'floatUp linear infinite',
        'fade-in-up': 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-left': 'slideInLeft 1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-right': 'slideInRight 1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'marquee': 'marquee 25s linear infinite'
      }
    },
  },
  plugins: [],
}
