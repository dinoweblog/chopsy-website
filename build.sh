#!/bin/sh
# Builds the site:
#   public/index.html                  from src/0*.html (home page, kept in parts)
#   public/privacy/index.html          from src/legal/privacy.html
#   public/delete-account/index.html   from src/legal/delete-account.html
#   sh build.sh
set -e
cd "$(dirname "$0")"
cat src/01-head-hero.html src/02b-demo.html src/02-features.html src/02c-playground.html src/03-rows.html src/04-gallery-footer.html > public/index.html
echo "built public/index.html ($(wc -c < public/index.html | tr -d ' ') bytes)"
node build-legal.cjs
