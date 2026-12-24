// The timelines: a link to a chapter (#j-..., #x-...) opens its card. Everything else is plain HTML and CSS.
(function () {
    function openTarget(hash) {
        const item = /^#[jx]-[a-z]+$/.test(hash) && document.querySelector(hash);
        const card = item && item.querySelector('.tl-card');
        if (card) card.open = true;
        return card;
    }

    document.addEventListener('click', (e) => {
        const bar = e.target.closest('.yr-bar');
        const card = bar && openTarget(bar.hash);
        // the page still jumps by itself; the reader's keyboard goes along
        if (card) setTimeout(() => card.querySelector('summary').focus({ preventScroll: true }), 0);
    });

    window.addEventListener('hashchange', () => openTarget(location.hash));
    openTarget(location.hash);
})();
