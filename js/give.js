// The small "Ways to give" window. The footer's link goes to give.html; with JavaScript it opens this window instead.
// The ways are the ones already on the site's Donate window, each with its own page.
(function () {
    const inPages = location.pathname.includes('/pages/');

    const content = (page) => `
        <div class="give-window">
            <h2>Ways to give</h2>
            <p>These are the ways I publish. Each opens its own page in a new tab.</p>
            <ul class="give-list" role="list">
                <li><a href="https://github.com/sponsors/drasticstatic" target="_blank" rel="noopener"><i class="fab fa-github" aria-hidden="true"></i><div>GitHub Sponsors</div></a></li>
                <li><a href="https://www.paypal.me/csdubz" target="_blank" rel="noopener"><i class="fab fa-paypal" aria-hidden="true"></i><div>PayPal</div></a></li>
                <li><a href="https://venmo.com/u/Christopher-Wilson-cdubz" target="_blank" rel="noopener"><b aria-hidden="true">V</b><div>Venmo</div></a></li>
                <li><a href="https://cash.app/$drasticstatic" target="_blank" rel="noopener"><b aria-hidden="true">$</b><div>Cash App</div></a></li>
            </ul>
            <p class="give-more"><a href="${page}#wallets" onclick="window.modalInstance.close()">Wallet addresses are on the giving page</a></p>
        </div>`;

    document.querySelectorAll('a[data-give-window]').forEach((link) => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', (e) => {
            if (!window.modalInstance || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab still works
            e.preventDefault();
            link.focus({ preventScroll: true }); // Safari does not focus a link on click; the window gives focus back here
            window.modalInstance.open(content(inPages ? '../give.html' : 'give.html'));
            document.querySelector('.modal-content').style.maxWidth = '520px';
        });
    });
})();
