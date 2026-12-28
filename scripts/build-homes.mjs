// Writes the sixteen homes from data/homes.json into the places that show them: the reel on the homepage, dossier.txt
// and llms.txt. The pages stay plain HTML, so the reel's words are there without JavaScript.
//   node scripts/build-homes.mjs          write
//   node scripts/build-homes.mjs --check  write nothing; exit 1 if a file is behind the data, or names a missing file
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const { homes, beside } = JSON.parse(read('data/homes.json'));
const check = process.argv.includes('--check');
const esc = (s) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;');
const problems = [];

const word = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];
const drawn = homes.filter((h) => h.banner).length;
const gaps = homes.length - drawn;
[...homes, ...beside].forEach((h) => [h.banner, h.mark, h.photo?.file].filter(Boolean).forEach((f) => existsSync(join(root, f)) || problems.push(`${h.name}: ${f} is not there`)));

// A home without a banner or a mark yet: a door, kept closed.
const door = (cls) => `<svg class="${cls}" viewBox="0 0 120 63" aria-hidden="true" focusable="false"><path class="next-ground" d="M8 55.5H112"/><path class="next-frame" d="M46 55.5V11h28v44.5"/><g class="kept-leaf"><path d="M47 55V12h26v43z"/><circle cx="68.5" cy="35" r="1.3"/></g></svg>`;
const doorMark = '<svg class="reel-mark-door" viewBox="42 7 36 52" width="28" height="28" aria-hidden="true" focusable="false"><path class="next-frame" d="M46 55.5V11h28v44.5"/><g class="kept-leaf"><path d="M47 55V12h26v43z"/><circle cx="68.5" cy="35" r="1.3"/></g></svg>';

const slides = homes.map((h) => `                    <li class="reel-slide"${h.banner ? ` data-banner="./${h.banner}"` : ''}${h.status === 'open' ? ' data-open="true"' : ''} data-org="${h.org}" data-name="${esc(h.name)}">
                        <div class="reel-stage">${h.banner ? `<noscript><img src="./${h.banner}" loading="lazy" alt=""></noscript>` : door('reel-door')}</div>
                        <p class="reel-caption"><strong>${esc(h.name)}</strong> ${esc(h.caption)}</p>
                    </li>`).join('\n');
const marks = homes.map((h, i) => `                    <li><button type="button" class="reel-mark" data-to="${i}" aria-label="${h.banner ? 'Show the banner of ' : 'Show '}${esc(h.name)}${h.banner ? '' : `, ${h.status}`}" title="${esc(h.name)}">${h.mark ? `<img src="./${h.mark}" width="28" height="28" loading="lazy" alt="">` : doorMark}</button></li>`).join('\n');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const note = gaps
    ? `${cap(word[homes.length])} homes, A to Z. ${cap(word[drawn])} have a banner of their own; ${word[gaps]} ${gaps === 1 ? 'is' : 'are'} still to come. Swipe, or pick a mark.`
    : `${cap(word[homes.length])} homes, A to Z, each with a banner of its own. Swipe, or pick a mark.`;

// people first, then the open homes, then the sandbox
const GROUPS = [
    ['people', 'People, each with a site of their own', 'Their own sites come first. What stands on GitHub is set beside them by a friend.'],
    ['open', 'The open homes', ''],
    ['sandbox', 'Development sandbox', ''],
];
const plain = GROUPS.map(([key, title, line]) => `[ ${title} ]\n${line ? line + '\n' : ''}\n` + [...homes, ...beside].filter((h) => h.group === key).map((h) => [
    h.name + (h.group === 'open' ? '' : ` (${h.status}${beside.includes(h) ? '; shown with the homes, not one of the sixteen' : ''})`),
    h.ownSite && h.group === 'people' && `  Their own site: ${h.ownSite}`,
    `  ${h.did}`,
    h.door && `  Door on GitHub: ${h.door}`,
    h.ownSite && h.group !== 'people' && `  Their own site: ${h.ownSite}`,
    h.preview && `  The rebuild: ${h.preview}`,
    ...(h.demos || []).map((x) => `  Demo site: ${x.name}, ${x.url}`),
    h.org && `  Organisation: https://github.com/${h.org}`,
].filter(Boolean).join('\n')).join('\n\n')).join('\n\n');
const links = GROUPS.map(([key, title]) => `### ${title}\n\n` + [...homes, ...beside].filter((h) => h.group === key)
    .map((h) => `- [${h.name}](${h.door || (key === 'people' && h.ownSite) || `https://github.com/${h.org}`}): ${h.did}`
        + (key === 'people' && h.org ? ` [On GitHub](https://github.com/${h.org}).` : '') + (h.preview ? ` [The rebuild](${h.preview}).` : '')
        + (h.demos || []).map((x) => ` Demo site: [${x.name}](${x.url}).`).join('')).join('\n')).join('\n\n');

function between(file, start, end, body) {
    const text = read(file);
    const a = text.indexOf(start);
    const b = text.indexOf(end, a + start.length);
    if (a < 0 || b < 0) { problems.push(`${file}: "${start.trim()}" or "${end.trim()}" is missing`); return; }
    const next = text.slice(0, a + start.length) + body + text.slice(b);
    if (next === text) return;
    if (check) problems.push(`${file} is behind data/homes.json (${start.trim()})`);
    else { writeFileSync(join(root, file), next); console.log(`wrote ${file}`); }
}

between('index.html', '<p class="reel-note">', '</p>', note);
between('index.html', '<!-- homes:slides (scripts/build-homes.mjs) -->\n', '                    <!-- homes:slides end -->', slides + '\n');
between('index.html', '<!-- homes:marks (scripts/build-homes.mjs) -->\n', '                    <!-- homes:marks end -->', marks + '\n');
between('index.html', '<span class="reel-count" aria-live="polite">', '</span>', `1 of ${homes.length}`);
between('dossier.txt', 'THE SIXTEEN HOMES ON GITHUB\n---------------------------\n', '\n\nTHE RESUME ITSELF\n', '\n' + plain);
between('llms.txt', '## The sixteen homes on GitHub\n\n', '\n\n## How to reach him\n', links);

homes.filter((h) => h.photo).forEach((h) => { if (!read('index.html').includes(h.photo.file)) problems.push(`${h.name}: the homepage does not show ${h.photo.file}`); });
homes.filter((h) => !h.banner || !h.mark).forEach((h) => console.log(`gap: ${h.name}: ${[!h.banner && 'banner', !h.mark && 'mark'].filter(Boolean).join(' and ')} still to come`));
homes.filter((h) => h.waiting).forEach((h) => console.log(`waiting: ${h.name}: ${h.waiting}`));
problems.forEach((p) => console.error('problem: ' + p));
process.exit(problems.length ? 1 : 0);
