---
title: Sidebar
---

The sidebars contain panels that provide a number of useful tools within the editor. The sidebar panels can be
arranged on both sides of the workspace.

 - [Explorer](/docs/user-guide/editor/sidebar/explorer) - navigate the flows
 - [Information](/docs/user-guide/editor/sidebar/info) - view information about nodes and their help
 - [Debug](/docs/user-guide/editor/sidebar/debug) - view messages passed to Debug nodes
 - [Help](/docs/user-guide/editor/sidebar/help) - view Node help
 - [Configuration Nodes](/docs/user-guide/editor/sidebar/config) - manage configuration nodes
 - [Context data](/docs/user-guide/editor/sidebar/context) - view the contents of context

Some nodes and plugins can contribute their own sidebar panels, such as the [Node-RED Debugger](https://flows.nodered.org/node/node-red-debugger).

The sidebar panels can be accessed by the sidebar toolbar. The panel buttons are grouped according to which sidebar section the panel is in.

<div style="width: 400px" class="figure">
  <img src="/docs/user-guide/editor/images/editor-sidebar-toolbar.png" alt="Editor Sidebar Toolbar">
  <p class="caption">Editor Sidebar Toolbar</p>
</div>

### Arranging sidebar panels

<div style="width: 400px" class="figure align-right">
  <img src="/docs/user-guide/editor/images/editor-sidebar-panels.png" alt="Editor Sidebar Panels">
  <p class="caption">Editor Sidebar Panels</p>
</div>

Each sidebar can be split to show two panels at the same time.

The panels can be arranged by dragging the panel by its header to the required sidebar section. If a section contains multiple panels, only one will be shown. The others can be shown by clicking its button in the sidebar toolbar.

The sidebar can be resized by dragging its edge across the workspace.

If the edge is dragged close to the window edge, the sidebar will be hidden.

It can be shown again by selecting the corresponding 'Show sidebar' option in the View menu, or using the toggle button in the sidebar toolbar.

<table class="action-ref inline">
 <tr><th colspan="2">Reference</th></tr>
 <tr><td>Key shortcut</td><td><code>Ctrl/⌘-Alt-Space</code></td></tr>
 <tr><td>Menu option</td><td><code>View -&gt; Show left sidebar</code></td></tr>
 <tr><td>Action</td><td><code>core:toggle-left-sidebar</code></td></tr>
</table>

<table class="action-ref inline">
 <tr><th colspan="2">Reference</th></tr>
 <tr><td>Key shortcut</td><td><code>Ctrl/⌘-Space</code></td></tr>
 <tr><td>Menu option</td><td><code>View -&gt; Show right sidebar</code></td></tr>
 <tr><td>Action</td><td><code>core:toggle-right-sidebar</code></td></tr>
</table>
