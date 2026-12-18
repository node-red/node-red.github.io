---
title: Nodes
head:
  - tag: link
    attrs:
      rel: stylesheet
      href: /css/font-awesome/css/font-awesome.min.css
---

Nodes can be added to the workspace by either:

 - dragging them from the [palette](/docs/user-guide/editor/palette),
 - using the [quick-add dialog](#quick-add-dialog),
 - or importing from the library or clipboard.


 <div style="width: 222px" class="figure align-right">
   <img src="/docs/user-guide/editor/images/editor-node-port-label.png" alt="Node port labels">
   <p class="caption">Node port labels</p>
 </div>

Nodes are joined together by wires via their ports. A node can have at most one
input port and many output ports. A port may have a label that is displayed
when the mouse hovers over it. A node may specify labels, for example, the Switch
node shows the rule that matches the port. The labels can also be customised
in the node edit dialog.

Some nodes display a status message and icon below the node. This is used to indicate
the runtime state of the node - for example, the MQTT nodes indicate if they are
currently connected or not. The Status node can be used to trigger flows when a node's status
changes.

<div style="width: 550px" class="figure">
  <img src="/docs/user-guide/editor/images/editor-node-details.png" alt="Node elements">
  <p class="caption">Node elements</p>
</div>

If a node has any undeployed changes, it displays a blue circle above it. If there
are errors with its configuration, it displays a red triangle. Hovering the mouse
over the triangle will show a tooltip with details of the errors.

<div style="width: 208px" class="figure">
  <img src="/docs/user-guide/editor/images/editor-node-errors.png" alt="Node error tooltip">
  <p class="caption">Node error tooltip</p>
</div>

If a node has additional documentation, it will show a docs badge. Clicking on the badge will
show a popup containing the documentation. This is also shown in the [Information Sidebar](/docs/user-guide/editor/sidebar/info) when
the node is selected. Clicking the pencil button in the popup will open the Description edit panel for the node.

<div style="width: 416px" class="figure">
  <img src="/docs/user-guide/editor/images/editor-node-docs.png" alt="Node documentation">
  <p class="caption">Node documentation</p>
</div>


Some nodes include a button on either its left or right edge. These allow some
interaction with the node from within the editor. The Inject and Debug nodes
are the only core nodes that have buttons.

### Quick-Add dialog

The Quick-Add dialog provides an easy way to add a node to the workspace wherever
the mouse is, without having to drag it over from the palette.

<div style="width: 340px" class="figure align-right">
  <img src="/docs/user-guide/editor/images/editor-quick-add.png" alt="Quick-Add dialog">
  <p class="caption">Quick-Add dialog</p>
</div>

The dialog is opened by holding the `Ctrl` or `Command` key when clicking on the
workspace.

The dialog contains a complete list of all nodes available to add. It shows the
five main core nodes at the top of the list, followed by any recently added nodes
and finally a complete, alphabetical, list of the remaining nodes.

As with the main palette, the dialog has an input at the top to filter the list
and quickly find a node.

If `Ctrl` or `Command` is kept held down when clicking on a node in the list,
the node will be added and the Quick-Add dialog kept open to add the next node
in the flow.

If a wire is clicked on when triggering the dialog, the added node will be spliced
into the wire.

### Editing node properties

A node's configuration can be edited by double clicking on the node, or pressing
`Enter` when the workspace has focus. If multiple nodes are selected, the *first*
node in the selection will be edited.

The edit dialog contains three tabs:

<ul>
    <li style="margin-bottom: 10px"><i style="border-radius: 4px; display:inline-block;text-align:center; width: 30px; color: #777; border: 1px solid #777; padding: 6px;" class="fa fa-cog"></i> : Properties - the edit form specific to the node type being edited.</li>
    <li style="margin-bottom: 10px"><i style="border-radius: 4px; display:inline-block;text-align:center; width: 30px; color: #777; border: 1px solid #777; padding: 6px;" class="fa fa-file-text"></i> : Description - per-node documentation formatted using Markdown. This is displayed in the <a href="/docs/user-guide/editor/sidebar/info">Information sidebar</a> when the node is selected.</li>
    <li style="margin-bottom: 10px"><i style="border-radius: 4px; display:inline-block;text-align:center; width: 30px; color: #777; border: 1px solid #777; padding: 6px;" class="fa fa-object-group"></i> : Appearance - options to customise the appearance of the node.</li>
</ul>

<div class="figure">
  <img style="width: calc(30% - 10px); display: inline-block;" src="/docs/user-guide/editor/images/editor-edit-node.png" alt="Node edit dialog - properties">
  <img style="width: calc(30% - 10px); margin-left: 10px; display: inline-block;"  src="/docs/user-guide/editor/images/editor-edit-node-description.png" alt="Node edit dialog - description">
  <img style="width: calc(30% - 10px); margin-left: 10px; display: inline-block;"  src="/docs/user-guide/editor/images/editor-edit-node-appearance.png" alt="Node edit dialog - appearance">
  <p class="caption">Node edit dialog - properties, description and appearance tabs</p>
</div>
<div style="float: right; width: 400px;">
<table class="action-ref inline">
 <tr><th colspan="2">Reference</th></tr>
 <tr><td>Action</td><td><code>core:show-selected-node-labels</code></td></tr>
</table>

<table class="action-ref inline">
 <tr><th colspan="2">Reference</th></tr>
 <tr><td>Action</td><td><code>core:hide-selected-node-labels</code></td></tr>
</table>
</div>


The Appearance tab provides options to:

 - select whether the node's label is shown
 - change the icon of the node
 - provide custom port labels.


### Enabling or disabling a node

<div style="float: right; width: 400px;">
<table class="action-ref inline">
 <tr><th colspan="2">Reference</th></tr>
 <tr><td>Action</td><td><code>core:enable-selected-nodes</code></td></tr>
</table>

<table class="action-ref inline">
 <tr><th colspan="2">Reference</th></tr>
 <tr><td>Action</td><td><code>core:disable-selected-nodes</code></td></tr>
</table>
</div>

An node can be enabled or disabled using the toggle button at the bottom of the
dialog. If a node is disabled it will not be created when the flow is deployed. If
a disabled node sits in the middle of a flow, no messages will pass through it.

### Configuration nodes

A Configuration (config) Node is a special type of node that holds reusable configuration
that can be shared by regular nodes in a flow.

For example, the MQTT In and Out nodes use an MQTT Broker config node to
represent a shared connection to an MQTT broker.

Configuration nodes are added through the edit dialog of a node that requires
the config node. It will have a field to select from the available config nodes
of the required type or to add a new instance.

<div style="width:468px;" class="figure align-center">
  <img src="/docs/user-guide/editor/images/editor-edit-node-config-node.png" alt="Adding a configuration node">
  <p class="caption">Adding a configuration node</p>
</div>

Clicking the button next to the select box will open the edit dialog for the
selected node, or add a new instance.


<div style="width:321px;" class="figure align-right">
  <img src="/docs/user-guide/editor/images/editor-edit-config-node.png" alt="Configuration node edit dialog">
  <p class="caption">Configuration node edit dialog</p>
</div>

The config node edit dialog only has the node properties and description tabs -
as a config node has no icon or ports to set labels on.

In the footer of the dialog is an indication of how many nodes use this config node.
It also provides a select box to set the scope of the config node. The scope
determines which flows the config node is available on. By default it is available
on all flows, but the select box can be used to make it local to just one flow.

As with normal nodes, it can also be enabled or disabled using the toggle button
in the footer.

The [Configuration Nodes Sidebar](/docs/user-guide/editor/sidebar/config) can be used to manage all config nodes.
