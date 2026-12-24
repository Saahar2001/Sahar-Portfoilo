How this site is made

The two pages are written by scripts. Do not edit the index.html files by hand.

The main page (index.html)
A short film that moves with the scroll. Everything it needs is in snow/.
src/snow/ is what it is made from: build.mjs writes the page, main.js and film.js move it, gl.js and shaders.js draw it with the browser's own WebGL2, and site.css is its look. No library is used.
The words in English and Arabic live in js/content.js. The few sentences that belong only to the film, and the list of technologies, live in src/snow/words.mjs. The project pictures come from assets/.
snow/film/ holds the film's pictures, joined in one file for each reel: g and d for wide screens, gm and dm for phones. src/snow/pack.mjs joins them.
Build: ESBUILD=path/to/esbuild bash src/snow/make.sh
A visitor who asks for less motion, or whose browser has no WebGL2, sees the same content as a plain page.

The page for the data analysis and Odoo projects (data-odoo/index.html)
Build: node src/build-work.mjs
Its look is css/site.css and its motion is js/motion.js, with the libraries in js/vendor/.

To see the site on a computer
Run a small local server in this folder (for example: python -m http.server) and open the address it gives. Browsers do not load the film from a double click.
