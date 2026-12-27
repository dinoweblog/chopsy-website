#!/bin/sh
# Builds public/index.html from src/*.html (kept in parts so each stays small).
#   sh build.sh
set -e
cd "$(dirname "$0")"
cat src/01-head-hero.html src/02-features.html src/03-rows.html src/04-gallery-footer.html > public/index.html
echo "built public/index.html ($(wc -c < public/index.html | tr -d ' ') bytes)"
