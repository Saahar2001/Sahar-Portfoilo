# ESBUILD=path/to/esbuild bash src/snow/make.sh : writes index.html, snow/site.css and snow/js/main.js
set -e
cd "$(dirname "$0")/../.."
"$ESBUILD" src/snow/main.js --bundle --minify --format=esm --target=es2022 --log-level=warning --outfile=snow/js/main.js
node src/snow/build.mjs . . snow
