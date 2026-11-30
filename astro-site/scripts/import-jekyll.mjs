#!/usr/bin/env node
// Imports sections of the Jekyll site (the parent directory) into
// Starlight's content collection. It is safe to re-run: it overwrites the
// imported pages, the redirect map and the copied images.
//
//   node scripts/import-jekyll.mjs [section ...]
//
// A section is a folder of the Jekyll site, e.g. `about` or `docs/api`; a
// bare name like `api` means a docs section. `_posts` imports the blog, and
// `_data` the data files the homepage uses. With no arguments, it imports the
// sections listed in SECTIONS.

import { readFile, writeFile, mkdir, readdir, copyFile, access } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import * as sass from 'sass';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, '..');
const jekyllRoot = path.resolve(siteRoot, '..');

const SECTIONS = [
    'docs/getting-started',
    'docs/user-guide',
    'docs/tutorials',
    'docs/developing-flows',
    'docs/creating-nodes',
    'docs/api',
    'docs/faq',
    'docs/telemetry',
    'docs/developing',
    'about',
    '_posts',
    '_data',
];

// Jekyll data files used by the site (e.g. the homepage's contributors)
const DATA_FILES = ['contributors.yml'];

// Jekyll front matter keys that have no meaning in Starlight. `slug` is the
// important one: Jekyll used it as a breadcrumb label, but Starlight uses it
// to set the page URL.
const DROP_KEYS = new Set(['layout', 'toc', 'slug', 'redirect_from']);

const IGNORE_FILES = new Set(['.DS_Store']);

const redirects = {};
const siteAssets = new Set();
const report = [];

async function walk(dir) {
    const files = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        if (IGNORE_FILES.has(entry.name)) {
            continue;
        }
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await walk(full)));
        } else {
            files.push(full);
        }
    }
    return files;
}

function splitFrontMatter(source) {
    // The front matter may be empty (`---` straight after `---`)
    const match = source.match(/^---\r?\n(?:([\s\S]*?)\r?\n)?---\r?\n?/);
    if (!match) {
        return { data: {}, body: source };
    }
    return { data: YAML.parse(match[1] ?? '') ?? {}, body: source.slice(match[0].length) };
}

// <div class="doc-callout"> blocks become Starlight asides. A leading
// "<em>Note</em> :" is dropped, as the aside already says "Note"; any other
// label, such as "Temporary Note:", becomes the aside's title.
function convertCallouts(body) {
    const open = /<div class="doc-callout"[^>]*>/g;
    let out = '';
    let pos = 0;
    let match;
    while ((match = open.exec(body))) {
        // Find the matching </div>, allowing for nested divs
        const tags = /<\/?div\b[^>]*>/g;
        tags.lastIndex = open.lastIndex;
        let depth = 1;
        let tag;
        while (depth && (tag = tags.exec(body))) {
            depth += tag[0].startsWith('</') ? -1 : 1;
        }
        if (depth) {
            break;
        }

        const lineStart = body.lastIndexOf('\n', match.index) + 1;
        const before = body.slice(lineStart, match.index);
        const indent = /^[ \t]*$/.test(before) ? before : '';
        let inner = body.slice(open.lastIndex, tag.index);

        let type = 'note';
        let title = '';
        const label = inner.match(/^\s*<(em|b|strong|i)>\s*([^<]*?)\s*:?\s*<\/\1>\s*:?\s*/i);
        if (label && /note|warning|tip|important/i.test(label[2])) {
            inner = inner.slice(label[0].length).replace(/^[a-z]/, (c) => c.toUpperCase());
            if (/warning|important/i.test(label[2])) {
                type = 'caution';
            }
            if (!/^(notes?|warning|tip)$/i.test(label[2])) {
                title = `[${label[2]}]`;
            }
        }

        // When the text starts on the same line as the <div>, its first line
        // has no indentation of its own, so leave it out of the common indent.
        const firstLineInline = !/^[ \t]*\n/.test(inner);
        const lines = inner.replace(/^\s*\n|\s+$/g, '').split('\n');
        const indented = lines.filter((l, i) => l.trim() && !(firstLineInline && i === 0));
        const common = indented.length
            ? Math.min(...indented.map((l) => l.match(/^[ \t]*/)[0].length))
            : 0;
        const content = lines
            .map((l, i) => {
                if (!l.trim()) {
                    return '';
                }
                return indent + (firstLineInline && i === 0 ? l.trimStart() : l.slice(common));
            })
            .join('\n');

        out += body.slice(pos, indent ? lineStart : match.index);
        out += `\n${indent}:::${type}${title}\n${content}\n${indent}:::\n`;
        pos = tags.lastIndex;
        open.lastIndex = tags.lastIndex;
    }
    return out + body.slice(pos);
}

// <div class="figure"><img><p class="caption"> -> <figure><img><figcaption>
function convertFigures(body) {
    return body.replace(
        /<div class="figure( [^"]*)?">\s*(<img[^>]*>)\s*<p class="caption">([\s\S]*?)<\/p>\s*<\/div>/g,
        (_, extra, img, caption) =>
            `<figure${extra ? ` class="${extra.trim()}"` : ''}>\n  ${img}\n  <figcaption>${caption.trim()}</figcaption>\n</figure>`
    );
}

// Kramdown allows a table with no header row: it starts with the separator
// line (`-----|----`). GitHub-flavoured Markdown requires a header, so add an
// empty one; workbench.css hides header rows with no text.
function convertHeaderlessTables(body) {
    return body.replace(
        /(^|\n[ \t]*\n)([ \t]*)(\|?[ \t]*:?-{2,}:?[ \t]*(?:\|[ \t]*:?-{2,}:?[ \t]*)+\|?)[ \t]*\n/g,
        (_, before, indent, separator) => {
            const columns = separator.replace(/^\||\|$/g, '').split('|').length;
            return `${before}${indent}|${' |'.repeat(columns)}\n${indent}${separator}\n`;
        }
    );
}

// Images sized only by a height attribute (the OS logos on the install pages)
// are inline icons. Starlight's content styles set every image to
// `height: auto; display: block`, which overrides the attribute, so set the
// height inline and mark them with a class (styled in workbench.css).
function sizeIconImages(body) {
    return body.replace(/<img\b[^>]*>/g, (tag) => {
        const height = tag.match(/\sheight="(\d+)(?:px)?"/);
        if (!height || /\swidth=|\sclass=/.test(tag)) {
            return tag;
        }
        const style = `height: ${height[1]}px`;
        const withStyle = /\sstyle="/.test(tag)
            ? tag.replace(/\sstyle="([^"]*)"/, (_, existing) => ` style="${existing.replace(/;?\s*$/, '; ')}${style}"`)
            : tag.replace(/^<img\b/, `<img style="${style}"`);
        return withStyle.replace(/^<img\b/, '<img class="nr-inline-icon"');
    });
}

// Some fenced code blocks are indented further than their fence, e.g. a fence
// at 3 spaces in a list item with its code at 4. Markdown keeps the extra
// space in the code, so each line starts one character in. Remove any
// indentation the code has beyond its fence.
function dedentCodeBlocks(body) {
    return body.replace(/^([ \t]*)(```[^\n]*\n)([\s\S]*?)(^[ \t]*```[ \t]*$)/gm, (_, indent, open, code, close) => {
        const lines = code.split('\n');
        const depths = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
        const extra = depths.length ? Math.min(...depths) - indent.length : 0;
        if (extra <= 0) {
            return indent + open + code + close;
        }
        return indent + open + lines.map((l) => l.slice(Math.min(extra, l.match(/^ */)[0].length))).join('\n') + close;
    });
}

// Kramdown block attributes ({:...} on the line after a block).
function convertKramdown(body) {
    return (
        body
            // A paragraph marked as a callout becomes a Starlight aside
            .replace(/((?:^.+\n)+)^{:\.doc-callout}[ \t]*$/gm, ':::note\n$1:::')
            // Inline styles were only cosmetic
            .replace(/^{:style="[^"]*"}[ \t]*\n?/gm, '')
            // Image sizes: ![alt](src){:width="60%"} -> <img width>
            .replace(
                /!\[([^\]]*)\]\(([^)\s]+)\){:\s*width="([^"]+)"\s*}/g,
                (_, alt, src, width) => `<img src="${src}" alt="${alt}" width="${width}">`
            )
    );
}

function convertLiquid(body, file) {
    // Anything inside {% raw %} is literal text (e.g. Mustache examples), so
    // leave it out when checking for Liquid the importer doesn't handle.
    const outsideRaw = body.replace(/{%-?\s*raw\s*-?%}[\s\S]*?{%-?\s*endraw\s*-?%}/g, '');
    const unhandled = (outsideRaw.match(/{%[^%]*%}|{{[^}]*}}/g) ?? []).filter(
        (tag) => !/^{%-?\s*(end)?highlight\b/.test(tag)
    );
    if (unhandled.length) {
        report.push(`${file}: unconverted Liquid: ${[...new Set(unhandled)].join(', ')}`);
    }

    let out = convertHeaderlessTables(convertKramdown(body));
    const kramdown = out.match(/{:[^}]*}/g);
    if (kramdown) {
        report.push(`${file}: Kramdown attributes not supported: ${[...new Set(kramdown)].join(', ')}`);
    }

    // {% highlight lang %} ... {% endhighlight %} -> fenced code blocks
    out = out.replace(/^([ \t]*){%-?\s*highlight\s+(\w+)[^%]*-?%}[ \t]*\r?\n?/gm, '$1```$2\n');
    out = out.replace(/^([ \t]*){%-?\s*endhighlight\s*-?%}[ \t]*$/gm, '$1```');
    // {% raw %} only existed to stop Liquid processing; Starlight doesn't need it
    out = out.replace(/{%-?\s*(end)?raw\s*-?%}/g, '');
    return out;
}

// Jekyll served a page at /<dir>/<name> and an index page at /<dir>/, so
// relative links on both resolved against <dir>. Pages are now emitted as
// files (/<dir>.html for an index), which would change that, so make
// relative links absolute.
function absolutiseLinks(body, baseUrl) {
    const resolve = (link) => {
        if (/^([a-z]+:|\/|#)/i.test(link)) {
            return link;
        }
        return path.posix.join(baseUrl, link);
    };
    // Leave fenced and inline code alone: examples may contain href="..."
    const code = /(^[ \t]*```[\s\S]*?^[ \t]*```|`[^`\n]+`)/gm;
    return body
        .split(code)
        .map((part, i) =>
            i % 2
                ? part
                : part
                      .replace(/(\]\()([^)\s]+)/g, (_, prefix, link) => prefix + resolve(link))
                      .replace(/((?:href|src)=")([^"]+)/g, (_, prefix, link) => prefix + resolve(link))
                      // URLs that inline scripts load, e.g. $.getJSON("data.json")
                      .replace(
                          /((?:getJSON|fetch|d3\.json|d3\.csv)\(\s*)(["'])([^"']+)\2/g,
                          (_, prefix, quote, link) => prefix + quote + resolve(link) + quote
                      )
        )
        .join('');
}

// Generated HTML pages (the JSDoc module API reference) that relied on a
// Jekyll layout for their <head>. Strip the Jekyll parts and give them a
// minimal page shell, styled like the older versions that were committed
// as complete HTML files.
function standalonePage(source) {
    const { body } = splitFrontMatter(source);
    const content = body.replace(/{%[^%]*%}/g, '');
    const heading = content.match(/<h[12][^>]*>\s*([^<]+?)\s*<\/h[12]>/);
    const title = heading ? `${heading[1]} - Node-RED` : 'Node-RED';
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title}</title>
    <link href="https://nodered.org/css/simplegrid.css" rel="stylesheet" media="screen">
    <link href="https://nodered.org/css/style.css" rel="stylesheet" media="screen">
</head>
<body>
${content.trim()}
</body>
</html>
`;
}

// Site-wide files from the Jekyll root (/images, /css, /js, /jquery) that
// pages reference are copied to the same path under public/.
const SITE_ASSETS = /(?:src="|\]\(|href=")(\/(?:images|css|js|jquery)\/[^")\s]+)/g;
const JQUERY = '/jquery/js/jquery-1.9.1.js';
// The Jekyll layout loaded Font Awesome 4 on every page, for the icons the
// editor guide shows inline (<i class="fa fa-plus">)
const FONT_AWESOME_DIR = '/css/font-awesome';
const FONT_AWESOME = `${FONT_AWESOME_DIR}/css/font-awesome.min.css`;
let fontAwesomeUsed = false;

function collectAssets(body) {
    for (const m of body.matchAll(SITE_ASSETS)) {
        siteAssets.add(m[1]);
    }
}

// The page's text without its code, for spotting markup that is rendered
// rather than shown as an example
function withoutCode(body) {
    return body.replace(/^[ \t]*```[\s\S]*?^[ \t]*```|`[^`\n]+`/gm, '');
}

// <head> entries for what the Jekyll layout loaded on every page, added only
// to the pages that need them:
// - jQuery, for live widget demos (e.g. the TypedInput API page) and inline
//   scripts (e.g. the community surveys)
// - Font Awesome, for inline icons (e.g. the editor guide's toolbar buttons)
function pageHead(body) {
    const head = [];
    if (/<script src="\/js\/|<script>[\s\S]*?\$[.(]/.test(body)) {
        head.push({ tag: 'script', attrs: { src: JQUERY } });
        siteAssets.add(JQUERY);
    }
    if (/<i\b[^>]*\bclass="[^"]*\bfa\b/.test(withoutCode(body))) {
        head.push({ tag: 'link', attrs: { rel: 'stylesheet', href: FONT_AWESOME } });
        fontAwesomeUsed = true;
    }
    return head;
}

// Jekyll pages written as HTML (e.g. about/resources/index.html) are imported
// as Markdown, which allows raw HTML. Markdown ends an HTML block at a blank
// line and treats the indented lines after it as code, so drop blank lines.
function htmlPageToMarkdown(body, file) {
    if (/<pre\b/.test(body)) {
        report.push(`${file}: HTML page with <pre>; check its blank lines survived`);
        return body;
    }
    return body.replace(/\n[ \t]*(?=\n)/g, '');
}

async function importSection(section) {
    const srcDir = path.join(jekyllRoot, section);
    const destDir = path.join(siteRoot, 'src/content/docs', section);
    const assetDir = path.join(siteRoot, 'public', section);

    let pages = 0;
    let assets = 0;
    let standalone = 0;
    for (const file of await walk(srcDir)) {
        const relPath = path.relative(srcDir, file);
        const relDir = path.dirname(relPath);
        const baseUrl = path.posix.join('/', section, relDir === '.' ? '' : relDir.split(path.sep).join('/'));

        const source = /\.(md|html)$/.test(file) ? await readFile(file, 'utf8') : null;
        const { data, body } = source ? splitFrontMatter(source) : { data: {} };
        const isHtmlPage = file.endsWith('.html') && source.startsWith('---') && data.layout !== 'barebones';

        if (!file.endsWith('.md') && !isHtmlPage) {
            // Images, generated API reference pages and other files that live
            // alongside the pages keep their URL by being copied to the same
            // path under public/.
            await mkdir(path.join(assetDir, relDir), { recursive: true });
            if (source?.startsWith('---')) {
                await writeFile(path.join(assetDir, relPath), standalonePage(source));
                standalone++;
            } else {
                await copyFile(file, path.join(assetDir, relPath));
            }
            assets++;
            continue;
        }

        const rel = path.join(section, relPath);
        const name = path.basename(relPath, path.extname(relPath));
        const url = name === 'index' ? baseUrl : path.posix.join(baseUrl, name);

        for (const from of [].concat(data.redirect_from ?? [])) {
            redirects[from.replace(/\/$/, '')] = url;
        }

        const frontMatter = Object.fromEntries(
            Object.entries(data).filter(([key]) => !DROP_KEYS.has(key))
        );
        // Starlight lowercases URLs taken from file paths; pin the original
        // casing (e.g. /docs/api/ui/autoComplete) so existing links still work.
        if (/[A-Z]/.test(url)) {
            frontMatter.slug = url.replace(/^\//, '');
        }
        if (!frontMatter.title) {
            report.push(`${rel}: no title in front matter`);
        }

        const markdown = isHtmlPage ? htmlPageToMarkdown(body, rel) : body;
        const converted = absolutiseLinks(
            sizeIconImages(convertFigures(convertCallouts(convertLiquid(dedentCodeBlocks(markdown), rel)))),
            baseUrl
        );
        collectAssets(converted);
        const head = pageHead(converted);
        if (head.length) {
            frontMatter.head = head;
        }

        const htmlBlocks = (converted.match(/<div class="[^"]+"/g) ?? []).length;
        if (htmlBlocks) {
            report.push(`${rel}: ${htmlBlocks} HTML <div> block(s) kept as-is`);
        }

        const output = `---\n${YAML.stringify(frontMatter)}---\n\n${converted.trimStart()}`;
        await mkdir(path.join(destDir, relDir), { recursive: true });
        await writeFile(path.join(destDir, relDir, `${name}.md`), output);
        pages++;
    }
    if (standalone) {
        report.push(`${section}: ${standalone} Jekyll HTML pages copied as standalone pages`);
    }
    console.log(`Imported ${pages} pages and ${assets} other files from ${section}`);
}

// Blog posts (_posts/YYYY-MM-DD-slug.md) go to the `blog` content collection,
// which src/pages/blog renders at the same URLs as Jekyll:
// /blog/YYYY/MM/DD/slug. Their images in /blog/content are copied as-is.
async function importPosts() {
    const srcDir = path.join(jekyllRoot, '_posts');
    const destDir = path.join(siteRoot, 'src/content/blog');
    await mkdir(destDir, { recursive: true });

    let pages = 0;
    for (const file of await readdir(srcDir)) {
        const match = file.match(/^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/);
        if (!match) {
            report.push(`_posts/${file}: not named YYYY-MM-DD-slug.md, skipped`);
            continue;
        }
        const [, year, month, day] = match;
        const rel = path.join('_posts', file);
        const { data, body } = splitFrontMatter(await readFile(path.join(srcDir, file), 'utf8'));

        // Relative links resolved against the post's folder, /blog/YYYY/MM/DD
        const baseUrl = `/blog/${year}/${month}/${day}`;
        const converted = absolutiseLinks(convertFigures(convertCallouts(convertLiquid(dedentCodeBlocks(body), rel))), baseUrl);
        collectAssets(converted);
        const head = pageHead(converted);

        const frontMatter = {
            title: data.title,
            date: `${year}-${month}-${day}`,
            ...(data.author && { author: data.author }),
            ...(data.description && { description: data.description }),
            ...(data.image && { image: data.image }),
            excerpt: excerptOf(converted),
            ...(head.length && { head }),
        };
        const output = `---\n${YAML.stringify(frontMatter)}---\n\n${converted.trimStart()}`;
        await writeFile(path.join(destDir, file), output);
        pages++;
    }

    const contentDir = path.join(jekyllRoot, 'blog/content');
    let assets = 0;
    for (const file of await walk(contentDir)) {
        const to = path.join(siteRoot, 'public/blog/content', path.relative(contentDir, file));
        await mkdir(path.dirname(to), { recursive: true });
        await copyFile(file, to);
        assets++;
    }
    console.log(`Imported ${pages} blog posts and ${assets} files from blog/content`);
}

// Jekyll's default excerpt: the post's first paragraph, as plain text. Blocks
// with no text of their own (an image, a heading, a list) are skipped.
function excerptOf(markdown) {
    for (const block of markdown.split(/\n\s*\n/)) {
        if (/^\s*(<|#|---|- |\* |```|:::)/.test(block)) {
            continue;
        }
        const text = block
            .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
            .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/<[^>]+>/g, '')
            .replace(/[*_`]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        if (text) {
            return text;
        }
    }
    return '';
}

// Jekyll compiles a .scss file (with front matter) to the .css file of the
// same name, e.g. css/node-help.scss -> /css/node-help.css. Do the same when a
// page asks for a .css file that only exists as .scss.
async function compileSass(cssPath, to) {
    if (!cssPath.endsWith('.css')) {
        return false;
    }
    const scssPath = cssPath.replace(/\.css$/, '.scss');
    let source;
    try {
        source = await readFile(scssPath, 'utf8');
    } catch {
        return false;
    }
    // The front matter only told Jekyll to process the file
    const { body } = splitFrontMatter(source);
    const { css } = sass.compileString(body, { loadPaths: [path.dirname(scssPath)] });
    await writeFile(to, css + '\n');
    report.push(`compiled ${path.relative(jekyllRoot, scssPath)} to ${path.relative(siteRoot, to)}`);
    return true;
}

async function copyImages() {
    let copied = 0;
    for (const image of siteAssets) {
        const from = path.join(jekyllRoot, image);
        const to = path.join(siteRoot, 'public', image);
        await mkdir(path.dirname(to), { recursive: true });
        try {
            await access(from);
        } catch {
            if (await compileSass(from, to)) {
                copied++;
            } else {
                report.push(`missing file: ${image}`);
            }
            continue;
        }
        await copyFile(from, to);
        copied++;
    }
    if (fontAwesomeUsed) {
        const dir = path.join(jekyllRoot, FONT_AWESOME_DIR);
        for (const file of await walk(dir)) {
            const to = path.join(siteRoot, 'public', FONT_AWESOME_DIR, path.relative(dir, file));
            await mkdir(path.dirname(to), { recursive: true });
            await copyFile(file, to);
            copied++;
        }
    }
    console.log(`Copied ${copied} site-wide files (/images, /css, /js, /jquery)`);
}

// `about` is a top-level folder; `api` is shorthand for `docs/api`
const sections = process.argv.slice(2).length
    ? process.argv.slice(2).map((s) => (existsSync(path.join(jekyllRoot, s)) ? s : `docs/${s}`))
    : SECTIONS;
for (const section of sections) {
    if (section === '_posts') {
        await importPosts();
    } else if (section === '_data') {
        const destDir = path.join(siteRoot, 'src/data');
        await mkdir(destDir, { recursive: true });
        for (const file of DATA_FILES) {
            await copyFile(path.join(jekyllRoot, '_data', file), path.join(destDir, file));
        }
        console.log(`Copied ${DATA_FILES.length} data files from _data`);
    } else {
        await importSection(section);
    }
}
await copyImages();

const redirectsFile = path.join(siteRoot, 'src/redirects.json');
let existing = {};
try {
    existing = JSON.parse(await readFile(redirectsFile, 'utf8'));
} catch {}
await writeFile(redirectsFile, JSON.stringify({ ...existing, ...redirects }, null, 2) + '\n');
console.log(`Wrote ${Object.keys(redirects).length} redirects`);

if (report.length) {
    console.log('\nNeeds manual review:');
    for (const line of report) {
        console.log(`  - ${line}`);
    }
}
