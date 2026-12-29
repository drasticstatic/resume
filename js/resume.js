// Resume page functionality

// Toggle experience card expand/collapse
function toggleCard(header) {
    const card = header.closest('.expandable-card');
    const content = card.querySelector('.card-content');
    const icon = header.querySelector('.expand-icon');
    
    content.classList.toggle('active');
    card.classList.toggle('expanded');
    
    if (icon) {
        icon.style.transform = content.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0deg)';
    }
}

// Glossary function with jump to full glossary
function openGlossary(term) {
    const glossaryTerms = {
        'zk': { title: 'Zero-Knowledge Proofs', desc: 'Cryptographic method allowing one party to prove to another that a statement is true without revealing any information beyond the validity of the statement itself.' },
        'soulbound': { title: 'Soulbound Tokens', desc: 'Non-transferable NFTs that represent identity, credentials, or achievements tied to a specific wallet address.' },
        'dao': { title: 'DAO (Decentralized Autonomous Organization)', desc: 'Organization represented by rules encoded as smart contracts, controlled by members rather than central authority.' },
        'nft': { title: 'NFT (Non-Fungible Token)', desc: 'Unique digital asset verified using blockchain technology, representing ownership of specific items or content.' },
        'aleo': { title: 'Aleo', desc: 'Privacy-focused blockchain platform using zero-knowledge cryptography for private applications.' },
        'mpc': { title: 'MPC (Multi-Party Computation)', desc: 'Cryptographic protocol allowing multiple parties to jointly compute a function while keeping inputs private.' },
        'defi': { title: 'DeFi (Decentralized Finance)', desc: 'Financial services built on blockchain without traditional intermediaries like banks.' },
        'solidity': { title: 'Solidity', desc: 'Programming language for writing smart contracts on Ethereum and EVM-compatible blockchains.' },
        'llm': { title: 'LLM (Large Language Model)', desc: 'AI model trained on vast amounts of text data to understand and generate human-like text.' },
        'ritual-intelligence': { title: 'Ritual Intelligence', desc: 'AI systems designed to support spiritual practices, ceremonies, and contemplative traditions.' },
        'mycelial-networks': { title: 'Mycelial Networks', desc: 'Decentralized organizational structures inspired by fungal networks, emphasizing interconnection and distributed intelligence.' },
        'mazatrol': { title: 'Mazatrol', desc: 'Conversational CNC programming language used on Mazak machine tools for intuitive part programming.' },
        'mastercam': { title: 'Mastercam', desc: 'CAM (Computer-Aided Manufacturing) software for creating CNC toolpaths and programs.' },
        'cnc-lathe': { title: 'CNC Lathe', desc: 'Computer-controlled machine tool that rotates workpiece for precision turning operations.' },
        'metrology': { title: 'Precision Metrology', desc: 'Science of measurement ensuring parts meet specified tolerances, often to ±0.0001" accuracy.' }
    };
    
    const termData = glossaryTerms[term] || { title: term, desc: 'Definition coming soon...' };
    
    if (window.modalInstance) {
        const glossaryContent = `
            <div class="glossary-entry">
                <h3>${termData.title}</h3>
                <p>${termData.desc}</p>
                <div class="glossary-actions">
                    <a href="${document.baseURI.includes('/pages/') ? '' : 'pages/'}resources.html#glossary" class="glossary-link">
                        📚 Jump to Full Glossary
                    </a>
                </div>
            </div>
        `;
        window.modalInstance.open(glossaryContent);
    }
}

// The "Lost?" in the menu and the footer is this site's own page (pages/404.html). A link marked data-lost goes to the
// teaching page at the root of this address instead (About has one). It takes this page's own path along (and nothing
// else), so "Return to the Path" there can lead back here.
document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[data-lost]');
    if (link) link.href = `https://drasticstatic.github.io/404?teach&from=${encodeURIComponent(location.pathname + location.hash)}`;
}, true);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Add click handlers for skill items
    document.querySelectorAll('.skill-item, .tag, .insight-tag.clickable-tag').forEach(item => {
        if (item.classList.contains('clickable-tag')) {
            item.style.cursor = 'pointer';
        }
    });
    
    // Mobile hamburger menu
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        if (!navMenu.id) {
            navMenu.id = 'primary-navigation';
        }

        hamburger.setAttribute('aria-controls', navMenu.id);

        const syncMenuState = () => {
            const isOpen = navMenu.classList.contains('active');
            hamburger.setAttribute('aria-expanded', String(isOpen));
            hamburger.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        };

        const menuObserver = new MutationObserver(syncMenuState);
        menuObserver.observe(navMenu, { attributes: true, attributeFilter: ['class'] });

        syncMenuState();

        // Close hamburger menu when resizing to desktop view
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }

            syncMenuState();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
                syncMenuState();
                hamburger.focus({ preventScroll: true });
            }
        });
    }
});
