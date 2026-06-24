# @mindfulnessinc/website-base

A themeable [Astro](https://astro.build) foundation for MindfulnessInc brand and
persona sites. It holds the parts that were being copy-pasted across every site —
the page shell, nav, footer, and blog templates — and exposes a small
**CSS-variable theming contract** so a new site is just *a palette + content*.

Built for **Astro ^4.16** + **Tailwind ^3.4**, deployed on **AWS Amplify**.

## What's in here

| Import | What it is |
|---|---|
| `@mindfulnessinc/website-base/Base.astro` | Page shell: `<head>` meta + OG/Twitter cards, Nav, `<slot/>`, Footer |
| `@mindfulnessinc/website-base/Nav.astro` | Sticky header — brand/logo/links/CTA as props, mobile menu included |
| `@mindfulnessinc/website-base/Footer.astro` | Footer — brand/tagline/columns/bottom-note as props |
| `@mindfulnessinc/website-base/BlogList.astro` | Blog index body (you pass the posts in) |
| `@mindfulnessinc/website-base/BlogPost.astro` | Blog post body (content + CTA via slots) |
| `@mindfulnessinc/website-base/blog-schema` | The blog content-collection schema |
| `@mindfulnessinc/website-base/global.css` | Base styles + `.btn-*` / `.section*` / `.divider` / `.eyebrow` utilities |
| `@mindfulnessinc/website-base/tailwind-preset` | Tailwind preset mapping semantic colors → CSS variables |

Components are written entirely in **semantic Tailwind tokens** (`surface`, `ink`,
`heading`, `brand`, `accent`, …). Those tokens resolve to CSS variables a site
declares — so the same component renders in any brand's colors.

## The theming contract

A site declares these CSS variables on `:root` (see [`themes/example.css`](themes/example.css)).
**Values are space-separated RGB channels** (e.g. `28 78 102`, not `#1C4E66`) so
Tailwind opacity modifiers like `bg-surface/90` keep working.

| Variable | Role |
|---|---|
| `--color-surface` | Page background |
| `--color-surface-alt` | Alternate / section background |
| `--color-ink` | Primary body text |
| `--color-heading` | Headings + wordmark |
| `--color-brand` | Primary buttons / strong brand color |
| `--color-brand-hover` | Primary button hover |
| `--color-accent` | Decorative hovers / highlights |
| `--color-link` | Inline text links |
| `--color-muted` | Secondary / eyebrow text |
| `--color-line` | Hairlines & borders |
| `--color-divider` | The small accent divider rule |
| `--color-footer` | Footer background |
| `--color-oncolor` | Text on brand / footer dark areas |
| `--font-serif` | Serif family (headings) |
| `--font-sans` | Sans family (body) |

## Spin up a new branded site

1. **Create an Astro + Tailwind site** (or start from an existing one) and add the base:

   ```jsonc
   // package.json
   "dependencies": {
     "@mindfulnessinc/website-base": "github:MindfulnessInc/website-base#v0.1.0",
     "astro": "^4.16.0",
     "@astrojs/tailwind": "^5.1.5",
     "tailwindcss": "^3.4.17",
     "autoprefixer": "^10.4.20"
   }
   ```

   It's consumed as a **GitHub git-dependency** — version-pinned by tag, no
   registry, and `npm ci` on Amplify just works (the repo is public).

2. **Point Tailwind at the preset and the base's files:**

   ```js
   // tailwind.config.mjs
   import preset from '@mindfulnessinc/website-base/tailwind-preset';

   export default {
     presets: [preset],
     content: [
       './src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}',
       './node_modules/@mindfulnessinc/website-base/src/**/*.{astro,ts}',
     ],
     theme: { extend: { colors: { /* optional brand-specific aliases */ } } },
   };
   ```

   The base files **must** be in `content` or Tailwind won't generate the
   classes the shared components use.

3. **Supply your palette** — copy [`themes/example.css`](themes/example.css) to
   `src/styles/theme.css` and edit the values.

4. **Add a thin wrapper layout** that injects your site-wide chrome once, so your
   pages only ever pass `title` / `description`:

   ```astro
   ---
   // src/layouts/Base.astro
   import BaseLayout from '@mindfulnessinc/website-base/Base.astro';
   import '@mindfulnessinc/website-base/global.css';
   import '../styles/theme.css';
   import { site } from '../config';

   interface Props { title: string; description?: string }
   const { title, description } = Astro.props;
   ---
   <BaseLayout title={title} description={description} {...site}>
     <slot />
   </BaseLayout>
   ```

   `src/config.ts` holds the chrome (`siteName`, `brand`, `fontHref`,
   `themeColor`, `defaultDescription`, `navLinks`, `navCta`, `footerTagline`,
   `footerColumns`, …).

5. **Re-export the blog schema** so your markdown is validated by the shared schema:

   ```ts
   // src/content/config.ts
   export { collections } from '@mindfulnessinc/website-base/blog-schema';
   ```

   Blog **content stays in your repo** (`src/content/blog/*.md`) — only the
   schema and templates are shared.

6. **Thin blog pages** that hand data to the shared templates:

   ```astro
   ---
   // src/pages/blog/index.astro
   import Base from '../../layouts/Base.astro';
   import BlogList from '@mindfulnessinc/website-base/BlogList.astro';
   import { getCollection } from 'astro:content';
   const posts = (await getCollection('blog')).sort(
     (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
   );
   ---
   <Base title="Blog">
     <BlogList posts={posts} intro="..." />
   </Base>
   ```

That's it. Your brand-specific pages (`index.astro`, `about.astro`, …) live in
your repo and can use the same semantic tokens or your own aliases.

## Updating the base

Bump the tag in each site's `package.json` (`#v0.1.0` → `#v0.2.0`) and redeploy.
Sites pin a version, so a base change never silently breaks a live site.

`mindfulnessinc-website` is the reference consumer.
