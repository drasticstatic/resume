// Power-user mode: a whole-site visual state that a reader chooses. Behind the page stands a sound figure, the pattern
// sand makes on a plate that is made to sing (Chladni's plates), folded into a mandala, breathing, and drawn in the
// colours of the spark: the two things the name joins, sound and electricity. Every page sings its own two tones.
//
// Ways in: the spark in the header, and the button on About. Ways out: Escape, the spark again, that button again, and
// "Back to the plain site". It never starts by itself. It lasts for the browser session, and half an hour without a page
// of this site ends it too, so whoever comes back lands on the plain site.
//
// Nothing in it can flash. The shader holds the relative luminance of every pixel under 0.1, and a flash (WCAG 2.3.1)
// needs a change of 0.1. With reduced motion asked for it is one still figure. It stops while the tab is hidden, draws
// fewer pixels when frames come slowly, and at last holds still.
(function () {
    const KEY = 'resume.power'; // sessionStorage: when a page of this site was last open in the mode
    const TOLD = 'resume.power.told'; // sessionStorage: the first-time line was shown
    const root = document.documentElement;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const store = {
        get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { /* forgets */ } },
    };

    /* ---------- the figure ---------- */

    const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FRAGMENT = `#version 300 es
    precision highp float;
    uniform vec2 size; uniform float time, travel, rush, pixel; uniform vec2 lean; uniform vec4 tones;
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
            float r = length(v), a = atan(v.y, v.x), wedge = PI / 6.;
            a = abs(mod(a, wedge * 2.) - wedge);            // twelve mirrors
            v = r * vec2(cos(a), sin(a));
            v += .06 * sin(v.yx * 4. + time * .13 + k);     // the plate is not quite rigid
            float tone = .5 + .5 * sin(time * .06 + k * 1.3);
            float f = mix(plate(v * .5, tones.xy), plate(v * .5, tones.zw), tone);
            float away = abs(f) / max(fwidth(f), 1e-4) * pixel;   // distance to the still line, in points
            float wide = 1.1 + 2.2 * depth + 14. * rush;
            float line = exp(-away * away / (2. * wide * wide)) + .2 * exp(-away / (wide * 4.));
            // the levels between the still lines, as on a map, travelling slowly outward
            float level = sin(f * 7. - time * .16 + k);
            float near = abs(level) / max(fwidth(level), 1e-4) * pixel;
            line += .3 * exp(-near * near / (1. + 60. * rush)) * smoothstep(.1, .5, depth);
            vec3 hue = ramp(k * .21 + r * .16 - time * .011 + f * .05);
            light += shown * hue * (line * .6 + .012 * f * f) * (1. - .55 * rush);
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
    const page = (location.pathname.split('/').pop() || 'index').replace('.html', '');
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
        ['size', 'time', 'travel', 'rush', 'pixel', 'lean', 'tones'].forEach((n) => { at[n] = gl.getUniformLocation(program, n); });
        canvas.addEventListener('webglcontextlost', () => { stop(); gl = null; canvas.remove(); });
    }

    let time = 40;
    let scrolled = 0;
    let warp = 1; // 0 at the jump, 1 when it is over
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
        const left = 1 - warp;
        gl.uniform2f(at.size, canvas.width, canvas.height);
        gl.uniform1f(at.time, time);
        gl.uniform1f(at.travel, time * 0.011 + scrolled * 0.07 - left * left * left * 1.6);
        gl.uniform1f(at.rush, left * left);
        gl.uniform1f(at.pixel, innerWidth / canvas.width);
        gl.uniform2f(at.lean, lean.x, -lean.y);
        gl.uniform4f(at.tones, ...tones);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    let frame = 0;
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
            else if (slow) { hold('Frames came slowly on this device, so the figure is held still.'); return; }
        }
        const dt = Math.min(gap, 60) / 1000;
        time += dt;
        warp = Math.min(1, warp + dt / 1.7);
        const ease = 1 - Math.exp(-dt / 0.7);
        lean.x += (lean.tx - lean.x) * ease;
        lean.y += (lean.ty - lean.y) * ease;
        scrolled += (scrollY / innerHeight - scrolled) * ease;
        draw();
    }

    let held = false;
    function start() {
        if (frame || !on || held || document.hidden || still.matches || !gl) return;
        last = performance.now();
        count = spent = 0;
        frame = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(frame); frame = 0; }
    function hold(why) {
        stop();
        held = true;
        warp = 1;
        draw();
        say(why);
    }

    /* ---------- the bar ---------- */

    let bar = null;
    let words = null;
    function makeBar() {
        bar = document.createElement('div');
        bar.className = 'power-bar';
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', 'Power-user mode');
        words = document.createElement('p');
        words.setAttribute('role', 'status');
        const back = document.createElement('button');
        back.type = 'button';
        back.textContent = 'Back to the plain site';
        back.addEventListener('click', () => leave());
        bar.append(words, back);
    }
    // a moment later, so a screen reader that has just met the bar hears it
    function say(text) { setTimeout(() => { if (on) words.textContent = text; }, 60); }

    /* ---------- in and out ---------- */

    let on = false;
    let from = null; // where the reader's keyboard was
    const toggles = [...document.querySelectorAll('[data-power-toggle]')];

    function show() {
        root.classList.toggle('power', on);
        root.classList.toggle('power-still', on && (still.matches || !gl));
        toggles.forEach((b) => { b.textContent = on ? 'Back to the plain site' : 'Power-user mode'; });
        document.querySelectorAll('.power-way-in span').forEach((note) => {
            note.textContent = still.matches
                ? 'The whole site changes. Your device asks for less motion, so here it holds still. Escape leaves it.'
                : 'The whole site changes, and it moves a lot. Escape leaves it.';
        });
        window.dispatchEvent(new CustomEvent('resume:power', { detail: on }));
    }

    function describe(fresh) {
        if (still.matches) say('Your device asks for less motion, so this is the still version: one figure, and nothing moves.');
        else if (!gl) say('This browser cannot draw the moving figure, so this is a still version.');
        else if (fresh || !store.get(TOLD)) {
            say('This mode moves a lot. Escape leaves it.');
            store.set(TOLD, 'true');
            setTimeout(() => { if (words.textContent.startsWith('This mode moves')) words.textContent = ''; }, 15000);
        }
        else words.textContent = '';
    }

    function enter(opener, returning) {
        if (on) return;
        on = true;
        from = opener || null;
        held = false;
        const first = !store.get(TOLD);
        if (!canvas || !gl) makeCanvas();
        if (!bar) makeBar();
        level = innerWidth < 769 || matchMedia('(pointer: coarse)').matches ? 1 : 0;
        scrolled = scrollY / innerHeight;
        if (gl) { document.body.prepend(canvas); fit(); }
        document.body.append(bar);
        words.textContent = '';
        store.set(KEY, String(Date.now()));
        show();
        describe(first);
        warp = returning || still.matches ? 1 : 0;
        draw();
        if (!still.matches && !returning) {
            canvas.animate({ opacity: [0, 1] }, { duration: 900, easing: 'ease-out' });
            const main = document.querySelector('main');
            const middle = scrollY + innerHeight / 2 - (main ? main.offsetTop : 0);
            main?.animate({ transform: ['scale(.94)', 'none'], opacity: [0.35, 1], transformOrigin: [`50% ${middle}px`, `50% ${middle}px`] },
                { duration: 1300, easing: 'cubic-bezier(.16,.8,.3,1)' });
        }
        start();
    }

    function leave() {
        if (!on) return;
        const inBar = bar.contains(document.activeElement);
        on = false;
        stop();
        store.set(KEY, null);
        show();
        canvas.remove();
        bar.remove();
        if (inBar) (from?.isConnected ? from : document.querySelector('.spark-home, .nav-logo'))?.focus({ preventScroll: true });
    }

    const toggle = (opener) => (on ? leave() : enter(opener));
    window.powerMode = { toggle };
    toggles.forEach((b) => {
        b.closest('[hidden]')?.removeAttribute('hidden');
        b.addEventListener('click', () => toggle(b));
    });

    // Escape closes an open window or the phone's menu first. Asked on the way down, before they have closed.
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !on) return;
        if (window.modalInstance?.isOpen?.() || document.querySelector('.nav-menu.active')) return;
        leave();
    }, true);

    document.addEventListener('pointermove', (e) => {
        lean.tx = (e.clientX / innerWidth) * 2 - 1;
        lean.ty = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
    addEventListener('resize', () => { if (on) { fit(); draw(); } });
    document.addEventListener('visibilitychange', () => {
        if (on) store.set(KEY, String(Date.now()));
        document.hidden ? stop() : start();
    });
    addEventListener('pagehide', () => { if (on) store.set(KEY, String(Date.now())); });
    still.addEventListener('change', () => {
        if (!on) return;
        stop();
        warp = 1;
        show();
        describe(false);
        draw();
        start();
    });

    show();
    const since = Date.now() - Number(store.get(KEY) || 0);
    if (since < 30 * 60 * 1000) enter(null, true);
    else store.set(KEY, null);
})();
