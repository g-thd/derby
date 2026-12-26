#!/bin/bash
set -e
cd /home/claude/web
node mkindex.mjs
npx esbuild src/host.js src/phone.js src/host.css src/phone.css --bundle --minify --target=es2021 --outdir=site --log-level=warning --external:*.webp
