import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const collections = {
  posts: defineCollection({
    loader: glob({ pattern: '*/index.md', base: './src/content/posts', generateId: ({ entry }) => entry.split('/')[0] }),
    schema: z.object({
      date: z.coerce.date(),
      title: z.string().optional(),
      type: z.enum(['daily', 'series', 'story']).optional(),
      excerpt: z.string().optional(),
      tags: z.array(z.string()).default([]),
      // keyed by file name, e.g. "01.jpg"
      photos: z.record(z.string(), z.object({ alt: z.string().optional(), caption: z.string().optional(), exif: z.string().optional() })).default({}),
    }),
  }),
};
