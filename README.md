# Research Illustrated

Javier Conde Díaz · UPM

A bilingual visual research magazine, organised by theme, with a separate HTML page for each of the 87 publications. / Revista bilingüe de investigación, organizada por temas, con un HTML independiente por publicación.

## Structure / Estructura

- `index.html`: bilingual cover with the single global index and search (no sidebar).
- `404.html`: redirects the former numbered article URLs and PDFs to the current pages.
- `papers/`: 87 independent HTML articles with their own ES/EN content, figures and stable links. Each filename uses a descriptive, hyphenated slug without a numerical prefix.
- `assets/style.css`: shared editorial design.
- `assets/magazine.css`: the magazine layout of the articles (two full A4 pages each when printed), charts, viewer boxes and interactive pieces.
- `assets/site.js`: language selection, figure zoom, side index and search.
- `assets/play.js`: interactive pieces, loaded only by the nine articles that use one. Example values are labelled as such; result charts cite the table or section of the paper.
- `assets/figures/`: the redrawn clocks of the interactive piece. All other figures are inline SVG drawn for this site; none embeds photos or images from the papers or their datasets. Each caption cites its source.
- `assets/navigation.js`: bilingual sidebar index shown on every article page.
- Full PDF / PDF completo: the button gathers the cover, the index and all 87 articles in the current language and opens the browser print dialog (choose "Save as PDF"). It needs the published site or a local server, not `file://`. To print a single article, use the browser's own print command (Ctrl/Cmd+P).

- `tools/fit-pages.mjs`: after editing an article, run `node --experimental-websocket tools/fit-pages.mjs papers/ARTICLE.html`. It adjusts type size, line spacing and the page break so that the article fills exactly two A4 pages, and prints `REVISAR` if a page is left short. Needs Node and Google Chrome.

Each article uses the paper title as its heading and the editorial headline as its subtitle (`.subtitle`).

CSS and JS links carry a version (`?v=…`) so browsers never mix new pages with an old cached stylesheet. After editing any file in `assets/`, change that value in every HTML file:

```sh
perl -pi -e 's/\?v=\w+/?v=NEW/g' index.html 404.html papers/*.html
```

To add a publication, add a new article file, update the index and `assets/navigation.js` in both languages, and update the previous/next links for the relevant neighbours. Keep existing descriptive slugs and filenames stable.

## Updating an existing deployment / Actualizar una publicación existente

Replace the old `papers/` and `assets/` directories with these directories, replace `index.html` and `README.md`, and remove the obsolete `pdf/` directory. / Sustituye las carpetas antiguas `papers/` y `assets/`, reemplaza `index.html` y `README.md`, y elimina la carpeta obsoleta `pdf/`. Keep `404.html`: it redirects the former numbered URLs. / Conserva `404.html`: redirige las URL numeradas antiguas.

## GitHub Pages

Select Settings → Pages → Deploy from a branch → `main` → `/(root)`.

Expected address: https://javicond3.github.io/research-illustrated/

No compilation or external dependencies. The site's content remains readable in Spanish without JavaScript; the selector and laboratories use JavaScript.
