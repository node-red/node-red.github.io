#!/usr/bin/env node
// Renders the site's sharing image, scripts/og-image/home.html, to
// public/og/home.png (1200 x 630) with headless Chrome.
//
//   npm run og-image
//
// Needs Google Chrome (or set CHROME to another Chromium-based browser).
// The PNG is committed, so the site build doesn't need Chrome.

import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(here, 'og-image/home.html');
const output = path.resolve(here, '../public/og/home.png');
const chromePath = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const width = 1200;
const height = 630;
const port = 9336;

const profile = path.join(tmpdir(), 'nr-og-image-profile');
const chrome = spawn(chromePath, [
	'--headless=new',
	`--remote-debugging-port=${port}`,
	`--window-size=${width},${height}`,
	`--user-data-dir=${profile}`,
	'--allow-file-access-from-files',
	'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

try {
	let target;
	for (let i = 0; i < 40 && !target; i++) {
		await sleep(250);
		try {
			const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
			target = targets.find((t) => t.type === 'page');
		} catch {}
	}
	if (!target) throw new Error(`Couldn't start Chrome (${chromePath})`);

	const ws = new WebSocket(target.webSocketDebuggerUrl);
	await new Promise((resolve, reject) => {
		ws.addEventListener('open', resolve);
		ws.addEventListener('error', reject);
	});
	let id = 0;
	const pending = new Map();
	ws.addEventListener('message', (event) => {
		const message = JSON.parse(event.data);
		pending.get(message.id)?.(message.result);
		pending.delete(message.id);
	});
	const send = (method, params = {}) =>
		new Promise((resolve) => {
			pending.set(++id, resolve);
			ws.send(JSON.stringify({ id, method, params }));
		});

	await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
	await send('Page.enable');
	await send('Page.navigate', { url: pathToFileURL(source).href });
	// Wait for the page and its fonts
	for (let i = 0; i < 40; i++) {
		await sleep(250);
		const { result } = await send('Runtime.evaluate', {
			expression: "document.readyState === 'complete' && document.fonts.status === 'loaded'",
			returnByValue: true,
		});
		if (result.value) break;
	}
	const { data } = await send('Page.captureScreenshot', {
		format: 'png',
		clip: { x: 0, y: 0, width, height, scale: 1 },
	});
	await mkdir(path.dirname(output), { recursive: true });
	await writeFile(output, Buffer.from(data, 'base64'));
	console.log(`Wrote ${path.relative(process.cwd(), output)}`);
	ws.close();
} finally {
	// Wait for Chrome to exit before removing its temporary profile
	const exited = new Promise((resolve) => chrome.once('exit', resolve));
	chrome.kill();
	await Promise.race([exited, sleep(5000)]);
	await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
