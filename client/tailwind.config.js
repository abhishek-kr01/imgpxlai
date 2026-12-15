/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'primary-bg': '#09090B',
        'secondary-bg': '#111113',
        'card-bg': '#18181B',
        'elevated-surface': '#202024',
        'primary-purple': '#8B5CF6',
        'secondary-indigo': '#6366F1',
        'accent-cyan': '#22D3EE',
        primary: '#6D3BD7',
        'primary-text': '#FAFAFA',
        'secondary-text': '#A1A1AA',
        'muted-text': '#71717A',
        border: '#27272A',
        'border-hover': '#3F3F46',
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
      },
      boxShadow: {
        elevated: '0 16px 40px -12px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};
