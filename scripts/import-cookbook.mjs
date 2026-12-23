// One-off import of the Node-RED Cookbook (the Jekyll site at
// cookbook.nodered.org) into src/content/docs/cookbook.
//
//   node scripts/import-cookbook.mjs <path to a cookbook.nodered.org checkout>
//
// Writes, overwriting what is there:
//   src/content/docs/cookbook/<category>/<recipe>.mdx   each recipe
//   src/content/docs/cookbook/<category>/<recipe>.flow.json   its example flow
//   src/data/cookbook.json   groups, categories and recipe order, from the
//                            Cookbook's home page and _includes/indexes/*.md
//   public/cookbook/...      images other than flow screenshots
//   scripts/cookbook-url-map.json   old Cookbook path -> new nodered.org path
//
// The Cookbook's index page and contributing page are written by hand and are
// not touched. See cookbook-migration-plan.md in the Cookbook repo for the
// conversion rules.
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.argv[2];
if (!SRC || !existsSync(path.join(SRC, '_includes/indexes'))) {
	console.error('Usage: node scripts/import-cookbook.mjs <path to cookbook.nodered.org>');
	process.exit(1);
}
const OUT = path.join(SITE, 'src/content/docs/cookbook');

// The category heading in the Cookbook's index -> the folder its recipes live
// in on nodered.org. Recipes already in a category folder keep it; those still
// in the Cookbook's old basic/ folder move to their category's folder.
const CATEGORY_FOLDERS = {
	'Messages': 'messages',
	'Context': 'context',
	'Function node': 'function',
	'Routing and filtering': 'routing',
	'Timing and triggers': 'timing',
	'Arrays and sequences': 'sequences',
	'Structuring flows': 'flows',
	'Error handling': 'errors',
	'Data formats': 'formats',
	'Files and system': 'files',
	'HTTP endpoints': 'http',
	'HTTP requests': 'http',
	'WebSockets': 'http',
	'MQTT': 'mqtt',
};

// Images in recipes that are not screenshots of the example flow. Everything
// else is a flow screenshot, which <FlowExample> replaces with a drawing.
const KEEP_IMAGES = {
	'/images/mqtt/publish-to-topic-config.png': 'The MQTT broker configuration dialog',
};

// --- Read the Cookbook's index: groups (### in index.md), categories (#### in
// the included files) and recipe links, in order.
async function readIndex() {
	const home = await readFile(path.join(SRC, 'index.md'), 'utf8');
	const groups = [];
	for (const line of home.split('\n')) {
		const heading = line.match(/^### (.+)$/);
		const include = line.match(/\{%\s*include indexes\/(\S+)\s*%\}/);
		if (heading) groups.push({ label: heading[1].trim(), categories: [] });
		else if (include) {
			if (!groups.length) throw new Error('index.md has an include before the first ### group');
			const text = await readFile(path.join(SRC, '_includes/indexes', include[1]), 'utf8');
			let category;
			for (const l of text.split('\n')) {
				const h = l.match(/^#### (.+)$/);
				const link = l.match(/^- \[(.+)\]\((\/[^)]+)\)/);
				if (h) groups.at(-1).categories.push((category = { label: h[1].trim(), recipes: [] }));
				else if (link) {
					if (!category) throw new Error(`${include[1]}: a link before the first #### category`);
					category.recipes.push(link[2].replace(/^\//, ''));
				}
			}
		}
	}
	return groups;
}

// --- Work out each recipe's new path: its first category decides the folder.
function planPaths(groups) {
	const newPath = new Map(); // old path (no .md) -> new path under cookbook/
	for (const group of groups) {
		for (const category of group.categories) {
			const folder = CATEGORY_FOLDERS[category.label];
			if (!folder) throw new Error(`No folder for category "${category.label}"`);
			for (const old of category.recipes) {
				if (newPath.has(old)) continue; // cross-listed: keeps its first home
				const [dir, name] = old.split('/');
				newPath.set(old, `${dir === 'basic' ? folder : dir}/${name}`);
			}
		}
	}
	return newPath;
}

// --- Convert one recipe.
function frontMatter(text) {
	const m = text.match(/^---\n([\s\S]*?)\n---\n/);
	if (!m) throw new Error('no front matter');
	const title = m[1].match(/^title:\s*(.+)$/m)?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');
	return { title, body: text.slice(m[0].length) };
}

/** The Problem paragraph as plain text, for the page description. */
function problemText(body) {
	const after = body.split(/^### Problem[ \t]*$/m)[1];
	if (after === undefined) return undefined;
	return after
		.trim()
		.split(/\n\s*\n|\n#/)[0]
		.replace(/<[^>]+>/g, '')
		.replace(/`([^`]*)`/g, '$1')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\s+/g, ' ')
		.trim();
}

function convert(oldPath, text, newPath) {
	const { title, body } = frontMatter(text);
	if (!title) throw new Error(`${oldPath}: no title`);
	const description = problemText(body);
	const flows = [];
	const images = [];

	let s = body;
	// Liquid raw tags (they stop Liquid reading {{ }} in code)
	s = s.replace(/^\{%\s*(end)?raw\s*%\}[ \t]*\n/gm, '').replace(/\{%\s*(end)?raw\s*%\}/g, '');
	// The example flow: a ~~~json block followed by {: .flow}
	s = s.replace(/^~~~json\n([\s\S]*?)\n~~~\n\{: ?\.flow\}[ \t]*\n/gm, (_, json) => {
		flows.push(JSON.parse(json));
		const name = flows.length === 1 ? 'flow' : `flow${flows.length}`;
		return `<FlowExample flow={${name}} />\n`;
	});
	// Terminal output: ~~~text ... ~~~ then {: .shell}
	s = s.replace(/^~~~(\w*)\n([\s\S]*?)\n~~~\n\{: ?\.shell\}[ \t]*\n/gm,
		(_, lang, code) => `~~~${lang || 'text'} frame="terminal"\n${code}\n~~~\n`);
	// A code block marked {: .javascript}: give the fence the language instead
	s = s.replace(/^~~~\n([\s\S]*?)\n~~~\n\{: ?\.javascript\}[ \t]*\n/gm, (_, code) => `~~~javascript\n${code}\n~~~\n`);
	// Images: drop flow screenshots, keep the rest under /cookbook/
	s = s.replace(/^!\[([^\]]*)\]\((\/images\/[^)\s]+)\)(\{:[^}]*\})?[ \t]*\n/gm, (_, alt, src) => {
		if (!(src in KEEP_IMAGES)) return '';
		const dest = src.replace(/^\/images\//, '/cookbook/');
		images.push([src, dest]);
		return `![${alt || KEEP_IMAGES[src]}](${dest})\n`;
	});
	// Any other Kramdown attribute list, alone on a line or after an element
	s = s.replace(/^\{:[^}]*\}[ \t]*\n/gm, '').replace(/\{:[^}]*\}/g, '');

	// Line by line, outside code fences: headings up a level, links rewritten
	let fence = null;
	s = s
		.split('\n')
		.map((line) => {
			const f = line.match(/^(~~~|```)/);
			if (f) {
				if (!fence) fence = f[1];
				else if (line.startsWith(fence)) fence = null;
				return line;
			}
			if (fence) return line;
			line = line.replace(/^(#{3,6}) /, (_, h) => `${h.slice(1)} `);
			line = line.replace(/\]\((\/[a-z]+\/[a-z0-9-]+)(#[^)]*)?\)/g, (m, target, hash = '') => {
				const key = target.slice(1);
				if (!newPath.has(key)) return m; // not a recipe link
				return `](/cookbook/${newPath.get(key)}${hash})`;
			});
			return line;
		})
		.join('\n');

	if (flows.length === 0) throw new Error(`${oldPath}: no example flow`);
	if (/\{%|\{:/.test(s)) throw new Error(`${oldPath}: unconverted Jekyll syntax left`);

	// src/content/docs/cookbook/<category>/ -> src/
	const depth = '../'.repeat(4);
	const name = path.basename(newPath.get(oldPath));
	const imports = [
		`import FlowExample from '${depth}components/cookbook/FlowExample.astro';`,
		...flows.map((_, i) => `import ${i ? `flow${i + 1}` : 'flow'} from './${name}${i ? `-${i + 1}` : ''}.flow.json';`),
	];
	const fm = ['---', `title: ${JSON.stringify(title)}`];
	if (description) fm.push(`description: ${JSON.stringify(description)}`);
	fm.push('---');
	// Removing screenshots and Liquid tags can leave runs of blank lines
	s = s.replace(/\n{3,}/g, '\n\n');
	const mdx = `${fm.join('\n')}\n\n${imports.join('\n')}\n\n${s.trim()}\n`;
	return { mdx, flows, images, title };
}

// --- Main
const groups = await readIndex();
const newPath = planPaths(groups);

// Clear the category folders only: index.mdx and contributing.md are hand-written
for (const folder of new Set(Object.values(CATEGORY_FOLDERS))) {
	await rm(path.join(OUT, folder), { recursive: true, force: true });
}
let written = 0;
const urlMap = {};
for (const [old, dest] of newPath) {
	const text = await readFile(path.join(SRC, `${old}.md`), 'utf8');
	const { mdx, flows, images } = convert(old, text, newPath);
	const file = path.join(OUT, `${dest}.mdx`);
	await mkdir(path.dirname(file), { recursive: true });
	await writeFile(file, mdx);
	for (const [i, flow] of flows.entries()) {
		await writeFile(path.join(OUT, `${dest}${i ? `-${i + 1}` : ''}.flow.json`), `${JSON.stringify(flow, null, 4)}\n`);
	}
	for (const [src, destImg] of images) {
		const to = path.join(SITE, 'public', destImg);
		await mkdir(path.dirname(to), { recursive: true });
		await copyFile(path.join(SRC, src), to);
	}
	urlMap[`/${old}`] = `/cookbook/${dest}`;
	written++;
}

// The data file for the index page and the sidebar
const data = {
	$comment: 'The Cookbook index and sidebar. Generated by scripts/import-cookbook.mjs; edit by hand from now on.',
	groups: groups.map((g) => ({
		label: g.label,
		categories: g.categories.map((c) => ({ label: c.label, recipes: c.recipes.map((r) => newPath.get(r)) })),
	})),
};
await writeFile(path.join(SITE, 'src/data/cookbook.json'), `${JSON.stringify(data, null, '\t')}\n`);
await writeFile(path.join(SITE, 'scripts/cookbook-url-map.json'), `${JSON.stringify(urlMap, null, '\t')}\n`);

console.log(`Converted ${written} recipes into ${path.relative(SITE, OUT)}`);
