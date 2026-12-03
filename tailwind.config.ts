import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Base surfaces
        background: 'var(--color-background)',
        surface: 'var(--color-surface)',
        paper: 'var(--color-paper)',

        // Ink hierarchy
        ink: {
          DEFAULT: 'var(--color-ink)',
          secondary: 'var(--color-ink-secondary)',
          body: 'var(--color-ink-body)',
          note: 'var(--color-ink-note)',
          muted: 'var(--color-ink-muted)',
        },

        // Border / rule tones
        border: 'var(--color-border)',
        rule: 'var(--color-rule)',
        'green-border': 'var(--color-green-border)',
        'green-copy': 'var(--color-green-copy)',

        // Brand register (text-safe on light surfaces)
        brand: {
          cyan: {
            DEFAULT: 'var(--color-brand-cyan)',
            hover: 'var(--color-brand-cyan-hover)',
            vivid: 'var(--color-brand-cyan-vivid)',
            tint: 'var(--color-brand-cyan-tint)',
          },
          red: {
            DEFAULT: 'var(--color-brand-red)',
            vivid: 'var(--color-brand-red-vivid)',
            tint: 'var(--color-brand-red-tint)',
          },
          green: {
            DEFAULT: 'var(--color-brand-green)',
            vivid: 'var(--color-brand-green-vivid)',
            tint: 'var(--color-brand-green-tint)',
          },
        },

        // Legacy palette (mapped to new tokens so existing classes keep working)
        teal: {
          50: 'var(--color-brand-cyan-tint)',
          light: 'var(--color-brand-cyan-tint)',
          DEFAULT: 'var(--color-brand-cyan)',
        },
        sage: {
          50: 'var(--color-brand-green-tint)',
          light: 'var(--color-brand-green-tint)',
          DEFAULT: 'var(--color-brand-green)',
        },
        coral: {
          50: 'var(--color-brand-red-tint)',
          DEFAULT: 'var(--color-brand-red)',
        },
        charcoal: 'var(--color-ink)',
        'text-secondary': 'var(--color-ink-secondary)',
        // Only the light shades are overridden; 300–900 stay Tailwind defaults
        // for muted body text. Without these, gray-50/100/200 are cool gray on
        // warm paper, and from-teal-50/to-sage-50 generate no CSS at all.
        gray: {
          50: 'var(--color-background)',
          100: 'var(--color-paper-shade)',
          200: 'var(--color-paper-deep)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
        // Back-compat aliases (Phase 0 had --font-cormorant/--font-nunito both = Arial)
        cormorant: ['var(--font-display)', 'serif'],
        nunito: ['var(--font-sans)', 'sans-serif'],
      },
      borderRadius: {
        utility: 'var(--radius-utility)',
        control: 'var(--radius-control)',
        icon: 'var(--radius-icon)',
        card: 'var(--radius-card)',
        cta: 'var(--radius-cta)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        'soft-hover': 'var(--shadow-soft-hover)',
      },
      transitionDuration: {
        fast: 'var(--duration-fast)',
        base: 'var(--duration-base)',
        slow: 'var(--duration-slow)',
      },
      transitionTimingFunction: {
        'ease-out-strong': 'var(--ease-out-strong)',
        'ease-in-out-strong': 'var(--ease-in-out-strong)',
      },
    },
  },
  plugins: [],
}
export default config