/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '375px',
      },
      colors: {
        'grass-base': 'var(--color-grass-base)',
        'kraft-main': 'var(--color-kraft-main)',
        'wax-seal': 'var(--color-wax-seal)',
        'hermestha-blue': 'var(--color-hermestha-blue)',
        'blush-bg': 'var(--color-blush-bg)',
        'blush-pill': 'var(--color-blush-pill)',
        'blush-deep': 'var(--color-blush-deep)',
        'mocha-text': 'var(--color-mocha-text)',
        'peach-wave': 'var(--color-peach-wave)',
        'paper-cream': 'var(--color-paper-cream)',
        'wood-dark': 'var(--color-wood-dark)',
        'heart-red': 'var(--color-heart-red)',
        'sky-top': 'var(--color-sky-top)',
        'sky-bottom': 'var(--color-sky-bottom)',
        'frontiers-pink': 'var(--color-frontiers-pink)',
        'asphalt': 'var(--color-asphalt)',
      },
      fontFamily: {
        script: ['"Pinyon Script"', '"Great Vibes"', 'cursive'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Poppins"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top, 0px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
        '18': '4.5rem',
        '22': '5.5rem',
      },
      maxWidth: {
        mobile: '540px',
      },
      boxShadow: {
        envelope:
          '0 22px 44px -12px rgba(24, 38, 10, 0.52), 0 10px 20px -8px rgba(34, 20, 12, 0.38)',
        scrapbook:
          '0 18px 40px -14px rgba(114, 78, 60, 0.22), 0 4px 14px -4px rgba(114, 78, 60, 0.12)',
        pill:
          '0 10px 24px -6px rgba(42, 22, 18, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.65)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
