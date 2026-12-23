// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import starlight from '@astrojs/starlight';
import { satteri } from '@astrojs/markdown-satteri';
import directoryIndexes from './src/integrations/directory-indexes.mjs';
import bareSearchUrls from './src/integrations/bare-search-urls.mjs';
import redirects from './src/redirects.json' with { type: 'json' };
import starlightSidebarTopics from 'starlight-sidebar-topics';
import { topics, topicFolders } from './src/sidebar.mjs';

const schibsted = './node_modules/@fontsource-variable/schibsted-grotesk/files';
const geistMono = './node_modules/@fontsource/geist-mono/files';
const robotoSlab = './node_modules/@fontsource-variable/roboto-slab/files';
const kalam = './node_modules/@fontsource/kalam/files';

// https://astro.build/config
export default defineConfig({
	site: 'https://nodered.org',
	// Emit `local.html` rather than `local/index.html` so URLs keep the
	// Jekyll site's shape (/docs/getting-started/local) and the existing
	// relative links between pages keep working.
	build: { format: 'file' },
	// Old URLs that now point elsewhere: `{ "/old-path": "/new-path" }`.
	// Originally the Jekyll pages' `redirect_from` front matter; add to it when
	// a page moves.
	redirects,
	// The Jekyll site used Kramdown definition lists ("term" then ": definition"),
	// e.g. the settings on /docs/user-guide/runtime/configuration. Sätteri,
	// Astro's Markdown processor, supports them but has them off by default.
	// Starlight adds its own features (asides, heading links) to this processor.
	markdown: {
		processor: satteri({ features: { definitionList: true } }),
	},
	// Fonts are self-hosted from the installed @fontsource packages (no
	// network access at build time). Astro generates fallback fonts with
	// matching metrics, so text doesn't move when the web font arrives, and
	// src/components/Head.astro preloads them. Only the Latin character set
	// is included; anything else uses the fallback font.
	fonts: [
		{
			name: 'Schibsted Grotesk',
			cssVariable: '--font-sans',
			provider: fontProviders.local(),
			options: {
				variants: [
					{ src: [`${schibsted}/schibsted-grotesk-latin-wght-normal.woff2`], weight: '400 900', style: 'normal' },
					{ src: [`${schibsted}/schibsted-grotesk-latin-wght-italic.woff2`], weight: '400 900', style: 'italic' },
				],
			},
			fallbacks: ['sans-serif'],
		},
		{
			name: 'Geist Mono',
			cssVariable: '--font-mono',
			provider: fontProviders.local(),
			options: {
				variants: [
					{ src: [`${geistMono}/geist-mono-latin-400-normal.woff2`], weight: 400, style: 'normal' },
					{ src: [`${geistMono}/geist-mono-latin-500-normal.woff2`], weight: 500, style: 'normal' },
				],
			},
			fallbacks: ['monospace'],
		},
		{
			// The "Node-RED" site title in the header, as on the Jekyll site
			name: 'Roboto Slab',
			cssVariable: '--font-title',
			provider: fontProviders.local(),
			options: {
				variants: [{ src: [`${robotoSlab}/roboto-slab-latin-wght-normal.woff2`], weight: '100 900', style: 'normal' }],
			},
			fallbacks: ['serif'],
		},
		{
			// Handwriting on the homepage: notes around the hero's editor picture,
			// and the "What will you wire up?" photo captions
			name: 'Kalam',
			cssVariable: '--font-hand',
			provider: fontProviders.local(),
			options: {
				// One weight only, for everything handwritten
				variants: [{ src: [`${kalam}/kalam-latin-400-normal.woff2`], weight: 400, style: 'normal' }],
			},
			fallbacks: ['cursive'],
			// No fallback looks like it, so hide the notes for the moment it takes
			// to load (it's preloaded) rather than swap fonts in front of the reader
			display: 'block',
		},
	],
	integrations: [
		starlight({
			title: 'Node-RED',
			// The 404 page is src/content/docs/404.mdx, built like any other page,
			// rather than Starlight's own (which would clash with it)
			disable404Route: true,
			head: [
				// Verifies the site for the project's Mastodon account (the Jekyll
				// footer had a visible rel="me" link to it)
				{ tag: 'link', attrs: { rel: 'me', href: 'https://social.nodered.org/@nodered' } },
				// The sharing image for links to the site (scripts/og-image/home.html,
				// rendered by `npm run og-image`). Blog posts with their own image
				// replace it.
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://nodered.org/og/home.png' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://nodered.org/og/home.png' } },
				// Favicons: Starlight adds /favicon.svg (the Node-RED icon); these
				// cover browsers without SVG favicons, and home-screen bookmarks
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '64x64' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				// Plausible analytics, as on the Jekyll site
				{
					tag: 'script',
					attrs: { defer: true, 'data-domain': 'nodered.org', src: 'https://plausible.io/js/plausible.js' },
				},
			],
			logo: { src: './src/assets/node-red-icon.png' },
			customCss: ['./src/styles/workbench.css'],
			expressiveCode: {
				// The same slightly rounded corners as asides
				styleOverrides: { borderRadius: '0.25rem' },
				// Wrap long lines (indented to match) rather than scroll: macOS hides
				// the scrollbar, so a long line just looks cut off
				defaultProps: { wrap: true },
			},
			// Keeps previous/next links within the current docs section
			routeMiddleware: './src/routeData.ts',
			// Asides and heading links in blog posts too, not just the docs
			markdown: { processedDirs: ['./src/content/blog'] },
			components: {
				Head: './src/components/Head.astro',
				SocialIcons: './src/components/SocialIcons.astro',
				// The title plus a pill with the latest release
				SiteTitle: './src/components/SiteTitle.astro',
				// Adds a phone menu to pages without a sidebar (homepage, blog)
				Header: './src/components/Header.astro',
				// A sun/moon toggle instead of the Dark/Light/Auto select
				ThemeSelect: './src/components/ThemeSelect.astro',
				// Adds the site footer to every page
				PageFrame: './src/components/PageFrame.astro',
				// The homepage hero (the only page with one)
				Hero: './src/components/Hero.astro',
			},
			plugins: [
				// Separate sidebars for the docs and the About pages. See src/sidebar.mjs.
				starlightSidebarTopics(topics, {
					topics: topicFolders,
					// The homepage has no sidebar
					exclude: ['/', '/index', '/404'],
				}),
			],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/node-red/node-red' },
			],
			// The Jekyll docs use ### and #### for their main headings, so
			// include them in the "On this page" list.
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 4 },
		}),
		// After Starlight, so the copies are made after Pagefind has indexed the
		// site and don't appear twice in search results
		directoryIndexes(),
		// After Starlight, which builds the search index this rewrites
		bareSearchUrls(),
	],
});
