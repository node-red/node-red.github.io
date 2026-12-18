---
title: "Sidebar: Explorer"
head:
  - tag: link
    attrs:
      rel: stylesheet
      href: /css/font-awesome/css/font-awesome.min.css
---

<div style="width: 206px" class="figure align-right">
  <img src="/docs/user-guide/editor/images/editor-sidebar-explorer.png" alt="Explorer Sidebar">
  <p class="caption">Explorer Sidebar</p>
</div>

The Explorer sidebar shows an outline view of all flows and nodes, 

The outline view can be searched using the same syntax as the [main search dialog](/docs/user-guide/editor/workspace/search).

Hovering over an entry in the outline reveals a set of options.

<div style="width: 344px" class="figure">
  <img src="/docs/user-guide/editor/images/editor-sidebar-info-entry.png" alt="Outline entry options">
  <p class="caption">Outline entry options</p>
</div>

The <i style="font-size: 0.8em; border-radius: 4px; display:inline-block;text-align:center; width: 20px; color: #777; border: 1px solid #777; padding: 3px;" class="fa fa-search"></i> button will reveal the node/flow in the main workspace.

If the node has a button, such as the Debug and Inject nodes, the <i style="font-size: 0.8em; border-radius: 4px; display:inline-block;text-align:center; width: 20px; color: #777; border: 1px solid #777; padding: 3px;" class="fa fa-toggle-right"></i> button can be used to trigger that button.


The <i style="font-size: 0.8em; border-radius: 4px; display:inline-block;text-align:center; width: 20px; color: #777; border: 1px solid #777; padding: 3px;" class="fa fa-circle-thin"></i> button can be used to enable or disable the node/flow.



<table class="action-ref inline">
 <tr><th colspan="2">Reference</th></tr>
 <tr><td>Action</td><td><code>core:show-explorer-tab</code></td></tr>
 <tr><td>Key shortcut</td><td><code>Ctrl/⌘-g e</code></td></tr>
</table>
