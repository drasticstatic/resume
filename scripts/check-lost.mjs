// The Lost page. GitHub Pages shows a site's own 404.html for a wrong address only when it lies at the top of what is published,
// so the page is kept twice: pages/404.html is the one to edit ("Lost?" opens it), and 404.html is made from it.
//   node scripts/check-lost.mjs --write      make 404.html again after a change to pages/404.html
//   PLAYWRIGHT=/a/folder/node_modules node scripts/check-lost.mjs [folder for stills]
// The second serves the site under /resume/ the way Pages does, asks for addresses that do not exist, and looks at what comes,
// in headless Chromium. ROOT_SITE=/a/clone/of/drasticstatic.github.io adds the root page's own 404. Exit 1 if anything is wrong.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// The wrong address can be any number of folders deep, so the copy says where its links start from.
const made = readFileSync(join(root, 'pages/404.html'), 'utf8').replace('<meta charset="UTF-8">\n', `$&    <!-- Made from pages/404.html by scripts/check-lost.mjs --write. GitHub Pages shows it for every wrong address under /resume/. -->
    <base href="/resume/pages/404.html">\n`);
if (process.argv[2] === '--write') { writeFileSync(join(root, '404.html'), made); console.log('404.html written'); process.exit(0); }

let bad = 0;
const say = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
say(existsSync(join(root, '404.html')) && readFileSync(join(root, '404.html'), 'utf8') === made && made.includes('<base '), '404.html is the same page as pages/404.html');

const { chromium } = createRequire(join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright-core');
const stills = process.argv[2];
const rootSite = process.env.ROOT_SITE;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const server = createServer((q, a) => { // as Pages: the file, or the 404.html at the top of that site, with status 404
    const path = decodeURIComponent(q.url.split('?')[0]);
    const mine = path.startsWith('/resume/');
    const site = mine ? root : rootSite;
    if (!site) { a.writeHead(404).end(); return; }
    let file = join(site, normalize(mine ? path.slice(7) : path));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file) && existsSync(file + '.html')) file += '.html';
    const there = existsSync(file);
    if (!there) file = join(site, '404.html');
    a.writeHead(there ? 200 : 404, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=metal', '--enable-gpu'] });
const DESK = { viewport: { width: 1280, height: 900 } };
const PHONE = { viewport: { width: 500, height: 900 }, screen: { width: 500, height: 900 }, isMobile: true, hasTouch: true };

async function visit(options, path) {
    const page = await (await browser.newContext(options)).newPage();
    page.missing = [];
    page.on('pageerror', (e) => say(false, `script error at ${path}: ${e.message}`));
    page.on('response', (r) => { if (r.url().startsWith(origin) && r.status() >= 400 && r.request().resourceType() !== 'document') page.missing.push(r.url()); });
    page.status = (await page.goto(origin + path, { waitUntil: 'load' })).status();
    return page;
}
const see = (page) => page.evaluate(() => ({
    title: document.title, words: document.querySelector('.lost-message')?.textContent, compass: !!document.querySelector('.hero-svg-instance'),
    dressed: getComputedStyle(document.querySelector('.home-btn') || document.body).borderRadius === '25px',
    light: document.documentElement.classList.contains('light-effects'), wide: document.documentElement.scrollWidth > innerWidth,
    clear: (document.querySelector('.lost-title')?.getBoundingClientRect().top ?? -1) >= document.querySelector('.navigation')?.getBoundingClientRect().bottom,
    phoneWord: (() => { const w = document.querySelector('.phone-word'); if (!w || getComputedStyle(w).display === 'none') return null; const b = w.getBoundingClientRect(); return b.top >= document.querySelector('.navigation').getBoundingClientRect().bottom && b.bottom <= document.querySelector('h1').getBoundingClientRect().top; })(),
}));
const answers = (page, links) => page.evaluate(async (l) => (await Promise.all([...new Set(l)].map(async (u) => [u, (await fetch(u)).status]))).filter(([, s]) => s !== 200).map(String), links);
const mineIn = (page, where) => page.evaluate(([w, o]) => [...document.querySelectorAll(w + ' a[href]')].map((a) => a.href.split('#')[0]).filter((h) => h.startsWith(o + '/resume/')), [where, origin]);

for (const path of ['/resume/nowhere', '/resume/pages/nope.html', '/resume/pages/a/b/c/nope', '/resume/404.html', '/resume/pages/404.html']) {
    const page = await visit(DESK, path);
    await page.waitForTimeout(2500);
    const s = await see(page), real = path.endsWith('404.html');
    say(page.status === (real ? 200 : 404) && /Lost in the Mycelial Network/.test(s.title) && s.words === 'Lost in the Mycelial Network?' && s.dressed && s.compass && s.clear && !s.wide && !page.missing.length,
        `${path}: status ${page.status}, the résumé's Lost page, dressed, with its compass; nothing missing ${page.missing.join(' ')}`);
    say(page.url() === origin + path, `${path}: the address asked for stays in the bar`);
    const dead = await answers(page, await mineIn(page, 'body'));
    say(!dead.length, `${path}: its links to this site all answer ${dead.join(' ')}`);
    if (path === '/resume/pages/a/b/c/nope') {
        if (stills) await page.screenshot({ path: join(stills, 'lost-moving-1280.png') });
        for (const [name, press] of [['Ways to give', '[data-give-window]'], ['Start a Conversation', '.conversation-btn']]) {
            await page.evaluate((p) => document.querySelector(p).click(), press);
            const none = await answers(page, await mineIn(page, '#modal'));
            say(await page.evaluate(() => window.modalInstance.isOpen()) && !none.length, `the window "${name}" opens there, and its links answer ${none.join(' ')}`);
            await page.keyboard.press('Escape');
        }
        await page.evaluate(() => { window.powerMode.toggle(); window.powerMode.at = 60; });
        await page.waitForTimeout(1500);
        say(await page.evaluate(() => document.documentElement.classList.contains('power') && !!document.querySelector('.power-field')), 'power-user mode runs there');
        if (stills) await page.screenshot({ path: join(stills, 'lost-power-1280.png') });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(600);
        await page.evaluate(() => document.querySelector('.home-btn').click());
        await page.waitForURL(origin + '/resume/index.html');
        say(true, '"Return to the Grove" leads home');
    }
    await page.context().close();
}
for (const [name, options] of [['phone, 500 wide', PHONE], ['less motion, 1280', { ...DESK, reducedMotion: 'reduce' }], ['a window 500 wide', { viewport: { width: 500, height: 900 } }]]) {
    const page = await visit(options, '/resume/a/wrong/address');
    await page.waitForTimeout(2500);
    const s = await see(page), light = name !== 'a window 500 wide';
    say(page.status === 404 && s.light === light && s.clear && !s.wide && !page.missing.length && s.phoneWord === (name.startsWith('phone') ? true : null), `${name}: ${light ? 'the light version' : 'the moving version'}, the title stands clear of the header, nothing runs off sideways${name.startsWith('phone') ? ', the word for phones stands above the title' : ''}`);
    if (stills) { const n = { p: 'lost-light-phone-500', l: 'lost-light-1280', a: 'lost-moving-500' }[name[0]]; await page.screenshot({ path: join(stills, n + '.png') }); await page.screenshot({ path: join(stills, n + '-whole.png'), fullPage: true }); }
    await page.context().close();
}
// "Lost?" on every page is this site's own
for (const path of ['index.html', 'give.html', ...['about', 'portfolio', 'blog', 'resources', 'contact', 'glossary', 'for-your-agent', '404'].map((p) => `pages/${p}.html`)]) {
    const page = await visit(DESK, '/resume/' + path);
    const to = await page.evaluate(() => [...document.querySelectorAll('.lost-btn-top, .lost-btn, .nav-menu a')].filter((a) => /Lost\?/.test(a.textContent + a.getAttribute('aria-label'))).map((a) => a.href));
    say(to.length === 3 && to.every((h) => h === origin + '/resume/pages/404.html'), `${path}: "Lost?" in the corner, the menu and the footer`);
    if (path === 'pages/about.html') {
        const there = page.locator('a[data-lost]');
        await there.evaluate((a) => { a.addEventListener('click', (e) => e.preventDefault()); a.click(); });
        say((await there.getAttribute('href')) === 'https://drasticstatic.github.io/404?teach&from=%2Fresume%2Fpages%2Fabout.html', 'About still points to the root page\'s teaching, and the way back');
    }
    await page.context().close();
}
if (rootSite) {
    const page = await visit(DESK, '/404?teach');
    say(await page.evaluate(() => /teach/.test(location.search) && document.getElementById('teach-view').offsetHeight > 0 && !document.querySelector('.lost-container')), 'the root\'s /404?teach is still the root\'s teaching');
    if (stills) await page.screenshot({ path: join(stills, 'root-teach-1280.png') });
    await page.context().close();
}
await browser.close();
server.close();
console.log(bad ? `${bad} wrong` : 'all right');
process.exit(bad ? 1 : 0);
