// The light version's notice, the word for phones and the line at the end of the arc (js/light.js, js/power.js), in headless Chromium.
//   PLAYWRIGHT=/a/folder/node_modules node scripts/check-light.mjs [folder for stills]
// Playwright is not part of this repository: point PLAYWRIGHT at a node_modules that has playwright-core and its browser.
// Exit 1 if the notice does not come when it should, comes twice in a visit, covers the page's first words, or its way back fails; or if a picture in the people's row is missing.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright-core');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const stills = process.argv[2];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = createServer((q, a) => {
    try {
        const file = join(root, normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
        const body = readFileSync(file);
        a.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(body);
    } catch (e) { a.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] });
let bad = 0;
const say = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const visit = async (options) => { const c = await browser.newContext(options); const page = await c.newPage(); page.on('pageerror', (e) => say(false, 'script error: ' + e.message)); return page; };
const still = async (page, name) => { if (stills) await page.screenshot({ path: join(stills, name + '.png') }); };
const see = (page) => page.evaluate(() => {
    const n = document.querySelector('.light-notice'), box = n?.getBoundingClientRect();
    const first = [...document.querySelectorAll('h1, .hero-description')].slice(0, 2).map((e) => e.getBoundingClientRect());
    return { light: document.documentElement.classList.contains('light-effects'), notice: n && n.style.visibility !== 'hidden' ? n.querySelector('p').textContent : null,
        covers: !!box && first.some((b) => b.bottom > box.top && b.top < box.bottom), inside: !box || (box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight),
        foot: document.querySelector('.light-choice')?.hidden === false, wide: document.documentElement.scrollWidth > innerWidth,
        moving: document.querySelectorAll('body > [data-effect]').length };
});
// every frame takes this long: a page that cannot keep up
const drag = (page, ms) => page.evaluate((ms) => { window.dragging = ms; if (window.dragged) return; window.dragged = true; (function f() { const t = performance.now(); while (performance.now() - t < window.dragging); requestAnimationFrame(f); })(); }, ms);

for (const [name, viewport] of [['phone-500', { width: 500, height: 900 }], ['phone-390', { width: 390, height: 780 }]]) {
    const page = await visit({ viewport, screen: viewport, isMobile: true, hasTouch: true });
    await page.goto(base + 'index.html', { waitUntil: 'load' });
    await page.waitForTimeout(1700);
    let s = await see(page);
    await still(page, name + '-top');
    say(s.light && !s.covers && s.inside && !s.wide, `${name}: light; the first words are not covered; nothing runs off sideways (the notice ${s.notice ? 'is there at once' : 'waits'})`);
    say(await page.evaluate(() => { const w = document.querySelector('.phone-word').getBoundingClientRect(), n = document.querySelector('.navigation').getBoundingClientRect(), h = document.querySelector('h1').getBoundingClientRect(); return w.height > 0 && w.top >= n.bottom && w.bottom <= h.top; }), `${name}: the word for phones stands between the header and the title`);
    if (!s.notice) { await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollBy(0, innerHeight * 0.9); }); await page.waitForTimeout(500); s = await see(page); }
    await still(page, name + '-notice');
    say(!!s.notice && !s.covers && s.inside && s.foot, `${name}: the notice is there: "${s.notice}"`);
    await page.locator('.light-notice .light-close').click();
    await page.goto(base + 'pages/about.html', { waitUntil: 'load' });
    await page.waitForTimeout(1700);
    s = await see(page);
    say(s.light && !s.notice && s.foot, `${name}: closed, it does not come again on the next page; the footer still offers it`);
    await page.context().close();
    const other = await visit({ viewport, screen: viewport, isMobile: true, hasTouch: true });
    await other.goto(base + 'pages/portfolio.html', { waitUntil: 'load' });
    await other.waitForTimeout(1700);
    if (!(await see(other)).notice) { await other.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollBy(0, innerHeight); }); await other.waitForTimeout(400); }
    await other.locator('.light-notice button').first().click();
    await other.waitForTimeout(3200);
    s = await see(other);
    say(!s.light && !s.notice && s.moving > 20, `${name}: its button brings the moving version (${s.moving} moving pieces)`);
    await other.context().close();
}
{
    const page = await visit({ viewport: { width: 1280, height: 900 } });
    await page.goto(base + 'index.html', { waitUntil: 'load' });
    await page.waitForTimeout(3000);
    let s = await see(page);
    say(!s.light && !s.notice && s.moving > 20, `computer: the moving version, no notice (${s.moving} moving pieces)`);
    say(await page.evaluate(() => getComputedStyle(document.querySelector('.phone-word')).display) === 'none', 'computer: no word for phones');
    await drag(page, 90);
    await page.waitForFunction(() => document.documentElement.classList.contains('light-effects'), null, { timeout: 25000 });
    await drag(page, 0);
    await page.waitForTimeout(600);
    s = await see(page);
    await still(page, 'computer-1280-notice');
    say(s.light && /slowly/.test(s.notice || '') && !s.covers && s.inside && s.moving === 0, `computer: slow frames end the effects, and the notice says so: "${s.notice}"`);
    await page.locator('.light-notice button').first().click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(3500);
    s = await see(page);
    say(!s.light && !s.notice && s.moving > 20, `computer: its button brings everything back (${s.moving} moving pieces)`);
    await drag(page, 90);
    await page.waitForFunction(() => document.documentElement.classList.contains('light-effects'), null, { timeout: 25000 });
    await drag(page, 0);
    await page.waitForTimeout(500);
    s = await see(page);
    say(s.light && !s.notice && s.foot, 'computer: slow again, light again: the guard still holds, and the notice does not come twice');
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(2500);
    say(!(await see(page)).light, 'computer: a new load starts afresh');
    // the end of the arc
    await page.evaluate(() => { window.powerMode.toggle(); window.powerMode.at = window.powerMode.length - 1; });
    await page.waitForFunction(() => window.powerMode.at === null, null, { timeout: 15000 });
    await page.waitForTimeout(300);
    const line = await page.evaluate(() => { const b = document.querySelector('.power-bar'); return b && [b.querySelector('p').textContent, b.querySelector('a')?.href, b.querySelector('button').textContent].join(' | '); });
    await still(page, 'computer-1280-end-of-arc');
    say(!!line && line.includes('orgspirituality.org/') && line.endsWith('Close'), `the arc's end: ${line}`);
    await page.keyboard.press('Escape');
    say(await page.evaluate(() => !document.querySelector('.power-bar')), 'Escape closes that line');
    await page.evaluate(() => { window.powerMode.toggle(); window.powerMode.at = 60; });
    await page.keyboard.press('Escape');
    say(await page.evaluate(() => !document.querySelector('.power-bar') && window.powerMode.at === null), 'left early, there is no such line');
    await page.context().close();
}
{
    const page = await visit({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(base + 'index.html', { waitUntil: 'load' });
    await page.waitForTimeout(1700);
    const s = await see(page);
    say(s.light && !s.notice && !s.foot, 'reduced motion: light, and nobody asks them to change their mind');
    await page.context().close();
}
if (stills) for (const width of [1280, 500]) { // the people row, the DEX card and the top
    const page = await visit({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(base + 'index.html', { waitUntil: 'load' });
    await page.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); await new Promise((r) => setTimeout(r, 1500)); });
    await page.addStyleTag({ content: '.navigation, .top-left-actions, .top-right-actions, [class*=wallet-status] { visibility: hidden !important } img { content-visibility: visible !important }' }); // a still taller than the window: css/effects.css leaves pictures outside the window undrawn
    await page.locator('.people').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    say(await page.evaluate(() => [...document.querySelectorAll('.people-row img')].every((i) => i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height > 40)), `${width}: every picture in the people's row is there`);
    await page.locator('.people').screenshot({ path: join(stills, `people-${width}.png`) });
    await page.locator('.works-card', { hasText: 'DEX Arbitrage' }).screenshot({ path: join(stills, `dex-${width}.png`) });
    await page.context().close();
}
await browser.close();
server.close();
console.log(bad ? `${bad} wrong` : 'all right');
process.exit(bad ? 1 : 0);
