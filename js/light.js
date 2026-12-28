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
//
// The first time in a visit that a page is light, one small notice at the foot of the window says so and offers the moving
// version there too. It waits until it would cover none of the page's first words. Who asked for less motion is not asked again.
(function () {
    const root = document.documentElement;
    const asks = matchMedia('(prefers-reduced-motion: reduce)');
    const nav = navigator;
    const small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 820;
    const strained = !!nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4);
    const waiting = [];
    const parts = []; // { soft, stop }
    // a reader whose page went still asked for the moving version: the page loads again, and this once it moves
    const AGAIN = 'resume.moving', TOLD = 'resume.light-told'; // sessionStorage: gone with the tab
    const note = {
        get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); return true; } catch (e) { return false; } },
    };
    const again = note.get(AGAIN) === location.pathname;
    note.set(AGAIN, null);
    let light = asks.matches || ((small || strained) && !again);
    let slowly = false; // light because frames came slowly, not because of the device
    let ended = false;  // the decorations have been taken away; only a new load brings them back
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
        light = ended = true;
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
        if (!root.classList.contains('soft-effects')) soften(); else { slowly = true; end(); }
    }

    // the footer's line: which version this is, and the way to the other
    let line = null;
    function mark() {
        root.classList.toggle('light-effects', light);
        if (line) {
            line.hidden = !light || asks.matches;
            line.firstChild.textContent = slowly ? 'This is the light version: frames came slowly here, so the page holds still.' : 'This is the light version: the page holds still, for phones and smaller devices.';
        }
        if (light) tell(); else notice?.remove();
        window.dispatchEvent(new CustomEvent('resume:light', { detail: light }));
    }

    function move() {
        notice?.remove();
        note.set(TOLD, 'yes'); // found in the footer: nothing left to tell
        if (ended && note.set(AGAIN, location.pathname)) { location.reload(); return; }
        light = slowly = false;
        mark();
        begin();
    }

    /* the notice */
    let notice = null;
    function tell() {
        if (notice || asks.matches || !document.body || note.get(TOLD)) return;
        notice = document.createElement('div');
        notice.className = 'light-notice';
        notice.setAttribute('role', 'region');
        notice.setAttribute('aria-label', 'The light version');
        notice.innerHTML = '<p role="status"></p><button type="button">Show the moving version</button><button type="button" class="light-close">Close</button>';
        const [words, yes, no] = notice.children;
        yes.addEventListener('click', move);
        no.addEventListener('click', () => notice.remove());
        const text = slowly
            ? 'Frames came slowly here, so the page now holds still. This is the light version.'
            : 'This is the light version of the page: it holds still, to be easy on a small device.';
        words.textContent = text; // so its size is the true one when its place is looked at
        // the page's first words: its title and what stands right under it
        const first = [...document.querySelectorAll('h1, .hero-description')].slice(0, 2);
        const show = () => {
            if (!light || asks.matches || note.get(TOLD) || document.querySelector('.power-bar')) return; // one line at a time at the foot of the window
            notice.style.visibility = 'hidden';
            document.body.append(notice);
            const mine = notice.getBoundingClientRect();
            if (first.some((el) => { const b = el.getBoundingClientRect(); return b.bottom > mine.top - 8 && b.top < mine.bottom; })) { notice.remove(); return; }
            removeEventListener('scroll', show);
            removeEventListener('resume:power', show);
            notice.style.visibility = '';
            note.set(TOLD, 'yes');
            words.textContent = '';
            setTimeout(() => { words.textContent = text; }, 60); // a screen reader that has just met it hears it
        };
        addEventListener('scroll', show, { passive: true });
        addEventListener('resume:power', show); // when power-user mode ends
        setTimeout(show, slowly ? 0 : 1200);
    }

    window.siteEffects = {
        // why the page is light, for whoever has to say it
        get slowly() { return slowly; },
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
            line.innerHTML = 'This is the light version.<br><button type="button" class="spark-switch">Show the moving version of this page</button>';
            line.querySelector('button').addEventListener('click', move);
            foot.append(line);
        }
        mark();
    });
    // it can be asked for in the middle of a visit
    asks.addEventListener('change', () => { if (asks.matches && !light) end(); else mark(); });
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
})();
