/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        positive: '#10b981',
        negative: '#ef4444',
        terminal: {
          bg: '#0a0e1a',      // Deep black-blue
          panel: '#0f1419',   // Panel background
          border: '#1a2332',  // Subtle borders
          accent: '#00d4ff',  // Cyan (Bloomberg signature)
          text: '#e5e7eb',    // Light gray
          muted: '#6b7280',   // Muted gray
        },
        neon: {
          cyan: '#00ffff',
          green: '#00ff88',
          orange: '#ff8800',
        }
      }
    },
  },
  plugins: [],
}
