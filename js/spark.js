// The spark: one small ball of static electricity that lives on every page. It rests in the header beside the name.
// When a heading comes into reading distance it runs there, as an impulse along a thread down the page's margin, and
// settles beside the heading with a small discharge. Past the last heading it goes back to the header. After a link to
// another page, it sets out from that page's place in the menu.
//
// It is drawn on one small canvas, for a moment at a time: between crackles nothing is redrawn, and nothing at all while
// the tab is hidden. With reduced motion asked for it rests in the header, drawn once, and stays there. On its way and
// beside a heading it is never in the way of a click or the keyboard. Its place in the header is a button: the hidden
// way into power-user mode (js/power.js). "Turn the spark off" in the footer is remembered in this browser.
(function () {
    const nav = document.querySelector('.nav-left');
    if (!nav || !document.createElement('canvas').getContext) return;

    const OFF_KEY = 'resume.spark.off'; // localStorage: the reader turned it off
    const LEFT_KEY = 'resume.spark.left'; // sessionStorage: when a link to another page of this site was followed
    const SVG = 'http://www.w3.org/2000/svg';
    // the light version (js/light.js) holds the spark still too: one drawing
    const asks = window.matchMedia('(prefers-reduced-motion: reduce)');
    const still = { get matches() { return asks.matches || !!window.siteEffects?.light; }, addEventListener(kind, f) { asks.addEventListener(kind, f); window.addEventListener('resume:light', f); } };
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));

    // Storage can be refused (private windows, blocked cookies); the spark then simply forgets.
    const read = (store, key) => { try { return window[store].getItem(key); } catch (e) { return null; } };
    const write = (store, key, value) => {
        try { value === null ? window[store].removeItem(key) : window[store].setItem(key, value); } catch (e) { /* forgets */ }
    };

    /* ---------- the drawing ---------- */

    const RAMP = [[124, 92, 255], [47, 208, 255], [45, 255, 176], [255, 225, 77], [255, 90, 60], [255, 47, 168]];
    const REACH = [1, 0.66, 0.86, 0.6, 0.95, 0.7, 1, 0.64, 0.84, 0.72, 0.9]; // eleven arcs, long and short

    const canvas = document.createElement('canvas');
    canvas.className = 'spark';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    let size = 0;

    function resize(px) {
        if (px === size) return;
        size = px;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = canvas.height = Math.round(px * dpr);
        canvas.style.width = canvas.style.height = px + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function hue(turn) {
        const at = (((turn % 1) + 1) % 1) * RAMP.length;
        const a = RAMP[Math.floor(at) % RAMP.length];
        const b = RAMP[(Math.floor(at) + 1) % RAMP.length];
        return a.map((v, i) => Math.round(v + (b[i] - v) * (at % 1))).join(',');
    }

    // charge: 0 at rest, 1 at the moment of discharge. The longest arc always ends inside the canvas.
    function draw(charge, random) {
        const c = size / 2;
        const core = size * 0.13;
        const joints = size > 80 ? 7 : 4;
        ctx.clearRect(0, 0, size, size);

        const ground = ctx.createRadialGradient(c, c, 0, c, c, c);
        ground.addColorStop(0, 'rgba(18, 6, 74, 0.95)');
        ground.addColorStop(0.55, 'rgba(18, 6, 74, 0.7)');
        ground.addColorStop(1, 'rgba(18, 6, 74, 0)');
        ctx.fillStyle = ground;
        ctx.fillRect(0, 0, size, size);

        ctx.globalCompositeOperation = 'lighter';
        ctx.lineJoin = ctx.lineCap = 'round';
        REACH.forEach((reach, i) => {
            const turn = (i + (random() - 0.5) * 0.7) / REACH.length;
            const angle = turn * Math.PI * 2;
            const length = size * (joints > 4 ? 0.2 + 0.1 * charge : 0.25 + 0.06 * charge) * reach * (0.85 + random() * 0.3);
            const path = [[c + Math.cos(angle) * core * 0.6, c + Math.sin(angle) * core * 0.6]];
            for (let j = 1; j <= joints; j++) {
                const out = core + (length * j) / joints;
                const off = j === joints ? 0 : (random() - 0.5) * length * 0.34;
                path.push([c + Math.cos(angle) * out - Math.sin(angle) * off, c + Math.sin(angle) * out + Math.cos(angle) * off]);
            }
            const line = new Path2D();
            path.forEach(([x, y], j) => (j ? line.lineTo(x, y) : line.moveTo(x, y)));
            if (size > 80 && random() < 0.6) { // a fork, where there is room to see it
                const [x, y] = path[joints - 3];
                const side = angle + (random() < 0.5 ? -0.6 : 0.6);
                line.moveTo(x, y);
                line.lineTo(x + Math.cos(side) * length * 0.3, y + Math.sin(side) * length * 0.3);
            }
            const colour = hue(turn);
            ctx.strokeStyle = `rgba(${colour}, 0.32)`;
            ctx.lineWidth = Math.max(3, size * 0.035);
            ctx.stroke(line);
            ctx.strokeStyle = `rgb(${colour})`;
            ctx.lineWidth = Math.max(1.3, size * 0.011);
            ctx.stroke(line);
        });

        const heart = ctx.createRadialGradient(c, c, 0, c, c, core * 1.7);
        heart.addColorStop(0, '#fffdf0');
        heart.addColorStop(0.32, '#ffe46b');
        heart.addColorStop(0.62, 'rgba(255, 47, 168, 0.75)');
        heart.addColorStop(1, 'rgba(124, 92, 255, 0)');
        ctx.fillStyle = heart;
        ctx.beginPath();
        ctx.arc(c, c, core * 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }

    // the same resting shape every time it is drawn still
    function rest() {
        let seed = 7;
        draw(0, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
    }

    let frame = 0;
    let nextBurst = 0;

    // In power-user mode nothing jumps from one drawing to the next: the same arcs, moving smoothly.
    const inPower = () => document.documentElement.classList.contains('power');
    function flowing(now) {
        let k = 0;
        return () => { k++; return 0.5 + 0.5 * Math.sin(now * (0.0008 + (k % 7) * 0.00013) + k * 2.399); };
    }

    // Crackle for a moment, about sixteen drawings a second, then hold the last one until the next burst.
    function crackle(ms, discharge) {
        cancelAnimationFrame(frame);
        clearTimeout(nextBurst);
        if (!alive || still.matches || document.hidden) return;
        const from = performance.now();
        let last = 0;
        (function tick(now) {
            const t = now - from;
            if (now - last > 60) {
                last = now;
                draw(discharge ? Math.max(0, 1 - t / 450) : 0.15, inPower() ? flowing(now) : Math.random);
            }
            if (t < ms) frame = requestAnimationFrame(tick);
            else nextBurst = setTimeout(() => crackle(450, false), 2600 + Math.random() * 2600);
        })(from);
    }

    function quiet() {
        cancelAnimationFrame(frame);
        clearTimeout(nextBurst);
    }

    /* ---------- where it can be ---------- */

    const home = document.createElement('button');
    home.type = 'button';
    home.className = 'spark-home';
    home.setAttribute('aria-label', 'Power-user mode');
    home.setAttribute('aria-pressed', String(inPower()));
    home.addEventListener('click', () => window.powerMode?.toggle(home));
    window.addEventListener('resume:power', (e) => home.setAttribute('aria-pressed', String(e.detail)));

    const layer = document.createElement('div');
    layer.className = 'spark-layer';
    layer.setAttribute('aria-hidden', 'true');
    const thread = document.createElementNS(SVG, 'svg');
    thread.innerHTML = '<defs><linearGradient id="spark-hues" gradientUnits="userSpaceOnUse" x1="0" x2="0">' +
        '<stop offset="0" stop-color="#ff2fa8"/><stop offset=".3" stop-color="#ffe14d"/><stop offset=".6" stop-color="#2dffb0"/>' +
        '<stop offset="1" stop-color="#7c5cff"/></linearGradient></defs><polyline class="spark-thread" pathLength="100"/>' +
        '<polyline class="spark-impulse" pathLength="100"/>';
    layer.append(thread);

    const headings = [...document.querySelectorAll('main h1, main h2')]
        .filter((h) => !h.closest('[class*="hero"], .modal, details'));

    let alive = false; // drawn at all
    let at = null; // the heading it is beside; null is the header
    let moving = false;

    // Beside the first line of the heading's own words: in the margin if it fits there, else just left or right of them.
    // A heading with a figure of its own (About, "Where the name comes from") is met in the figure.
    function spotFor(heading) {
        const page = document.documentElement.clientWidth;
        const figure = heading.dataset.spark && document.getElementById(heading.dataset.spark);
        if (figure) {
            const box = figure.getBoundingClientRect();
            return box.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 + scrollY, size: 44, figure } : null;
        }
        const words = document.createRange();
        words.selectNodeContents(heading);
        const lines = [...words.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
        if (!lines.length) return null;
        const first = lines[0];
        const left = Math.min(...lines.map((r) => r.left));
        const right = Math.max(...lines.map((r) => r.right));
        const px = page < 769 ? 34 : 44;
        const y = first.top + first.height / 2 + scrollY;
        if (left >= px + 4) return { x: left < 100 ? left / 2 : left - px / 2 - 12, y, size: px };
        if (page - right >= px + 4) return { x: right + px / 2 + 2, y, size: px };
        return null;
    }

    const homeSpot = () => {
        const box = home.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 + scrollY };
    };

    // the middle of the left margin, where nothing is written
    const railX = () => (document.documentElement.clientWidth < 769 ? 14 : 30);

    function sit(spot) {
        resize(Math.round(spot.size));
        canvas.style.left = spot.x - spot.size / 2 + 'px';
        canvas.style.top = spot.y - spot.size / 2 + 'px';
        if (canvas.parentNode !== layer) layer.append(canvas);
    }

    function goHome() {
        at = null;
        meet(null);
        canvas.style.left = canvas.style.top = '';
        resize(home.clientWidth || 40);
        home.append(canvas);
        rest();
    }

    // On About it goes into the large spark, which answers with a discharge of its own (js/name-spark.js).
    function meet(figure) {
        canvas.classList.toggle('is-met', !!figure);
        figure?.dispatchEvent(new Event('spark-arrives'));
    }

    /* ---------- the run ---------- */

    // A nerve is never quite straight: a joint every thirty pixels or so, a little to one side or the other.
    function route(corners) {
        const points = [];
        corners.slice(1).forEach(([x2, y2], i) => {
            const [x1, y1] = corners[i];
            const length = Math.hypot(x2 - x1, y2 - y1);
            const joints = Math.max(1, Math.min(40, Math.round(length / 30)));
            for (let j = 0; j < joints; j++) {
                const off = j ? (Math.random() - 0.5) * 7 : 0;
                const t = j / joints;
                points.push([x1 + (x2 - x1) * t - ((y2 - y1) / (length || 1)) * off, y1 + (y2 - y1) * t + ((x2 - x1) / (length || 1)) * off]);
            }
        });
        points.push(corners[corners.length - 1]);
        return points.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
    }

    async function run(from, to) {
        const top = scrollY - 30;
        const rail = railX();
        // Never longer than the screen: coming from further away, it enters along the margin at the screen's edge.
        const bottom = scrollY + innerHeight + 30;
        const corners = from.y < top ? [[rail, top]] : from.y > bottom ? [[rail, bottom]] : [[from.x, from.y], ...(from.edge ? [[from.x, from.edge]] : []), [rail, from.edge || from.y]];
        corners.push([rail, to.y], [to.x, to.y]);

        const xs = corners.map((p) => p[0]);
        const ys = corners.map((p) => p[1]);
        const box = [Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12];
        thread.setAttribute('viewBox', `${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}`);
        Object.assign(thread.style, { left: box[0] + 'px', top: box[1] + 'px', width: box[2] - box[0] + 'px', height: box[3] - box[1] + 'px', display: 'block' });
        const hues = thread.querySelector('linearGradient');
        hues.setAttribute('y1', box[1]);
        hues.setAttribute('y2', box[3]);
        const [line, impulse] = thread.querySelectorAll('polyline');
        const points = route(corners);
        line.setAttribute('points', points);
        impulse.setAttribute('points', points);

        const length = xs.slice(1).reduce((sum, x, i) => sum + Math.abs(x - xs[i]) + Math.abs(ys[i + 1] - ys[i]), 0);
        const timing = { duration: Math.min(1000, 420 + length * 0.75), easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' };
        line.animate({ strokeDashoffset: [100, 0] }, timing);
        const pulse = impulse.animate({ strokeDashoffset: [14, -100] }, timing);
        // the timer is for a browser that holds animations back: the spark must never be left on the way
        await Promise.race([pulse.finished.catch(() => {}), wait(timing.duration + 300)]);
        line.animate({ opacity: [1, 0] }, { duration: 700, fill: 'forwards' }).finished
            .then((fade) => { if (!moving) thread.style.display = 'none'; fade.cancel(); }).catch(() => {});
    }

    async function go(heading, start) {
        const spot = spotFor(heading);
        if (!spot || moving) return;
        moving = true;
        quiet();
        let from = start;
        if (!from) {
            if (at) {
                const box = canvas.getBoundingClientRect();
                from = { x: box.left + box.width / 2, y: box.top + box.height / 2 + scrollY };
            } else from = homeSpot();
        }
        if (!at) from.edge = document.querySelector('.navigation').getBoundingClientRect().bottom + scrollY + 6;
        canvas.classList.add('is-away');
        await wait(90);
        meet(null);
        await run(from, spot);
        moving = false;
        canvas.classList.remove('is-away');
        if (!alive || still.matches) return alive && goHome();
        at = heading;
        const now = spotFor(heading) || spot; // the page may have moved meanwhile
        sit(now);
        if (now.figure) meet(now.figure);
        else crackle(1500, true);
        setTimeout(follow, 700); // headings that slide into place as they appear
        choose();
    }

    function follow() {
        if (!alive || moving || !at) return;
        const spot = spotFor(at);
        if (!spot) return goHome();
        const resized = Math.round(spot.size) !== size;
        sit(spot);
        if (resized) rest();
    }

    /* ---------- which heading ---------- */

    const near = new Set(); // in the part of the screen where one reads
    const seen = new Set(); // anywhere on the screen, below the header
    let soon = 0;

    function choose(start) {
        clearTimeout(soon);
        // waits for a scroll to pass over, so it does not chase every heading on the way
        soon = setTimeout(() => {
            if (!alive || moving || still.matches || document.hidden) return;
            const goal = headings.filter((h) => near.has(h)).pop();
            if (goal && goal !== at && spotFor(goal)) go(goal, start);
            else if (at && !seen.has(at)) { goHome(); crackle(450, false); }
        }, 160);
    }

    const watch = (set, rootMargin) => new IntersectionObserver((entries) => {
        entries.forEach((e) => set[e.isIntersecting ? 'add' : 'delete'](e.target));
        choose();
    }, { rootMargin });
    const watchers = [[near, '-14% 0px -32% 0px'], [seen, '-80px 0px 0px 0px']].map(([set, margin]) => [set, watch(set, margin)]);
    const reflow = new ResizeObserver(follow);

    /* ---------- on, off, and the way between pages ---------- */

    function wake() {
        if (alive) return;
        alive = true;
        nav.append(home);
        document.body.append(layer);
        goHome();
        if (still.matches) return;
        headings.forEach((h) => watchers.forEach(([, w]) => w.observe(h)));
        reflow.observe(document.body);
        crackle(900, false);
    }

    function sleep() {
        alive = false;
        quiet();
        clearTimeout(soon);
        watchers.forEach(([set, w]) => { w.disconnect(); set.clear(); });
        reflow.disconnect();
        meet(null);
        at = null;
        thread.style.display = 'none';
        canvas.remove();
        home.remove();
        layer.remove();
    }

    const button = document.querySelector('.spark-switch');
    const label = () => { if (button) button.textContent = alive ? 'Turn the spark off' : 'Turn the spark on'; };
    if (button) {
        button.closest('.spark-choice').hidden = false;
        button.addEventListener('click', () => {
            alive ? sleep() : wake();
            write('localStorage', OFF_KEY, alive ? null : 'true');
            label();
            window.dispatchEvent(new CustomEvent('resume:spark', { detail: alive }));
        });
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) quiet();
        else if (alive && !still.matches) { crackle(450, false); choose(); }
    });
    still.addEventListener('change', () => { if (alive) { sleep(); wake(); } });

    document.addEventListener('click', (e) => {
        const link = e.target.closest?.('a[href]');
        if (!link || link.target === '_blank' || link.origin !== location.origin) return;
        if (link.pathname !== location.pathname) write('sessionStorage', LEFT_KEY, String(Date.now()));
    });

    const left = Number(read('sessionStorage', LEFT_KEY));
    write('sessionStorage', LEFT_KEY, null);
    if (read('localStorage', OFF_KEY) !== 'true') wake();
    label();

    // Arrived by a link: set out from this page's own place in the menu, and come home along the header's lower edge.
    const place = document.querySelector('.nav-menu .nav-link.active');
    if (alive && !still.matches && Date.now() - left < 15000 && place?.getClientRects().length && !location.hash) {
        const box = place.getBoundingClientRect();
        const edge = document.querySelector('.navigation').getBoundingClientRect().bottom + scrollY + 6;
        const to = homeSpot();
        moving = true;
        quiet();
        canvas.classList.add('is-away');
        run({ x: box.left + box.width / 2, y: box.bottom + scrollY, edge }, { x: to.x, y: to.y }).then(() => {
            moving = false;
            canvas.classList.remove('is-away');
            if (!alive) return;
            crackle(1200, true);
            choose();
        });
    }
})();
