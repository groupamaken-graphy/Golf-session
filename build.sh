#!/bin/sh
set -eu
rm -rf dist
mkdir -p dist
cp src/index.html src/style.css src/script.js src/gallery.json dist/
cp public/manus-routes.json dist/manus-routes.json
cp public/golf-session-mark.svg dist/golf-session-mark.svg
if [ -d src/images ]; then
  cp -R src/images dist/images
fi
