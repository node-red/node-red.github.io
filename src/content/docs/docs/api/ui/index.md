---
title: Editor APIs
---

The editor provides a number of APIs for nodes and plugins to use to help them integrate with the editor.

 - [`RED.actions`](/docs/api/ui/actions) - register custom actions
 - [`RED.events`](/docs/api/ui/events) - listen for events within the editor
 - [`RED.notify`](/docs/api/ui/notifications) - show notifications in the editor
 - [`RED.sidebar`](/docs/api/ui/sidebar) - add sidebar tabs

### Widgets

A set of jQuery widgets are available that can be used within a node's edit template.

  - [`TypedInput`](/docs/api/ui/typedInput) - a replacement for a regular `<input>` that allows
    the type of the value to be chosen, including options for string, number and boolean.
    Used extensively in the core Node-RED nodes.
  - [`EditableList`](/docs/api/ui/editableList) - an editable list where the elements can be complex
    forms in their own right. Used by the core `Switch` and `Change` nodes.
  - [`SearchBox`](/docs/api/ui/searchBox) - an enhanced `<input>` for common usage around Search UX.
  - [`TreeList`](/docs/api/ui/treeList) - a list to display tree-structured data.

### Theme Plugins

*Since 2.0*

The appearance of the editor can be customised using themes. Themes are packaged
and installed as Node-RED plugins, and then selected via the `editorTheme.theme`
property in the settings file.

 - [Creating Theme Plugins](/docs/api/ui/themes)
