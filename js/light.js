// How much this page may move. Loaded first, before anything that decorates.
//
// Everything that is only there to look at (the drifting threads, falling code, the network of dots, spore bursts, endless
// pulses) waits here, and starts when the page is loaded and idle. It does not start at all on a small touch screen, where
// less motion or less data is asked for, or where the device has 4 GB of memory or less: there the page is the light version,
// whole and still (html.light-effects, css/light.css). The footer says so, and a button starts the moving version for this
// page only. That choice is not kept, on purpose: a phone that could not carry it comes back light.
//
// While it runs, frames are counted. Two slow stretches in a row soften it (html.soft-effects: no more falling code, the
// network of dots stands still); two more end it for this page, and the light version is left.
(function () {
    const root = document.documentElement;
    const asks = matchMedia('(prefers-reduced-motion: reduce)');
    const nav = navigator;
    const small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 820;
    const strained = !!nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4);
    const waiting = [];
    const parts = []; // { soft, stop }
    let light = asks.matches || small || strained;
    let started = false;

    function safely(what) { try { what?.(); } catch (e) { console.warn('an effect stopped:', e); } }

    function begin() {
        if (light || started) return;
        started = true;
        waiting.splice(0).forEach((make) => safely(() => { const part = make(); if (part) parts.push(part); }));
        requestAnimationFrame(watch);
    }
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(begin, { timeout: 2500 }) : setTimeout(begin, 600));

    function soften() {
        root.classList.add('soft-effects');
        parts.forEach((p) => safely(p.soft));
    }
    function end() {
        light = true;
        started = false;
        parts.splice(0).forEach((p) => safely(p.stop));
        document.querySelectorAll('[data-effect]').forEach((el) => el.remove());
        root.classList.remove('soft-effects');
        mark();
    }

    let from = 0, frames = 0, last = 0, slow = 0;
    function watch(now) {
        if (light) return;
        requestAnimationFrame(watch);
        // a pause, a hidden tab or power-user mode (which has a guard of its own) is not held against the page
        if (!from || now - last > 700 || root.classList.contains('power')) { from = last = now; frames = 0; return; }
        last = now;
        frames++;
        if (now - from < 1500) return;
        slow = (frames * 1000) / (now - from) < 20 ? slow + 1 : 0;
        from = now;
        frames = 0;
        if (slow < 2) return;
        slow = 0;
        if (!root.classList.contains('soft-effects')) soften(); else end();
    }

    // the footer's line: which version this is, and the way to the other
    let line = null;
    function mark() {
        root.classList.toggle('light-effects', light);
        if (line) line.hidden = !light || asks.matches;
        window.dispatchEvent(new CustomEvent('resume:light', { detail: light }));
    }

    window.siteEffects = {
        get light() { return light; },
        get soft() { return root.classList.contains('soft-effects'); },
        // make() starts one decoration and may return { soft, stop }
        add(make) { if (started && !light) safely(() => { const part = make(); if (part) parts.push(part); }); else waiting.push(make); },
        end,
    };
    root.classList.toggle('light-effects', light);

    document.addEventListener('DOMContentLoaded', () => {
        const foot = document.querySelector('.footer-bottom');
        if (foot) {
            line = document.createElement('p');
            line.className = 'light-choice';
            line.innerHTML = 'This is the light version: the page holds still, for phones and smaller devices.<br><button type="button" class="spark-switch">Show the moving version of this page</button>';
            line.querySelector('button').addEventListener('click', () => { light = false; mark(); begin(); });
            foot.append(line);
        }
        mark();
    });
    // it can be asked for in the middle of a visit
    asks.addEventListener('change', () => { if (asks.matches && !light) end(); else mark(); });
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
})();
