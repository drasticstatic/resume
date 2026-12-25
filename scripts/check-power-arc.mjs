// Measures power-user mode (js/power.js) through its whole arc, in headless Chromium.
//   PLAYWRIGHT=/a/folder/node_modules node scripts/check-power-arc.mjs          about four minutes
//   PLAYWRIGHT=/a/folder/node_modules node scripts/check-power-arc.mjs --real   also lives through the whole arc once
// Playwright is not part of this repository: point PLAYWRIGHT at a node_modules that has playwright-core and its browser.
// Exit 1 if anything is over its limit.
//
//   figure   the moving figure alone, every few seconds of the arc: no sampled point may ever pass a relative luminance
//            of 0.1, nor change by 0.1 or more. A flash (WCAG 2.3.1) needs a change of 0.1.
//   words    the contrast of every word, against the figure at its brightest: 4.5:1, large words 3:1.
//   width    no sideways overflow while the page sways.
//   ways out Escape at the height leaves the plain page, with nothing left behind. Reduced motion: nothing moves.
//   window   everything the browser draws, frame by frame, at ten places of the arc: never more than three flashes a second.
//   --real   from the click to the end by itself.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright-core');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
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
const PAGES = ['index.html', 'pages/about.html', 'pages/portfolio.html', 'pages/blog.html', 'pages/resources.html', 'pages/contact.html', 'pages/glossary.html', 'give.html', 'pages/for-your-agent.html', 'pages/404.html'];

async function open(path, options = {}) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options });
    page.on('pageerror', (e) => say(false, `${path}: script error: ${e.message}`));
    await page.goto(base + path, { waitUntil: 'load' });
    await page.addStyleTag({ content: 'html{scroll-behavior:auto!important} *{content-visibility:visible!important}' });
    await page.waitForTimeout(900);
    return page;
}
const at = (page, s) => page.evaluate((s) => { window.powerMode.at = s; }, s);

// pictures of the window as relative luminance, w by h
const reader = await browser.newPage();
async function luminance(page, w, h) {
    const png = (await page.screenshot({ type: 'png' })).toString('base64');
    return reader.evaluate(async ([png, w, h]) => {
        const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode();
        const c = new OffscreenCanvas(i.width, i.height), x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(i, 0, 0);
        const d = x.getImageData(0, 0, i.width, i.height).data, bw = i.width / w, bh = i.height / h, out = [];
        const lin = window.lin ||= Array.from({ length: 256 }, (_, v) => (v /= 255, v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
            let sum = 0, n = 0; // the mean of a block of a few pixels
            for (let y = Math.floor(r * bh); y < (r + 1) * bh; y += 4) for (let z = Math.floor(q * bw); z < (q + 1) * bw; z += 4) {
                const k = (y * i.width + z) * 4; sum += 0.2126 * lin[d[k]] + 0.7152 * lin[d[k + 1]] + 0.0722 * lin[d[k + 2]]; n++;
            }
            out.push(sum / n);
        }
        return out;
    }, [png, w, h]);
}

/* ---------- the figure alone ---------- */
{
    const page = await open('pages/about.html');
    await page.evaluate(() => window.powerMode.toggle());
    await page.addStyleTag({ content: 'body > *:not(.power-field) { display: none !important }' });
    const low = [], high = [];
    let top = 0, topAt = 0, frames = 0;
    for (let s = 0; s < 190; s += s >= 55 && s < 100 ? 3 : 7) { // closer together around the height
        await at(page, s);
        for (let k = 0; k < 6; k++) {
            const l = await luminance(page, 320, 225); // blocks of 4 by 4 pixels, one pixel read in each: points, not means
            frames++;
            l.forEach((v, i) => { low[i] = Math.min(low[i] ?? 1, v); high[i] = Math.max(high[i] ?? 0, v); if (v > top) { top = v; topAt = s; } });
        }
    }
    const change = Math.max(...low.map((v, i) => high[i] - v));
    say(top < 0.1, `figure: brightest point ${top.toFixed(3)} (at ${topAt} s), ${frames} frames over the whole arc; limit 0.1`);
    say(change < 0.1, `figure: largest change at any point over the whole arc ${change.toFixed(3)}; limit 0.1`);
    await page.close();
}

/* ---------- the words, and the width ---------- */
const contrast = (light) => {
    // the plain site's drifting words are pictures, not reading; the mode takes them away
    const DECOR = '.ethereal-offering-text, .glossary-term-float, .pulse-beam, .hero-background, :is(.hero-section, .about-hero, .portfolio-hero, .blog-hero, .contact-hero, .resources-hero, .glossary-hero) > div:not([class])';
    const lin = (v) => (v /= 255, v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const pen = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
    const seen = new Map();
    const rgba = (s) => { if (!seen.has(s)) { pen.clearRect(0, 0, 1, 1); pen.fillStyle = s; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; seen.set(s, [d[0], d[1], d[2], d[3] / 255]); } return seen.get(s); };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]));
    const colours = (s) => s.match(/(?:rgba?|oklch|oklab|color|color-mix)\([^()]*(?:\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}/gi) || [];
    const bad = [];
    let count = 0;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
        const text = walk.currentNode.textContent.trim(), el = walk.currentNode.parentElement;
        if (!text || !/[\p{L}\p{N}]/u.test(text) || el.closest('script,style,noscript,template,svg,[aria-hidden="true"]') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !el.closest('main, .hero-section, .power-bar') || el.closest(DECOR)) continue;
        const own = getComputedStyle(el), chain = [];
        let shown = 1, clipped = null;
        for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e); chain.unshift(c); }
        let ground = light;
        for (const c of chain) {
            const painted = c.webkitBackgroundClip === 'text' || c.backgroundClip === 'text';
            if (c !== chain[0] && c !== chain[1]) {
                ground = over(rgba(c.backgroundColor), ground);
                if (c.backgroundImage !== 'none' && !painted) { const g = colours(c.backgroundImage).map((s) => over(rgba(s), ground)); if (g.length) ground = g.sort((a, b) => lum(b) - lum(a))[0]; }
                if (c.boxShadow.includes('inset')) ground = over(rgba(colours(c.boxShadow).at(-1)), ground);
            }
            if (painted) clipped = c;
            if (c.animationTimeline !== 'view()') shown *= +c.opacity; // a card that has not been scrolled to is faint until it is
        }
        const fill = rgba(own.webkitTextFillColor);
        let ink = fill;
        if (fill[3] < 0.95 && clipped) { const g = colours(clipped.backgroundImage).map(rgba).sort((a, b) => lum(a) - lum(b))[0]; if (g) ink = [...over(fill, g), 1]; }
        const word = over([ink[0], ink[1], ink[2], ink[3] * shown], ground);
        const a = lum(word), b = lum(ground), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const size = parseFloat(own.fontSize), need = size >= 24 || (size >= 18.66 && +own.fontWeight >= 700) ? 3 : 4.5;
        count++;
        if (ratio < need) bad.push(`${ratio.toFixed(2)} "${text.slice(0, 26)}" ${el.tagName.toLowerCase()}.${String(el.className).slice(0, 34)} [${word.map(Math.round)} on ${ground.map(Math.round)}]`);
    }
    return { count, bad: [...new Set(bad)] };
};
for (const path of PAGES) {
    const page = await open(path);
    const plain = await page.evaluate(contrast, [10, 10, 10]);
    await page.evaluate(() => window.powerMode.toggle());
    for (const [s, lit] of [[23, 0.53], [78, 1], [152, 0.45]]) {
        await at(page, s);
        await page.waitForTimeout(400);
        const g = 10 + (88 - 10) * lit; // a grey of luminance 0.1, as much of it as is there at that second
        const { count, bad: low } = await page.evaluate(contrast, [g, g, g]);
        const mine = low.filter((l) => !plain.bad.some((p) => p.slice(5).split(' [')[0] === l.slice(5).split(' [')[0]));
        say(!mine.length, `words: ${path} at ${s} s: ${count} texts, ${mine.length} below the rule that the plain page has right${low.length - mine.length ? `; ${low.length - mine.length} below it on the plain page too` : ''}`);
        mine.slice(0, 8).forEach((l) => console.log('       ' + l));
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (wide > 0) say(false, `width: ${path} at ${s} s runs ${wide} px over`);
    }
    if (plain.bad.length) console.log(`note words: ${path}, plain page: ${plain.bad.length} below the rule: ${plain.bad.slice(0, 5).join(' / ')}`);
    await page.close();
}

/* ---------- the ways out ---------- */
const left = () => [document.documentElement.className.includes('power'), document.querySelectorAll('.power-field, .power-ripple').length, sessionStorage.getItem('resume.power'),
    [...document.querySelectorAll('main *, .hero-section *')].filter((e) => ['scale', 'rotate', 'translate', 'filter'].some((k) => e.style[k]) || e.style.webkitTextFillColor?.includes('oklch')).length,
    document.documentElement.style.getPropertyValue('--lit')].join();
const CLEAN = 'false,0,,0,';
{
    const page = await open('pages/about.html');
    await page.locator('.power-enter').focus();
    await page.keyboard.press('Enter');
    await at(page, 78);
    await page.waitForTimeout(1500);
    const moved = await page.evaluate(() => document.querySelectorAll('[style*="will-change: scale"]').length);
    await page.keyboard.press('Escape');
    const gone = await page.evaluate(left);
    say(moved > 0 && gone === CLEAN, `ways out: Enter begins it, Escape at the height leaves nothing behind (${moved} pieces were moving${gone === CLEAN ? '' : `; left: ${gone}`})`);
    await page.keyboard.press('Enter');
    await at(page, 60);
    await page.goto(base + 'index.html');
    await page.waitForTimeout(600);
    const on = await page.evaluate(() => window.powerMode.at);
    say(on > 59 && on < 64, `next page: it goes on from where it was (60 s, then ${on?.toFixed(1)} s)`);
    await page.close();
    const calm = await open('pages/about.html', { reducedMotion: 'reduce' });
    await calm.evaluate(() => { document.querySelector('#the-name').scrollIntoView(); window.powerMode.toggle(); });
    await calm.waitForTimeout(1200);
    const one = await luminance(calm, 320, 225); await calm.waitForTimeout(3000); const two = await luminance(calm, 320, 225);
    say(one.every((v, i) => Math.abs(v - two[i]) < 0.002) && await calm.evaluate(() => !document.querySelector('[style*="will-change: scale"], .power-ripple')), 'reduced motion: one still figure; the window did not change in three seconds');
    await calm.close();
}

/* ---------- the whole window, frame by frame ---------- */
{
    // Every frame the browser draws, for four seconds at ten places of the arc and once on the plain page beside it.
    // One flash is a pair of opposing changes of 0.1 or more, the darker side below 0.8 (WCAG 2.3.1).
    const page = await open('pages/about.html');
    const cdp = await page.context().newCDPSession(page);
    await page.evaluate(() => document.querySelector('#the-name').scrollIntoView());
    async function film() {
        const shots = [];
        const take = (e) => { shots.push([e.metadata.timestamp, e.data]); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); };
        cdp.on('Page.screencastFrame', take);
        await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 640, maxHeight: 450 });
        await page.waitForTimeout(4000);
        await cdp.send('Page.stopScreencast');
        cdp.off('Page.screencastFrame', take);
        const rows = await reader.evaluate(async (list) => {
            const lin = Array.from({ length: 256 }, (_, v) => (v /= 255, v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            const c = new OffscreenCanvas(64, 45), x = c.getContext('2d', { willReadFrequently: true }), out = [];
            x.imageSmoothingQuality = 'high';
            for (const data of list) {
                const i = new Image(); i.src = 'data:image/jpeg;base64,' + data; await i.decode();
                x.drawImage(i, 0, 0, 64, 45);
                const d = x.getImageData(0, 0, 64, 45).data, r = [];
                for (let k = 0; k < d.length; k += 4) r.push(0.2126 * lin[d[k]] + 0.7152 * lin[d[k + 1]] + 0.0722 * lin[d[k + 2]]);
                out.push(r);
            }
            return out;
        }, shots.map((s) => s[1]));
        let most = 0, blocks = 0;
        for (let k = 0; k < 64 * 45; k++) {
            let ext = rows[0][k], dir = 0, turns = [], mine = 0;
            rows.forEach((r, n) => {
                const d = r[k] - ext;
                if (Math.abs(d) >= 0.1 && Math.min(r[k], ext) < 0.8 && Math.sign(d) !== dir) { turns.push(shots[n][0]); dir = Math.sign(d); ext = r[k]; }
                else if (dir && Math.sign(d) === dir) ext = r[k];
                turns = turns.filter((t) => t > shots[n][0] - 1);
                mine = Math.max(mine, turns.length / 2);
            });
            most = Math.max(most, mine);
            if (mine > 3) blocks++;
        }
        return { most, blocks, rate: rows.length / 4 };
    }
    const beside = await film();
    console.log(`     window: the plain page, for comparison: at most ${beside.most} flashes a second in any block (${beside.rate.toFixed(0)} frames a second)`);
    await page.evaluate(() => window.powerMode.toggle());
    for (const s of [0, 15, 28, 42, 58, 74, 88, 110, 135, 170]) {
        await at(page, s);
        const { most, blocks, rate } = await film();
        say(most <= 3, `window: at ${s} s at most ${most} flashes a second in any block of 20 by 20 px, ${blocks} blocks over; limit 3 (${rate.toFixed(0)} frames a second)`);
    }
    await page.close();
}

/* ---------- the whole arc, lived through ---------- */
if (process.argv.includes('--real')) {
    const page = await open('pages/about.html');
    await page.evaluate(() => window.powerMode.toggle());
    const from = Date.now();
    while (Date.now() - from < 220000 && await page.evaluate(() => window.powerMode.at !== null)) await page.waitForTimeout(500);
    const seconds = (Date.now() - from) / 1000;
    say(seconds > 186 && seconds < 205, `real: it ended by itself after ${seconds.toFixed(0)} s`);
    say(await page.evaluate(left) === CLEAN, 'real: nothing is left behind');
    await page.waitForTimeout(500);
    console.log('     the bar says: ' + await page.evaluate(() => document.querySelector('.power-bar p')?.textContent));
    await page.close();
}

await browser.close();
server.close();
console.log(bad ? `${bad} over the limit` : 'all within the limits');
process.exit(bad ? 1 : 0);
