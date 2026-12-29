# Changelog

Notable changes to this site, most recent first. For older planning/status docs from this
project's original VSCode-extension-assisted build (Dec 2025), see [`archive/`](archive/). For
the fuller story of how this project moved from that VSCode workflow into Augment Intent's
workspace/spec framework, and how the two parallel git worktrees (`dappu/resume` live clone and
this Intent workspace clone) were reconciled back into one, see the summary at the bottom of this
file.

## 2026-12-29

- **A Lost page of this site's own, everywhere it was meant to be.** "Lost?" in the corner, the menu and the footer opens
  `pages/404.html` again; since the night of December 27 it had led to the teaching page at drasticstatic.github.io, which stays that
  site's own (About still points to it, where the name is told). And a wrong address under `/resume/` now lands on the same
  page, where GitHub's plain one stood: GitHub Pages looks for `404.html` only at the top of a site, and there had never been
  one here. The page has the word for phones, and in a narrow window its title no longer hides under the header.
- `404.html` is made from `pages/404.html`: edit that one, then `node scripts/check-lost.mjs --write`. The same script asks
  for wrong addresses the way GitHub Pages would answer them.
- **People, on the portfolio page too:** Erkan, Rhebe and TMade Alex stand beside Courtney Rose, Eric Osborne and
  Douglas P Nelson, in two rows of three. TMade Alex's home is called unofficial everywhere on that page.
- **No panel blurs what moves behind it any more.** On the iMac's window size the homepage drew about 41 frames a second with
  that blur and 60 without. The panels have a nearly solid ground instead. It is one commit, so one revert brings the blur back.
- The links to the glossary inside the glossary windows work on every page, not only on the homepage.

## 2026-12-28

- **The light version says so.** When a page goes light, because of the device or because frames came slowly, one small
  notice at the foot of the window says which, and offers the moving version there as well as in the footer. Once a visit;
  it waits until it covers none of the page's first words. After slow frames the button loads the page again, because the
  decorations had been taken away and the old button brought back only part of them. The guard itself is unchanged.
- **A word for phones** above the homepage's title: "The fuller experience is on a computer".
- **People, in rows of three,** after the open homes: Courtney Rose, Douglas P Nelson, Eric Osborne, Erkan, Rhebe and TMade
  Alex. The last three stay among the thirteen homes too. Courtney Rose's photograph was missing in Safari, where its box
  had no height; it has one now.
- **When power-user mode has passed by itself,** one line points to ORG's power-user mode and quiet room.
- **The DEX arbitrage scanner:** the aim stands beside what it does today and what it has not done.
- `scripts/check-light.mjs` checks the notice, the word for phones, the line at the end and the row's pictures.

## 2026-12-24

- **A light version for phones.** The page crashed on a phone. Everything that only decorates now waits until the page is idle,
  and stays away on small touch screens, with reduced motion or data-saver, and on small memories. The footer offers the
  moving version. On a computer the page looks as before, steps back by itself if frames stay slow, and no longer leaves a
  new thread behind with every scroll.
- The two Web3Auth bundles are fetched when their window opens, not on every page. Lucide is no longer fetched at all: no
  icon on the site used it.
- **Every window closes with its X.** The X lay under the text, so no click reached it. It is above the text now and stays in
  reach while a long window scrolls. Escape and a click outside close too. `scripts/check-modals.mjs` opens every window
  and closes it each way.
- **Two résumé buttons** on About, and on the résumé's own page: the current one, and the legacy one of 2025. The Markdown is
  offered as the version for agents.
- **Hackathons, said as they were.** Two projects were thought through on paper; neither was finished or entered. The résumé
  no longer lists them, the portfolio's card is "Multi-Chain Architecture, on Paper", and the homepage no longer says
  "multi-chain deployment". The legacy PDF is unchanged and carries a note beside its button.
- **Futures trading** on the résumé, its banner, About, the homepage, the portfolio, `dossier.txt` and `llms.txt`, from public
  pages only. The DEX arbitrage scanner is described as what it is, a study that watches and records.
- **Where the name comes from**: the short story stays on the page; the longer tellings open in windows.
- **"Lost?"** goes to the teaching page at drasticstatic.github.io, and the way back there leads to the page you left.
- **Power-user mode** takes about three minutes now instead of five: a short quiet wait, a quick rise, a higher height, and the
  same long way down.
- **Power-user mode is an arc of five minutes now.** It comes on so slowly that its start is hard to name; the page begins to
  breathe, its colours drift, the figure folds into a mandala, everything sways at the height, and then it subsides by
  itself back to the plain page. Escape, the spark or the button still leave at once. What you point at comes to rest.
  Under reduced motion it stays one still figure. `scripts/check-power-arc.mjs` measures the whole arc: brightness,
  contrast, the ways out.
- Beside the button on About: "This mode honours the visionary side of my path, and the gratitude I carry for it."
- **People, each with a front door of their own**, on the homepage and the portfolio: Courtney Rose and Eric Osborne with
  a photograph from their own sites, credited and linked, inside the drawing made for each home; and Douglas P Nelson,
  whose rebuild moved here from the web builds. Their own sites come first. Each says plainly what is unofficial.
- "Being set up" is "building in progress" everywhere. Vector Core Holdings stands apart as a development sandbox, with
  one public demo site. `data/homes.json`, `dossier.txt`, `llms.txt` and the page for agents follow the same groups.
- The menu no longer runs off the right edge in windows 769 to 1100 px wide. Menu words, "Lost?", "Donate" and the violet
  buttons are easier to read. The drifting threads pass behind the photographs, not across them.
- About, **Where the name comes from**: deeper, in Christopher's own words, centred, with the large spark over it. The spark
  reaches for the pointer, a finger or the arrow keys, jumps on a click, Enter or Space, calms when it is left alone and
  then stops. Under it, **How the desk sees him**, written by Alfred and marked as such.
- **Power-user mode**: the whole site over a slowly breathing sound figure. The way in is the spark in the header, or the
  button on About. Escape, the spark, or "Back to the plain site" leaves it. It never starts by itself, lasts for the
  browser session only, cannot flash (its light has a ceiling), and is a still figure under reduced motion.
- **The homes in motion** shows all sixteen homes, written from one file, `data/homes.json`, by `scripts/build-homes.mjs`.
  Courtney Rose's and Eric Osborne's show the draft banners made for them; Vector Core Holdings shows a closed door.
- **For your agent**: a page, a plain-text `dossier.txt`, `llms.txt`, and structured data (JSON-LD) on the homepage and About.
- Jones Manufacturing closes in March 2026. Billet Industries names the department-lead years of 5S, Six Sigma and lean
  manufacturing. The Ordained Minister entry names Psanctuary, ORG and Entheo Community.
- Vector Core Holdings now reads "being set up; not open yet", as the other two do.
- **The spark.** One small ball of static electricity on every page, an original drawing. It rests in the header by the
  name; when a heading comes into reading distance it runs there along a thread down the margin and settles with a small
  discharge. After a link to another page it sets out from that page's place in the menu. Under reduced motion it is
  drawn once and stays put. "Turn the spark off" in the footer is remembered in the browser.
- About: **Where the name comes from**, in Christopher's own words, with how to say drasticstatic.
- **Ways to give**: a page (`give.html`), and a small window with the same list from the footer of every page. Only ways
  this site already published. The footer's "Donate" button is now "Ways to give"; the Donate button at the top left
  still opens the wallet window.
- **Book a time** (Calendly) on the contact page, in the "Start a Conversation" window, the footer and the README.
- His **Claude profile**, with the pages he has made public, in the footer of every page, on the contact page, in the "Start a
  Conversation" window and in the README.
- The years: Billet Industries 2006 to 2019 and TAIT Towers 2019 to 2022, as in `Resume.pdf`. They read 2006 to 2016 and
  2016 to 2022 on the About page (timeline and chart) and in the README.
- Courtney Rose's and Eric Osborne's cards now say that a home is being set up for each by a friend, before they were
  asked, and that it is theirs to change, take over or close.
- The README lists what the site remembers in a browser.

## 2026-12-23

- Homepage: **The homes in motion**. The thirteen open homes' own banners, one at a time: each is loaded when it is reached,
  plays while it is in view and pauses when it is not, with "Play it again" and "Pause". With reduced motion asked for,
  they hold still. Where each file came from is in `assets/homes/PROVENANCE.md`.
- The timelines on the homepage and the About page are rebuilt in one stylesheet, `css/timeline.css`. On a phone the
  cards used to run off the side and the words sat on top of each other. Cards now open by keyboard and without JavaScript.
- More in them, from what this site already says: certifications, first builds, essays, and how many homes were listed when.
  The About page gains "The years, side by side", and entries for the AI software factory and Homes on GitHub.
- Sixteen homes, on the homepage, the portfolio and the README. Courtney Rose, Eric Osborne and Vector Core Holdings are
  doors set aside on GitHub: nothing is in them yet, and they are theirs to open or to refuse.
- The Ordained Minister card on the homepage is no longer tied to one community.
- Homepage: every one of the thirteen homes now has a full picture. Psanctuary Church's was an October share card; it is
  now a still of the front page as it is today. The Entheos Project, Find Your Feathers, Rhebekah Star, Taylor'd Wraps
  and Wilson's Lawn Maintenance showed only a small mark; each now shows its front page. Where each still came from, and
  the day, is in `assets/homes/PROVENANCE.md`.
- The pictures move a little, by CSS alone: a front page slides slowly down while its card is hovered or focused, a
  share card leans in, and cards settle into place as they are reached. With reduced motion asked for, they hold still.
- A last card after the thirteen, on the homepage and the portfolio: **Want to be the next home?** It opens a pop-up
  that says what a home on GitHub is here, and how to start one.
- **AstroLog** links for every home whose changelog is live, twelve of thirteen, on the homepage, the portfolio and the
  README. Find Your Feathers has none yet.
- The Entheos Project's door on GitHub is open, so its card on the homepage, the portfolio and the README now links
  the door and the organisation beside the project's own site, like the other twelve. Its words are unchanged.
- Homepage, portfolio and README: **Homes on GitHub** replaces "Organizations I steward". All thirteen homes, with the
  names, order and words of the profile README; Entheo Community and The Entheos Project are new here.
- Each home now says how it came to be on GitHub. Where a home came with a site of its own, that site is linked as
  theirs, and what was opened is the GitHub door beside it. Elsewhere, a place was set up as a gift.
- Web Builds and their pop-ups: the previews for ORG, I Am One Self, Find Your Feathers, Rhebekah Star and Taylor'd
  Wraps are called previews, beside each home's own site where it has one. The I Am One Self pop-up used to send
  "Visit Live Site" to the foundation's own site; it now opens the preview and names their site as theirs.
- The trading homes carry "trading carries risk of loss".
- Each home's mark is in `assets/homes/`, with where it came from in `PROVENANCE.md`.

## 2026-12-05

- Portfolio: a third row of **Web Builds** (the Taylor'd Wraps showcase, the ORG rebuild, Psychedelic Policy
  Reform, FortunaVision, Alexandrina, the Market Athlete and TMade Alex homes, the RhebekahStar preview),
  each live link checked to answer 200. David Amaringo's card now links its live home, david.iamoneself.com.
- Portfolio: new sections, **Organizations I Steward on GitHub** (eleven, each with its public site) and
  **drasticstatic Labs** (the labs and the gift homes).
- README: the same organizations as a table.

## 2026-10-26

- Added an **AI Software Factory & SDLC Design** card (2025 to present) to Experience: the multi-agent
  fleet working from one shared `AGENTS.md` across five GitHub organizations, CI/CD lanes with
  rehearsal sites and one-click promotes, Dependabot updates tested and merged one at a time with a
  live-site check, cross-system context (code maps, written handoffs, proposals as PDFs), UX feedback
  loops (WCAG and axe at zero failures, five-language welcomes, frame-time budgets), and gentle web3
  onboarding (a practice wallet and practice gift).
- New **Software Factory & DevOps** skills group, plus **Yield Farming** and **Gentle Web3 Onboarding**
  under Web3 & Blockchain. Each opens a glossary note; the full glossary page gains the same seven terms
  under a new "Software Factory" filter (each card has an `id`, so the modal's "View Full Glossary"
  link lands on it).
- Checked in headless Chromium at 1280px and 390px: the card expands, the notes open, no page errors.

## 2026-10-22

- Added an "Organizations I steward on GitHub" section to the homepage, between the works cards
  and Experience. It has one card each for Psychedelics In Recovery™ – PIR®, The Holy Earth
  Foundation, Octagon Religious-Research Group (ORG), Psanctuary Church, Psanctuary, and the
  Psychedelic Policy Reform initiative. Each card shows the org's own share image (its live
  `og:image`, lazy-loaded), a one-line description quoted from the org's public profile, and links
  to its portal, GitHub org and AstroLog changelog. A header link points to the shared arrival
  kit in `my-template`.
- The new cards deliberately skip the global `.card` class, because its breathing animation
  hue-rotates and would shift each org's brand colors. The cards sit in one column on phones, two
  from 640px and three from 1280px.
- Reserved a testimonials slot under the cards. It shows only a quiet "coming soon" line, and no
  quotes will be published without each collaborator's permission.

- The footer redesign (2026-08-30) accidentally stripped the Gravatar icon from the top navbar
  on every page too, not just the footer it was meant to replace — restored it after the GitHub
  icon.
- The conversation-starter modal's phrase carousel was fading its whole button/info area to
  `opacity: 0` and back on every phrase change, which could hide a button a visitor was reaching
  for. Now only the title/subtitle text retypes each cycle; the buttons/info area fades in once
  and stays put.
- Gave the conversation-starter modal's phrase carousel a `window.conversationCycler` object with
  explicit index/paused state, replacing the old one-shot recursive cycling function. This surfaced
  a latent bug: `contact.js` had its own dead, unreferenced `startConversation()` plus a duplicate
  `typeText()` that — loading after `modal.js` on `contact.html` — silently shadowed the real one,
  so removed both as dead code.
- Added manual controls to the conversation-starter modal's phrase carousel: a countdown-ring
  spinner sits between the typing title and subtitle, depleting over the 3.5s hold before the next
  title starts; a back/pause-play/forward button row sits below the subtitle. Both drive the same
  paused state and stay in sync (spinner dims+freezes, button icon swaps, whichever is clicked).
- Themed the title, spinner, subtitle, and transport buttons with the site's existing rainbow/hue
  psychedelic effects (`.rainbow-text` gradient shift, `rotate-hue` filter already used on the
  skills section) — staggered animation delays across the buttons so the hue ripples across the
  row instead of moving in lockstep.

## 2026-08-30

- Fixed the homepage's "Write to Me" button navigating to the top of the Contact page instead of
  the actual form — it shared a `scrollToForm()` with the Contact page's own modal, but had no
  `#contactForm` element on the homepage to scroll to, so it now appends the anchor to the
  redirect URL.
- Footer's "Connect" section (LinkedIn/GitHub/Gravatar icons) was a duplicate of the navbar's own
  social links, so replaced it site-wide with a single "Start a Conversation" button matching the
  donate/lost-page button style. The Gravatar link removed from the footer now lives inside the
  conversation-starter modal alongside email/phone/LinkedIn/GitHub.
- The conversation-starter modal's greeting/subtitle used to pick one random phrase pair and stop;
  it now shuffles and loops through the full suite while the modal stays open, so a one-time
  visitor sees the whole set instead of just whichever pair got picked.
- Restored the Contact page's original conversation-starter modal (it had been unintentionally
  replaced by the homepage's version during an earlier merge) while folding in any homepage-only
  content the original didn't have.
- Contact modal phone number updated site-wide to the current number.
- Fixed the donate modal not opening on the Glossary page — it was the only page missing the
  `<div id="modal">` container every other page has after its footer, so `modal.js` was silently
  no-op'ing on click.

## 2026-08-25

- Fixed a real CSS bug on the About page's Professional Journey timeline: even-position cards
  used `margin-left: calc(50% + 10px)` while odd-position cards reached their 30px gap from the
  meridian via width alone — the two math paths weren't mirrored, landing even-side nodes 20px
  short of center. Corrected so both sides sit exactly ~30px from the meridian.
- Homepage timeline markers were half-overlapping card content by design; pushed them fully into
  the gutter so they never sit on top of text.
- About page's Professional Journey reordered chronologically by start date, with a generalized
  "Full-Stack Blockchain Developer" role (Ethereal Offering called out as the MVP highlight rather
  than the sole scope), Jones Manufacturing given an end date, and a new Trader entry added.
- Portfolio page: every "Code" link that pointed at a private source repo now points at its public
  mirror instead (private repos aren't visitor-accessible); missing Details buttons and repo-code
  buttons added across several cards; the DappU coursework gallery's buttons moved into a
  right-hand column instead of wrapping under longer entries.
- Unified the two competing "Start a Conversation" modals into one, combining the homepage's
  structured contact info with the playful typing-effect reveal from the Contact page's version.
- Section spacing increased slightly for more breathing room between sections and restored side
  margins on wide viewports.
- Root-level legacy planning docs from the project's original build moved into `archive/`; stray
  `.bak`/`.bak2` files removed.

## 2026-08-24

- Expanded the portfolio page into a full categorized build-log: MVP Web3 Capstone, Major Roles,
  a two-row Web Builds section, Trading Infrastructure folded into Web Builds, and Ecosystem
  Tooling & Templates merged with Security Awareness into "Public Scaffolding & Hardened
  Utilities."
- Homepage hero rebuilt around a 5-role title (Sound Engineer/Musician, CNC Machinist/CAM
  Programmer, Full-Stack Web Developer/Blockchain Builder, Ordained Minister, Trader), each role
  in its own color.
- Root-caused and consolidated a timeline CSS bug where three separate stylesheets (`modal.css`,
  `psychedelic.css`, `navigation.css`) each defined conflicting `.timeline-item`/`.timeline-marker`
  rules for the same selectors — cards were visually overlapping the meridian line as a result.
- Cut the global `.section` rule's forced 850px min-height and 110px padding, the main source of
  excess vertical whitespace sitewide.
- Added a GitHub Sponsors button to the donate modal.

## 2026-08-23

- Expanded the portfolio page for the first time beyond its original 4 flagship project cards,
  adding categorized sections covering web3/blockchain work, full-stack web builds, trading
  infrastructure, and ecosystem tooling — web3 shown first throughout.
- Verified every new link resolves to a real public URL (public-preview mirrors, public repos, or
  live GitHub Pages) rather than a private, visitor-inaccessible source repo.

---

## Origin: VSCode → Intent transition and worktree reconciliation

This changelog starts here because it marks a real transition in how this project gets built.

The site's original build (through Dec 2025) happened in a VSCode-extension-assisted workflow —
Augment CLI ("Auggie") working directly against a single local clone. Planning docs, session logs,
and canonical-state snapshots from that era are archived rather than deleted:

- [`archive/`](archive/) — root-level legacy planning docs and session artifacts from the original
  VSCode-era build.
- [`AGENT-SYNC_PUBLIC/archive-legacy-planning-docs/`](AGENT-SYNC_PUBLIC/archive-legacy-planning-docs/)
  — a second archive fold-in, plus [`AGENT-SYNC_PUBLIC/created-by-augment-vscode-migration/`](AGENT-SYNC_PUBLIC/created-by-augment-vscode-migration/)
  for the VSCode-to-migration session record itself.

Starting around Aug 2026, work shifted into Augment Intent's workspace/spec framework, which
spins up its own isolated git clone per workspace rather than operating on the one canonical
checkout. That created two live worktrees for this same GitHub repo:

- `/Users/christopherwilson/dappu/resume` — the original clone, kept in sync with `origin/main`
  and treated as the live/deployed source of truth for GitHub Pages.
- `/Users/christopherwilson/intent/workspaces/specs-sync/resume` (this clone) — the Intent
  workspace's own checkout, branch `ground-repo-context`, used for the spec-driven coordination
  work described in [`specs/KAVANAH_INTENT_SPEC.md`](specs/KAVANAH_INTENT_SPEC.md).

The two diverged as real, independently-useful edits landed on each side. Reconciling them was a
deliberate, conflict-by-conflict merge (not a discard-one-side reset): the Intent clone's commits
were merged into a scratch branch on the live `dappu/resume` clone, the ~14 overlapping files were
resolved keeping both sides' improvements, the `AGENT-SYNC_PUBLIC/` coordination trail was
restructured and folded in alongside the archived docs, and the result was fast-forwarded into
`main` and pushed to `origin/main` — all after Christopher reviewed and approved each step. Both
worktrees were then synced back against `origin/main` so neither carries unique unpushed history.
`specs/KAVANAH_INTENT_SPEC.md` has the full session-by-session account of that process for anyone
who wants the detailed handoff rather than this summary.
