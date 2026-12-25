// The homes in motion: each banner is loaded when it is first reached, plays while it is in view, and is paused
// when it is not. The banners are the homes' own SVG files (CSS animation, no scripts), shown in <object> so this
// page can pause them. Under prefers-reduced-motion the files themselves hold still.
(function () {
    const reel = document.getElementById('homes-in-motion');
    if (!reel || !('IntersectionObserver' in window)) return;

    const strip = reel.querySelector('.reel-strip');
    const slides = [...reel.querySelectorAll('.reel-slide')];
    const marks = [...reel.querySelectorAll('.reel-mark')];
    const count = reel.querySelector('.reel-count');
    const github = reel.querySelector('.reel-github');
    const pauseBtn = reel.querySelector('[data-reel="pause"]');
    const inView = new Set();
    let current = 0;
    const light = () => window.siteEffects?.light;
    let paused = !!light(); // by the reader; in the light version the reader starts them

    reel.querySelector('.reel-controls').hidden = false;
    reel.querySelector('.reel-marks').hidden = false;

    const animations = (slide) => {
        const doc = slide.querySelector('object')?.contentDocument;
        return doc && doc.getAnimations ? doc.getAnimations() : [];
    };

    function sync(slide) {
        const run = inView.has(slide) && !paused && !document.hidden;
        animations(slide).forEach((a) => (run ? a.play() : a.pause()));
    }

    function mount(slide) {
        const stage = slide.querySelector('.reel-stage');
        if (!slide.dataset.banner || stage.querySelector('object')) return; // no banner yet: the kept door stays
        const obj = document.createElement('object');
        obj.type = 'image/svg+xml';
        obj.tabIndex = -1;
        obj.setAttribute('aria-hidden', 'true'); // the caption says what it shows
        obj.addEventListener('load', () => sync(slide));
        obj.data = slide.dataset.banner;
        slide.keptDoor ||= [...stage.childNodes];
        stage.replaceChildren(obj);
    }

    // the light version keeps only the banner that is looked at
    function unmount(slide) {
        if (light() && slide.keptDoor) slide.querySelector('.reel-stage').replaceChildren(...slide.keptDoor);
    }

    function setPaused(value) {
        paused = value;
        pauseBtn.querySelector('i').className = paused ? 'fas fa-play' : 'fas fa-pause';
        pauseBtn.querySelector('span').textContent = paused ? 'Play' : 'Pause';
        slides.forEach(sync);
    }

    function show(slide) {
        current = slides.indexOf(slide);
        count.textContent = `${current + 1} of ${slides.length}`;
        github.href = `https://github.com/${slide.dataset.org}`;
        github.setAttribute('aria-label', slide.dataset.open
            ? `${slide.dataset.name}: see it on GitHub (opens in a new tab)`
            : `${slide.dataset.name}: see it on GitHub, nothing public yet (opens in a new tab)`);
        marks.forEach((m, i) => (i === current ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')));
    }

    function goTo(i) {
        const n = (i + slides.length) % slides.length;
        strip.scrollTo({ left: slides[n].offsetLeft - slides[0].offsetLeft });
    }

    // the stage, not the slide: on a phone the caption is taller than the picture
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const slide = entry.target.closest('.reel-slide');
            if (entry.intersectionRatio >= 0.55) {
                inView.add(slide);
                mount(slide);
                show(slide);
            } else {
                inView.delete(slide);
                if (!entry.isIntersecting) unmount(slide);
            }
            sync(slide);
        });
    }, { threshold: [0, 0.55] });
    slides.forEach((s) => observer.observe(s.querySelector('.reel-stage')));

    reel.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.dataset.to) return goTo(Number(btn.dataset.to));
        if (btn.dataset.reel === 'prev') return goTo(current - 1);
        if (btn.dataset.reel === 'next') return goTo(current + 1);
        if (btn.dataset.reel === 'pause') return setPaused(!paused);
        if (btn.dataset.reel === 'again') {
            animations(slides[current]).forEach((a) => { a.currentTime = 0; });
            setPaused(false);
        }
    });

    document.addEventListener('visibilitychange', () => slides.forEach(sync));
    if (paused) setPaused(true);
    show(slides[0]);
})();
