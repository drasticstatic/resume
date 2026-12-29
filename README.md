<!-- readme-standard: 2026-11-02 -->
<div align="center">

<img src="assets/banner.svg" width="100%" alt="Christopher Wilson's portfolio: a five-sided form, one side for each thread the site explores.">

# Christopher Wilson - Portfolio Website

*"Where code becomes prayer and mycelium becomes architecture."*

![Status](https://img.shields.io/badge/Status-live-800020?style=flat-square)
![For](https://img.shields.io/badge/For-Collaborators_and_anyone_curious-64748b?style=flat-square)
[![Pages](https://github.com/drasticstatic/resume/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/drasticstatic/resume/actions/workflows/pages/pages-build-deployment)
[![Status](https://img.shields.io/badge/Status-%F0%9F%94%A5%20Live-800020)](https://drasticstatic.github.io/)

<img src="assets/icons/map-pin.svg" width="16" height="16" alt=""> **You are here:** drasticstatic lab › `resume` · public · `main` is the working branch

</div>

## <img src="assets/icons/compass.svg" width="24" height="24" alt=""> TL;DR

1. <img src="assets/icons/sprout.svg" width="16" height="16" alt=""> **What this is.** The source of Christopher Wilson's portfolio website: plain HTML, CSS and JavaScript on GitHub Pages.
2. <img src="assets/icons/users-round.svg" width="16" height="16" alt=""> **Who it is for.** Anyone who wants to know his work, or to work with him.
3. <img src="assets/icons/footprints.svg" width="16" height="16" alt=""> **Do this first.** [Open the site](https://drasticstatic.github.io/resume/).

## 🌌 Welcome

**Christopher Stephen Wilson is a minister-technologist, machinist-mystic, and decentralized systems builder whose path weaves together the precision of engineering, the courage of recovery, and the visionary intelligence awakened through psychedelic experience.**

For nearly two decades, Christopher crafted the physical world with ten-thousandth-inch accuracy — shaping aerospace components, entertainment structures, and high-reliability parts across Billet Industries, TAIT Towers, and Jones Manufacturing. In the quiet hum of CNC machines, he learned the language of pattern, rhythm, and exactness.

Through spiritual practice, ordination, and psychedelic healing, he learned the language of the soul — presence, surrender, gratitude, compassion. And through Web3 development, he discovered a new frontier where **the mechanical, the mystical, and the digital converge**.

Today, Christopher stands at the threshold of these realms, co-creating **Ethereal Offering** — a sacred-technological ecosystem integrating gratitude rituals, soulbound identity, decentralized governance, and mycelial AI (the Oracle of Fruit). More than a project, it is a living altar: a place where code becomes prayer, where offerings become data, and where technology remembers its responsibility to serve the human heart.

---

## 🌿 Overview

This portfolio represents the unique journey of Christopher Wilson - a CNC machinist, ordained minister, Web3 developer, and co-founder of Ethereal Offering. The site explores the convergence of:

- **Precision Manufacturing**: 18+ years of CNC machining expertise
- **Sacred Technology**: Zero-knowledge cryptography and spiritual innovation
- **Web3 Development**: DAO governance, MPC systems, and ritual intelligence
- **Audio Engineering**: Professional sound production and live engineering
- **Ministerial Work**: Spiritual guidance within psychedelic-informed communities

## Site Structure

### Pages
- **Home** (`index.html`) - Hero introduction with key projects and experience
- **About** (`pages/about.html`) - Comprehensive personal story and professional journey
- **Portfolio** (`pages/portfolio.html`) - Detailed project showcases and technical skills
- **Blog** (`pages/blog.html`) - Reflections on sacred technology and engineering
- **Resources** (`pages/resources.html`) - Educational materials and learning paths
- **Contact** (`pages/contact.html`) - Multiple contact methods, a way to book a time, and inquiry form
- **Ways to give** (`give.html`) - The ways to give Christopher publishes, each linked to its own page. The footer opens the same list in a small window (`js/give.js`)
- **For your agent** (`pages/for-your-agent.html`) - What an AI agent may read here, with `dossier.txt` and `llms.txt` beside it

### Key Features
- **Responsive Design**: Mobile-first approach with clean, professional aesthetics
- **Modal System**: Interactive project details and content exploration
- **Navigation**: Fixed navigation with smooth transitions between pages
- **The spark** (`js/spark.js`, `css/spark.css`, `assets/spark.svg`): one small ball of static electricity, drawn for this site. It rests in the header by the name and runs down the page's margin to the heading being read. On About a large one (`js/name-spark.js`) can be played with. It holds still under reduced motion, and the footer turns it off. Where it comes from: [the About page](https://drasticstatic.github.io/resume/pages/about.html#the-name)
- **Power-user mode** (`js/power.js`, `css/power.css`): an arc of about three minutes the reader chooses, by the spark in the header or the button on About. A few quiet seconds, then it comes quickly, sways hard at its height, and takes its time subsiding by itself; Escape leaves at once. It never starts by itself, its light has a ceiling so nothing can flash, and it is one still figure under reduced motion. `scripts/check-power-arc.mjs` measures the whole arc
- **A light version for phones** (`js/light.js`, `css/light.css`): everything that is only decoration waits until the page is loaded and idle, and does not start on a small touch screen, under reduced motion or data-saver, or with 4 GB of memory or less. A small notice, once a visit, and the footer offer the moving version for that one page; the choice is not kept. While the moving version runs, frames are counted: slow stretches first soften it, then end it. `scripts/check-light.mjs` checks the notice; `scripts/measure-phone.mjs` prints what a page asks of a phone; `scripts/check-modals.mjs` closes every window every way
- **A Lost page of its own** (`pages/404.html`): "Lost?" opens it, and so does every wrong address under `/resume/`. For those GitHub Pages wants a copy at the top, `404.html`; make it again with `node scripts/check-lost.mjs --write` after a change. The same script asks for wrong addresses and looks at what comes
- **One file for the sixteen homes** (`data/homes.json`): after a change, `node scripts/build-homes.mjs` writes the homepage's reel, `dossier.txt` and `llms.txt`; `--check` only looks
- **Sacred Technology Focus**: Unique perspective on blockchain and spiritual innovation

### What the site remembers in your browser
- That you turned the spark off (`resume.spark.off`), until you turn it on again
- That you disconnected your wallet (`resume.wallet.disconnectRequested`)
- That you just followed a link to another page here (`resume.spark.left`), until that page opens; it is gone when the tab closes
- That power-user mode is on, and how far along it is (`resume.power`); gone when it ends or the tab closes, and the mode also ends after half an hour away

## Technical Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Grid and Flexbox
- **Fonts**: Inter font family for modern, clean typography
- **Icons**: Font Awesome for consistent iconography
- **Interactions**: Vanilla JavaScript for modals and form handling

## Projects Highlighted

### Ethereal Offering
Co-founded spiritual Web3 ecosystem integrating:
- Gratitude-based token systems
- Soulbound identity protocols
- LLM-powered ritual intelligence (Oracle of Fruit)
- Zero-knowledge privacy systems

### Anonymous ZK + MPC Voting Platform
Privacy-preserving governance built on Aleo with:
- Zero-knowledge ballot casting
- MPC fail-safe recovery
- DAO-triggered key rotation

### DEX Arbitrage Scanner & Treasury Agent
Looks for one token at two prices on two exchanges:
- The aim: profitable trades after every cost, and a treasury that grows by compounding
- Today: it watches live prices, works out what a trade would have left, and writes it down
- Not yet: it has made no trade on a live market, and the treasury agent is a design

### Mycelium Agent — Oracle of Fruit
LLM-powered ritual intelligence system providing:
- Offering indexing and analysis
- Spiritual practice guidance
- Community wisdom synthesis

## Professional Background

### Current Roles
- **Co-Founder** - Ethereal Offering (2024-Present)
- **Ordained Minister** - Serving with Psanctuary, ORG and Entheo Community (2020-Present)
- **Freelance Audio Engineer** - CSW Productions (2008-Present)

### Previous Experience
- **Lead CNC Lathe Programmer** - Jones Manufacturing (2022-March 2026)
- **CNC Machinist & CAM Programmer** - TAIT Towers (2019-2022)
- **Lead Lathe Programmer** - Billet Industries (2006-2019). As a department lead, years of 5S, Six Sigma and lean manufacturing beside a continuous-improvement engineer

### Technical Expertise
- **Blockchain**: Aleo Leo, Solidity, MPC systems, DAO governance
- **Manufacturing**: Mazatrol, Mastercam, FeatureCAM, G-code programming
- **Audio**: FOH engineering, digital mixing, system design
- **Software**: JavaScript/TypeScript, React, Node.js, Python

## 🏡 Homes on GitHub

Sixteen homes. Where a home came with a site of its own, that site is theirs, and a door on GitHub was opened beside it. Elsewhere, a place on GitHub was set up as a gift. Courtney Rose and Eric Osborne have sites of their own; a friend built a home alongside each, unofficial and in progress, before they were asked. Neither has agreed to anything, and each is theirs, or gone, on a word. Vector Core Holdings is a development sandbox. Each home speaks for itself; the hope here is only to help people find one another. The words of the thirteen open ones follow [the profile README](https://github.com/drasticstatic).

### People, each with a front door of their own

| Person | Their own site | What stands beside it |
|---|---|---|
| Courtney Rose | [My Architect Era](https://myarchitectera.com/) | Building in progress, and unofficial: [a home on GitHub](https://github.com/Courtney-McClure) that a friend, Christopher (drasticstatic on GitHub), built before Courtney was asked. Courtney has not agreed to anything, and it is Courtney's, or gone, on a word. |
| Eric Osborne | [ericsosborne.com](https://ericsosborne.com/) | Building in progress, and unofficial: [a home on GitHub](https://github.com/Eric-Osborne) that a friend, Christopher (drasticstatic on GitHub), built before Eric was asked. Eric has not agreed to anything, and it is Eric's, or gone, on a word. |
| Douglas P Nelson (not one of the sixteen) | [dpnelson.com](https://www.dpnelson.com/) | [An older rebuild](https://drasticstatic.github.io/dpnelson-public-preview/), from WordPress to Vite, made as a tribute to a friend. A preview, not Douglas's own site. |

### The thirteen open homes

| Home | In a line | How it came to be on GitHub | Their own site | AstroLog |
|---|---|---|---|---|
| [Entheo Community](https://entheocommunity.github.io/) | A nationwide fellowship of individuals for whom entheogens and nature immersion are part of a spiritual way of life. | Its own home is entheo.community. A door on GitHub was opened beside it, set up by a member. | [entheo.community](https://www.entheo.community/) | [AstroLog](https://entheocommunity.github.io/changelog-astro-public/changelog/) |
| [The Entheos Project](https://theentheosproject.github.io/) | A friend's project: “Keep the walls. Build the doors.” | Christopher is helping a friend set up this project's home on GitHub. Nothing here speaks for The Entheos Project. | [theentheosproject.com](https://theentheosproject.com) | [AstroLog](https://theentheosproject.github.io/changelog-astro-public/changelog/) |
| [Find Your Feathers](https://findyourfeathers.github.io/) | A place being kept for Heather. A foundation, and nothing more yet. | Set up as a gift. Heather decides what stays. | — | — |
| [The Holy Earth Foundation](https://theholyearthfoundation.github.io/) | “I am one Self, united with my Creator”: Plants & Miracles, bridging A Course in Miracles with plant medicine traditions. | Its own site is iamoneself.com. A door on GitHub was opened beside it. | [iamoneself.com](https://www.iamoneself.com) | [AstroLog](https://theholyearthfoundation.github.io/changelog-astro-public/changelog/) |
| [Market Athlete](https://marketathlete.github.io/) | The house of Erkan, who publishes as Market Athlete: a futures trader who streams live, a trading coach, and someone who trains. *Trading carries risk of loss.* | A house on GitHub, set up as a gift. Erkan decides what stays. | — | [AstroLog](https://marketathlete.github.io/changelog-astro-public/changelog/) |
| [ORG](https://octagon-religious-research-group-org.github.io/) | Where science and spirituality meet: nine doors into orgspirituality.org, ORG's changelog, library and ledger, a map of everything, ways to give, and X.A.N.D.E.R. | Its own site is orgspirituality.org. A door on GitHub was opened beside it. | [orgspirituality.org](https://orgspirituality.org/) | [AstroLog](https://octagon-religious-research-group-org.github.io/changelog-astro-public/changelog/) |
| [PIR® — Psychedelics In Recovery™](https://psychedelicsinrecovery.github.io/) | Where PIR works in the open: websites, A.L.E.X. and the helpdesks, the changelog and library, brand assets, and how to lend a hand. | Its own site is psychedelicsinrecovery.org. A door on GitHub was opened beside it. | [psychedelicsinrecovery.org](https://www.psychedelicsinrecovery.org) | [AstroLog](https://psychedelicsinrecovery.github.io/changelog-astro-public/changelog/) |
| [Psanctuary](https://psanctuary.github.io/) | The playful, decentralized side on GitHub: how a decentralized church can work, a public changelog, a library, a map, a way to give, and a pledge of support. | The church's own site is psanctuary.org. This is the playful one of its two doors on GitHub. | [psanctuary.org](https://www.psanctuary.org) | [AstroLog](https://psanctuary.github.io/changelog-astro-public/changelog/) |
| [Psanctuary Church](https://psanctuarychurch.github.io/) | The official home on GitHub: an entry portal, a public changelog, a library of how things are built, a map, and a way to give. | The church's own site is psanctuary.org. A door on GitHub was opened beside it. | [psanctuary.org](https://www.psanctuary.org) | [AstroLog](https://psanctuarychurch.github.io/changelog-astro-public/changelog/) |
| [Rhebekah Star](https://rhebekahstar.github.io/) | A place being kept for Rhebe. A ride is on its way. | Set up as a gift. Rhebe decides what stays. | — | [AstroLog](https://rhebekahstar.github.io/changelog-astro-public/changelog/) |
| [Taylor'd Wraps](https://taylordwraps.github.io/) | The shop in one line, a check-in for the crew, the reading room and procedures, and a van to paint for fun. | The shop's own site is taylordwraps.com. A door on GitHub was opened beside it. | [taylordwraps.com](https://taylordwraps.com) | [AstroLog](https://taylordwraps.github.io/changelog-astro-public/changelog/) |
| [TMade Alex](https://tmadealex.github.io/) | Futures trader, streamer and host of TMade. *Trading carries risk of loss.* | Alex's own site is alexandersaladrigas.com. A home on GitHub was set up beside it as a gift, and Alex decides what stays. | [alexandersaladrigas.com](https://www.alexandersaladrigas.com/) | [AstroLog](https://tmadealex.github.io/changelog-astro-public/changelog/) |
| [Wilson's Lawn Maintenance](https://wilsonslawnmaintenance.github.io/) | How to reach the business, a check-in for the crew, and what your lawn needs this month. | A front door on GitHub, set up as a gift. The owner decides what is said. | — | [AstroLog](https://wilsonslawnmaintenance.github.io/changelog-astro-public/changelog/) |

### Development sandbox

**Vector Core Holdings**, building in progress. It has no public repositories; one demo site is public: [Spotlight Local](https://spotlight-local.xyz/). The door is the company's to open or to refuse.

The same list, with the builds, is on the [portfolio page](https://drasticstatic.github.io/resume/pages/portfolio.html).

---

## 🌟 Mission Statement

**My mission is to build systems — spiritual, technological, and communal — that honor human dignity, protect personal sovereignty, and nurture pathways of healing and awakening. I combine precision engineering with zero-knowledge privacy, decentralized governance, and ministerial presence to create tools that empower individuals, strengthen communities, and reflect the sacred interconnectedness of all life.**

---

## 🌱 Personal Manifesto

Technology, like music and mycelium, can become a vessel for the sacred. Systems can be designed to honor the dignity of the human soul — rooted in privacy, gratitude, humility, and compassion.

**Precision matters.** The same care once required to machine aerospace-grade components now shapes decentralized architectures, cryptographic systems, and ritual intelligence — where every detail carries intention and consequence.

**Harmony reveals truth.** Just as every note finds its place in a larger composition, every individual carries a unique frequency that contributes to the symphony of creation — a symphony conducted not by control, but by love.

**The mycelial model offers a blueprint for healthy systems.** Interdependence without domination. Resilience without centralization. Growth through mutual nourishment.

**Psychedelic insight serves as a doorway, not a destination.** Transformation becomes enduring only when integrated through Christ, embodied through service, and expressed through daily gratitude.

**Creation carries hidden intelligence.** The same patterns appear in metal shavings, musical overtones, zero-knowledge circuits, and fungal networks — all pointing toward a unifying Logos that holds everything together.

*This work exists to build technology that brings people home — to themselves, to one another, and to the Source from which all coherence flows.*

---

## 🧭 Philosophy & Approach

This portfolio reflects a unique integration of:

1. **Precision Engineering**: Applying manufacturing discipline to code and systems
2. **Sacred Technology**: Building technology that honors human dignity and spiritual growth
3. **Mycelial Intelligence**: Using fungal network models for decentralized governance
4. **Ritual Technology**: Creating systems that support spiritual practice and community healing

---

## 📬 Contact & Collaboration

Christopher is available for:
- Zero-knowledge system architecture consulting
- Precision manufacturing and CNC programming projects
- Sacred technology development and spiritual innovation
- Audio engineering and live sound production
- Speaking engagements on technology and spirituality

**Contact Information:**
| Platform | Link |
|----------|------|
| 📧 Email | [drasticstatic@gmail.com](mailto:drasticstatic@gmail.com) |
| 📅 Book a time | [calendly.com/drasticstatic](https://calendly.com/drasticstatic) |
| 💼 LinkedIn | [christopherwilsonmrt](https://www.linkedin.com/in/christopherwilsonmrt/) |
| 🐙 GitHub | [drasticstatic](https://github.com/drasticstatic) |
| 🌐 Gravatar | [christopherdrasticstatic](https://gravatar.com/christopherdrasticstatic) |
| 🧩 Claude | [the pages he has made public](https://claude.ai/u/drasticstatic) |
| 📍 Location | York, Pennsylvania, USA |

---

## 🛠️ Development Notes

The site is built with semantic HTML, accessible design principles, and progressive enhancement. The modal system provides rich content exploration while maintaining fast page loads. All forms include proper validation and user feedback.

The design balances professional presentation with the unique spiritual and technological perspective that defines Christopher's work at the intersection of precision engineering and sacred innovation.

### Technical Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Grid and Flexbox
- **Fonts**: Inter font family for modern, clean typography
- **Icons**: Font Awesome for consistent iconography
- **Effects**: Custom psychedelic visual effects (liquid waves, northern lights, mycelial networks)

---

## 📜 License

[MIT License](LICENSE) — free to reuse.

---

<p align="center">
  <em>"Engineering the sacred: Where prayer and devotion manifest as code."</em>
</p>

<p align="center">
  <strong>Minister-Technologist • Machinist-Mystic • Builder of Sacred-Decentralized Systems</strong>
</p>

## <img src="assets/icons/git-pull-request.svg" width="24" height="24" alt=""> Suggest a change

Noticed something? Open an [issue](../../issues) or a pull request against `main`; Christopher reads them and a person with the role merges. Not on GitHub? Reach Christopher through [his contact page](https://drasticstatic.github.io/resume/pages/contact.html).

<sub>The front door follows the living [README standard](https://github.com/drasticstatic/my-template/blob/main/README-STANDARD.md). Copy it, improve it.</sub>
