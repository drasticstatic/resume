// Power-user mode: a whole-site visual state that a reader chooses, and that passes by itself. Behind the page stands a
// sound figure, the pattern sand makes on a plate that is made to sing (Chladni's plates), drawn in the colours of the
// spark: the two things the name joins, sound and electricity. Every page sings its own two tones.
//
// It is an arc of about three minutes. For some ten seconds there is next to nothing to see: that is the waiting. Then it
// comes quickly. The page's own decorations fade, the figure comes up behind the words, the page breathes, the figure
// folds into a mandala, and within about a minute of the start everything sways and the large headings ripple, so much
// that reading is hard. That lasts under half a minute. The way down is longer than the way up: each of these leaves,
// the last to come first, until the plain page is back. Nobody has to turn it off.
//
// Ways in: the spark in the header, and the button on About. Ways out at any moment: Escape, the spark again, that
// button again, and "Back to the plain site". It never starts by itself. On the next page of this site it goes on from
// where it was. It waits while the tab is hidden, and half an hour away ends it.
//
// The figure cannot flash. The shader holds the relative luminance of every pixel under 0.1, and a flash (WCAG 2.3.1)
// needs a change of 0.1. The page's own movement is a sway of some pixels over many seconds. What the reader points at,
// or has the keyboard in, comes to rest. With reduced motion asked for there is one still figure and no arc. Frames that
// come slowly get fewer pixels, and at last a still figure that passes all the same.
// scripts/check-power-arc.mjs measures the whole arc.
(function () {
    const KEY = 'resume.power'; // sessionStorage: how far the arc was, and when a page of this site was last open in it
    const LENGTH = 190; // seconds
    const root = document.documentElement;
    // It holds still where less motion is asked for, and in the light version of the site (js/light.js): phones, small memories.
    const asks = matchMedia('(prefers-reduced-motion: reduce)');
    const still = { get matches() { return asks.matches || !!window.siteEffects?.light; }, addEventListener(kind, f) { asks.addEventListener(kind, f); window.addEventListener('resume:light', f); } };
    const WHY = () => (asks.matches ? 'Your device asks for less motion' : window.siteEffects?.slowly ? 'Frames came slowly on this page' : 'It is lighter on a phone or a smaller device');
    const store = {
        get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } },
        set(v) { try { v === null ? sessionStorage.removeItem(KEY) : sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* forgets */ } },
    };

    /* ---------- the arc: seconds in, four strengths from 0 to 1 out ---------- */

    const ease = (t, from, to) => { const x = Math.min(1, Math.max(0, (t - from) / (to - from))); return x * x * x * (x * (6 * x - 15) + 10); };
    const EBB = 112; // from here the ground itself goes back; the rest is already leaving
    const strengths = (t) => ({
        lit: ease(t, 3, 42) * (1 - ease(t, EBB, 188)),      // the figure behind, the plain decorations gone
        breath: ease(t, 14, 48) * (1 - ease(t, 112, 178)),  // the page breathes
        fold: ease(t, 26, 58) * (1 - ease(t, 104, 166)),   // the figure folds into a mandala, colours drift
        wild: ease(t, 38, 66) * (1 - ease(t, 90, 146)),    // everything sways
    });
    let arc = 0;
    let force = strengths(0);

    /* ---------- the figure ---------- */

    const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FRAGMENT = `#version 300 es
    precision highp float;
    uniform vec2 size; uniform float time, travel, fold, wild, pixel; uniform vec2 lean; uniform vec4 tones;
    out vec4 colour;
    const float PI = 3.14159265;

    vec3 ramp(float h) { // the spark's colours, as light
        h = fract(h) * 6.;
        vec3 violet = vec3(.2, .1, 1.), cyan = vec3(.03, .62, 1.), green = vec3(.03, 1., .43),
             gold = vec3(1., .75, .07), coral = vec3(1., .1, .05), magenta = vec3(1., .03, .39);
        vec3 c = mix(violet, cyan, smoothstep(0., 1., h));
        c = mix(c, green, smoothstep(1., 2., h));
        c = mix(c, gold, smoothstep(2., 3., h));
        c = mix(c, coral, smoothstep(3., 4., h));
        c = mix(c, magenta, smoothstep(4., 5., h));
        return mix(c, violet, smoothstep(5., 6., h));
    }

    float plate(vec2 v, vec2 t) {
        v *= PI;
        return cos(t.x * v.x) * cos(t.y * v.y) - cos(t.y * v.x) * cos(t.x * v.y);
    }

    float sung(vec2 v, float tone) { return mix(plate(v * .5, tones.xy), plate(v * .5, tones.zw), tone); }

    void main() {
        vec2 q = (gl_FragCoord.xy - .5 * size) / min(size.x, size.y);
        q -= lean * .07;
        float far = length(q);
        vec3 light = vec3(0.);
        for (int i = 0; i < 4; i++) {
            float k = float(i);
            float depth = fract(k / 4. + travel);          // 0 far away, 1 passing the reader
            float shown = pow(sin(PI * depth), 2.);
            float scale = exp(mix(1.9, -.9, depth));
            float turn = time * .017 * (mod(k, 2.) * 2. - 1.) + k * .4;
            vec2 v = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (q + lean * .05 * depth) * scale;
            v *= 1. + .045 * sin(time * .31 + k * 1.7);     // the breath
            float r = length(v);
            float twist = wild * .95 * sin(time * .11 - r * 1.1 + k);   // at the height the plate turns against itself
            v = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * v;
            float tone = .5 + .5 * sin(time * .06 + k * 1.3);
            float loose = .06 + .26 * wild;                 // the plate is not quite rigid
            float f = 0.;
            if (fold < .999) f = (1. - fold) * sung(v + loose * sin(v.yx * 4. + time * .13 + k), tone);
            if (fold > .001) {
                float a = atan(v.y, v.x), wedge = PI / 6.;
                a = abs(mod(a, wedge * 2.) - wedge);        // twelve mirrors
                vec2 m = r * vec2(cos(a), sin(a));
                f += fold * sung(m + loose * sin(m.yx * 4. + time * .13 + k), tone);
            }
            float away = abs(f) / max(fwidth(f), 1e-4) * pixel;   // distance to the still line, in points
            float wide = 1.1 + 2.2 * depth;
            float line = exp(-away * away / (2. * wide * wide)) + .2 * exp(-away / (wide * 4.));
            // the levels between the still lines, as on a map, travelling slowly outward
            float level = sin(f * 7. - time * .16 + k);
            float near = abs(level) / max(fwidth(level), 1e-4) * pixel;
            line += .3 * exp(-near * near) * smoothstep(.1, .5, depth);
            vec3 hue = ramp(k * .21 + r * .16 - time * .011 + f * (.05 + .2 * wild));
            light += shown * hue * (line * .6 + .012 * f * f);
        }
        light += vec3(1., .5, .16) * .1 * exp(-far * 9.) + vec3(.2, .03, 1.) * .1 * exp(-far * 2.6);
        float bright = dot(light, vec3(.2126, .7152, .0722));
        light *= pow(1. + pow(bright / .092, 4.), -.25);     // the ceiling: never past .092, whatever is added above
        light += vec3(.0035, .0012, .016);
        colour = vec4(pow(clamp(light, 0., 1.), vec3(1. / 2.2)), 1.);
    }`;

    const TONES = { // the two pairs of tones each page moves between
        index: [2, 5, 3, 7], about: [3, 5, 1, 6], portfolio: [4, 7, 2, 5], blog: [1, 6, 3, 4], resources: [3, 8, 2, 6],
        contact: [2, 3, 1, 4], glossary: [5, 8, 3, 7], give: [1, 4, 2, 5], 'for-your-agent': [2, 7, 4, 5], 404: [3, 7, 5, 6],
    };
    const page = (new URL(document.baseURI).pathname.split('/').pop() || 'index').replace('.html', '');
    const tones = TONES[page] || TONES.index;

    // how much of the screen's own pixels is drawn, and how often a second
    const LEVELS = [[0.75, 40], [0.5, 30], [0.32, 24]];
    let level = 0;
    let canvas = null;
    let gl = null;
    let at = {};

    function makeCanvas() {
        canvas = document.createElement('canvas');
        canvas.className = 'power-field';
        canvas.setAttribute('aria-hidden', 'true');
        gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
        if (!gl) return;
        const program = gl.createProgram();
        [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        });
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl = null; return; }
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(program, 'a');
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        at = {};
        ['size', 'time', 'travel', 'fold', 'wild', 'pixel', 'lean', 'tones'].forEach((n) => { at[n] = gl.getUniformLocation(program, n); });
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', () => {
            if (canvas !== mine) return; // given back on purpose, when the mode ended
            gl = null;
            canvas.remove();
            if (on) { ground(); hold('The moving figure stopped on this device. The rest passes by itself.'); }
        });
    }

    // where nothing can be drawn: the same light as a still ground
    let field = null;
    function ground() {
        if (gl) field = canvas;
        else { field = document.createElement('div'); field.className = 'power-field power-field--still'; field.setAttribute('aria-hidden', 'true'); }
        document.body.prepend(field);
        field.style.opacity = force.lit;
    }

    let time = 40;
    let travel = 0.44;
    let scrolled = 0;
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };

    function fit() {
        if (!gl) return;
        const scale = LEVELS[Math.min(level, LEVELS.length - 1)][0] * Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(innerWidth * scale));
        canvas.height = Math.max(1, Math.round(innerHeight * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function draw() {
        if (!gl) return;
        gl.uniform2f(at.size, canvas.width, canvas.height);
        gl.uniform1f(at.time, time);
        gl.uniform1f(at.travel, travel + scrolled * 0.07);
        gl.uniform1f(at.fold, force.fold);
        gl.uniform1f(at.wild, force.wild);
        gl.uniform1f(at.pixel, innerWidth / canvas.width);
        gl.uniform2f(at.lean, lean.x, -lean.y);
        gl.uniform4f(at.tones, ...tones);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* ---------- the page itself: it breathes, its headings drift in colour, and at the height it sways ---------- */

    // The page is taken in pieces no taller than about half the window, so that no moving piece holds another.
    // People's own photographs and the words beside them stay at rest: [data-still].
    const NOT = 'script, style, template, noscript, canvas, dialog, .modal, [data-still], [hidden], [aria-hidden="true"]';
    let pieces = [];
    const seen = new Set();
    const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
        const piece = pieces.find((p) => p.el === e.target);
        if (!piece) return;
        if (e.isIntersecting) { seen.add(piece); measure(piece); piece.el.style.willChange = 'scale, rotate, translate'; }
        else { seen.delete(piece); rest(piece); }
    }), { rootMargin: '15% 0px' });

    function gather() {
        pieces = [];
        const take = (el) => {
            if (el.matches(NOT)) return;
            const box = el.getBoundingClientRect();
            if (!box.width || !box.height || getComputedStyle(el).position === 'fixed') return;
            const inside = [...el.children].filter((c) => getComputedStyle(c).display !== 'inline');
            if (el.querySelector('[data-still]') || (box.height > innerHeight * 0.55 && inside.length)) inside.forEach(take);
            else pieces.push({ el, x: 0, y: 0, tx: 0, ty: 0, calm: 1, heads: heads(el) });
        };
        document.querySelectorAll('main, .hero-section, .section').forEach((el) => { if (!el.parentElement.closest('main, .section')) take(el); });
    }

    // headings, and the words inside them that are painted by a gradient
    function heads(el) {
        const all = [...(el.matches('h1, h2, h3') ? [el] : []), ...el.querySelectorAll('h1, h2, h3')];
        return all.flatMap((h) => [h, ...h.querySelectorAll('*')].map((e) => ({ e, fill: getComputedStyle(e).webkitTextFillColor, large: e.matches('h1, h2') }))
            .filter((x, i, list) => i === 0 || x.fill !== list[0].fill || x.fill === 'rgba(0, 0, 0, 0)'));
    }

    function measure(p) {
        const box = p.el.getBoundingClientRect();
        p.x = box.left + box.width / 2 - p.tx;
        p.y = box.top + box.height / 2 + scrollY - p.ty;
    }

    function rest(p) {
        ['scale', 'rotate', 'translate', 'will-change'].forEach((k) => p.el.style.removeProperty(k));
        p.tx = p.ty = 0;
    }

    let clock = 0; // seconds the page has been moving
    let pointed = null;
    function sway(dt) {
        clock += dt;
        const { breath, wild } = force;
        const mid = { x: innerWidth / 2, y: innerHeight / 2 };
        const keyed = document.activeElement !== document.body ? document.activeElement : null;
        const soft = 1 - Math.exp(-dt / 0.6);
        seen.forEach((p) => {
            const quiet = p.el.contains(pointed) || (keyed && p.el.contains(keyed));
            p.calm += ((quiet ? 0 : 1) - p.calm) * soft;
            const x = p.x - mid.x;
            const y = p.y - scrollY - mid.y;
            const far = Math.hypot(x, y) / innerHeight;
            const b = breath * p.calm;
            const w = wild * p.calm;
            const swell = Math.sin(clock * 0.7 - far * 1.6);                        // one breath in nine seconds, from the middle out
            const turn = (0.12 * b + 1.9 * w) * Math.sin(clock * 0.23 - far * 1.3); // degrees
            const pull = 0.026 * w * Math.sin(clock * 0.41 + far * 2);
            const t = turn * 0.0105;
            p.tx = x * 0.016 * b * swell - y * t + 14 * w * Math.sin(clock * 0.31 + y / 280);
            p.ty = y * 0.016 * b * swell + x * t;
            const size = 1 + 0.014 * b * swell;
            p.el.style.scale = `${(size * (1 + pull)).toFixed(5)} ${(size * (1 - pull)).toFixed(5)}`;
            p.el.style.rotate = `${turn.toFixed(4)}deg`;
            p.el.style.translate = `${p.tx.toFixed(2)}px ${p.ty.toFixed(2)}px`;
        });
        if (ripple) {
            ripple.push.setAttribute('scale', (wild * 32).toFixed(2));
            ripple.drift.setAttribute('dy', (60 * Math.sin(clock * 0.09)).toFixed(1));
        }
    }

    // All these colours have the same lightness, so the drift changes the hue and never the brightness.
    function tint() {
        const { lit, fold, wild } = force;
        const mix = Math.round(lit * 1000) / 10;
        pieces.forEach((p) => p.heads.forEach(({ e, fill, large }) => {
            const hue = (650 + fold * Math.sin(clock * 0.05 + p.y / 900) * 170) % 360;
            e.style.setProperty('-webkit-text-fill-color', `color-mix(in srgb, oklch(0.91 ${(0.035 + 0.055 * fold).toFixed(3)} ${hue.toFixed(1)}) ${mix}%, ${fill})`);
            if (large && ripple) e.style.filter = wild > 0.004 && !e.parentElement.closest('h1, h2') ? 'url(#power-ripple)' : '';
        }));
    }

    // the ripple in the large headings; a phone or a slow device goes without
    let ripple = null;
    function makeRipple() {
        if (level > 0) return;
        const box = document.createElement('div');
        box.className = 'power-ripple';
        box.setAttribute('aria-hidden', 'true');
        box.innerHTML = '<svg width="0" height="0" focusable="false"><filter id="power-ripple" x="-5%" y="-30%" width="110%" height="160%" color-interpolation-filters="sRGB">' +
            '<feTurbulence type="fractalNoise" baseFrequency=".005 .016" numOctaves="1" seed="7" result="n"/>' +
            '<feOffset in="n" dy="0" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
        document.body.append(box);
        ripple = { box, push: box.querySelector('feDisplacementMap'), drift: box.querySelector('feOffset') };
    }

    // The page's own endless animations slow down until they stand, and pick up again at the end. No jump either way.
    let pace = 1;
    function setPace(next, again) {
        if (next === pace && !again) return;
        pace = next;
        document.getAnimations().forEach((a) => {
            if (a.animationName && a.timeline === document.timeline && a.effect.getTiming().iterations === Infinity && a.playbackRate !== pace) a.updatePlaybackRate(pace);
        });
    }

    /* ---------- time passes ---------- */

    // Words whose colour css/power.css lifts by a slow transition carry --power-lift.
    const lifting = () => document.getAnimations().filter((a) => a.transitionProperty && getComputedStyle(a.effect.target).getPropertyValue('--power-lift'));

    // Parts of the page that the browser had not drawn yet begin their transition late: they are brought to where the rest is.
    const lift = (slack) => lifting().forEach((a) => {
        const due = (arc < EBB ? arc : arc - EBB) * 1000;
        if (!slack || due - a.currentTime > slack) a.currentTime = due;
    });

    let held = false; // nothing moves, but the light still passes
    let beat = 0;
    let turns = 0;
    let lit = -1;

    function pass(dt) {
        arc += dt;
        if (arc >= LENGTH) { leave(true); return false; }
        force = strengths(arc);
        field.style.opacity = force.lit.toFixed(4);
        beat += dt;
        if (beat >= 0.25) { beat = 0; slowly(); }
        return true;
    }

    // four times a second: what touches the whole page
    function slowly() {
        const next = Math.round(force.lit * 100) / 100;
        if (next !== lit) {
            lit = next;
            root.style.setProperty('--lit', lit);
            root.classList.toggle('power-full', lit === 1);
        }
        root.classList.toggle('power-ebb', arc >= EBB);
        tint();
        turns++;
        if (turns % 6 === 0) { seen.forEach(measure); lift(2000); }
        setPace(held ? 0 : Math.round((1 - ease(arc, 8, 36) * (1 - ease(arc, 126, 184))) * 50) / 50, turns % 8 === 0);
    }

    // to a given second: when the next page goes on, and for the check
    function jump(seconds) {
        arc = Math.min(LENGTH - 0.01, Math.max(0, seconds));
        force = strengths(arc);
        slowly();
        root.offsetWidth; // the class above has to be seen before its transitions exist
        lift(0);
        field.style.opacity = force.lit;
        draw();
    }

    let frame = 0;
    let slowClock = 0;
    let last = 0;
    let count = 0;
    let spent = 0;

    function tick(now) {
        frame = requestAnimationFrame(tick);
        const gap = now - last;
        if (gap < 1000 / LEVELS[level][1] - 4) return;
        last = now;
        // the pace is judged over thirty drawings; a single long pause is not held against the device
        spent += Math.min(gap, 250);
        if (++count === 30) {
            const slow = spent / count > 2000 / LEVELS[level][1];
            count = spent = 0;
            if (slow && level < LEVELS.length - 1) { level++; fit(); }
            else if (slow) { hold('Frames came slowly on this device, so the figure is held still. It passes by itself all the same.'); return; }
        }
        // the arc keeps the clock's time; the movement never takes a long step
        if (!pass(Math.min(gap, 1000) / 1000)) return;
        const dt = Math.min(gap, 50) / 1000;
        time += dt * (0.6 + 1.6 * force.wild);
        travel += dt * 0.011 * (0.6 + 2.8 * force.wild);
        const soft = 1 - Math.exp(-dt / 0.7);
        lean.x += (lean.tx - lean.x) * soft;
        lean.y += (lean.ty - lean.y) * soft;
        scrolled += (scrollY / innerHeight - scrolled) * soft;
        draw();
        sway(dt);
    }

    function start() {
        if (frame || slowClock || !on || document.hidden || still.matches) return;
        last = performance.now();
        count = spent = 0;
        if (held) slowClock = setInterval(() => { const now = performance.now(); const dt = Math.min(now - last, 1000) / 1000; last = now; pass(dt); }, 250);
        else frame = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(frame); clearInterval(slowClock); frame = slowClock = 0; }

    // everything that moves comes to rest where the plain page has it
    function settle() {
        watch.disconnect();
        seen.clear();
        pieces.forEach((p) => { rest(p); p.heads.forEach(({ e }) => e.style.removeProperty('filter')); });
        ripple?.box.remove();
        ripple = null;
    }

    function hold(why) {
        stop();
        held = true;
        settle();
        draw();
        if (why) say(why);
        start();
    }

    /* ---------- the bar ---------- */

    let bar = null;
    let words = null;
    let back = null;
    function makeBar() {
        bar = document.createElement('div');
        bar.className = 'power-bar';
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', 'Power-user mode');
        words = document.createElement('p');
        words.setAttribute('role', 'status');
        back = document.createElement('button');
        back.type = 'button';
        back.textContent = 'Back to the plain site';
        back.addEventListener('click', () => { if (on) leave(); else close(); });
        bar.append(words, back);
    }
    // a moment later, so a screen reader that has just met the bar hears it
    let speak = 0;
    let hush = 0;
    function say(text, seconds) {
        clearTimeout(speak);
        clearTimeout(hush);
        speak = setTimeout(() => { words.textContent = text; }, 60);
        if (seconds) hush = setTimeout(() => { words.textContent = ''; if (!on) bar.remove(); }, seconds * 1000);
    }
    function close() {
        const inBar = bar.contains(document.activeElement);
        clearTimeout(speak);
        clearTimeout(hush);
        words.textContent = '';
        bar.remove();
        if (inBar) (from?.isConnected ? from : document.querySelector('.spark-home, .nav-logo'))?.focus({ preventScroll: true });
    }
    // The arc has come down by itself: one quiet line, and where there is more of this. It stays a minute, or while it is used.
    function onward() {
        back.textContent = 'Close';
        words.textContent = '';
        clearTimeout(speak);
        speak = setTimeout(() => {
            words.innerHTML = 'It has passed. Want a deeper experience like this? ORG has a power-user mode and a quiet room: <a href="https://orgspirituality.org/" target="_blank" rel="noopener" aria-label="orgspirituality.org (opens in a new tab)">orgspirituality.org</a>';
        }, 60);
        const later = () => { hush = setTimeout(() => { if (on) return; if (bar.matches(':hover, :focus-within')) later(); else close(); }, 60000); };
        clearTimeout(hush);
        later();
    }

    /* ---------- in and out ---------- */

    let on = false;
    let from = null; // where the reader's keyboard was
    const toggles = [...document.querySelectorAll('[data-power-toggle]')];

    function show() {
        root.classList.toggle('power', on);
        toggles.forEach((b) => { b.textContent = on ? 'Back to the plain site' : 'Power-user mode'; });
        document.querySelectorAll('.power-way-in .power-note').forEach((note) => {
            note.textContent = still.matches
                ? `The whole site changes. ${WHY()}, so here it holds still. The button leaves it.`
                : 'A few quiet seconds, then it comes quickly. At its height it is hard to read. It passes by itself in about three minutes; Escape leaves at once.';
        });
        window.dispatchEvent(new CustomEvent('resume:power', { detail: on }));
    }

    function begin(seconds) {
        lit = -1;
        beat = turns = 0;
        gather();
        if (still.matches) {
            held = true;
            force = { lit: 1, breath: 0, fold: 1, wild: 0 };
            field.style.opacity = 1;
            root.classList.remove('power-ebb');
            slowly();
            draw();
            say(`${WHY()}, so this is the still version: one figure, and nothing moves.`);
            return;
        }
        held = !gl;
        if (gl) { makeRipple(); pieces.forEach((p) => watch.observe(p.el)); }
        jump(seconds);
        if (!gl) say('This browser cannot draw the moving figure, so this is a still version. It passes by itself.');
        else if (seconds < 1) say('Wait for it. It passes by itself in about three minutes. Escape leaves at once.', 15);
        start();
    }

    function enter(opener, seconds = 0) {
        if (on) return;
        on = true;
        from = opener || null;
        if (!canvas || !gl) makeCanvas();
        if (!bar) makeBar();
        level = innerWidth < 769 || matchMedia('(pointer: coarse)').matches ? 1 : 0;
        scrolled = scrollY / innerHeight;
        fit();
        clearTimeout(hush);
        words.textContent = '';
        back.textContent = 'Back to the plain site';
        document.body.append(bar);
        arc = seconds;
        force = strengths(arc);
        ground();
        show();
        begin(seconds);
        keep();
    }

    function leave(passed) {
        if (!on) return;
        on = false;
        stop();
        settle();
        pieces.forEach((p) => p.heads.forEach(({ e }) => e.style.removeProperty('-webkit-text-fill-color')));
        pieces = [];
        held = false;
        setPace(1, true);
        store.set(null);
        root.classList.remove('power-ebb', 'power-full');
        root.style.removeProperty('--lit');
        const running = lifting();
        show();
        running.forEach((a) => a.finish());
        field.remove();
        const spent = gl;
        gl = canvas = null;
        spent?.getExtension('WEBGL_lose_context')?.loseContext(); // its memory goes back at once; the next time makes a new one
        if (passed === true) onward(); // the keyboard stays where it was, also on the button, which now closes the line
        else close();
    }

    const keep = () => store.set({ arc, left: Date.now() });
    const toggle = (opener) => (on ? leave() : enter(opener));
    window.powerMode = { toggle, length: LENGTH, get at() { return on ? arc : null; }, set at(s) { if (on && !still.matches) jump(s); } };
    toggles.forEach((b) => {
        b.closest('[hidden]')?.removeAttribute('hidden');
        b.addEventListener('click', () => toggle(b));
    });

    // Escape closes an open window or the phone's menu first. Asked on the way down, before they have closed.
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !(on || bar?.isConnected)) return;
        if (window.modalInstance?.isOpen?.() || document.querySelector('.nav-menu.active')) return;
        if (on) leave(); else close();
    }, true);

    document.addEventListener('pointermove', (e) => {
        lean.tx = (e.clientX / innerWidth) * 2 - 1;
        lean.ty = (e.clientY / innerHeight) * 2 - 1;
        pointed = e.target;
    }, { passive: true });
    root.addEventListener('pointerleave', () => { pointed = null; });
    addEventListener('resize', () => { if (on) { fit(); draw(); } });

    const away = (then) => Date.now() - then > 30 * 60 * 1000;
    let hiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
        if (!on) return;
        if (document.hidden) { hiddenAt = Date.now(); keep(); stop(); }
        else if (away(hiddenAt)) leave();
        else start();
    });
    addEventListener('pagehide', () => { if (on) keep(); });
    // back to a page the browser kept: it follows what happened since
    addEventListener('pageshow', (e) => {
        if (!e.persisted || !on) return;
        const then = store.get();
        if (!then || away(then.left)) leave();
        else if (!still.matches) jump(then.arc);
    });
    still.addEventListener('change', () => {
        if (!on) { show(); return; }
        stop();
        settle();
        pieces.forEach((p) => p.heads.forEach(({ e }) => e.style.removeProperty('-webkit-text-fill-color')));
        show();
        begin(Math.max(arc, 1));
    });

    show();
    const then = store.get();
    if (then && typeof then.arc === 'number' && !away(then.left)) enter(null, Math.max(then.arc, 1));
    else store.set(null);
})();
