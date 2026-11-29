import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'

/**
 * BreatheWise — Tailwind CSS Configuration
 *
 * Design system: "Warm Canopy" (source: stitch_breathewise_gamified_learning_platform/warm_canopy/DESIGN.md)
 *
 * Colour naming follows the Material Design 3 token convention used in all
 * Stitch HTML exports. Additional "canopy-*" aliases are included for the
 * semantic shortcuts used repeatedly in designs.
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // ─── Warm Canopy Colour Tokens ──────────────────────────────────────
      colors: {
        // Core Material tokens
        primary: '#785900',
        'on-primary': '#ffffff',
        'primary-container': '#f4be38',
        'on-primary-container': '#694e00',
        'primary-fixed': '#ffdf9d',
        'primary-fixed-dim': '#f5bf39',
        'on-primary-fixed': '#251a00',
        'on-primary-fixed-variant': '#5b4300',
        'inverse-primary': '#f5bf39',

        secondary: '#4b6700',
        'on-secondary': '#ffffff',
        'secondary-container': '#c7f171',
        'on-secondary-container': '#506e00',
        'secondary-fixed': '#c7f171',
        'secondary-fixed-dim': '#acd458',
        'on-secondary-fixed': '#141f00',
        'on-secondary-fixed-variant': '#374e00',

        tertiary: '#4b671c',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#b0d17a',
        'on-tertiary-container': '#3f5a10',
        'tertiary-fixed': '#ccee94',
        'tertiary-fixed-dim': '#b0d27a',
        'on-tertiary-fixed': '#121f00',
        'on-tertiary-fixed-variant': '#344e03',

        surface: '#f6fce6',
        'surface-dim': '#d6ddc7',
        'surface-bright': '#f6fce6',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f0f6e0',
        'surface-container': '#eaf1db',
        'surface-container-high': '#e4ebd5',
        'surface-container-highest': '#dfe5d0',
        'surface-variant': '#dfe5d0',
        'surface-tint': '#785900',
        'on-surface': '#181d10',
        'on-surface-variant': '#4f4634',
        'inverse-surface': '#2c3224',
        'inverse-on-surface': '#edf3dd',

        background: '#f6fce6',
        'on-background': '#181d10',

        outline: '#817662',
        'outline-variant': '#d3c5ae',

        error: '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',

        // ─── Canopy semantic aliases (used widely in designs) ────────────
        'canopy-amber': '#f4be38',
        'canopy-yellow': '#edda5e',
        'canopy-leaf': '#71951e',
        'canopy-moss': '#587529',

        // ─── Brand & Atmosphere Landing Page Palette ────────────────────
        brand: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
          olive: '#71951E',
        },
        sky: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
        },
        charcoal: {
          800: '#1E293B',
          900: '#0F172A',
          950: '#020617',
        },
      },

      // ─── Typography Scale ───────────────────────────────────────────────
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      fontSize: {
        'label-sm': ['0.6875rem', { lineHeight: '0.875rem', letterSpacing: '0.04em', fontWeight: '700' }],
        'label-md': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.02em', fontWeight: '600' }],
        'label-lg': ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.01em', fontWeight: '600' }],
        'body-sm': ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
        'body-md': ['1rem', { lineHeight: '1.5rem', fontWeight: '400' }],
        'body-lg': ['1.125rem', { lineHeight: '1.75rem', fontWeight: '400' }],
        'headline-sm': ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'headline-md': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        'headline-lg': ['2rem', { lineHeight: '2.5rem', letterSpacing: '-0.01em', fontWeight: '700' }],
        'headline-xl': ['2.5rem', { lineHeight: '3rem', letterSpacing: '-0.015em', fontWeight: '700' }],
        'display-lg': ['3.5rem', { lineHeight: '4rem', letterSpacing: '-0.02em', fontWeight: '800' }],
      },

      // ─── Border Radius ──────────────────────────────────────────────────
      borderRadius: {
        sm: '0.5rem',
        DEFAULT: '1rem',
        md: '1.5rem',
        lg: '2rem',
        xl: '3rem',
        full: '9999px',
      },

      // ─── Spacing / Layout Tokens ────────────────────────────────────────
      spacing: {
        'space-xs': '0.375rem',
        'space-sm': '0.75rem',
        'space-md': '1.25rem',
        'space-lg': '2rem',
        'space-xl': '3rem',
        gutter: '1.5rem',
        'gutter-mobile': '1rem',
        margin: '3rem',
        'margin-tablet': '2rem',
        'margin-mobile': '1.25rem',
        // Sidebar and header layout constants
        sidebar: '16rem',   // 256px
        header: '4rem',     // 64px
      },

      // ─── Box Shadows (warm organic depth) ──────────────────────────────
      boxShadow: {
        xs: '0 1px 8px rgba(24, 29, 16, 0.03)',
        sm: '0 1px 8px rgba(24, 29, 16, 0.04)',
        DEFAULT: '0 4px 16px rgba(65, 78, 30, 0.08)',
        md: '0 8px 24px rgba(65, 78, 30, 0.10)',
        lg: '0 16px 40px rgba(65, 78, 30, 0.12)',
        floating: '0 20px 40px -15px rgba(15, 23, 42, 0.08), 0 0 1px 1px rgba(255,255,255,0.8) inset',
        'floating-lg': '0 28px 55px -18px rgba(15, 23, 42, 0.12), 0 0 1px 1px rgba(255, 255, 255, 0.9) inset',
        'glow-emerald': '0 0 35px -5px rgba(16, 185, 129, 0.3)',
        'glow-sky': '0 0 35px -5px rgba(56, 189, 248, 0.3)',
        'glow-amber': '0 0 24px rgba(244, 190, 56, 0.35)',
        'glow-leaf': '0 0 24px rgba(113, 149, 30, 0.30)',
      },

      // ─── Animations ─────────────────────────────────────────────────────
      animation: {
        'float-slow': 'float 7s ease-in-out infinite',
        'float-medium': 'float 5.5s ease-in-out infinite 1.5s',
        'float-alt': 'floatAlt 6.5s ease-in-out infinite 0.7s',
        'pulse-subtle': 'pulseSubtle 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatAlt: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(0.5deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.65', transform: 'scale(1.15)' },
        },
      },
    },
  },
  plugins: [forms],
}

export default config
