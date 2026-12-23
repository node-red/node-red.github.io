---
title: Contributing a recipe
description: How Cookbook recipes are structured and written, and how to add one.
---

The Cookbook is part of the [nodered.org repository](https://github.com/node-red/node-red.github.io).
To suggest a recipe, or point out a mistake in one, [raise an issue](https://github.com/node-red/node-red.github.io/issues).
To write one, follow this guide and open a pull request.

Recipes use only the nodes that come with Node-RED. Each one solves one
specific problem.

## Files

A recipe is two files in its category's folder under
`src/content/docs/cookbook/`:

- `<recipe>.mdx`: the page.
- `<recipe>.flow.json`: the example flow, as exported from the editor.

Then add the recipe to its category in `src/data/cookbook.json`. That file
orders the [Cookbook index](/cookbook/) and the Cookbook part of the docs
sidebar. The build fails if a recipe page isn't listed there, or a listed
recipe doesn't exist.

## Page structure

~~~mdx
---
title: A short summary of the task, under 10 words
description: The Problem sentence, shown in search results.
---

import FlowExample from '../../../../components/cookbook/FlowExample.astro';
import flow from './my-recipe.flow.json';

## Problem

You want to do X.

## Solution

Use the <code class="node">Inject</code> node to do X.

### Example

<FlowExample flow={flow} />

## Discussion

The <code class="node">Inject</code> node can be configured to do X. This
means it can…
~~~

- **Problem**: one sentence, starting "You want to…".
- **Solution**: the "how", in a sentence or two, naming the nodes used.
- **Example**: the flow, drawn on the page from its JSON. Readers can copy
  it and import it into the editor. Add sample output after it if it helps.
- **Discussion**: the "why". Walk through the example, and cover the options,
  pitfalls and variations a reader will need.

## The example flow

- Export it from the editor, minified or not, and save it as
  `<recipe>.flow.json`. The page draws it, so no screenshot is needed.
- Keep it small: the fewest nodes that show the idea. Drive it from
  <code class="node">Inject</code> nodes and show the results in
  <code class="node">Debug</code> nodes, so it works on its own.
- Lay the nodes out tidily, left to right. Name nodes whose default label
  doesn't make their purpose clear.
- Import and run it in Node-RED before you submit it.

## Writing style

Node types are styled as node names:

~~~mdx
Use the <code class="node">HTTP In</code> node to…
~~~

Message properties, values and code go in back-ticks, such as `msg.payload`.
Editor field labels are in **bold**, as they appear in the editor.

Code samples use fenced blocks with a language, such as `javascript` or
`json`. Terminal output uses `frame="terminal"`:

~~~~mdx
~~~text frame="terminal"
$ date
Mon 28 Nov 2016 10:55:48 GMT
~~~
~~~~

Recipe pages are [MDX](https://mdxjs.com/), so the characters `{`, `}` and
`<` in ordinary text are read as code. Put them inside back-ticks, as you
would anyway for code and property names, or escape them as `\{`, `\}` and
`&lt;`. The build reports any that are left.
