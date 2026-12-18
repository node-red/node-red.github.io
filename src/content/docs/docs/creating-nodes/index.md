---
title: Creating Nodes
---

The main way Node-RED can be extended is to add new nodes into its palette.

Nodes can be published as npm modules to the [public npm repository](https://www.npmjs.com/)
and added to the [Node-RED Flow Library](https://flows.nodered.org) to make them
available to the community.

 - [Creating your first node](/docs/creating-nodes/first-node)
 - [JavaScript File](/docs/creating-nodes/node-js)
 - [HTML File](/docs/creating-nodes/node-html)
 - [Packaging](/docs/creating-nodes/packaging)
 - [Node properties](/docs/creating-nodes/properties)
 - [Node credentials](/docs/creating-nodes/credentials)
 - [Node appearance](/docs/creating-nodes/appearance)
 - [Node edit dialog](/docs/creating-nodes/edit-dialog)
 - [Storing context](/docs/creating-nodes/context)
 - [Node status](/docs/creating-nodes/status)
 - [Configuration nodes](/docs/creating-nodes/config-nodes)
 - [Help style guide](/docs/creating-nodes/help-style-guide)
 - [Adding examples](/docs/creating-nodes/examples)
 - [Internationalisation](/docs/creating-nodes/i18n)

*Since Node-RED 1.3*

 - [Loading extra resources in the editor](/docs/creating-nodes/resources)
 - [Packaging a Subflow as a module](/docs/creating-nodes/subflow-modules)


### General guidance

There are some general principles to follow when creating new nodes. These reflect
the approach taken by the core nodes and help provided a consistent user-experience.

Nodes should:

- **be well-defined in their purpose.**

   A node that exposes every possible option of an API is potentially less useful
   that a group of nodes that each serve a single purpose.

- **be simple to use, regardless of the underlying functionality.**

   Hide complexity and avoid the use of jargon or domain-specific knowledge.

- **be forgiving in what types of message properties it accepts.**

   Message properties can be strings, numbers, booleans, Buffers, objects, arrays
   or nulls. A node should do The Right Thing when faced with any of these.

- **be consistent in what they send.**

   Nodes should document what properties they add to messages, and they should
   be consistent and predictable in their behaviour.

- **sit at the beginning, middle or end of a flow - not all at once.**

- **catch errors.**

   If a node throws an uncaught error, Node-RED will stop the entire flow as the
   state of the system is no longer known.

   Wherever possible, nodes must catch errors or register error handlers for any
   asynchronous calls they make.
