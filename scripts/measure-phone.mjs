// What the homepage asks of a phone, in headless Chromium: a 390 by 844 screen at 3 pixels a point, a finger for a pointer,
// the processor slowed (SLOW, 4 by default). It opens a page, waits, scrolls through it once, waits, and prints numbers.
//   PLAYWRIGHT=/a/folder/node_modules node scripts/measure-phone.mjs [page]        SITE=/another/copy to measure that one
// It is not a phone: Safari's memory limit, its layers and its heat are only seen on one. Use it to compare two versions.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright-core');
const root = process.env.SITE || join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = createServer((q, a) => {
    try {
        const file = join(root, normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
        a.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
    } catch (e) { a.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--enable-precise-memory-info'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(() => {
    window.seen = { contexts: {}, long: [], frames: 0 };
    const get = HTMLCanvasElement.prototype.getContext, met = new WeakSet();
    HTMLCanvasElement.prototype.getContext = function (kind, ...r) { const c = get.call(this, kind, ...r); if (c && !met.has(c)) { met.add(c); seen.contexts[kind] = (seen.contexts[kind] || 0) + 1; } return c; };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => seen.long.push(e.duration))).observe({ type: 'longtask', buffered: true });
    (function count() { seen.frames++; requestAnimationFrame(count); })();
});
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Performance.enable');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.SLOW || 4) });
const bytes = new Map(), hosts = new Map();
let requests = 0, layers = [];
cdp.on('Network.requestWillBeSent', (e) => { requests++; hosts.set(e.requestId, new URL(e.request.url).host || 'data'); });
cdp.on('Network.loadingFinished', (e) => { const h = hosts.get(e.requestId); if (h) bytes.set(h, (bytes.get(h) || 0) + e.encodedDataLength); });
cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) layers = e.layers; });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
async function look(name) {
    const from = await page.evaluate(() => [seen.frames, performance.now()]);
    await page.waitForTimeout(3000);
    const now = await page.evaluate(() => ({ f: seen.frames, t: performance.now(), long: seen.long, contexts: seen.contexts, nodes: document.querySelectorAll('*').length,
        running: document.getAnimations().filter((a) => a.playState === 'running').length, light: document.documentElement.classList.contains('light-effects') }));
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    const drawn = layers.filter((l) => l.drawsContent);
    console.log(`${name}
  fetched            ${mb([...bytes.values()].reduce((a, b) => a + b, 0))} in ${requests} requests; from elsewhere ${mb([...bytes].filter(([h]) => !h.startsWith('127.')).reduce((a, [, b]) => a + b, 0))}
  script memory      ${mb(m.JSHeapUsedSize)} in use
  elements           ${now.nodes}
  running animations ${now.running}
  layers             ${drawn.length}; drawn at 3 pixels a point they would hold ${mb(drawn.reduce((a, l) => a + l.width * l.height * 9 * 4, 0))}
  canvas contexts    ${JSON.stringify(now.contexts)}
  long tasks         ${now.long.length}, ${Math.round(now.long.reduce((a, b) => a + b, 0))} ms together, longest ${Math.round(Math.max(0, ...now.long))} ms
  frames a second    ${((now.f - from[0]) / (now.t - from[1]) * 1000).toFixed(0)}
  work               script ${m.ScriptDuration.toFixed(1)} s, style ${m.RecalcStyleDuration.toFixed(1)} s, layout ${m.LayoutDuration.toFixed(1)} s, all tasks ${m.TaskDuration.toFixed(1)} s${now.light ? '\n  the light version is on' : ''}`);
}
await page.goto(base + (process.argv[2] || 'index.html'), { waitUntil: 'load', timeout: 90000 });
await cdp.send('LayerTree.enable'); // after the page is there: it tells nothing when it is asked before
await page.waitForTimeout(5000);
await look('eight seconds after loading');
await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    const end = document.documentElement.scrollHeight;
    for (let y = 0; y < end; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
});
await look('after scrolling to the end');
console.log('by address: ' + [...bytes].sort((a, b) => b[1] - a[1]).map(([h, b]) => `${h.startsWith('127.') ? 'the site itself' : h} ${mb(b)}`).join(', '));
if (errors.length) console.log('script errors: ' + errors.join(' | '));
await browser.close();
server.close();
