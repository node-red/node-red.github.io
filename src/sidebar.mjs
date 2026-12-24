// Site navigation. The docs have one sidebar, grouped by audience: people using
// Node-RED, and people extending it. Each section is collapsed until you are in
// it. The About pages aren't docs, so they get a sidebar of their own; the
// starlight-sidebar-topics plugin provides the two sidebars, and the site
// header links to each (src/components/SocialIcons.astro).
//
// The order within each section follows the Jekyll site: the section index
// pages and the toc-*.html includes.

import cookbookData from './data/cookbook.json' with { type: 'json' };

const page = (label, slug) => ({ label, slug: slug ? `docs/${slug}` : 'docs' });
const about = (label, slug) => ({ label, slug: slug ? `about/${slug}` : 'about' });

// A docs section (Get started, User guide, API reference, ...). Previous/next
// links at the foot of a page stay within its section; see src/routeData.ts.
export const sectionLabels = new Set();
const section = (label, items) => {
	sectionLabels.add(label);
	return { label, collapsed: true, items };
};

const usingNodeRed = {
	label: 'Using Node-RED',
	items: [
		section('Get started', [
			page('Overview', 'getting-started'),
			{
				label: 'Install',
				items: [
					page('Locally', 'getting-started/local'),
					page('Raspberry Pi', 'getting-started/raspberrypi'),
					page('Docker', 'getting-started/docker'),
					page('Docker prerequisites', 'getting-started/docker-custom'),
					page('Windows', 'getting-started/windows'),
					page('Android', 'getting-started/android'),
					page('BeagleBone', 'getting-started/beaglebone'),
					page('From source', 'getting-started/development'),
				],
			},
			{
				label: 'Run in the cloud',
				items: [
					page('FlowFuse', 'getting-started/flowfuse'),
					page('Amazon Web Services', 'getting-started/aws'),
					page('Microsoft Azure', 'getting-started/azure'),
					page('IBM Cloud', 'getting-started/ibmcloud'),
					page('Weeny Cloud', 'getting-started/weeny-cloud'),
				],
			},
		]),
		section('Tutorials', [
			page('Overview', 'tutorials'),
			page('Your first flow', 'tutorials/first-flow'),
			page('Your second flow', 'tutorials/second-flow'),
		]),
		section('User guide', [
			page('Overview', 'user-guide'),
			page('Concepts', 'user-guide/concepts'),
			{
				label: 'Configuring Node-RED',
				items: [
					page('Settings file', 'user-guide/runtime/settings-file'),
					page('Configuration options', 'user-guide/runtime/configuration'),
					page('Securing Node-RED', 'user-guide/runtime/securing-node-red'),
					page('Logging', 'user-guide/runtime/logging'),
					page('Command-line admin', 'user-guide/node-red-admin'),
				],
			},
			{
				label: 'Using the editor',
				collapsed: true,
				items: [
					page('Overview', 'user-guide/editor'),
					{
						label: 'Workspace',
						collapsed: true,
						items: [
							page('Overview', 'user-guide/editor/workspace'),
							page('Actions', 'user-guide/editor/workspace/actions'),
							page('Keyboard shortcuts', 'user-guide/editor/workspace/keyboard'),
							page('Flows', 'user-guide/editor/workspace/flows'),
							page('Nodes', 'user-guide/editor/workspace/nodes'),
							page('Wires', 'user-guide/editor/workspace/wires'),
							page('Groups', 'user-guide/editor/workspace/groups'),
							page('Subflows', 'user-guide/editor/workspace/subflows'),
							page('Selection', 'user-guide/editor/workspace/selection'),
							page('Arranging nodes', 'user-guide/editor/workspace/arrange'),
							page('Import and export', 'user-guide/editor/workspace/import-export'),
							page('Search', 'user-guide/editor/workspace/search'),
						],
					},
					{
						label: 'Palette',
						collapsed: true,
						items: [
							page('Overview', 'user-guide/editor/palette'),
							page('Palette manager', 'user-guide/editor/palette/manager'),
						],
					},
					{
						label: 'Sidebar',
						collapsed: true,
						items: [
							page('Overview', 'user-guide/editor/sidebar'),
							page('Explorer', 'user-guide/editor/sidebar/explorer'),
							page('Information', 'user-guide/editor/sidebar/info'),
							page('Help', 'user-guide/editor/sidebar/help'),
							page('Debug', 'user-guide/editor/sidebar/debug'),
							page('Config nodes', 'user-guide/editor/sidebar/config'),
							page('Context data', 'user-guide/editor/sidebar/context'),
						],
					},
				],
			},
			{
				label: 'Building flows',
				items: [
					page('The core nodes', 'user-guide/nodes'),
					page('Adding nodes to the palette', 'user-guide/runtime/adding-nodes'),
					page('Writing functions', 'user-guide/writing-functions'),
					page('Working with context', 'user-guide/context'),
					page('Working with messages', 'user-guide/messages'),
					page('Environment variables', 'user-guide/environment-variables'),
					page('Handling errors', 'user-guide/handling-errors'),
					page('Projects', 'user-guide/projects'),
				],
			},
			page('Usage telemetry', 'telemetry'),
		]),
		section('Developing flows', [
			page('Overview', 'developing-flows'),
			page('Flow structure', 'developing-flows/flow-structure'),
			page('Message design', 'developing-flows/message-design'),
			page('Documenting flows', 'developing-flows/documenting-flows'),
		]),
		section('FAQ', [
			page('Overview', 'faq'),
			page('Supported Node versions', 'faq/node-versions'),
			page('Starting Node-RED on boot', 'faq/starting-node-red-on-boot'),
			page('Customising the Pi service', 'faq/customising-systemd-on-pi'),
			page('Raspberry Pi GPIO', 'faq/interacting-with-pi-gpio'),
			page('Arduino', 'faq/interacting-with-arduino'),
		]),
	],
};

// The Cookbook, at /cookbook. Its groups and categories come from
// src/data/cookbook.json, which also orders the Cookbook index page. Each group
// is a section, so previous/next links stay within it. A recipe's label is its
// title, or `sidebar: { label }` in its front matter if that is too long.
const cookbook = {
	label: 'Cookbook',
	items: [
		{ label: 'All recipes', slug: 'cookbook' },
		...cookbookData.groups.map((group) =>
			section(
				group.label,
				group.categories.map((category) => ({
					label: category.label,
					collapsed: true,
					items: category.recipes.map((recipe) => ({ slug: `cookbook/${recipe}` })),
				}))
			)
		),
		{ label: 'Contributing a recipe', slug: 'cookbook/contributing' },
	],
};

const extendingNodeRed = {
	label: 'Extending Node-RED',
	items: [
		section('Creating nodes', [
			page('Overview', 'creating-nodes'),
			page('Your first node', 'creating-nodes/first-node'),
			page('JavaScript file', 'creating-nodes/node-js'),
			page('HTML file', 'creating-nodes/node-html'),
			page('Packaging', 'creating-nodes/packaging'),
			page('Node properties', 'creating-nodes/properties'),
			page('Node credentials', 'creating-nodes/credentials'),
			page('Node appearance', 'creating-nodes/appearance'),
			page('Node edit dialog', 'creating-nodes/edit-dialog'),
			page('Storing context', 'creating-nodes/context'),
			page('Node status', 'creating-nodes/status'),
			page('Configuration nodes', 'creating-nodes/config-nodes'),
			page('Help style guide', 'creating-nodes/help-style-guide'),
			page('Adding examples', 'creating-nodes/examples'),
			page('Internationalisation', 'creating-nodes/i18n'),
			page('Editor resources', 'creating-nodes/resources'),
			page('Subflow modules', 'creating-nodes/subflow-modules'),
		]),
		section('API reference', [
			page('Overview', 'api'),
			page('Module APIs', 'api/modules'),
			{
				label: 'Admin HTTP API',
				collapsed: true,
				items: [
					page('Overview', 'api/admin'),
					page('Authentication', 'api/admin/oauth'),
					page('Types', 'api/admin/types'),
					page('Errors', 'api/admin/errors'),
					{
						label: 'Methods',
						collapsed: true,
						items: [
							page('All methods', 'api/admin/methods'),
							page('GET /auth/login', 'api/admin/methods/get/auth/login'),
							page('POST /auth/token', 'api/admin/methods/post/auth/token'),
							page('POST /auth/revoke', 'api/admin/methods/post/auth/revoke'),
							page('GET /settings', 'api/admin/methods/get/settings'),
							page('GET /diagnostics', 'api/admin/methods/get/diagnostics'),
							page('GET /flows', 'api/admin/methods/get/flows'),
							page('POST /flows', 'api/admin/methods/post/flows'),
							page('GET /flows/state', 'api/admin/methods/get/flows/state'),
							page('POST /flows/state', 'api/admin/methods/post/flows/state'),
							page('POST /flow', 'api/admin/methods/post/flow'),
							page('GET /flow/:id', 'api/admin/methods/get/flow'),
							page('PUT /flow/:id', 'api/admin/methods/put/flow'),
							page('DELETE /flow/:id', 'api/admin/methods/delete/flow'),
							page('GET /nodes', 'api/admin/methods/get/nodes'),
							page('POST /nodes', 'api/admin/methods/post/nodes'),
							page('GET /nodes/:module', 'api/admin/methods/get/nodes/module'),
							page('PUT /nodes/:module', 'api/admin/methods/put/nodes/module'),
							page('DELETE /nodes/:module', 'api/admin/methods/delete/nodes/module'),
							page('GET /nodes/:module/:set', 'api/admin/methods/get/nodes/module/set'),
							page('PUT /nodes/:module/:set', 'api/admin/methods/put/nodes/module/set'),
							page('GET /credentials/:type/:id', 'api/admin/methods/get/credentials/type/id'),
						],
					},
				],
			},
			{
				label: 'Storage API',
				collapsed: true,
				items: [page('Overview', 'api/storage'), page('Methods', 'api/storage/methods')],
			},
			{
				label: 'Context Store API',
				collapsed: true,
				items: [
					page('Overview', 'api/context'),
					page('Methods', 'api/context/methods'),
					page('Memory store', 'api/context/store/memory'),
					page('File store', 'api/context/store/localfilesystem'),
				],
			},
			page('Library Store API', 'api/library'),
			{
				label: 'Runtime Hooks API',
				collapsed: true,
				items: [
					page('Overview', 'api/hooks'),
					page('Messaging', 'api/hooks/messaging'),
					page('Node install', 'api/hooks/install'),
				],
			},
			{
				label: 'Editor APIs',
				collapsed: true,
				items: [
					page('Overview', 'api/ui'),
					page('RED.actions', 'api/ui/actions'),
					page('RED.events', 'api/ui/events'),
					page('RED.notify', 'api/ui/notifications'),
					page('RED.sidebar', 'api/ui/sidebar'),
					page('AutoComplete', 'api/ui/autoComplete'),
					page('EditableList', 'api/ui/editableList'),
					page('SearchBox', 'api/ui/searchBox'),
					page('TreeList', 'api/ui/treeList'),
					page('TypedInput', 'api/ui/typedInput'),
					page('Theme plugins', 'api/ui/themes'),
				],
			},
		]),
		page('Embedding into an existing app', 'user-guide/runtime/embedding'),
		page('Developing the core', 'developing'),
	],
};

export const topics = [
	{
		id: 'docs',
		label: 'Docs',
		link: '/docs',
		items: [page('Documentation', ''), usingNodeRed, cookbook, extendingNodeRed],
	},
	{
		id: 'about',
		label: 'About',
		link: '/about',
		items: [
			about('Overview', ''),
			about('Releases', 'releases'),
			about('Governance', 'governance'),
			about('Code of conduct', 'conduct'),
			{
				label: 'Community',
				items: [
					about('Get involved', 'community'),
					about('Slack', 'community/slack'),
					{
						label: 'Surveys',
						collapsed: true,
						items: [
							about('Overview', 'community/survey'),
							about('2023 survey', 'community/survey/2023'),
							about('2019 survey', 'community/survey/2019'),
						],
					},
				],
			},
			about('Contribute', 'contribute'),
			about('Resources', 'resources'),
			about('License', 'license'),
		],
	},
];

// Pages left out of the sidebars (e.g. pages hidden from the current site's
// menus) still belong to the sidebar for their folder.
export const topicFolders = {
	docs: ['/docs/**', '/cookbook/**'],
	about: ['/about/**'],
};
