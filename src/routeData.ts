// Route middleware for every page. It:
// - gives every page its address without `.html` (see bareUrl and
//   usePageAddress), in the links Starlight generates and in the page's
//   canonical link;
// - keeps the previous/next links at the foot of each docs page within the
//   page's section (Get started, User guide, ...). By default Starlight
//   follows the whole sidebar, so the last page of one section links to the
//   first page of the next.
//
// Runs after the starlight-sidebar-topics middleware, which has already
// narrowed the sidebar and links to the current topic (Docs or About).
import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { sectionLabels } from './sidebar.mjs';
import { bareUrl } from './lib/bare-url.mjs';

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
 * (`/docs/faq`): the homepage and the index page of each section, as the
 * Jekyll site served them, and the blog's front and listing pages
 * (`/blog/`, `/blog/page/2/`).
 */
function isFolderPage(filePath: string | undefined, pathname: string): boolean {
	if (filePath && /(^|\/)index\.mdx?$/.test(filePath)) return true;
	return /^\/blog(\/page\/\d+)?(\.html|\/)?$/.test(pathname);
}

/**
 * Sets the page's address in its canonical link and sharing (og:url) tag:
 * the folder address for folder pages (`https://nodered.org/`, `/docs/`) and
 * the bare address for the rest (`/docs/faq`), rather than Starlight's
 * `.html` address. All forms work; these are the established URLs.
 */
function usePageAddress(route: StarlightRouteData, pathname: string) {
	const isFolder = isFolderPage(route.entry.filePath, pathname);
	for (const { tag, attrs } of route.head) {
		const isCanonical = tag === 'link' && attrs?.rel === 'canonical';
		const isShareUrl = tag === 'meta' && attrs?.property === 'og:url';
		const key = isCanonical ? 'href' : isShareUrl ? 'content' : undefined;
		if (!key || typeof attrs?.[key] !== 'string') continue;
		const url = new URL(attrs[key]);
		url.pathname = isFolder
			? url.pathname.replace(/(\/index)?\.html$/, '/')
			: bareUrl(url.pathname);
		attrs[key] = url.href;
	}
}

/** Removes `.html` from the sidebar's links. */
function useBareSidebarLinks(entries: SidebarEntry[]) {
	for (const entry of entries) {
		if (entry.type === 'link') entry.href = bareUrl(entry.href);
		else useBareSidebarLinks(entry.entries);
	}
}

export const onRequest = defineRouteMiddleware(({ locals, url }) => {
	const route = locals.starlightRoute;
	usePageAddress(route, url.pathname);
	route.siteTitleHref = bareUrl(route.siteTitleHref);

	const { sidebar, pagination, hasSidebar } = route;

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

	// After the checks above, which compare Starlight's own hrefs
	useBareSidebarLinks(sidebar);
	if (pagination.prev) pagination.prev.href = bareUrl(pagination.prev.href);
	if (pagination.next) pagination.next.href = bareUrl(pagination.next.href);
});
