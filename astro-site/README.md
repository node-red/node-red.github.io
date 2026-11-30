# nodered.org: Astro + Starlight spike

An experiment in rebuilding nodered.org with [Astro](https://astro.build) and
[Starlight](https://starlight.astro.build) instead of Jekyll. It still produces
a static site that can be hosted on GitHub Pages.

The live site is still the Jekyll site in the parent directory. Nothing here
affects it.

## What's in the spike

- **All of `/docs`, `/about` and the blog.** Imported from the Jekyll site with
  `scripts/import-jekyll.mjs`.
- **The homepage** (`src/content/docs/index.mdx`), following the "Workbench"
  homepage design: a hero with a picture of the editor (`src/components/Hero.astro`
  replaces Starlight's hero), use cases, how it works, a carousel of community
  nodes, install commands, the community and the sponsors
  (`src/components/home/`). The carousel lists the nodes in
  `src/data/community-nodes.yml`; edit that file to change them. The contributors come
  from `src/data/contributors.yml`, which the importer copies from the Jekyll
  `_data` folder, with avatars from GitHub.
- **The blog** (`src/pages/blog`, `src/components/BlogIndex.astro`,
  `src/lib/blog.ts`): posts are a `blog` content collection imported from
  `_posts`, rendered in Starlight's page layout without a sidebar. The URLs
  match Jekyll: posts at `/blog/YYYY/MM/DD/<slug>`, the index at `/blog` and
  `/blog/page/N`, nine posts per page. Each post links to the next older and
  newer post. Both feeds are kept, with the same URLs and entry IDs so feed
  readers don't see old posts as new: Atom at `/feed.xml` (ten posts) and RSS
  at `/blog/rss/` (five posts).
- **A hand-written docs landing page** at `src/content/docs/docs/index.mdx`,
  replacing the Jekyll `docs/index.html`.
- **One docs sidebar, grouped by audience**: *Using Node-RED* (Get started,
  Tutorials, User guide, Developing flows, FAQ) and *Extending Node-RED*
  (Creating nodes, API reference, Embedding, Developing the core). Each section
  is collapsed until you are in it. Defined in `src/sidebar.mjs`, following the
  order of the Jekyll section index pages and `toc-*.html` includes. Pages
  hidden from the current site's menus (the editor's Settings and Type Editors
  pages, Packaging Subflows) are built but left out of the sidebar.
  A proposed reorganisation by reader journey (*Get started*, *Build flows*,
  *Run Node-RED*, *Extend Node-RED*, *Reference*) is in
  `src/sidebar.proposed.mjs`, not used by the build; to try it,
  `cp src/sidebar.mjs src/sidebar.previous.mjs && cp src/sidebar.proposed.mjs src/sidebar.mjs`.
- **Previous/next links stay within a section.** `src/routeData.ts` (Starlight
  route middleware) drops links that would cross into another section; docs
  pages outside any section, such as the docs landing page, have none.
- **About has its own sidebar**, as it isn't docs. The `starlight-sidebar-topics`
  plugin provides the two sidebars. Docs, Blog and About links in the header
  (`src/components/SocialIcons.astro`) move between the parts of the site.
- **The generated module API reference** (`docs/api/modules/v/*`, JSDoc output)
  is copied through as standalone HTML pages rather than converted. They still
  load their styles from nodered.org.
- **The "Workbench" theme** in `src/styles/workbench.css`: Starlight's colour
  and font variables set to the warm-neutral palette, Schibsted Grotesk and
  Geist Mono, in both light and dark mode.
- **Fonts without a visible swap.** The fonts are loaded with Astro's Fonts
  API (`fonts` in `astro.config.mjs`, rendered by `src/components/Head.astro`).
  They are self-hosted from the `@fontsource` packages, the two files needed
  for the first paint are preloaded, and the fallback fonts are size-adjusted
  to match, so text doesn't move if the web font arrives late.
- **Same URLs as today.** `build.format: 'file'` emits
  `/docs/getting-started/local.html`, so the URLs match the Jekyll site.
  Jekyll built index pages as `<dir>/index.html`, so URLs with a trailing
  slash (`/docs/user-guide/`) worked; `src/integrations/directory-indexes.mjs`
  copies every page to `<name>/index.html` after the build so they still do.
- **Redirects** generated from each page's Jekyll `redirect_from` front matter
  into `src/redirects.json`.
- **A phone menu on pages without a sidebar** (`src/components/Header.astro`):
  Starlight only shows its mobile menu button on pages with a sidebar, so the
  homepage and blog get their own, opening the site links, social links and
  theme toggle.
- **The latest release in the header** (`src/components/SiteTitle.astro`): a
  pill next to the site title showing the current Node-RED version, linked to
  its GitHub release notes. The version is read from the npm registry at build
  time (`src/lib/latest-release.ts`), so it is current as of the last build; if
  the registry can't be reached, the pill is left out and the build continues.
- **A sharing image** (`public/og/home.png`, 1200 x 630) for links to the site
  on Slack, the forum, LinkedIn and so on; blog posts with their own image use
  that instead. It's rendered from `scripts/og-image/home.html` with headless
  Chrome: edit the HTML, then run `npm run og-image` and commit the PNG.
- **A light/dark toggle** (`src/components/ThemeSelect.astro`): a sun/moon
  icon button in place of Starlight's Dark/Light/Auto select. It follows the
  system setting until clicked, and stores the choice the same way Starlight
  does.
- **A site footer on every page** (`src/components/SiteFooter.astro`, added by
  the `PageFrame` override in `src/components/PageFrame.astro`): site links in
  three columns, then the OpenJS Foundation copyright, trademark and legal
  notices from the Jekyll footer. On docs pages it sits to the right of the
  sidebar.
- **Kramdown definition lists** (a term line, then `: definition`), used on
  the Concepts, Configuration and Help style guide pages, via the
  `definitionList` feature of Sätteri, Astro's Markdown processor
  (`markdown.processor` in `astro.config.mjs`).
- **Search** with Pagefind, built into Starlight. It works on the static site
  with no external service.

## Commands

Run these from this directory:

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the dev server at `localhost:4321` |
| `npm run build` | Build the static site into `./dist/` |
| `npm run preview` | Preview the build locally |
| `npm run import [section ...]` | Re-import docs sections from the Jekyll site |
| `npm run og-image` | Re-render the sharing image (needs Google Chrome) |

After changing the code block settings (`expressiveCode` in `astro.config.mjs`),
clear Astro's cache before building: `rm -rf node_modules/.astro .astro`.
Astro caches each page's rendered Markdown, which links the code block
stylesheet by a content-hashed name; the cached pages keep linking the old
name, and code blocks lose their styling.

Search only works in a build (`npm run build && npm run preview`), not in the
dev server.

## Importing docs

`npm run import` imports every section listed in `SECTIONS` in the script.
A section is a folder of the Jekyll site, such as `about` or `docs/api`. To
re-import just one, name it: `npm run import about`, or `npm run import api`
for a docs section.

The importer:

- drops Jekyll-only front matter (`layout`, `toc`, `slug`, `redirect_from`)
- converts `{% highlight %}` blocks to fenced code and removes `{% raw %}`
- converts `<div class="doc-callout">` blocks and the Kramdown
  `{:.doc-callout}` attribute to Starlight asides (`:::note`), turning a
  leading "Note :" into the aside's own label
- converts `<div class="figure">` blocks to `<figure>` with `<figcaption>`
- drops the Kramdown `{:style="..."}` attribute
- pins the URL of pages whose path has capitals (e.g. `api/ui/autoComplete`)
  with a `slug`, as Starlight would otherwise lowercase it
- makes relative links absolute (skipping code), since index pages are now
  served without a trailing slash
- copies files from the site root (`/images`, `/css`, `/js`, `/jquery`) that
  pages reference into `public/`, and files that sit alongside the pages (e.g.
  `user-guide/editor/images`) to the same path under `public/docs`
- compiles a stylesheet a page asks for from its `.scss` source when there is
  no `.css` file, as Jekyll did (`css/node-help.scss` becomes
  `public/css/node-help.css`, used by the Help style guide page)
- adds what the Jekyll layout loaded on every page to just the pages that use
  it: jQuery (the live editor widget demos, the community surveys and the Slack
  invite form) and Font Awesome 4 (the inline toolbar icons in the editor guide,
  copied from `css/font-awesome`)
- imports HTML pages that have front matter (e.g. `about/resources`) as
  Markdown pages, removing blank lines so the HTML isn't misread as Markdown
- copies generated HTML pages (the JSDoc module reference, which uses the
  `barebones` layout) through, giving them a minimal page shell
- makes relative URLs in inline scripts absolute too (`$.getJSON(...)`,
  `fetch(...)`), so the community survey pages still find their data
- lists anything that needs manual attention: leftover Liquid, and HTML
  `<div>` blocks kept as-is

Imported pages are committed so they can be reviewed and hand-edited. Running
the importer again overwrites them.

## Known gaps

- The card grids on the Getting Started and Tutorials index pages
  (`post-preview`) are kept as raw HTML with basic styles. They should become
  Starlight's `<LinkCard>` component.
- The live editor widget demos (API > Editor APIs, Creating nodes) load the
  Node-RED editor stylesheet, which may clash with Starlight's styles. They
  need checking in a browser.
- The `{:.code-tab-html}` / `{:.code-tab-md}` Kramdown attributes on the Help
  style guide page aren't converted. Starlight's `<Tabs>` component would
  replace them.
- The generated module API reference keeps its old look and navigation.
- Blog posts don't have the Jekyll site's click-to-enlarge images yet.
- The importer derives each post's excerpt (shown on the blog index) from its
  first paragraph, as Jekyll did. A post can override it with an `excerpt` in
  its front matter, but re-importing overwrites it.
- The community survey charts and the Slack invite form run their original
  jQuery and d3 code. They need checking in a browser.
- No "Edit this page" links. They need to point at the final location of the
  source files.
- No deployment workflow. Deploying would replace the live site.
