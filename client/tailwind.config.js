/** @type {import('tailwindcss').Config} */
export default {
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
        'primary-text': '#FAFAFA',
        'secondary-text': '#A1A1AA',
        'muted-text': '#71717A',
        border: '#27272A',
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
