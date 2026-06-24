/**
 * Tailwind preset — the theming contract for @mindfulnessinc/website-base.
 *
 * Every shared component styles itself with these SEMANTIC color names. The
 * actual colors come from CSS variables a consuming site declares on :root
 * (see README + themes/example.css). Variables hold *space-separated RGB
 * channels* (e.g. `28 78 102`) so Tailwind's `/<alpha>` opacity modifiers
 * keep working: `bg-surface/90`, `text-ink/70`, etc.
 *
 * A consuming site adds this preset and supplies the variables — nothing here
 * is brand-specific.
 *
 * @type {import('tailwindcss').Config}
 */
const channel = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  theme: {
    extend: {
      colors: {
        surface: channel('--color-surface'),         // page background
        'surface-alt': channel('--color-surface-alt'), // alternate / section background
        ink: channel('--color-ink'),                 // primary body text
        heading: channel('--color-heading'),         // headings + wordmark
        brand: channel('--color-brand'),             // primary buttons / strong brand color
        'brand-hover': channel('--color-brand-hover'), // primary button hover
        accent: channel('--color-accent'),           // decorative hovers / highlights
        link: channel('--color-link'),               // inline text links
        muted: channel('--color-muted'),             // secondary / eyebrow text
        line: channel('--color-line'),               // hairlines & borders
        divider: channel('--color-divider'),         // the small accent divider rule
        footer: channel('--color-footer'),           // footer background
        oncolor: channel('--color-oncolor'),         // text on brand / footer dark backgrounds
      },
      fontFamily: {
        serif: 'var(--font-serif)',
        sans: 'var(--font-sans)',
      },
    },
  },
  plugins: [],
};
