import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Posts per page on the blog index, as on the Jekyll site. */
export const POSTS_PER_PAGE = 9;

// From the Jekyll site's _config.yml. Posts by anyone not listed here show
// the `author` value as written.
const AUTHORS: Record<string, { name: string; url?: string }> = {
	nick: { name: "Nick O'Leary", url: 'https://github.com/knolleary' },
};

/** All posts, newest first. */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection('blog');
	return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** The post's file name without its date, e.g. `version-5-0-released`. */
export function postSlug(post: Post): string {
	return post.id.replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

/** `/blog/YYYY/MM/DD/<slug>`, matching the Jekyll site's permalinks. */
export function postUrl(post: Post): string {
	const [year, month, day] = post.data.date.toISOString().slice(0, 10).split('-');
	return `/blog/${year}/${month}/${day}/${postSlug(post)}`;
}

export function postAuthor(post: Post): { name: string; url?: string } | undefined {
	const { author } = post.data;
	if (!author) return undefined;
	return AUTHORS[author] ?? { name: author };
}

export function formatDate(date: Date): string {
	return date.toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC',
	});
}

/** The blog index URL for a page number: /blog, then /blog/page/2, ... */
export function indexPageUrl(page: number): string {
	return page === 1 ? '/blog' : `/blog/page/${page}`;
}

/**
 * A post's rendered HTML for a feed, with root-relative links and images made
 * absolute (as the Jekyll site's relative-urls-to-absolute plugin did), since
 * feed readers don't know the site's address.
 */
export function feedHtml(post: Post, site: URL): string {
	const html = post.rendered?.html ?? '';
	return html.replace(/(href|src)="(\/[^/"][^"]*)"/g, (_, attr, path) => `${attr}="${new URL(path, site)}"`);
}
