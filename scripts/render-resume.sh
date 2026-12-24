#!/bin/sh
# render-resume.sh: Christopher-Wilson-Resume.md becomes Christopher-Wilson-Resume.pdf beside it.
#   sh scripts/render-resume.sh
# It is the fleet's renderer (scripts/render-pdf.sh with scripts/pdf-footer.sh, both kept equal to drasticstaticLabs' and
# my-template's copies) plus one style sheet of the résumé's own: assets/resume-print.css. One render at a time.
# It never touches Resume.pdf, which is the older résumé. A new PDF is printed again after every change to the page.
set -eu
cd "$(dirname "$0")/.."
LOCAL="$HOME/.local/share/md-to-pdf/node_modules/.bin/md-to-pdf"
[ -x "$LOCAL" ] || LOCAL="npx -y md-to-pdf@5"
MD2PDF="${MD2PDF:-$LOCAL} --stylesheet assets/resume-print.css"; export MD2PDF
sh scripts/render-pdf.sh Christopher-Wilson-Resume.md
