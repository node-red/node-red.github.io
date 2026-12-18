// The RSS feed at /blog/rss/, as on the Jekyll site: the five newest posts,
// with their full content. Served as index.html so the old URL still works.
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { feedHtml, getPosts, postUrl } from '../../../lib/blog';

export const GET: APIRoute = async ({ site }) => {
	const posts = (await getPosts()).slice(0, 5);
	return rss({
		title: 'Node-RED',
		description: 'A visual wiring tool for the Internet of Things',
		site: site!,
		// Item links and IDs as in the Jekyll feed, which had no trailing slash
		trailingSlash: false,
		items: posts.map((post) => ({
			title: post.data.title,
			pubDate: post.data.date,
			link: postUrl(post),
			description: feedHtml(post, site!),
		})),
	});
};
