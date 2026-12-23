/**
 * A site URL without `.html`: `/docs/faq.html#x` becomes `/docs/faq#x`, and
 * `/docs/index.html` becomes `/docs/`. With `build.format: 'file'` Starlight
 * links to every page's `.html` file; GitHub Pages serves the same page
 * without the extension, which is the address the site uses. Anything other
 * than a root-relative path (`/...`) is returned unchanged.
 *
 * Used by the route middleware (src/routeData.ts) for the links Starlight
 * generates, and after the build for the search index
 * (src/integrations/bare-search-urls.mjs).
 *
 * @param {string} href
 * @returns {string}
 */
export function bareUrl(href) {
	return href.replace(
		/^(\/(?:[^?#]*\/)?)(?:index|([^/?#]+))\.html(?=[?#]|$)/,
		(_, folder, name = '') => folder + name
	);
}
