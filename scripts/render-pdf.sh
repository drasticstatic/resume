#!/bin/sh
# render-pdf.sh [--landscape] FILE.md...: a Labs page becomes FILE.pdf beside it, in drasticstatic's tone (maroon on navy,
# my-template/proposals-template/TONES.md), with the drasticstatic favicon small in every page's footer as a signature
# (Christopher, Dec 4, 2026: "all of our drasticstaticLabs TONES documents shall have the drasticstatic favicon
# subtly in the footer of each page"). md-to-pdf 5.2.5 (the local copy, else npx md-to-pdf@5), Letter. Footer: favicon and "drasticstatic Labs · <repository>" left (the owner first, the repository read from its origin address: Dec 6, 2026), page N of M centre, print time in ET right (Dec 5, 2026). One file at a
# time, at low priority. Written by Alfred (Claude Code), Dec 4, 2026.
set -eu
# ---- the fleet's render basics (the same block in every render script; keep them in step) -----------------------
# 1. md-to-pdf: the pinned local copy when present (~/.local/share/md-to-pdf, 5.2.5), else npx. npx asks the npm registry on every
#    run, and when the network stalls it waits at 0% CPU (fetch-timeout 300 s, two retries); the local copy never asks.
# 2. The footer, one for every page: left the owner's main favicon and "<owner> · <repository>", centre "page N of M", right the
#    time printed, in ET. scripts/pdf-footer.sh writes it: the same file in every printing repository, and a pdf.yml that prints
#    asks it too. The convention is in my-template/proposals-template/TONES.md, "The footer on every printed page".
#    The same script, asked --watermark, prints the CSS for the watermark under every page, or nothing where the page's own
#    repository keeps no assets/<owner>-watermark.svg ("The watermark on every printed page", same file).
# 3. --force-prefers-reduced-motion: the animated SVG banners print finished, not at frame 0 (a half-drawn banner, Dec 5, 2026).
# 4. One render gets 150 seconds; a stalled one is stopped and run once more.
# 5. Standard input is closed (</dev/null). md-to-pdf waits for its input to end whenever that is not a terminal, so a render
#    started by a helper or a script sat at 0% CPU until the 150 seconds ran out: the stall seen since Dec 4. Found Dec 7, 2026.
if [ -z "${MD2PDF:-}" ]; then
  if [ -x "$HOME/.local/share/md-to-pdf/node_modules/.bin/md-to-pdf" ]; then MD2PDF="$HOME/.local/share/md-to-pdf/node_modules/.bin/md-to-pdf"
  else MD2PDF="npx -y md-to-pdf@5"; fi
fi
LAUNCH_OPTIONS='{"args":["--no-sandbox","--force-prefers-reduced-motion"]}'
FOOTER_SH="$(cd "$(dirname "$0")" && pwd)/pdf-footer.sh"
footer_pdf_options () { # $1 paper format, $2 top/bottom margin, $3 side margin (CSS lengths): prints the --pdf-options JSON
  TONE_DEEP="${TONE_DEEP:-}" sh "$FOOTER_SH" "$@"
}
watermark_css () { sh "$FOOTER_SH" --watermark; } # goes at the end of --css, with no space before it
run_md2pdf () { # md-to-pdf's own arguments; stops a render that sits idle for 150 s and runs it once more
  perl -e 'alarm 150; exec @ARGV' $MD2PDF "$@" </dev/null || { echo "render stalled or failed; trying once more" >&2; perl -e 'alarm 150; exec @ARGV' $MD2PDF "$@" </dev/null; }
}
# ---- end of the fleet's render basics ---------------------------------------------------------------------------
HERE="$(cd "$(dirname "$0")/.." && pwd)"
# A page in a lab that keeps no copy of the favicon still carries it: this repository's copy (LABS_FAVICON names another).
FOOT_ICON="${LABS_FAVICON:-$HERE/assets/drasticstatic-favicon.svg}"; export FOOT_ICON
CSS="body{font-family:Helvetica,Arial,sans-serif;color:#1a1a2e;font-size:11px;line-height:1.5} h1{color:#800020;border-bottom:2px solid #800020;padding-bottom:4px} h2{color:#5c1a2b;margin-top:22px} a{color:#0f3460} table{border-collapse:collapse;width:100%;font-size:10px} th{background:#fbeef1;color:#5c1a2b;text-align:left} th,td{border:1px solid #e6d3d8;padding:4px 6px} td{font-variant-numeric:tabular-nums} blockquote{border-left:3px solid #0f3460;margin:0;padding:2px 12px;color:#333} code{font-size:9px !important;background:#f6f1f2;padding:0 3px;border-radius:3px}"
# --landscape, as the first word: wide tables (the income ledger) print on Letter turned sideways.
LANDSCAPE=""; if [ "${1:-}" = "--landscape" ]; then LANDSCAPE=1; shift; fi
for f in "$@"; do
  OPTS="$(cd "$(dirname "$f")" && footer_pdf_options Letter 0.6in 0.6in)"
  WATERMARK="$(cd "$(dirname "$f")" && watermark_css)"
  if [ -n "$LANDSCAPE" ]; then OPTS="$(printf '%s' "$OPTS" | python3 -I -c 'import json, sys; o = json.load(sys.stdin); o["landscape"] = True; print(json.dumps(o))')"; fi
  (cd "$(dirname "$f")" && nice -n 10 perl -e 'alarm 150; exec @ARGV' $MD2PDF "$(basename "$f")" --basedir "$HERE" --css "$CSS$WATERMARK" --launch-options "$LAUNCH_OPTIONS" --pdf-options "$OPTS" </dev/null >/dev/null) || \
  (cd "$(dirname "$f")" && echo "render stalled or failed; trying once more" >&2 && nice -n 10 perl -e 'alarm 150; exec @ARGV' $MD2PDF "$(basename "$f")" --basedir "$HERE" --css "$CSS$WATERMARK" --launch-options "$LAUNCH_OPTIONS" --pdf-options "$OPTS" </dev/null >/dev/null)
  echo "${f%.md}.pdf"
done
