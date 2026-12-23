node-red.github.io
==================

The source of [nodered.org](https://nodered.org): the homepage, the
documentation, the blog and the About pages. It's built with
[Astro](https://astro.build) and [Starlight](https://starlight.astro.build)
into a static site, and deployed to GitHub Pages.

## Contributing / Fixes

For simple typos and single line fixes please just raise an issue pointing out
our mistakes. For larger changes, please discuss them on the
[forum](https://discourse.nodered.org) or [Slack team](https://nodered.org/slack/)
#docs channel.

If you need to raise a pull request please read our
[contribution guidelines](https://github.com/node-red/node-red/blob/main/CONTRIBUTING.md)
before doing so.

## Where things are

| To change | Edit |
| :--- | :--- |
| A docs page | `src/content/docs/docs/<section>/<page>.md` |
| An About page | `src/content/docs/about/...` |
| A blog post | `src/content/blog/YYYY-MM-DD-<slug>.md` |
| A Cookbook recipe | `src/content/docs/cookbook/<category>/<recipe>.mdx`, with its flow in `<recipe>.flow.json` (see `/cookbook/contributing`) |
| The Cookbook index and its sidebar | `src/data/cookbook.json` |
| The docs sidebar | `src/sidebar.mjs` |
| The homepage | `src/content/docs/index.mdx` (hero text and buttons) and `src/components/home/` (each section) |
| The community nodes on the homepage | `src/data/community-nodes.yml` |
| The contributors on the homepage | `src/data/contributors.yml` |
| Images and other files served as-is | `public/` (served from the site root) |
| Redirects from old URLs | `src/redirects.json` |
| The site's colours and type | `src/styles/workbench.css` |

A page's URL follows its path under `src/content/docs`:
`src/content/docs/docs/getting-started/local.md` is
`/docs/getting-started/local`. A folder's `index.md` is the folder's own page
(`/docs/getting-started/`).

### Writing a docs page

Docs pages are Markdown with a little front matter:

```md
---
title: Running locally
description: Installing and running Node-RED on your own computer.
---
```

New pages also need adding to `src/sidebar.mjs` to appear in the sidebar.
Notes and warnings use Starlight's asides:

```md
:::note
Something worth knowing.
:::
```

### Writing a blog post

Add a Markdown file named after the date and the post's URL slug, e.g.
`src/content/blog/2026-06-09-version-5-0-released.md` for
`/blog/2026/06/09/version-5-0-released`:

```md
---
title: Version 5.0 released
date: 2026-06-09
author: nick
image: /blog/content/images/2026/06/nr5-social.png
---
```

`author` is a name, or a key in `AUTHORS` in `src/lib/blog.ts` for a linked
name. `image` (optional) is the post's sharing image. The blog index shows the
post's first paragraph; set `excerpt` in the front matter to show something
else. Put a post's images under `public/blog/content/images/YYYY/MM/`.

### Writing a Cookbook entry

A Cookbook recipe solves one specific problem using only the nodes that come
with Node-RED. The page readers see, `/cookbook/contributing`
(`src/content/docs/cookbook/contributing.md`), covers how to structure and
word a recipe. The practical steps are:

1. **Pick a category folder** under `src/content/docs/cookbook/`: `messages`,
   `context`, `function`, `routing`, `timing`, `sequences`, `flows`,
   `errors`, `formats`, `files`, `http` or `mqtt`. The folder is part of the
   URL, so `timing/rate-limit-messages.mdx` is
   `/cookbook/timing/rate-limit-messages`.
2. **Build the example flow in Node-RED**, check it works, and export it into
   `<recipe>.flow.json` next to the page. Drive it with Inject nodes and show
   the results in Debug nodes, so it works on its own once imported. The page
   draws the flow from this file, so no screenshot is needed.
3. **Write `<recipe>.mdx`**. It's MDX rather than Markdown so it can draw
   the flow:

   ```mdx
   ---
   title: Rate limit messages
   description: You want to limit how many messages pass through a flow.
   ---

   import FlowExample from '../../../../components/cookbook/FlowExample.astro';
   import flow from './rate-limit-messages.flow.json';

   ## Problem

   You want to limit how many messages pass through a flow.

   ## Solution

   Use a <code class="node">Delay</code> node in rate limit mode.

   ### Example

   <FlowExample flow={flow} />

   ## Discussion

   Why it works, its options and its pitfalls.
   ```

   The `description` is shown in search results. Make it the Problem
   sentence. Write node names as `<code class="node">Delay</code>`. In MDX,
   `{`, `}` and `<` in ordinary text are read as code, so put them in
   back-ticks.
4. **List it in `src/data/cookbook.json`**, in its category's `recipes`, as
   `"<folder>/<recipe>"`. That list sets the order on the
   Cookbook index (`/cookbook/`) and in the sidebar. The build fails if a
   recipe isn't listed, or a listed one doesn't exist.
5. **Check the page** with `npm run dev`. The flow is drawn in the browser,
   so look at the page rather than only running the build. Use the drawing's
   **Copy** button to import the flow into Node-RED.

Link to other recipes with their full path, such as
`[Rate limit messages](/cookbook/timing/rate-limit-messages)`. Images a
recipe needs go in `public/cookbook/<folder>/`.

## Running the site locally

You'll need [Node.js](https://nodejs.org) 22.23.4 or later.

    git clone https://github.com/{your-github}/node-red.github.io
    cd node-red.github.io
    npm install
    npm run dev

Then open [`http://localhost:4321/`](http://localhost:4321/). Changes appear
as you save them.

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the dev server at `localhost:4321` |
| `npm run build` | Build the static site into `./dist/` |
| `npm run preview` | Preview the build locally |
| `npm run og-image` | Re-render the sharing image (needs Google Chrome) |

Search only works in a build (`npm run build && npm run preview`), not in the
dev server.

After changing the code block settings (`expressiveCode` in `astro.config.mjs`),
clear Astro's cache before building: `rm -rf node_modules/.astro .astro`.
Astro caches each page's rendered Markdown, which links the code block
stylesheet by a content-hashed name; the cached pages keep linking the old
name, and code blocks lose their styling.

## Deployment

`.github/workflows/deploy-site.yml` builds the site and deploys it to GitHub
Pages on every push to `main`. Pull requests are built but not deployed, to
catch a broken build before merging. The workflow can also be run by hand from
the Actions tab, e.g. to update the Node-RED version shown in the header after
a release (it's read from npm when the site is built).

The repository's Pages source must be set to "GitHub Actions"
(Settings › Pages › Build and deployment › Source). `public/CNAME` keeps the
`nodered.org` domain.

## How the site works

- **Starlight** provides the docs layout, sidebar, search and dark mode.
  Several of its components are replaced to fit the site's design (the
  `components` overrides in `astro.config.mjs`, in `src/components/`).
- **The same URLs as the previous (Jekyll) site.** `build.format: 'file'`
  emits `/docs/getting-started/local.html`, and
  `src/integrations/directory-indexes.mjs` also copies every page to
  `<name>/index.html` after the build, so URLs with a trailing slash
  (`/docs/user-guide/`) work too. Section index pages give their folder URL as
  their canonical address (`src/routeData.ts`).
- **Two sidebars**: one for the docs, grouped by audience (*Using Node-RED* and
  *Extending Node-RED*), and one for About, from the `starlight-sidebar-topics`
  plugin. Previous/next links stay within a docs section (`src/routeData.ts`).
  Pages hidden from the menus (the editor's Settings and Type Editors pages,
  Packaging Subflows) are built but left out of the sidebar. A proposed
  reorganisation by reader journey is in `src/sidebar.proposed.mjs`, not used
  by the build.
- **The blog** (`src/pages/blog`, `src/components/BlogIndex.astro`,
  `src/lib/blog.ts`) uses Starlight's page layout without a sidebar: posts at
  `/blog/YYYY/MM/DD/<slug>`, the index at `/blog` and `/blog/page/N`, nine posts
  a page. The Atom feed (`/feed.xml`, ten posts) and RSS feed (`/blog/rss/`,
  five posts) keep the previous site's URLs and entry IDs, so feed readers
  don't see old posts as new.
- **The homepage** (`src/content/docs/index.mdx`, `src/components/Hero.astro`,
  `src/components/home/`) has a picture of the editor with handwritten notes,
  sketches of what people build, a carousel of community nodes, install
  commands, the community and the sponsors.
- **The latest release in the header** (`src/components/SiteTitle.astro`) is
  read from the npm registry at build time (`src/lib/latest-release.ts`); if
  the registry can't be reached, it's left out and the build continues.
- **Fonts** are self-hosted from `@fontsource` packages with Astro's Fonts API
  (`fonts` in `astro.config.mjs`, rendered by `src/components/Head.astro`),
  with the first-paint files preloaded and size-matched fallbacks, so text
  doesn't jump when the fonts arrive. The handwriting font (Kalam) is only
  loaded on the homepage.
- **The sharing image** (`public/og/home.png`) is rendered from
  `scripts/og-image/home.html`: edit the HTML, run `npm run og-image` and
  commit the PNG. Blog posts with their own `image` use that instead.
- **The Cookbook** (`/cookbook`) used to be a separate Jekyll site,
  cookbook.nodered.org. `scripts/import-cookbook.mjs` converted it once, and
  is kept as the record of how. Don't run it again: it replaces the recipe
  folders and `src/data/cookbook.json`, losing any edits made here. Recipes
  are drawn by `src/components/cookbook/FlowExample.astro`, using
  `@flowfuse/flow-renderer`. That component works around two renderer bugs:
  Debug node labels, and flows cut off at the right.
- **Analytics** with Plausible (the `head` entries in `astro.config.mjs`).
- **The generated module API reference** (`public/docs/api/modules/v/*`,
  JSDoc output) is served as standalone HTML pages with its own look.
- **Kramdown definition lists** (a term line, then `: definition`) work via the
  `definitionList` feature of Sätteri, Astro's Markdown processor.

## Known gaps

- The card grids on the Getting Started and Tutorials index pages
  (`post-preview`) are raw HTML with basic styles. They should become
  Starlight's `<LinkCard>` component.
- The live editor widget demos (API > Editor APIs, Creating nodes) load the
  Node-RED editor stylesheet, which may clash with Starlight's styles.
- The `{:.code-tab-html}` / `{:.code-tab-md}` Kramdown attributes on the Help
  style guide page aren't converted. Starlight's `<Tabs>` component would
  replace them.
- Blog posts don't have the previous site's click-to-enlarge images.
- The community survey charts and the Slack invite form run their original
  jQuery and d3 code.
- No "Edit this page" links yet.
