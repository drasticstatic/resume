// Opens every window (modal) that a click on this site can open, and closes each one four ways, in headless Chromium.
//   PLAYWRIGHT=/a/folder/node_modules node scripts/check-modals.mjs
// Playwright is not part of this repository: point PLAYWRIGHT at a node_modules that has playwright-core and its browser.
// Exit 1 if a window does not open, or does not close by its X, its X after scrolling to the end, Escape, or a click outside.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright-core');
const root = process.env.SITE || join(dirname(fileURLToPath(import.meta.url)), '..'); // SITE: another copy of the site to look at
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const server = createServer((q, a) => {
    try {
        const file = join(root, normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
        const body = readFileSync(file);
        a.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(body);
    } catch (e) { a.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const PAGES = ['index.html', 'pages/about.html', 'pages/portfolio.html', 'pages/blog.html', 'pages/resources.html', 'pages/contact.html', 'pages/glossary.html', 'give.html', 'pages/for-your-agent.html', 'pages/404.html'];
const SIZES = [['wide', { viewport: { width: 1280, height: 800 } }], ['phone', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }]];
let bad = 0;

const isOpen = (page) => page.evaluate(() => window.modalInstance.isOpen());
// a real press at the middle of the X, whatever lies there
async function pressX(page) {
    const at = await page.evaluate(() => { const b = document.querySelector('#modal .close').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, seen: b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth }; });
    if (!at.seen) return false;
    await page.mouse.click(at.x, at.y);
    return !(await isOpen(page));
}
const WAYS = {
    'the X': pressX,
    'the X at the end of the text': async (page) => {
        await page.evaluate(() => { const m = document.getElementById('modal'); m.scrollTop = m.scrollHeight; });
        await page.waitForTimeout(40);
        return pressX(page);
    },
    'Escape': async (page) => { await page.keyboard.press('Escape'); return !(await isOpen(page)); },
    'a click outside': async (page) => {
        await page.evaluate(() => { document.getElementById('modal').scrollTop = 0; });
        const y = await page.evaluate(() => { const b = document.querySelector('#modal .modal-content').getBoundingClientRect(); return b.top > 6 ? b.top / 2 : null; });
        if (y === null) return false;
        await page.mouse.click(200, y);
        return !(await isOpen(page));
    },
};

for (const [size, kind] of SIZES) {
    for (const path of PAGES) {
        const page = await browser.newPage(kind);
        await page.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
        await page.goto(base + path, { waitUntil: 'load' });
        await page.addStyleTag({ content: '#modal, #modal * { transition: none !important; animation: none !important }' });
        await page.waitForTimeout(3000); // the page's own late changes to its buttons are in by then
        const calls = await page.evaluate(() => [...new Set([...document.querySelectorAll('[onclick], [data-give-window], [data-depth]')]
            .map((e) => (e.dataset.depth ? `depth:${e.dataset.depth}` : e.hasAttribute('data-give-window') ? 'give' : e.getAttribute('onclick').match(/\bopen(?!er)\w*\([^)]*\)/)?.[0])).filter(Boolean)),
            ...(typeof WalletManager === 'object' ? ['WalletManager.showWalletModal()', 'WalletManager.showSafariModal()', 'WalletManager.showWeb3AuthModal()'] : [])]);
        const failed = [];
        let ok = 0;
        for (const call of calls) {
            for (const [way, close] of Object.entries(WAYS)) {
                await page.evaluate((c) => {
                    const el = c === 'give' ? document.querySelector('[data-give-window]') : c.startsWith('depth:') ? document.querySelector(`[data-depth="${c.slice(6)}"]`) : null;
                    if (el) el.click(); else (0, eval)(c.replace('(this)', '(document.querySelector("[onclick*=openNextHomeModal]"))'));
                }, call);
                await page.waitForTimeout(30);
                if (!(await isOpen(page))) { failed.push(`${call}: did not open`); break; }
                if (await close(page)) ok++;
                else { failed.push(`${call}: not closed by ${way}`); await page.evaluate(() => window.modalInstance.close()); }
            }
        }
        bad += failed.length;
        console.log(`${failed.length ? 'FAIL' : 'ok  '} ${size} ${path}: ${calls.length} windows, ${ok} of ${calls.length * 4} closings`);
        failed.slice(0, 6).forEach((f) => console.log('       ' + f));
        if (failed.length > 6) console.log(`       and ${failed.length - 6} more`);
        await page.close();
    }
}
await browser.close();
server.close();
console.log(bad ? `${bad} failures` : 'every window closes every way');
process.exit(bad ? 1 : 0);
