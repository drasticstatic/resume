// About, "Where the name comes from": the large spark, to play with. Its arcs stand on a slowly turning ball, some behind
// the heart and some before it, with a corona under them and an afterglow behind them. They reach for the pointer or the
// finger, or for the point the arrow keys lead; a click, Enter or Space lets it jump. Left alone it calms, and then it
// stops being drawn. With reduced motion asked for, or with the spark turned off, it is one still drawing.
(function () {
    const figure = document.getElementById('name-spark');
    const hint = document.getElementById('spark-hint');
    if (!figure) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return; // the drawing in the page stays

    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const TAU = Math.PI * 2;
    const RAMP = [[124, 92, 255], [47, 208, 255], [45, 255, 176], [255, 225, 77], [255, 90, 60], [255, 47, 168]];
    const ARCS = 16;
    const LEADS = 3;
    const POINTS = 19;

    const glow = document.createElement('canvas'); // the afterglow, kept at half size: drawn large again, it is soft
    const gtx = glow.getContext('2d');
    let size = 0;
    let dpr = 1;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'spark-play';
    button.setAttribute('aria-label', 'The spark: let it jump');
    if (hint) button.setAttribute('aria-describedby', hint.id);
    canvas.setAttribute('aria-hidden', 'true');
    figure.append(canvas);

    /* ---------- a wandering that never jumps ---------- */

    const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
    function wander(seed, t) {
        const cell = Math.floor(t);
        const f = t - cell;
        return hash(seed * 57.3 + cell) * (1 - f * f * (3 - 2 * f)) + hash(seed * 57.3 + cell + 1) * f * f * (3 - 2 * f);
    }

    function hue(turn) {
        const at = (((turn % 1) + 1) % 1) * RAMP.length;
        const a = RAMP[Math.floor(at)];
        const b = RAMP[(Math.floor(at) + 1) % RAMP.length];
        return a.map((v, i) => Math.round(v + (b[i] - v) * (at % 1))).join(',');
    }

    /* ---------- its state ---------- */

    let time = 0;
    let energy = 0; // 0 asleep, 1 fully awake
    let wish = 0; // the energy it is moving towards
    let jump = 1; // 0 at the start of a discharge, 1 when it is over
    const lead = { x: 0, y: 0, tx: 0, ty: 0, pull: 0, wish: 0 }; // in units of the figure's half width
    let touched = -1e9; // when somebody last moved it

    /* ---------- the drawing ---------- */

    // from (x0,y0) to (x1,y1), bent and jagged; returns its points
    function bolt(x0, y0, x1, y1, seed, loose) {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const points = [];
        for (let j = 0; j <= POINTS; j++) {
            const s = j / POINTS;
            const env = Math.sin(Math.PI * Math.min(1, s * 0.94 + 0.03));
            const bend = wander(seed, time * 0.8) * 0.22 * env;
            const jag = wander(seed + j * 3.7, time * 2.2) * 0.06 * Math.min(1, s * 6) * (j === POINTS ? 0 : 1);
            const off = (bend + jag) * loose;
            points.push([x0 + dx * s - dy * off, y0 + dy * s + dx * off]);
        }
        return points;
    }

    function trace(c, points) {
        c.beginPath();
        points.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y)));
    }

    function stroke(points, colour, width, light) {
        const h = size / 2;
        gtx.strokeStyle = `rgba(${colour}, ${0.07 * light})`;
        gtx.lineWidth = Math.max(1.5, width * h * 0.045);
        trace(gtx, points);
        gtx.stroke();
        ctx.strokeStyle = `rgba(${colour}, ${0.16 * light})`;
        ctx.lineWidth = width * h * 0.034;
        trace(ctx, points);
        ctx.stroke();
        ctx.strokeStyle = `rgba(${colour}, ${0.9 * light})`;
        ctx.lineWidth = Math.max(1, width * h * 0.0105);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 253, 240, ${0.55 * light * light})`;
        ctx.lineWidth = Math.max(0.6, width * h * 0.0045);
        ctx.stroke();
    }

    function draw(dt) {
        const h = size / 2;
        const heart = h * (0.135 + 0.012 * Math.sin(time * 1.1) + 0.02 * energy);
        const burst = jump < 1 ? Math.sin(Math.PI * Math.sqrt(jump)) : 0;

        // what was there a moment ago sinks away
        gtx.globalCompositeOperation = 'destination-out';
        gtx.fillStyle = `rgba(0, 0, 0, ${1 - Math.exp(-dt / 0.32)})`;
        gtx.fillRect(0, 0, size, size);
        gtx.globalCompositeOperation = 'lighter';

        ctx.clearRect(0, 0, size, size);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = ctx.lineJoin = gtx.lineCap = gtx.lineJoin = 'round';

        const px = h + lead.x * h;
        const py = h + lead.y * h;

        // the corona: a breath of light, and fine hairs standing in it
        const air = ctx.createRadialGradient(h, h, heart * 0.5, h, h, h * (0.62 + 0.14 * energy));
        air.addColorStop(0, `rgba(124, 92, 255, ${0.34 + 0.12 * energy})`);
        air.addColorStop(0.4, `rgba(255, 47, 168, ${0.1 + 0.06 * energy})`);
        air.addColorStop(1, 'rgba(47, 208, 255, 0)');
        ctx.fillStyle = air;
        ctx.fillRect(0, 0, size, size);
        ctx.lineWidth = Math.max(0.7, h * 0.004);
        for (let i = 0; i < 84; i++) {
            const a = (i / 84) * TAU + time * 0.05;
            const near = Math.max(0, Math.cos(a - Math.atan2(lead.y, lead.x))) * lead.pull;
            const out = heart * 1.25 + h * (0.09 + 0.07 * wander(i + 200, time * 0.7) + 0.1 * near + 0.08 * burst);
            ctx.strokeStyle = `rgba(${hue(i / 84 + time * 0.01)}, ${0.22 + 0.25 * near})`;
            ctx.beginPath();
            ctx.moveTo(h + Math.cos(a) * heart * 0.9, h + Math.sin(a) * heart * 0.9);
            ctx.lineTo(h + Math.cos(a + 0.04) * out, h + Math.sin(a + 0.04) * out);
            ctx.stroke();
        }

        // sixteen arcs, spread evenly over a ball that turns
        const arcs = [];
        for (let i = 0; i < ARCS; i++) {
            const y = 1 - (2 * (i + 0.5)) / ARCS;
            const ring = Math.sqrt(1 - y * y);
            const turn = i * 2.39996 + time * 0.16;
            const x = Math.cos(turn) * ring;
            const z = Math.sin(turn) * ring;
            const tilt = 0.45 + lead.y * 0.5 * lead.pull;
            arcs.push({ i, x, y: y * Math.cos(tilt) - z * Math.sin(tilt), z: y * Math.sin(tilt) + z * Math.cos(tilt) });
        }
        arcs.sort((a, b) => a.z - b.z);

        const one = ({ i, x, y, z }) => {
            const depth = (z + 1) / 2; // 0 far, 1 near
            const reach = h * (0.72 + 0.12 * wander(i + 40, time * 0.5) + 0.1 * energy + 0.1 * burst) * (0.86 + 0.14 * depth);
            const toward = Math.max(0, x * lead.x + y * lead.y) / (Math.hypot(lead.x, lead.y) || 1);
            const pull = lead.pull * toward * toward * 0.75;
            const ex = h + x * reach;
            const ey = h + y * reach;
            const points = bolt(h + x * heart * 0.7, h + y * heart * 0.7, ex + (px - ex) * pull, ey + (py - ey) * pull, i, 1);
            const colour = hue(Math.atan2(y, x) / TAU + time * 0.012);
            const light = (0.24 + 0.5 * depth + 0.2 * pull) * (0.72 + 0.28 * energy);
            stroke(points, colour, 0.55 + 0.75 * depth, light);
            if (i % 2) { // a fork, two thirds of the way out
                const [fx, fy] = points[11];
                const side = Math.atan2(fy - points[8][1], fx - points[8][0]) + 0.6 * (i % 4 === 1 ? 1 : -1) + 0.3 * wander(i + 90, time);
                stroke(bolt(fx, fy, fx + Math.cos(side) * reach * 0.3, fy + Math.sin(side) * reach * 0.3, i + 60, 1), colour, 0.35 + 0.4 * depth, light * 0.7);
            }
        };
        arcs.filter((a) => a.z < 0).forEach(one);

        ctx.globalCompositeOperation = 'source-over'; // the heart stands before the far arcs
        const core = ctx.createRadialGradient(h, h, 0, h, h, heart * 1.9);
        core.addColorStop(0, '#fffdf0');
        core.addColorStop(0.28, '#ffe98a');
        core.addColorStop(0.5, 'rgba(255, 120, 90, 0.8)');
        core.addColorStop(0.68, 'rgba(255, 47, 168, 0.5)');
        core.addColorStop(1, 'rgba(124, 92, 255, 0)');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(h, h, heart * 1.9, 0, TAU);
        ctx.fill();

        ctx.globalCompositeOperation = 'lighter';
        arcs.filter((a) => a.z >= 0).forEach(one);

        // the ones that go all the way to the pointer
        if (lead.pull > 0.02) {
            const angle = Math.atan2(py - h, px - h);
            for (let i = 0; i < LEADS; i++) {
                const a = angle + (i - (LEADS - 1) / 2) * 0.35;
                stroke(bolt(h + Math.cos(a) * heart * 0.7, h + Math.sin(a) * heart * 0.7, px, py, i + 120, 1.5), hue(angle / TAU + i * 0.09 + 0.05), 1.15, lead.pull * (0.5 + 0.3 * energy));
            }
            const touch = ctx.createRadialGradient(px, py, 0, px, py, h * 0.13);
            touch.addColorStop(0, `rgba(255, 253, 240, ${0.85 * lead.pull})`);
            touch.addColorStop(0.3, `rgba(${hue(angle / TAU)}, ${0.45 * lead.pull})`);
            touch.addColorStop(1, `rgba(${hue(angle / TAU)}, 0)`);
            ctx.fillStyle = touch;
            ctx.fillRect(px - h * 0.13, py - h * 0.13, h * 0.26, h * 0.26);
        }

        // a discharge: one ragged ring, going out and gone
        if (jump < 1) {
            const ring = [];
            for (let j = 0; j <= 72; j++) {
                const a = (j / 72) * TAU;
                const out = heart + (h * 0.94 - heart) * (1 - (1 - jump) ** 2) + h * 0.03 * wander((j % 72) + 300, time * 2);
                ring.push([h + Math.cos(a) * Math.min(out, h * 0.97), h + Math.sin(a) * Math.min(out, h * 0.97)]);
            }
            stroke(ring, hue(0.1 + jump * 0.6), 0.6, 0.5 * (1 - jump));
        }

        ctx.globalAlpha = 0.75;
        ctx.drawImage(glow, 0, 0, size, size);
        ctx.globalAlpha = 1;
    }

    /* ---------- awake, calm, asleep ---------- */

    let frame = 0;
    let last = 0;
    let slow = 0;
    let seen = false;
    let on = true;
    const live = () => on && !still.matches;

    function fit() {
        const px = Math.round(figure.clientWidth);
        if (!px) return;
        size = px;
        canvas.width = canvas.height = Math.round(px * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        glow.width = glow.height = Math.round(px / 2);
        gtx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    }

    function tick(now) {
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
        if (now - last > 45) slow++;
        else slow = Math.max(0, slow - 1);
        last = now;
        if (slow > 25 && dpr > 1) { dpr = 1; slow = 0; fit(); } // a tired device gets fewer pixels
        const idle = now - touched;
        if (idle > 1400) { wish = 0.1; lead.wish = 0; }
        const ease = (seconds) => 1 - Math.exp(-dt / seconds);
        energy += (wish - energy) * ease(wish > energy ? 0.25 : 1.4);
        lead.pull += (lead.wish - lead.pull) * ease(lead.wish > lead.pull ? 0.16 : 0.9);
        lead.x += (lead.tx - lead.x) * ease(0.07);
        lead.y += (lead.ty - lead.y) * ease(0.07);
        jump = Math.min(1, jump + dt / 0.95);
        // slowing to a halt over the last seconds before it sleeps
        time += dt * (0.55 + 0.9 * energy) * Math.min(1, Math.max(0, (14000 - idle) / 4000));
        draw(dt);
        frame = idle < 14000 ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
        if (frame || !seen || document.hidden || !live()) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    }

    function rest() { cancelAnimationFrame(frame); frame = 0; }

    // the one drawing of a spark that is held still
    function hold() {
        rest();
        time = 11.3;
        energy = 0.55;
        lead.pull = 0;
        jump = 1;
        gtx.clearRect(0, 0, size, size);
        draw(10);
        draw(0.05);
    }

    function stir(x, y, strength) {
        const far = Math.hypot(x, y);
        const k = far > 0.9 ? 0.9 / far : 1;
        lead.tx = x * k;
        lead.ty = y * k;
        lead.wish = strength;
        wish = strength;
        touched = performance.now();
        wake();
    }

    function discharge() {
        if (jump < 1 || !live()) return; // one at a time: it never becomes a flicker
        jump = 0;
        wish = 1;
        touched = Math.max(touched, performance.now() - 900);
        wake();
    }

    function onPointer(e) {
        if (!seen || !live()) return;
        const box = figure.getBoundingClientRect();
        const x = ((e.clientX - box.left) / box.width) * 2 - 1;
        const y = ((e.clientY - box.top) / box.height) * 2 - 1;
        const strength = Math.min(1, 1.9 - Math.hypot(x, y) * 0.8); // it feels a pointer that is near, too
        if (strength > 0.05) stir(x, y, strength);
    }
    document.addEventListener('pointermove', onPointer, { passive: true });
    button.addEventListener('pointerdown', onPointer);
    button.addEventListener('click', discharge);
    button.addEventListener('keydown', (e) => {
        const step = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.16], ArrowDown: [0, 0.16] }[e.key];
        if (!step || e.metaKey || e.ctrlKey || e.altKey) return;
        e.preventDefault();
        const from = lead.pull > 0.05 ? [lead.tx, lead.ty] : [step[0] * 2, step[1] * 2];
        stir(from[0] + step[0], from[1] + step[1], 1);
    });
    figure.addEventListener('spark-arrives', discharge);

    function mode() {
        if (live()) {
            if (!button.isConnected) figure.append(button);
            if (hint) hint.textContent = 'Move near it, or touch it. By keyboard, the arrow keys lead it and Space lets it jump.';
            touched = performance.now();
            wake();
        } else {
            button.remove();
            if (hint) hint.textContent = still.matches ? 'Held still, as your device asks.' : 'The spark is turned off, so this is a still drawing.';
            hold();
        }
        if (hint) hint.hidden = false;
    }

    try { on = localStorage.getItem('resume.spark.off') !== 'true'; } catch (e) { /* then it is on */ }
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    fit();
    hold();
    figure.classList.add('is-drawn');
    new ResizeObserver(() => { if (Math.round(figure.clientWidth) !== size) { fit(); frame ? 0 : hold(); } }).observe(figure);
    new IntersectionObserver((entries) => {
        seen = entries[entries.length - 1].isIntersecting;
        if (seen && live()) { touched = performance.now(); wake(); } else rest();
    }).observe(figure);
    document.addEventListener('visibilitychange', () => (document.hidden ? rest() : wake()));
    still.addEventListener('change', mode);
    window.addEventListener('resume:spark', (e) => { on = e.detail; mode(); });
    mode();
})();
