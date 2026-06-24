import { defineCollection, z } from 'astro:content';

/**
 * Shared blog collection schema. A consuming site re-exports this from its own
 * `src/content/config.ts`:
 *
 *   export { collections } from '@mindfulnessinc/website-base/blog-schema';
 *
 * Blog *content* (the markdown) stays per-site — each brand keeps its own posts.
 */
const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    author: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
  }),
});

export const collections = { blog };
