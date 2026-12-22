import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
	// Blog posts, one Markdown file per post named YYYY-MM-DD-<slug>.md.
	// Rendered by src/pages/blog at /blog/YYYY/MM/DD/<slug>.
	blog: defineCollection({
		loader: glob({ pattern: '*.md', base: './src/content/blog' }),
		schema: z.object({
			title: z.string(),
			date: z.coerce.date(),
			author: z.string().optional(),
			description: z.string().optional(),
			// Social sharing image
			image: z.string().optional(),
			// Shown on the blog index; if left out, the post's first paragraph
			excerpt: z.string().default(''),
			// Extra <head> entries, e.g. Font Awesome for a post that uses its icons
			head: z.array(z.object({ tag: z.string(), attrs: z.record(z.string(), z.string()) })).optional(),
		}),
	}),
};
