// Pagefind (the site search) indexes the built files, so its results link to
// each page's `.html` file (/docs/faq.html). The site uses addresses without
// the extension (/docs/faq; see src/lib/bare-url.mjs), so after the
// build rewrite the URL stored for each page in the search index.
//
// Each page's entry is a "fragment" file in dist/pagefind/fragment/: gzipped
// JSON behind a `pagefind_dcd` marker. Its `url` is the only URL Pagefind
// stores; the links to headings within a page are made from it in the
// browser. Must run after Starlight, which builds the index.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bareUrl } from '../lib/bare-url.mjs';

const MARKER = 'pagefind_dcd';

export default function bareSearchUrls() {
	return {
		name: 'bare-search-urls',
		hooks: {
			'astro:build:done': async ({ dir, logger }) => {
				const fragments = path.join(fileURLToPath(dir), 'pagefind', 'fragment');
				let names;
				try {
					names = await readdir(fragments);
				} catch {
					logger.warn('No search index found; search results keep their .html URLs');
					return;
				}
				let changed = 0;
				for (const name of names) {
					const file = path.join(fragments, name);
					const text = gunzipSync(await readFile(file)).toString('utf8');
					if (!text.startsWith(MARKER)) continue;
					const fragment = JSON.parse(text.slice(MARKER.length));
					const url = bareUrl(fragment.url);
					if (url === fragment.url) continue;
					fragment.url = url;
					await writeFile(file, gzipSync(MARKER + JSON.stringify(fragment)));
					changed++;
				}
				logger.info(`Removed .html from ${changed} search result URLs`);
			},
		},
	};
}
