#!/bin/sh
set -eu
rm -rf dist
mkdir -p dist
cp src/index.html src/style.css src/script.js src/gallery.json .
cp public/golf-session-mark.svg .
cp public/manus-routes.json ./manus-routes.json
cp public/sitemap.xml ./sitemap.xml
cp public/robots.txt ./robots.txt
cp src/index.html src/style.css src/script.js src/gallery.json dist/
cp public/manus-routes.json dist/manus-routes.json
cp public/golf-session-mark.svg dist/golf-session-mark.svg
cp public/sitemap.xml dist/sitemap.xml
cp public/robots.txt dist/robots.txt
if [ -d src/images ]; then
  cp -R src/images dist/images
  cp -R src/images images
fi
