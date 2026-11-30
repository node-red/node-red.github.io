// PROPOSED sidebar, ordered by the reader's journey (Get started / Build flows
// / Run / Extend / Reference). Not used by the build. To try it:
// cp src/sidebar.mjs src/sidebar.previous.mjs && cp src/sidebar.proposed.mjs src/sidebar.mjs

// Site navigation. The docs are ordered by the reader's journey:
//
//   Get started      install, a first flow, and the key concepts
//   Build flows      using the editor and building flows, simple to advanced
//   Run Node-RED     configuring, securing and operating it
//   Extend Node-RED  creating nodes, plugins, embedding, contributing
//   Reference        settings and API look-ups
//
// Pages keep their URLs (which still follow the Jekyll site's folders); only
// their place in the sidebar has changed. The previous, audience-grouped
// sidebar is in src/sidebar.previous.mjs.
//
// Each section is collapsed until you are in it, and previous/next links at
// the foot of a page stay within its section (see src/routeData.ts). The About
// pages aren't docs, so they get a sidebar of their own; the
// starlight-sidebar-topics plugin provides the two sidebars, and the site
// header links to each (src/components/SocialIcons.astro).

const page = (label, slug) => ({ label, slug: slug ? `docs/${slug}` : 'docs' });
const about = (label, slug) => ({ label, slug: slug ? `about/${slug}` : 'about' });

// A docs section. Previous/next links stay within it; see src/routeData.ts.
export const sectionLabels = new Set();
const section = (label, items) => {
	sectionLabels.add(label);
	return { label, collapsed: true, items };
};

const getStarted = section('Get started', [
	{
		label: 'Install and run',
		items: [
			page('Choose where to run', 'getting-started'),
			page('Locally', 'getting-started/local'),
			page('Raspberry Pi', 'getting-started/raspberrypi'),
			page('Docker', 'getting-started/docker'),
			page('Windows', 'getting-started/windows'),
			page('Android', 'getting-started/android'),
			page('BeagleBone', 'getting-started/beaglebone'),
			{
				label: 'Hosted and cloud',
				items: [
					page('FlowFuse', 'getting-started/flowfuse'),
					page('Amazon Web Services', 'getting-started/aws'),
					page('Microsoft Azure', 'getting-started/azure'),
					page('IBM Cloud', 'getting-started/ibmcloud'),
				],
			},
		],
	},
	page('Your first flow', 'tutorials/first-flow'),
	page('Your second flow', 'tutorials/second-flow'),
	page('Key concepts', 'user-guide/concepts'),
]);

const buildFlows = section('Build flows', [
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
					page('Flows', 'user-guide/editor/workspace/flows'),
					page('Nodes', 'user-guide/editor/workspace/nodes'),
					page('Wires', 'user-guide/editor/workspace/wires'),
					page('Groups', 'user-guide/editor/workspace/groups'),
					page('Selection', 'user-guide/editor/workspace/selection'),
					page('Arranging nodes', 'user-guide/editor/workspace/arrange'),
					page('Import and export', 'user-guide/editor/workspace/import-export'),
					page('Search', 'user-guide/editor/workspace/search'),
					page('Actions', 'user-guide/editor/workspace/actions'),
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
	page('Working with messages', 'user-guide/messages'),
	page('The core nodes', 'user-guide/nodes'),
	page('Writing functions', 'user-guide/writing-functions'),
	page('Working with context', 'user-guide/context'),
	page('Environment variables', 'user-guide/environment-variables'),
	page('Subflows', 'user-guide/editor/workspace/subflows'),
	page('Handling errors', 'user-guide/handling-errors'),
	page('Adding nodes to the palette', 'user-guide/runtime/adding-nodes'),
	page('Projects', 'user-guide/projects'),
	{
		label: 'Designing good flows',
		items: [
			page('Overview', 'developing-flows'),
			page('Flow structure', 'developing-flows/flow-structure'),
			page('Message design', 'developing-flows/message-design'),
			page('Documenting flows', 'developing-flows/documenting-flows'),
		],
	},
]);

const runNodeRed = section('Run Node-RED', [
	page('The settings file', 'user-guide/runtime/settings-file'),
	page('Securing Node-RED', 'user-guide/runtime/securing-node-red'),
	page('Starting on boot', 'faq/starting-node-red-on-boot'),
	page('Customising the Pi service', 'faq/customising-systemd-on-pi'),
	page('Adding prerequisites to Docker', 'getting-started/docker-custom'),
	page('Logging', 'user-guide/runtime/logging'),
	page('Supported Node.js versions', 'faq/node-versions'),
	page('Command-line admin', 'user-guide/node-red-admin'),
	{
		label: 'Hardware',
		items: [
			page('Raspberry Pi GPIO', 'faq/interacting-with-pi-gpio'),
			page('Arduino', 'faq/interacting-with-arduino'),
		],
	},
	page('Usage telemetry', 'telemetry'),
]);

const extendNodeRed = section('Extend Node-RED', [
	{
		label: 'Creating nodes',
		items: [
			page('Overview', 'creating-nodes'),
			page('Your first node', 'creating-nodes/first-node'),
			page('JavaScript file', 'creating-nodes/node-js'),
			page('HTML file', 'creating-nodes/node-html'),
			page('Node properties', 'creating-nodes/properties'),
			page('Node credentials', 'creating-nodes/credentials'),
			page('Configuration nodes', 'creating-nodes/config-nodes'),
			page('Node edit dialog', 'creating-nodes/edit-dialog'),
			{
				label: 'Editor widgets',
				collapsed: true,
				items: [
					page('TypedInput', 'api/ui/typedInput'),
					page('EditableList', 'api/ui/editableList'),
					page('TreeList', 'api/ui/treeList'),
					page('SearchBox', 'api/ui/searchBox'),
					page('AutoComplete', 'api/ui/autoComplete'),
				],
			},
			page('Node appearance', 'creating-nodes/appearance'),
			page('Node status', 'creating-nodes/status'),
			page('Storing context', 'creating-nodes/context'),
			page('Help style guide', 'creating-nodes/help-style-guide'),
			page('Adding examples', 'creating-nodes/examples'),
			page('Internationalisation', 'creating-nodes/i18n'),
			page('Editor resources', 'creating-nodes/resources'),
		],
	},
	{
		label: 'Packaging and publishing',
		items: [page('Packaging nodes', 'creating-nodes/packaging'), page('Subflow modules', 'creating-nodes/subflow-modules')],
	},
	{
		label: 'Runtime plugins',
		collapsed: true,
		items: [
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
			page('Theme plugins', 'api/ui/themes'),
		],
	},
	{
		label: 'Embedding Node-RED',
		items: [
			page('Embedding into an existing app', 'user-guide/runtime/embedding'),
			page('Module APIs', 'api/modules'),
		],
	},
	{
		label: 'Contributing',
		items: [page('Developing the core', 'developing'), page('Running from source', 'getting-started/development')],
	},
]);

const reference = section('Reference', [
	page('Overview', 'api'),
	page('Configuration options', 'user-guide/runtime/configuration'),
	page('Keyboard shortcuts', 'user-guide/editor/workspace/keyboard'),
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
		label: 'Editor APIs',
		collapsed: true,
		items: [
			page('Overview', 'api/ui'),
			page('RED.actions', 'api/ui/actions'),
			page('RED.events', 'api/ui/events'),
			page('RED.notify', 'api/ui/notifications'),
			page('RED.sidebar', 'api/ui/sidebar'),
		],
	},
]);

export const topics = [
	{
		id: 'docs',
		label: 'Docs',
		link: '/docs',
		items: [
			page('Documentation', ''),
			getStarted,
			buildFlows,
			runNodeRed,
			extendNodeRed,
			reference,
			page('FAQ', 'faq'),
		],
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
	docs: ['/docs/**'],
	about: ['/about/**'],
};
