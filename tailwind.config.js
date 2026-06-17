/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0a0a0c',
          900: '#0f1013',
          800: '#16181d',
          700: '#1e2128',
          600: '#2a2d37',
          500: '#3a3e4a',
          400: '#5a5f6d',
          300: '#8b91a1',
          200: '#b8bdc9',
          100: '#e5e7ec',
          50: '#f5f6f9',
        },
        north: {
          50: '#fffaf0',
          100: '#fef3d9',
          200: '#fce4ae',
          300: '#f9cf7a',
          400: '#f5b344',
          500: '#e89a22',
          600: '#c77c18',
          700: '#9f5d16',
          800: '#7a4818',
          900: '#5f3a17',
        },
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(245, 179, 68, 0.25)',
        card: '0 1px 0 rgba(255,255,255,0.04) inset, 0 0 0 1px rgba(255,255,255,0.05)',
      },
    },
  },
  plugins: [],
};
