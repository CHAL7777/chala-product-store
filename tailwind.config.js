/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: { '2xl': '1440px' },
    },
    extend: {
      colors: {
        // Core palette — ink (cinematic dark), bone (editorial light), ember (signal accent)
        ink: {
          DEFAULT: '#0B0B0C',
          950: '#060607',
          900: '#0B0B0C',
          800: '#141416',
          700: '#1E1E21',
          600: '#2B2B2F',
          500: '#3D3D42',
          400: '#6B6B72',
          300: '#9A9AA1',
        },
        bone: {
          DEFAULT: '#F3F1EC',
          50: '#FAF9F6',
          100: '#F3F1EC',
          200: '#E9E6DF',
          300: '#DAD6CC',
          400: '#BDB8AC',
        },
        // Matches the studio background of the product photography
        mist: '#F5F5F5',
        ember: {
          DEFAULT: '#FF4D24',
          300: '#FF9C85',
          400: '#FF6E4D',
          500: '#FF4D24',
          600: '#E8380F',
          700: '#B82A0A',
        },
        // Legacy alias so older class names keep working
        brand: {
          DEFAULT: '#FF4D24',
          dark: '#E8380F',
          light: '#FFE2DA',
        },
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Archivo', 'Arial Narrow', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        // Fluid editorial display sizes
        'display-xl': ['clamp(4.5rem, 15vw, 15rem)', { lineHeight: '0.82', letterSpacing: '-0.02em' }],
        'display-lg': ['clamp(3.25rem, 9vw, 9rem)', { lineHeight: '0.85', letterSpacing: '-0.015em' }],
        'display-md': ['clamp(2.5rem, 6vw, 5.5rem)', { lineHeight: '0.88', letterSpacing: '-0.01em' }],
        'display-sm': ['clamp(2rem, 4vw, 3.5rem)', { lineHeight: '0.9', letterSpacing: '-0.01em' }],
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-quint': 'cubic-bezier(0.83, 0, 0.17, 1)',
      },
      boxShadow: {
        tile: '0 1px 0 rgba(11,11,12,0.04), 0 20px 40px -24px rgba(11,11,12,0.25)',
        lift: '0 30px 60px -30px rgba(11,11,12,0.45)',
        glow: '0 0 0 1px rgba(255,77,36,0.25), 0 18px 40px -12px rgba(255,77,36,0.55)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '100%': { transform: 'translate3d(-50%,0,0)' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        'scroll-cue': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(200%)' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'fade-in': 'fade-in 0.5s ease-out forwards',
        'slide-up': 'slide-up 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        shimmer: 'shimmer 2s infinite linear',
        'spin-slow': 'spin-slow 14s linear infinite',
        shake: 'shake 0.45s ease-in-out',
        'scroll-cue': 'scroll-cue 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite',
      },
    },
  },
  plugins: [],
};
