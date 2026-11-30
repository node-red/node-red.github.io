// Jekyll built every page written as <dir>/index.md (section index pages, the
// About pages, the blog index pages, redirects) as <dir>/index.html, so their
// URLs work with a trailing slash (/docs/user-guide/). This site builds pages
// as files (/docs/user-guide.html), and GitHub Pages only serves
// <dir>/index.html for a URL that ends in a slash.
//
// After the build, copy every generated page to <name>/index.html as well, so
// each URL works with or without the slash. Files copied through unchanged
// from public/ (such as the generated JSDoc reference) are left alone.
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export default function directoryIndexes() {
	return {
		name: 'directory-indexes',
		hooks: {
			'astro:build:done': async ({ assets, logger }) => {
				let copied = 0;
				for (const urls of assets.values()) {
					for (const url of urls) {
						const file = fileURLToPath(url);
						const name = path.basename(file);
						if (!name.endsWith('.html') || name === 'index.html' || name === '404.html') continue;
						const folder = file.slice(0, -'.html'.length);
						await mkdir(folder, { recursive: true });
						await copyFile(file, path.join(folder, 'index.html'));
						copied++;
					}
				}
				logger.info(`Copied ${copied} pages to <name>/index.html`);
			},
		},
	};
}
