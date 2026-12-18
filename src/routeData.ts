// Route middleware for every page. It gives the homepage and section index
// pages their folder address (see useFolderAddress), and keeps the
// previous/next links at the foot of each docs page within the page's section
// (Get started, User guide, ...). By default Starlight follows the whole
// sidebar, so the last page of one section links to the first page of the
// next.
//
// Runs after the starlight-sidebar-topics middleware, which has already
// narrowed the sidebar and links to the current topic (Docs or About).
import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { sectionLabels } from './sidebar.mjs';

type SidebarEntry = StarlightRouteData['sidebar'][number];

type Found = { section: SidebarEntry | null };

/** Finds the current page, and the section group it's in (if any). */
function findCurrent(entries: SidebarEntry[], section: SidebarEntry | null): Found | undefined {
	for (const entry of entries) {
		if (entry.type === 'link') {
			if (entry.isCurrent) return { section };
		} else {
			const found = findCurrent(
				entry.entries,
				sectionLabels.has(entry.label) ? entry : section
			);
			if (found) return found;
		}
	}
}

function hrefsIn(entry: SidebarEntry): Set<string> {
	if (entry.type === 'link') return new Set([entry.href]);
	return new Set(entry.entries.flatMap((child) => [...hrefsIn(child)]));
}

function hasSections(entries: SidebarEntry[]): boolean {
	return entries.some(
		(entry) =>
			entry.type === 'group' && (sectionLabels.has(entry.label) || hasSections(entry.entries))
	);
}

/**
 * Whether a page's address is a folder (`/docs/`) rather than a file
 * (`/docs/faq.html`): the homepage and the index page of each section, as the
 * Jekyll site served them, and the blog's front and listing pages
 * (`/blog/`, `/blog/page/2/`).
 */
function isFolderPage(filePath: string | undefined, pathname: string): boolean {
	if (filePath && /(^|\/)index\.mdx?$/.test(filePath)) return true;
	return /^\/blog(\/page\/\d+)?\.html$/.test(pathname);
}

/**
 * Gives a folder page its folder address (`https://nodered.org/` rather than
 * `.../index.html`, `/docs/` rather than `/docs.html`) in its canonical link and
 * sharing (og:url) tag. With `build.format: 'file'` Starlight gives every page
 * a `.html` address; both forms work, but the folder one is the established URL.
 */
function useFolderAddress(route: StarlightRouteData, pathname: string) {
	if (!isFolderPage(route.entry.filePath, pathname)) return;
	for (const { tag, attrs } of route.head) {
		const isCanonical = tag === 'link' && attrs?.rel === 'canonical';
		const isShareUrl = tag === 'meta' && attrs?.property === 'og:url';
		const key = isCanonical ? 'href' : isShareUrl ? 'content' : undefined;
		if (!key || typeof attrs?.[key] !== 'string') continue;
		const url = new URL(attrs[key]);
		url.pathname = url.pathname.replace(/(\/index)?\.html$/, '/');
		attrs[key] = url.href;
	}
}

export const onRequest = defineRouteMiddleware(({ locals, url }) => {
	useFolderAddress(locals.starlightRoute, url.pathname);

	const { sidebar, pagination, hasSidebar } = locals.starlightRoute;

	// Only docs and About pages: blog posts set their own (older/newer post)
	if (!hasSidebar) return;

	// Docs pages stay within their section. The About sidebar has no
	// sections, so its pages stay within the About sidebar as a whole (the
	// topics plugin doesn't always stop links crossing from one topic to
	// another, e.g. from About back to the last docs page).
	let allowed: Set<string>;
	if (hasSections(sidebar)) {
		const section = findCurrent(sidebar, null)?.section;
		// A docs page outside any section (e.g. the docs landing page) has none
		allowed = section ? hrefsIn(section) : new Set();
	} else {
		allowed = new Set(sidebar.flatMap((entry) => [...hrefsIn(entry)]));
	}

	if (pagination.prev && !allowed.has(pagination.prev.href)) pagination.prev = undefined;
	if (pagination.next && !allowed.has(pagination.next.href)) pagination.next = undefined;
});
