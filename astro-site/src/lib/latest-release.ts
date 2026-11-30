// The latest published Node-RED release, read from the npm registry at build
// time (once per build, however many pages use it). Shown as a pill next to
// the site title (src/components/SiteTitle.astro).
//
// If the registry can't be reached (e.g. an offline build), this resolves to
// undefined and the pill is left out; the build carries on.

export type Release = { version: string; url: string };

const REGISTRY = 'https://registry.npmjs.org/node-red/latest';

let latest: Promise<Release | undefined> | undefined;

export function latestRelease(): Promise<Release | undefined> {
	latest ??= fetch(REGISTRY, { signal: AbortSignal.timeout(10_000) })
		.then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
		.then(({ version }) => {
			if (typeof version !== 'string') throw new Error('no version in the response');
			// GitHub release tags are the bare version number, e.g. 5.0.10
			return { version, url: `https://github.com/node-red/node-red/releases/tag/${version}` };
		})
		.catch((error) => {
			console.warn(`[latest-release] Couldn't get the latest Node-RED version (${error.message}); leaving it out.`);
			return undefined;
		});
	return latest;
}
