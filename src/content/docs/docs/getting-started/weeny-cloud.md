---
title: Running on Weeny Cloud
---

The Weeny Cloud template runs Node-RED in Docker on a virtual machine you
administer. It stores flows on a persistent volume and generates a secret
to encrypt your Node-RED credentials.

1. Open the [Node-RED template](https://weeny.cloud/deploy/node-red) and deploy it to a server.
2. Open the private HTTPS address shown in the deployment to access the Node-RED editor.

Anyone you grant access to this address can open the editor and call your
webhooks. See the [Node-RED recipe](https://weeny.cloud/recipes/node-red)
for configuration and storage details.
