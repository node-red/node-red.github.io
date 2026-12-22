// The Atom feed at /feed.xml, as on the Jekyll site: the ten newest posts,
// with their full content. Entry IDs match the Jekyll feed so feed readers
// don't treat existing posts as new.
import type { APIRoute } from 'astro';
import { feedHtml, getPosts, postAuthor, postUrl } from '../lib/blog';

const escape = (text: string) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
	const posts = (await getPosts()).slice(0, 10);
	const home = new URL('/', site!).href;
	const entries = posts.map((post) => {
		const url = new URL(postUrl(post), site!).href;
		const date = post.data.date.toISOString();
		const author = postAuthor(post);
		return `  <entry>
    <title type="html">${escape(post.data.title)}</title>
    <link href="${url}" rel="alternate" type="text/html" title="${escape(post.data.title)}" />
    <published>${date}</published>
    <updated>${date}</updated>
    <id>${url}</id>
    <content type="html" xml:base="${home}">${escape(feedHtml(post, site!))}</content>${
			author ? `\n    <author>\n      <name>${escape(author.name)}</name>\n    </author>` : ''
		}${post.data.excerpt ? `\n    <summary type="html">${escape(post.data.excerpt)}</summary>` : ''}
  </entry>`;
	});

	const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <generator uri="https://astro.build">Astro</generator>
  <link href="${new URL('/feed.xml', site!).href}" rel="self" type="application/atom+xml" />
  <link href="${home}" rel="alternate" type="text/html" />
  <updated>${posts[0]?.data.date.toISOString() ?? new Date().toISOString()}</updated>
  <id>${home}</id>
  <title type="html">Node-RED</title>
${entries.join('\n')}
</feed>
`;
	return new Response(body, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
};
