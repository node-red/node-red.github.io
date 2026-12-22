---
title: Running Node-RED from source
---

Building and running the code from source is only intended for users who are
happy to be using development code, or for developers wanting to contribute to
the project.

### Prerequisites

To run Node-RED from source you will need:

 - a [supported version of Node.js](/docs/faq/node-versions).
 - a `git` client

:::note
Prior to Node-RED 5, the build used `grunt` and required the `grunt-cli` module
to be installed globally. That is no longer needed - everything is now run
using `npm` scripts.
:::

### Cloning the code and installing dependencies

You can clone the source repository directly from GitHub:

```
git clone https://github.com/node-red/node-red.git
```

This will create a directory called `node-red` in the current directory that contains
the full source code of the project. The rest of these instructions assume you
are inside that directory.

You should then pick which branch you want to build.

 - `main` - the default branch. This is the maintenance branch which contains
 the code of the current stable release, plus any bug fixes that have been applied
 ahead of the next maintenance release.

 - `dev` - the development branch. This is where all new development happens.

If you want to use the `dev` branch, you should run the command:

```
git checkout dev
```

Once you are on your chosen branch, you should install all of the dependencies
with the command:

```
npm ci
```

### Building Node-RED

Before you can start Node-RED you must build it. This can be done using the command:

```
npm run build
```

This produces the same minified editor build that is published in a release.
If you are working on the editor code, you can use `npm run build-dev` instead,
which skips the minification step to make the build quicker and the code easier to debug.

### Running Node-RED

You can then run Node-RED using the command:

```
npm start
```

If you want to pass any [command-line arguments](/docs/getting-started/local#command-line-usage), you
must use the following syntax:

```
npm start -- <args>
```

The `--` argument tells `npm` to pass any following arguments to the command it runs.

### Automatically restarting

If you are editing the source code you must restart Node-RED to load the changes.

A `dev` script is provided to do this automatically:

```
npm run dev
```

This command will build and run Node-RED and then watch the filesystem for any
changes to the source code. If it detects changes made to the editor code, it will
rebuild the editor component and you can reload the editor to see the changes.
If it detects changes made to the runtime or nodes it will restart Node-RED to load those changes.

Arguments can be passed through to Node-RED in the same way as `npm start`.
The script also recognises some options of its own:

 - `--flowFile <file>` - run with the given flow file. This also disables the Projects feature.
 - `--userDir <dir>` - use the given directory as the user directory.
 - `--watch <dir>` - an additional directory to watch for changes. This is useful
   when developing your own nodes outside of the Node-RED source tree.

For example:

```
npm run dev -- --flowFile my-flow-file.json --userDir ~/.node-red-dev
```

### Running the tests

To build Node-RED, lint the editor code and run the full test suite, use:

```
npm test
```

There are also scripts to run a subset of the tests:

 - `npm run test:core` - build and run the runtime unit tests
 - `npm run test:nodes` - build and run the core node tests
 - `npm run lint` - lint the editor code
