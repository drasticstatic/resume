// Web3 & Psychedelic Interactive Effects

class PsychedelicEffects {
    constructor() {
        this.init();
        this.createParticles();
        this.addInteractiveEffects();
    }

    init() {
        // Add mouse trail effect
        this.addMouseTrail();
        
        // Add scroll-triggered animations
        this.addScrollEffects();
        
        // Add random color shifts
        this.addColorShifts();
    }

    addMouseTrail() {
        let mouseTrail = [];
        const maxTrail = 20;

        document.addEventListener('mousemove', (e) => {
            mouseTrail.push({
                x: e.clientX,
                y: e.clientY,
                time: Date.now()
            });

            if (mouseTrail.length > maxTrail) {
                mouseTrail.shift();
            }

            if (!siteEffects.light && !siteEffects.soft) this.updateTrail(mouseTrail);
        });
    }

    updateTrail(trail) {
        // Remove old trail elements
        document.querySelectorAll('.mouse-trail').forEach(el => el.remove());

        trail.forEach((point, index) => {
            const trailElement = document.createElement('div');
            trailElement.className = 'mouse-trail';
            trailElement.style.cssText = `
                position: fixed;
                left: ${point.x}px;
                top: ${point.y}px;
                width: ${10 - index * 0.5}px;
                height: ${10 - index * 0.5}px;
                background: radial-gradient(circle, 
                    hsl(${(Date.now() / 10) % 360}, 100%, 50%) 0%, 
                    transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
                opacity: ${1 - index * 0.05};
                animation: fade-out 1s ease-out forwards;
            `;
            document.body.appendChild(trailElement);

            setTimeout(() => trailElement.remove(), 1000);
        });
    }

    addScrollEffects() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'breathe 3s ease-in-out infinite';
                    entry.target.classList.add('in-view');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.card, .experience-card, .achievement-item').forEach(el => {
            observer.observe(el);
        });
    }

    addColorShifts() {
        setInterval(() => {
            const hue = Math.random() * 360;
            document.documentElement.style.setProperty('--random-hue', `${hue}deg`);
        }, 3000);
    }

    createParticles() {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-container';
        particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
        `;
        particleContainer.dataset.effect = '';
        document.body.appendChild(particleContainer);

        for (let i = 0; i < 50; i++) {
            this.createParticle(particleContainer);
        }
    }

    createParticle(container) {
        const particle = document.createElement('div');
        const size = Math.random() * 4 + 1;
        const hue = Math.random() * 360;
        const duration = Math.random() * 20 + 10;
        const delay = Math.random() * 5;

        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: hsl(${hue}, 100%, 50%);
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float-particle ${duration}s linear infinite ${delay}s;
            opacity: 0.6;
            box-shadow: 0 0 ${size * 2}px hsl(${hue}, 100%, 50%);
        `;

        container.appendChild(particle);

        // Remove and recreate particle after animation
        setTimeout(() => {
            particle.remove();
            this.createParticle(container);
        }, (duration + delay) * 1000);
    }

    addInteractiveEffects() {
        // Add click ripple effect
        document.addEventListener('click', (e) => {
            this.createRipple(e.clientX, e.clientY);
        });

        // Add hover effects for cards
        document.querySelectorAll('.card, .skill-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.filter = `hue-rotate(${Math.random() * 360}deg) saturate(150%)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.filter = 'none';
            });
        });
    }

    createRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: radial-gradient(circle, 
                rgba(255, 0, 128, 0.3) 0%, 
                rgba(0, 255, 255, 0.2) 50%, 
                transparent 100%);
            pointer-events: none;
            z-index: 9999;
            animation: ripple-expand 1s ease-out forwards;
        `;
        document.body.appendChild(ripple);

        setTimeout(() => ripple.remove(), 1000);
    }
}

// Web3 Connection Simulator - Now uses the HTML CTA button instead of creating a new one
class Web3Simulator {
    constructor() {
        this.statusBadge = null;
        this.init();
        // Check wallet status periodically
        setInterval(() => this.updateWalletStatus(), 2000);
    }

    init() {
        // Find existing status badge (created in HTML as top-right connect button)
        // Don't create a duplicate - just add status display functionality
        this.createStatusBadge();

        // Initial check
        setTimeout(() => this.updateWalletStatus(), 500);
    }

    createStatusBadge() {
        // Create a small status badge that appears below the connect button
        const isMobile = window.innerWidth <= 768;
        if (isMobile) return; // Don't show on mobile

        const topRightActions = document.querySelector('.top-right-actions');
        if (!topRightActions) return;

        // Add status text element below the button
        const statusBadge = document.createElement('div');
        statusBadge.className = 'wallet-status-display';
        statusBadge.id = 'web3-wallet-status';
        statusBadge.innerHTML = `
            <span class="status-dot"></span>
            <span class="status-text">Not Connected</span>
        `;
        statusBadge.style.cssText = `
            background: rgba(10, 10, 15, 0.95);
            border: 1px solid rgba(255, 100, 100, 0.4);
            border-radius: 8px;
            padding: 8px 12px;
            font-size: 10px;
            color: #ff6b6b;
            backdrop-filter: blur(10px);
            box-shadow: 0 0 15px rgba(255, 100, 100, 0.2);
            transition: all 0.3s ease;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
        `;
        topRightActions.appendChild(statusBadge);
        this.statusBadge = statusBadge;

        // Style the status dot
        const statusDot = statusBadge.querySelector('.status-dot');
        statusDot.style.cssText = `
            display: inline-block;
            width: 6px;
            height: 6px;
            background: #ff6b6b;
            border-radius: 50%;
            animation: pulse-glow 2s ease-in-out infinite;
        `;

        // Handle resize
        window.addEventListener('resize', () => {
            const mobile = window.innerWidth <= 768;
            if (this.statusBadge) {
                this.statusBadge.style.display = mobile ? 'none' : 'flex';
            }
        });
    }

    updateWalletStatus() {
        if (!this.statusBadge) return;
        const statusText = this.statusBadge.querySelector('.status-text');
        const statusDot = this.statusBadge.querySelector('.status-dot');

        if (window.WalletManager && window.WalletManager.isConnected) {
            const chain = window.WalletManager.currentChain || 'Connected';
            const addr = window.WalletManager.formatAddress(window.WalletManager.currentAddress);
            statusText.textContent = `${chain}: ${addr}`;
            statusDot.style.background = '#00ff88';
            statusDot.style.boxShadow = '0 0 10px #00ff88';
            this.statusBadge.style.borderColor = 'rgba(0, 255, 136, 0.5)';
            this.statusBadge.style.color = '#00ff88';
            this.statusBadge.style.boxShadow = '0 0 15px rgba(0, 255, 136, 0.3)';
            // Add sparkle effect
            statusDot.style.animation = 'sparkle 1s ease-in-out infinite';
        } else {
            statusText.textContent = 'Not Connected';
            statusDot.style.background = '#ff6b6b';
            statusDot.style.boxShadow = 'none';
            this.statusBadge.style.borderColor = 'rgba(255, 100, 100, 0.4)';
            this.statusBadge.style.color = '#ff6b6b';
            this.statusBadge.style.boxShadow = '0 0 15px rgba(255, 100, 100, 0.2)';
            statusDot.style.animation = 'pulse-glow 2s ease-in-out infinite';
        }
    }

    // Transaction notifications now only shown for real transactions
    showTransactionNotification(txHash, status = 'Confirmed') {
        const notification = document.createElement('div');
        notification.innerHTML = `
            <div class="tx-hash">Tx: ${txHash.slice(0, 10)}...</div>
            <div class="tx-status">✅ ${status}</div>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 180px;
            right: 20px;
            background: rgba(42, 42, 42, 0.95);
            border: 1px solid var(--neon-green);
            border-radius: 8px;
            padding: 8px 12px;
            font-size: 11px;
            color: var(--neon-green);
            z-index: 1000;
            backdrop-filter: blur(10px);
            animation: slide-in-right 0.5s ease-out;
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slide-out-right 0.5s ease-in forwards';
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }
}

// Toggle expandable cards
function toggleCard(element) {
    const card = element.closest('.expandable-card');
    card.classList.toggle('expanded');
}

// Create spore rain confetti shower effect
function createSporeRain(x, y) {
    if (siteEffects.light) return;
    if (!x || !y) {
        x = window.innerWidth / 2;
        y = window.innerHeight / 2;
    }
    const sporeCount = 50;
    for (let i = 0; i < sporeCount; i++) {
        const spore = document.createElement('div');
        spore.className = 'rainbow-spore';
        const angle = (Math.random() * Math.PI * 2);
        const velocity = 50 + Math.random() * 150;
        const offsetX = Math.cos(angle) * velocity;
        const offsetY = Math.sin(angle) * velocity - 100;
        const size = 4 + Math.random() * 8;
        const hue = Math.random() * 360;
        const duration = 1.5 + Math.random() * 1.5;
        
        spore.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
            background: hsl(${hue}, 90%, 60%);
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
            box-shadow: 0 0 ${size * 2}px hsl(${hue}, 90%, 60%);
            animation: sporeExplode ${duration}s ease-out forwards;
            --offset-x: ${offsetX}px;
            --offset-y: ${offsetY}px;
        `;
        document.body.appendChild(spore);
        
        setTimeout(() => spore.remove(), duration * 1000);
    }
}

// Enhanced floating blockchain code
function createFloatingCode() {
    if (document.hidden) return;
    const codeSnippets = [
        'pragma solidity ^0.8.0;',
        'contract EtherealOffering {',
        'mapping(address => uint256) gratitude;',
        'function mint() external payable {',
        'emit Offering(msg.sender, amount);',
        'require(blessed == true, "Not blessed");',
        'bytes32 merkleRoot = 0x...',
        'keccak256(abi.encodePacked(data))',
        'modifier onlyOracle() {',
        'uint256 constant SACRED_NUMBER = 108;',
        'struct Ritual { bytes32 hash; }',
        'event SacredOffering(address indexed)',
        'function bless(address soul) public',
        'mapping(bytes32 => bool) rituals;',
        'IERC721 soulboundToken;',
        'using SafeMath for uint256;',
        'address public oracle;',
        'bool public isBlessed;'
    ];
    
    const snippet = document.createElement('div');
    snippet.textContent = codeSnippets[Math.floor(Math.random() * codeSnippets.length)];
    
    const direction = Math.random();
    let startX, startY, endX, endY;
    
    if (direction < 0.7) {
        // Mostly falling down
        startX = Math.random() * window.innerWidth;
        startY = -20;
        endX = startX + (Math.random() - 0.5) * 200;
        endY = window.innerHeight + 20;
    } else {
        // Random directions
        const side = Math.floor(Math.random() * 4);
        switch(side) {
            case 0: // from left
                startX = -100; startY = Math.random() * window.innerHeight;
                endX = window.innerWidth + 100; endY = Math.random() * window.innerHeight;
                break;
            case 1: // from right
                startX = window.innerWidth + 100; startY = Math.random() * window.innerHeight;
                endX = -100; endY = Math.random() * window.innerHeight;
                break;
            case 2: // from top
                startX = Math.random() * window.innerWidth; startY = -100;
                endX = Math.random() * window.innerWidth; endY = window.innerHeight + 100;
                break;
            case 3: // diagonal
                startX = Math.random() * window.innerWidth; startY = -100;
                endX = Math.random() * window.innerWidth; endY = window.innerHeight + 100;
                break;
        }
    }
    
    snippet.style.cssText = `
        position: fixed;
        color: #39ff14;
        font-family: 'Courier New', monospace;
        font-size: 13px;
        pointer-events: none;
        z-index: 10000;
        left: ${startX}px;
        top: ${startY}px;
        animation: codeFloat${direction < 0.7 ? 'Down' : 'Random'} ${20 + Math.random() * 20}s linear forwards, colorCycle 3s ease-in-out infinite;
        animation-delay: 0s, ${Math.random() * 3}s;
        will-change: transform, opacity;
        transform: rotate(${Math.random() * 360}deg);
        text-shadow: 0 0 10px currentColor, 0 0 20px currentColor;
    `;
    
    snippet.style.setProperty('--end-x', endX + 'px');
    snippet.style.setProperty('--end-y', endY + 'px');
    
    snippet.dataset.effect = '';
    document.body.appendChild(snippet);
    
    setTimeout(() => {
        if (snippet.parentNode) {
            snippet.remove();
        }
    }, 20000);
}

// Create branch-like rainbow mycelial network
function createMycelialNetwork() {
    const network = document.createElement('div');
    network.className = 'mycelial-network';
    network.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
        opacity: 0.5;
    `;
    
    // Create tree-like branching structures
    for (let i = 0; i < 30; i++) {
        const startX = Math.random() * window.innerWidth;
        const startY = Math.random() * window.innerHeight;
        const length = 120 + Math.random() * 200;
        const angle = Math.random() * 360;
        const hue = Math.random() * 360;
        
        const mainHypha = document.createElement('div');
        mainHypha.style.cssText = `
            position: absolute;
            left: ${startX}px;
            top: ${startY}px;
            width: ${length}px;
            height: 2px;
            background: linear-gradient(90deg, transparent, hsl(${hue}, 60%, 45%), transparent);
            transform: rotate(${angle}deg);
            transform-origin: 0 50%;
            box-shadow: 0 0 6px hsl(${hue}, 60%, 45%);
            animation: rainbowShift 10s ease-in-out infinite;
        `;
        
        // Create recursive branching (3-5 branches)
        for (let j = 0; j < 3 + Math.floor(Math.random() * 3); j++) {
            const branch = document.createElement('div');
            const branchLength = 60 + Math.random() * 100;
            const branchAngle = -45 + Math.random() * 90;
            const branchPos = 30 + Math.random() * 40;
            const branchHue = (hue + 30 + Math.random() * 60) % 360;
            
            branch.style.cssText = `
                position: absolute;
                left: ${branchPos}%;
                top: 0;
                width: ${branchLength}px;
                height: 1px;
                background: linear-gradient(90deg, hsl(${branchHue}, 50%, 40%), transparent);
                transform: rotate(${branchAngle}deg);
                transform-origin: 0 50%;
                box-shadow: 0 0 3px hsl(${branchHue}, 50%, 40%);
            `;
            
            // Add sub-branches to some branches
            if (Math.random() > 0.5) {
                const subBranch = document.createElement('div');
                const subLength = 20 + Math.random() * 50;
                const subAngle = -30 + Math.random() * 60;
                const subHue = (branchHue + 30) % 360;
                
                subBranch.style.cssText = `
                    position: absolute;
                    left: 60%;
                    top: 0;
                    width: ${subLength}px;
                    height: 1px;
                    background: linear-gradient(90deg, hsl(${subHue}, 40%, 35%), transparent);
                    transform: rotate(${subAngle}deg);
                    transform-origin: 0 50%;
                `;
                branch.appendChild(subBranch);
            }
            
            mainHypha.appendChild(branch);
        }
        
        network.appendChild(mainHypha);
    }
    
    network.dataset.effect = '';
    document.body.appendChild(network);
    
    // Dense footer networks
    setTimeout(() => {
        const footers = document.querySelectorAll('footer, .footer');
        console.log('🦶 Creating footer networks for', footers.length, 'footers');
        if (footers.length === 0) {
            console.log('🦶 No footers found, creating test footer network');
            // Create test footer network at bottom of page
            for (let i = 0; i < 15; i++) {
                const x = Math.random() * window.innerWidth;
                const y = window.innerHeight - 200 + Math.random() * 100;
                const hue = (i * 24) % 360;
                
                const testHypha = document.createElement('div');
                testHypha.style.cssText = `
                    position: absolute;
                    left: ${x}px;
                    top: ${y}px;
                    width: ${80 + Math.random() * 120}px;
                    height: 3px;
                    background: linear-gradient(90deg, transparent, hsl(${hue}, 90%, 70%), transparent);
                    transform: rotate(${Math.random() * 360}deg);
                    transform-origin: 0 50%;
                    box-shadow: 0 0 12px hsl(${hue}, 90%, 70%);
                    animation: rainbowShift 6s ease-in-out infinite ${i * 0.3}s;
                    z-index: 50;
                `;
                network.appendChild(testHypha);
            }
        }
        footers.forEach(footer => {
            const rect = footer.getBoundingClientRect();
            const footerY = rect.top + window.scrollY;
            
            // Create dense branching footer network
            for (let i = 0; i < 20; i++) {
                const x = Math.random() * window.innerWidth;
                const y = footerY + Math.random() * rect.height;
                const hue = (i * 18) % 360;
                
                const footerHypha = document.createElement('div');
                footerHypha.style.cssText = `
                    position: absolute;
                    left: ${x}px;
                    top: ${y}px;
                    width: ${60 + Math.random() * 100}px;
                    height: 2px;
                    background: linear-gradient(90deg, transparent, hsl(${hue}, 70%, 50%), transparent);
                    transform: rotate(${Math.random() * 360}deg);
                    transform-origin: 0 50%;
                    box-shadow: 0 0 8px hsl(${hue}, 70%, 50%);
                    animation: rainbowShift 8s ease-in-out infinite ${i * 0.2}s;
                    z-index: 5;
                `;
                network.appendChild(footerHypha);
            }
        });
    }, 50);
    
    // Create dense footer network - always at bottom
    console.log('🦶 Creating dense footer network...');
    for (let i = 0; i < 50; i++) {
        const footerHypha = document.createElement('div');
        const hue = (i * 7.2) % 360;
        footerHypha.className = 'footer-hypha';
        footerHypha.style.cssText = `
            position: fixed;
            left: ${Math.random() * window.innerWidth}px;
            bottom: ${Math.random() * 300}px;
            width: ${60 + Math.random() * 140}px;
            height: 3px;
            background: linear-gradient(90deg, transparent, hsl(${hue}, 70%, 50%), transparent);
            transform: rotate(${Math.random() * 360}deg);
            transform-origin: 0 50%;
            box-shadow: 0 0 8px hsl(${hue}, 70%, 50%);
            z-index: 2;
            pointer-events: none;
            opacity: 0.25;
            animation: rainbowShift 6s ease-in-out infinite ${i * 0.1}s;
            transition: transform 0.3s ease-out, filter 0.3s ease-out;
        `;
        footerHypha.dataset.effect = '';
        document.body.appendChild(footerHypha);
    }
    
    // Add cursor wind interaction
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Affect only footer and main network hyphae (not green)
        document.querySelectorAll('.footer-hypha, .mycelial-network > div').forEach(hypha => {
            const rect = hypha.getBoundingClientRect();
            const hyphaX = rect.left + rect.width / 2;
            const hyphaY = rect.top + rect.height / 2;
            const distance = Math.sqrt((mouseX - hyphaX) ** 2 + (mouseY - hyphaY) ** 2);
            
            if (distance < 200) {
                const force = (200 - distance) / 200;
                const angle = Math.atan2(mouseY - hyphaY, mouseX - hyphaX);
                const pushX = Math.cos(angle) * force * 20;
                const pushY = Math.sin(angle) * force * 20;
                
                hypha.style.transform = `translate(${pushX}px, ${pushY}px) rotate(${Math.random() * 360}deg) scale(${1 + force * 0.3})`;
                hypha.style.filter = `brightness(${1 + force * 0.8}) saturate(${1.3 + force * 0.5}) hue-rotate(${force * 40}deg)`;
            } else {
                hypha.style.transform = hypha.style.transform.replace(/translate\([^)]*\)/, '');
                hypha.style.filter = '';
            }
        });
    });
}

// Create realistic root system with recursive branching
function createRootSystem(parent, x, y, angle, depth, length) {
    if (depth <= 0) return;
    
    const root = document.createElement('div');
    const thickness = Math.max(1, depth * 0.8);
    
    root.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: ${length}px;
        height: ${thickness}px;
        background: linear-gradient(90deg, rgba(139, 69, 19, 0.6), rgba(57, 255, 20, 0.4));
        transform: rotate(${angle}deg);
        transform-origin: 0 50%;
        border-radius: ${thickness}px;
        box-shadow: 0 0 ${thickness * 2}px rgba(57, 255, 20, 0.3);
    `;
    
    parent.appendChild(root);
    
    // Calculate end position
    const endX = x + Math.cos(angle * Math.PI / 180) * length;
    const endY = y + Math.sin(angle * Math.PI / 180) * length;
    
    // Create 2-4 branches
    const branches = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < branches; i++) {
        const branchAngle = angle + (Math.random() - 0.5) * 90;
        const branchLength = length * (0.6 + Math.random() * 0.3);
        setTimeout(() => {
            createRootSystem(parent, endX, endY, branchAngle, depth - 1, branchLength);
        }, depth * 30);
    }
}

// Create tree branches growing downward
function createTreeBranches(parent, x, y, angle, depth, length) {
    if (depth <= 0) return;
    
    const branch = document.createElement('div');
    const thickness = Math.max(1, depth * 0.7);
    
    branch.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: ${length}px;
        height: ${thickness}px;
        background: linear-gradient(90deg, rgba(34, 139, 34, 0.5), rgba(57, 255, 20, 0.3));
        transform: rotate(${angle}deg);
        transform-origin: 0 50%;
        border-radius: ${thickness}px;
        box-shadow: 0 0 ${thickness * 2}px rgba(57, 255, 20, 0.2);
    `;
    
    parent.appendChild(branch);
    
    const endX = x + Math.cos(angle * Math.PI / 180) * length;
    const endY = y + Math.sin(angle * Math.PI / 180) * length;
    
    // Create 2-3 sub-branches
    const subBranches = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < subBranches; i++) {
        const branchAngle = angle + (Math.random() - 0.5) * 60;
        const branchLength = length * (0.7 + Math.random() * 0.2);
        setTimeout(() => {
            createTreeBranches(parent, endX, endY, branchAngle, depth - 1, branchLength);
        }, depth * 25);
    }
}


// Blockchain cube chain visualization
function createBlockchainChain() {
    const positions = [
        { right: '20px', bottom: '20px', size: 80 },
        { right: '120px', bottom: '30px', size: 60 },
        { right: '200px', bottom: '50px', size: 45 },
        { right: '30px', bottom: '120px', size: 50 },
        { right: '100px', bottom: '140px', size: 35 },
        { left: '20px', bottom: '20px', size: 70 },
        { left: '110px', bottom: '40px', size: 50 },
        { left: '30px', bottom: '110px', size: 40 }
    ];
    
    positions.forEach((pos, index) => {
        const cube = document.createElement('div');
        cube.innerHTML = `
            <div class="blockchain-cube" style="width: ${pos.size}px; height: ${pos.size}px;">
                <div class="cube-face front">Block #${Math.floor(Math.random() * 999999)}</div>
                <div class="cube-face back">Hash: 0x${Math.random().toString(16).substr(2, 6)}</div>
                <div class="cube-face right">Gas: ${Math.floor(Math.random() * 100000)}</div>
                <div class="cube-face left">Nonce: ${Math.floor(Math.random() * 1000)}</div>
                <div class="cube-face top">Tx: ${Math.floor(Math.random() * 50)}</div>
                <div class="cube-face bottom">Size: ${Math.floor(Math.random() * 1000)}kb</div>
            </div>
        `;
        
        cube.style.cssText = `
            position: fixed;
            ${pos.right ? `right: ${pos.right};` : ''}
            ${pos.left ? `left: ${pos.left};` : ''}
            bottom: ${pos.bottom};
            perspective: 1000px;
            z-index: ${1000 - index};
            pointer-events: none;
            opacity: ${0.8 - (index * 0.1)};
        `;
        
        cube.dataset.effect = '';
        document.body.appendChild(cube);
    });
}

// Initialize effects when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    siteEffects.add(() => { new PsychedelicEffects(); });
    new Web3Simulator();
    
    // Add universal spore drop effects to all interactive elements
    document.addEventListener('click', (e) => {
        const target = e.target;
        const isInteractive = target.matches('.btn, .btn-primary, .btn-secondary, .magnetize-btn, .home-btn, .donate-btn, .lost-btn, .nav-link, .social-link, .payment-btn, .copy-btn, .modal-btn, .glossary-link, .term-item, .action-btn, .cta-button, .heartbeat, [onclick]') || 
                              target.closest('.btn, .btn-primary, .btn-secondary, .magnetize-btn, .home-btn, .donate-btn, .lost-btn, .nav-link, .social-link, .payment-btn, .copy-btn, .modal-btn, .glossary-link, .term-item, .action-btn, .cta-button, .heartbeat, [onclick]');
        
        if (isInteractive && typeof createSporeRain === 'function') {
            createSporeRain(e.clientX, e.clientY);
        }
    });
    
    // Ensure spore rain function is available globally
    window.createSporeRain = createSporeRain;
    

    // Everything from here to the falling code is decoration: js/light.js says when, and whether, it starts
    siteEffects.add(() => {
    // Create blockchain chain visualization
    createBlockchainChain();
    
    // Create background hyphae
    console.log('🌈 Creating background hyphae...');
    for (let i = 0; i < 40; i++) {
        const testHypha = document.createElement('div');
        const hue = Math.random() * 360;
        testHypha.style.cssText = `
            position: fixed;
            left: ${Math.random() * window.innerWidth}px;
            top: ${Math.random() * window.innerHeight}px;
            width: ${120 + Math.random() * 200}px;
            height: 2px;
            background: linear-gradient(90deg, transparent, hsl(${hue}, 70%, 50%), transparent);
            transform: rotate(${Math.random() * 360}deg);
            transform-origin: 0 50%;
            box-shadow: 0 0 8px hsl(${hue}, 70%, 50%);
            z-index: 1;
            pointer-events: none;
            opacity: 0.5;
            animation: rainbowShift 10s ease-in-out infinite ${Math.random() * 5}s;
        `;
        testHypha.dataset.effect = '';
        document.body.appendChild(testHypha);
    }
    
    // Create original green mycelial network
    console.log('🌈 Creating original green network...');
    for (let i = 0; i < 25; i++) {
        const greenHypha = document.createElement('div');
        greenHypha.className = 'green-hypha';
        greenHypha.style.cssText = `
            position: fixed;
            left: ${Math.random() * window.innerWidth}px;
            top: ${Math.random() * window.innerHeight}px;
            width: ${80 + Math.random() * 150}px;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(57, 255, 20, 0.4), transparent);
            transform: rotate(${Math.random() * 360}deg);
            transform-origin: 0 50%;
            z-index: 0;
            pointer-events: none;
            opacity: 0.6;
            box-shadow: 0 0 3px rgba(0, 255, 255, 0.6), 0 0 1px rgba(0, 255, 255, 0.8);
        `;
        
        // Add branches
        for (let j = 0; j < 2 + Math.floor(Math.random() * 2); j++) {
            const branch = document.createElement('div');
            branch.style.cssText = `
                position: absolute;
                left: ${30 + Math.random() * 40}%;
                top: 0;
                width: ${30 + Math.random() * 60}px;
                height: 1px;
                background: linear-gradient(90deg, rgba(57, 255, 20, 0.3), transparent);
                box-shadow: 0 0 2px rgba(0, 255, 255, 0.4);
                transform: rotate(${-45 + Math.random() * 90}deg);
                transform-origin: 0 50%;
            `;
            greenHypha.appendChild(branch);
        }
        
        greenHypha.dataset.effect = '';
        document.body.appendChild(greenHypha);
    }
    
    // Create mycelial network with debug
    console.log('🌈 Creating mycelial network...');
    createMycelialNetwork();
    
    // Force immediate visibility
    setTimeout(() => {
        const networks = document.querySelectorAll('.mycelial-network');
        console.log('🌈 Found', networks.length, 'mycelial networks');
        networks.forEach(network => {
            network.style.opacity = '0.5';
            network.style.zIndex = '1';
            console.log('🌈 Network children:', network.children.length);
        });
    }, 100);
    
    // Start floating code effect
    const falling = setInterval(createFloatingCode, 1500);
    
    // Create initial burst of floating code
    for (let i = 0; i < 5; i++) {
        setTimeout(() => createFloatingCode(), i * 400);
    }
    const still = () => clearInterval(falling);
    return { soft: still, stop: still };
    });

    // Make all timeline cards expandable
    document.querySelectorAll('.timeline-item').forEach((item, index) => {
        if (index > 0) { // Skip first one that's already expandable
            const content = item.querySelector('.timeline-content');
            if (content && !content.classList.contains('expandable-card')) {
                content.classList.add('expandable-card');
                const h3 = content.querySelector('h3');
                const years = content.querySelector('.card-years');
                const list = content.querySelector('ul');
                const link = content.querySelector('.external-link');
                
                content.innerHTML = `
                    <div class="card-header" onclick="toggleCard(this)">
                        ${h3 ? h3.outerHTML : ''}
                        ${years ? years.outerHTML : ''}
                        <i class="fas fa-chevron-down expand-icon"></i>
                    </div>
                    <div class="card-content">
                        ${list ? list.outerHTML : ''}
                        ${link ? link.outerHTML : ''}
                    </div>
                `;
            }
        }
    });
    
    // Enhanced scroll effect with intensity and new hyphae
    let scrollTimeout;
    let lastScrollPercent = 0;
    
    window.addEventListener('scroll', function() {
        if (scrollTimeout || siteEffects.light) return;
        scrollTimeout = setTimeout(() => {
            const scrollPercent = Math.min(window.scrollY / 1000, 1);
            const mycelialElements = document.querySelectorAll('.mycelial-network');
            
            mycelialElements.forEach(element => {
                // Increase overall opacity
                element.style.opacity = 0.3 + (scrollPercent * 0.5);
                
                // Enhance rainbow intensity on scroll: once, on the whole, not on each of its hundreds of threads
                if (element.children.length) element.style.filter = `brightness(${1 + scrollPercent}) saturate(${1.5 + scrollPercent})`;
                
                // Add visible scroll growth
                if (Math.abs(scrollPercent - lastScrollPercent) > 0.03) {
                    const hue = Math.random() * 360;
                    const scrollHypha = document.createElement('div');
                    scrollHypha.className = 'scroll-hypha';
                    scrollHypha.style.cssText = `
                        position: fixed;
                        left: ${Math.random() * window.innerWidth}px;
                        top: ${Math.random() * window.innerHeight}px;
                        width: 0px;
                        height: 3px;
                        background: linear-gradient(90deg, transparent, hsl(${hue}, 80%, 60%), transparent);
                        transform: rotate(${Math.random() * 360}deg);
                        transform-origin: 0 50%;
                        box-shadow: 0 0 12px hsl(${hue}, 80%, 60%);
                        z-index: 3;
                        pointer-events: none;
                        transition: transform 0.3s ease-out, filter 0.3s ease-out;
                        opacity: 0;
                    `;
                    scrollHypha.dataset.effect = '';
                    document.body.appendChild(scrollHypha);
                    // These were never taken away: every scroll left more of them, each a layer of its own
                    const old = document.querySelectorAll('.scroll-hypha');
                    if (old.length > 12) old[0].remove();
                    
                    // Animate growth
                    setTimeout(() => {
                        scrollHypha.style.width = (100 + Math.random() * 150) + 'px';
                        scrollHypha.style.opacity = '0.4';
                        scrollHypha.style.transition = 'width 2s ease-out, opacity 1s ease-out';
                    }, 50);
                }
            });
            
            lastScrollPercent = scrollPercent;
            scrollTimeout = null;
        }, 100);
    });
    
    // Fix modal functionality
    setTimeout(() => {
        // Ensure modal content is clickable
        document.querySelectorAll('.modal-content').forEach(modal => {
            modal.style.pointerEvents = 'auto';
        });
        
        siteEffects.add(() => {
        // Add mycelial networks to modals
        document.querySelectorAll('.modal-content').forEach(modal => {
            if (!modal.querySelector('.modal-mycelium')) {
                const modalNetwork = document.createElement('div');
                modalNetwork.className = 'modal-mycelium';
                modalNetwork.style.cssText = `
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                    z-index: 1;
                    opacity: 0.7;
                `;
                
                // Create original-style branching hyphae for modal
                for (let i = 0; i < 20; i++) {
                    const mainHypha = document.createElement('div');
                    mainHypha.className = 'modal-hypha';
                    const length = 80 + Math.random() * 120;
                    const angle = Math.random() * 360;
                    
                    mainHypha.style.cssText = `
                        position: absolute;
                        left: ${Math.random() * 100}%;
                        top: ${Math.random() * 100}%;
                        width: ${length}px;
                        height: 1px;
                        background: linear-gradient(90deg, transparent, rgba(57, 255, 20, 0.6), transparent);
                        transform: rotate(${angle}deg);
                        transform-origin: 0 50%;
                        transition: transform 0.3s ease-out;
                    `;
                    
                    // Add 2-3 branches to each main hypha
                    for (let j = 0; j < 2 + Math.floor(Math.random() * 2); j++) {
                        const branch = document.createElement('div');
                        const branchLength = 30 + Math.random() * 60;
                        const branchAngle = -60 + Math.random() * 120;
                        const branchPos = 30 + Math.random() * 40;
                        
                        branch.style.cssText = `
                            position: absolute;
                            left: ${branchPos}%;
                            top: 0;
                            width: ${branchLength}px;
                            height: 1px;
                            background: linear-gradient(90deg, rgba(57, 255, 20, 0.4), transparent);
                            transform: rotate(${branchAngle}deg);
                            transform-origin: 0 50%;
                        `;
                        mainHypha.appendChild(branch);
                    }
                    
                    modalNetwork.appendChild(mainHypha);
                }
                
                modalNetwork.dataset.effect = '';
                modal.appendChild(modalNetwork);
            }
        });
        });
        
        // Restore modal functionality
        setTimeout(() => {
            // Fix all modal buttons and links
            document.querySelectorAll('.modal button:not(.close), .modal a, .copy-btn, .donate-option button').forEach(el => {
                el.style.pointerEvents = 'auto';
                el.style.position = 'relative';
                el.style.zIndex = '1000';
                el.style.cursor = 'pointer';
            });
            
            // Ensure modal overlay doesn't block clicks
            document.querySelectorAll('.modal-overlay, .modal-backdrop').forEach(overlay => {
                overlay.addEventListener('click', (e) => {
                    if (e.target === overlay && window.modalInstance) {
                        window.modalInstance.close();
                    }
                });
            });
        }, 1000);
        
        // Fix all modal interactive elements
        const interactiveElements = document.querySelectorAll('.modal button:not(.close), .modal a, .modal input, .donate-option, .copy-btn, .btn-primary, .btn-secondary, [onclick]');
        interactiveElements.forEach(el => {
            el.style.pointerEvents = 'auto';
            el.style.zIndex = '1000';
            el.style.position = 'relative';
        });
        
        // Add modal hover movement
        document.querySelectorAll('.modal-content').forEach(modal => {
            modal.addEventListener('mousemove', (e) => {
                const rect = modal.getBoundingClientRect();
                const mouseX = e.clientX - rect.left;
                const mouseY = e.clientY - rect.top;
                
                modal.querySelectorAll('.modal-hypha').forEach(hypha => {
                    const hyphaRect = hypha.getBoundingClientRect();
                    const hyphaX = hyphaRect.left - rect.left + hyphaRect.width / 2;
                    const hyphaY = hyphaRect.top - rect.top + hyphaRect.height / 2;
                    const distance = Math.sqrt((mouseX - hyphaX) ** 2 + (mouseY - hyphaY) ** 2);
                    
                    if (distance < 100) {
                        const force = (100 - distance) / 100;
                        const angle = Math.atan2(mouseY - hyphaY, mouseX - hyphaX);
                        const pushX = Math.cos(angle) * force * 10;
                        const pushY = Math.sin(angle) * force * 10;
                        
                        hypha.style.transform = `translate(${pushX}px, ${pushY}px) rotate(${Math.random() * 360}deg)`;
                    } else {
                        hypha.style.transform = hypha.style.transform.replace(/translate\([^)]*\)/, '');
                    }
                });
            });
        });
    }, 500);
    


    window.copyToClipboard = function(text, button) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                if (button) {
                    const original = button.textContent;
                    button.textContent = 'Copied!';
                    setTimeout(() => button.textContent = original, 2000);
                }
            });
        } else {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            if (button) {
                const original = button.textContent;
                button.textContent = 'Copied!';
                setTimeout(() => button.textContent = original, 2000);
            }
        }
    };
    
    
    // Add some fun console messages
    console.log('%c🍄 Welcome to the Mycelial Web! 🍄', 'color: #ff0080; font-size: 20px; font-weight: bold;');
    console.log('%c⚡ Sacred Technology Activated ⚡', 'color: #00ffff; font-size: 16px;');
    console.log('%c🌈 Psychedelic Mode: ON 🌈', 'color: #39ff14; font-size: 14px;');
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fade-out {
        to { opacity: 0; transform: scale(0); }
    }
    
    @keyframes float-particle {
        0% { transform: translateY(100vh) rotate(0deg); }
        100% { transform: translateY(-100px) rotate(360deg); }
    }
    
    @keyframes ripple-expand {
        to { 
            width: 200px; 
            height: 200px; 
            margin-left: -100px; 
            margin-top: -100px; 
            opacity: 0; 
        }
    }
    
    @keyframes slide-in-right {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slide-out-right {
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .in-view {
        animation-delay: 0s !important;
    }
    
    .blockchain-cube {
        position: relative;
        transform-style: preserve-3d;
        animation: rotateCube 10s infinite linear;
    }
    
    .cube-face {
        position: absolute;
        background: rgba(255, 0, 128, 0.1);
        border: 1px solid rgba(255, 0, 128, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 7px;
        color: rgba(255, 255, 255, 0.7);
        font-family: 'Courier New', monospace;
        backdrop-filter: blur(5px);
        text-align: center;
        padding: 2px;
    }
    
    .cube-face.front { transform: rotateY(0deg) translateZ(40px); }
    .cube-face.back { transform: rotateY(180deg) translateZ(40px); }
    .cube-face.right { transform: rotateY(90deg) translateZ(40px); }
    .cube-face.left { transform: rotateY(-90deg) translateZ(40px); }
    .cube-face.top { transform: rotateX(90deg) translateZ(40px); }
    .cube-face.bottom { transform: rotateX(-90deg) translateZ(40px); }
    
    @keyframes rotateCube {
        0% { transform: rotateX(0deg) rotateY(0deg); }
        100% { transform: rotateX(360deg) rotateY(360deg); }
    }
    
    @keyframes floatingCodeDrift {
        0% {
            transform: translate(var(--start-x, 0), var(--start-y, 0)) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 0.9;
        }
        90% {
            opacity: 0.9;
        }
        100% {
            transform: translate(var(--end-x, 0), var(--end-y, 0)) rotate(360deg);
            opacity: 0;
        }
    }
    
    @keyframes codeFloatDown {
        0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 0.8;
        }
        90% {
            opacity: 0.8;
        }
        100% {
            transform: translate(var(--end-x, 0), var(--end-y, 0)) rotate(360deg);
            opacity: 0;
        }
    }
    
    @keyframes codeFloatRandom {
        0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 0.8;
        }
        90% {
            opacity: 0.8;
        }
        100% {
            transform: translate(var(--end-x, 0), var(--end-y, 0)) rotate(360deg);
            opacity: 0;
        }
    }
    
    @keyframes colorCycle {
        0% { color: #39ff14; }
        33% { color: #00ffff; }
        66% { color: #ff00ff; }
        100% { color: #39ff14; }
    }
    
    @keyframes fadeInOut {
        0% { opacity: 0; }
        50% { opacity: 0.8; }
        100% { opacity: 0; }
    }
    
    @keyframes hyphaGrow {
        0% { 
            width: 0;
            opacity: 0;
        }
        50% {
            opacity: 0.8;
        }
        100% { 
            width: var(--target-width, 300px);
            opacity: 0.8;
        }
    }
    
    @keyframes rainbowShift {
        0% { filter: hue-rotate(0deg) brightness(1) saturate(1); }
        25% { filter: hue-rotate(90deg) brightness(1.2) saturate(1.5); }
        50% { filter: hue-rotate(180deg) brightness(1.4) saturate(2); }
        75% { filter: hue-rotate(270deg) brightness(1.2) saturate(1.5); }
        100% { filter: hue-rotate(360deg) brightness(1) saturate(1); }
    }
    
    @keyframes sporeExplode {
        0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translate(var(--offset-x), var(--offset-y)) scale(0);
            opacity: 0;
        }
    }
    
    .rainbow-spore {
        position: fixed;
        border-radius: 50%;
        pointer-events: none;
        z-index: 10000;
    }urate(1.5); }
        100% { filter: hue-rotate(360deg) brightness(1) saturate(1); }
    }
    
    @keyframes hyphaBreath {
        0%, 100% { 
            transform: scaleY(1) scaleX(1);
            filter: brightness(1);
        }
        50% { 
            transform: scaleY(1.5) scaleX(1.1);
            filter: brightness(1.3);
        }
    }
    
    @keyframes hyphaWave {
        0%, 100% { 
            transform: translateY(0) rotate(var(--rotation, 0deg));
        }
        25% { 
            transform: translateY(-2px) rotate(calc(var(--rotation, 0deg) + 2deg));
        }
        75% { 
            transform: translateY(2px) rotate(calc(var(--rotation, 0deg) - 2deg));
        }
    }
    
    @keyframes branchSway {
        0%, 100% { 
            transform: rotate(var(--branch-angle, 0deg)) scaleX(1);
        }
        50% { 
            transform: rotate(calc(var(--branch-angle, 0deg) + 5deg)) scaleX(1.1);
        }
    }
`;
document.head.appendChild(style);