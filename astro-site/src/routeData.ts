// Keeps the previous/next links at the foot of each docs page within the
// page's section (Get started, User guide, ...). By default Starlight follows
// the whole sidebar, so the last page of one section links to the first page
// of the next.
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

export const onRequest = defineRouteMiddleware(({ locals }) => {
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
