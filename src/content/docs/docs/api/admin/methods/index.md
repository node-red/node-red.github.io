---
title: Admin API Methods
---

Endpoint                                                   | Description
------------------------------------------------------------|-------------------------
[<span class="method">GET</span>/auth/login](/docs/api/admin/methods/get/auth/login)               | Get the active authentication scheme
[<span class="method">POST</span>/auth/token](/docs/api/admin/methods/post/auth/token)             | Exchange credentials for access token
[<span class="method">POST</span>/auth/revoke](/docs/api/admin/methods/post/auth/revoke)           | Revoke an access token
[<span class="method">GET</span>/settings](/docs/api/admin/methods/get/settings)                   | Get the runtime settings
[<span class="method">GET</span>/diagnostics](/docs/api/admin/methods/get/diagnostics)             | Get the runtime diagnostics
[<span class="method">GET</span>/flows](/docs/api/admin/methods/get/flows)                         | Get the active flow configuration
[<span class="method">GET</span>/flows/state](/docs/api/admin/methods/get/flows/state)             | Get the active flow's runtime state
[<span class="method">POST</span>/flows](/docs/api/admin/methods/post/flows)                       | Set the active flow configuration
[<span class="method">POST</span>/flows/state](/docs/api/admin/methods/post/flows/state)           | Set the active flow's runtime state
[<span class="method">POST</span>/flow](/docs/api/admin/methods/post/flow)                         | Add a flow to the active configuration
[<span class="method">GET</span>/flow/:id](/docs/api/admin/methods/get/flow)                       | Get an individual flow configuration
[<span class="method">PUT</span>/flow/:id](/docs/api/admin/methods/put/flow)                       | Update an individual flow configuration
[<span class="method">DELETE</span>/flow/:id](/docs/api/admin/methods/delete/flow)                 | Delete an individual flow configuration
[<span class="method">GET</span>/nodes](/docs/api/admin/methods/get/nodes)                         | Get a list of the installed nodes
[<span class="method">POST</span>/nodes](/docs/api/admin/methods/post/nodes)                       | Install a new node module
[<span class="method">GET</span>/nodes/:module](/docs/api/admin/methods/get/nodes/module)          | Get a node module's information
[<span class="method">PUT</span>/nodes/:module](/docs/api/admin/methods/put/nodes/module)          | Enable/Disable a node module
[<span class="method">DELETE</span>/nodes/:module](/docs/api/admin/methods/delete/nodes/module)    | Remove a node module
[<span class="method">GET</span>/nodes/:module/:set](/docs/api/admin/methods/get/nodes/module/set) | Get a node module set information
[<span class="method">PUT</span>/nodes/:module/:set](/docs/api/admin/methods/put/nodes/module/set) | Enable/Disable a node set
