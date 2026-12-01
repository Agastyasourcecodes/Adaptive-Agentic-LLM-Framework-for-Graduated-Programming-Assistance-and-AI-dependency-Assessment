/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Bricolage Grotesque", "Plus Jakarta Sans", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        sans: ["Plus Jakarta Sans", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      colors: {
        cream: "#FFF9EE",
        paper: "#FFF9EE",
        ivory: "#FFFFFF",
        ink: "#1C1917",
        graphite: "#44403C",
        muted: "#6E675F",
        line: "#E2DACB",
        butter: "#FFE57F",
        butterSoft: "#FFF3C4",
        peach: "#FF9B7A",
        peachSoft: "#FFE4DA",
        mint: "#9EE8C8",
        mintSoft: "#DCF7EA",
        lavender: "#D8C7FF",
        lavenderSoft: "#EFE9FF",
        sky: "#B6E0FE",
        skySoft: "#E5F4FF",
        cobalt: "#2D5A88",
        terracotta: "#D95338",
        terracottaSoft: "#FFE4DA",
        sage: "#1E7A58",
        sageSoft: "#DCF7EA",
        ochre: "#B76E14",
        ochreSoft: "#FFF3C4",
        editor: "#1E1B24",
        accent: "#2D5A88",
        accentSoft: "#E5F4FF"
      },
      boxShadow: {
        brutal: "4px 4px 0px #1C1917",
        "brutal-sm": "2.5px 2.5px 0px #1C1917",
        "brutal-lg": "6px 6px 0px #1C1917",
        paper: "3px 3px 0px #1C1917"
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "bob-cheerful": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" }
        },
        "wiggle-gentle": {
          "0%, 100%": { transform: "rotate(-2.2deg)" },
          "50%": { transform: "rotate(2.2deg)" }
        },
        "wave-arm": {
          "0%, 100%": { transform: "rotate(0deg)" },
          "30%": { transform: "rotate(-9deg)" },
          "60%": { transform: "rotate(5deg)" }
        },
        "blink-eyes": {
          "0%, 92%, 100%": { transform: "scaleY(1)" },
          "96%": { transform: "scaleY(0.12)" }
        },
        "float-doodle": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-5px) rotate(3deg)" }
        },
        "cursor-blink": {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" }
        },
        "dash-flow": {
          "0%": { strokeDashoffset: "28" },
          "100%": { strokeDashoffset: "0" }
        }
      },
      animation: {
        "fade-up": "fade-up 0.36s cubic-bezier(0.22, 1, 0.36, 1) both",
        "bob-cheerful": "bob-cheerful 4s ease-in-out infinite",
        "wiggle-gentle": "wiggle-gentle 5s ease-in-out infinite",
        "wave-arm": "wave-arm 3.6s ease-in-out infinite",
        "blink-eyes": "blink-eyes 4.6s ease-in-out infinite",
        "float-doodle": "float-doodle 5.4s ease-in-out infinite",
        "cursor-blink": "cursor-blink 1.05s step-end infinite",
        "dash-flow": "dash-flow 1.8s linear infinite"
      }
    }
  },
  plugins: []
};
