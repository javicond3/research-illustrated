# Research Illustrated

Javier Conde Díaz · UPM

A bilingual visual research magazine, organised by theme, with a separate HTML page for each of the 87 publications. / Revista bilingüe de investigación, organizada por temas, con un HTML independiente por publicación.

## Structure / Estructura

- `index.html`: bilingual cover with the single global index and search (no sidebar).
- `404.html`: redirects the former numbered article URLs and PDFs to the current pages.
- `papers/`: 87 independent HTML articles with their own ES/EN content, figures and stable links. Each filename uses a descriptive, hyphenated slug without a numerical prefix.
- `assets/style.css`: shared editorial design.
- `assets/magazine.css`: the eight article layouts (feature, infographic, numbers, story, head to head, questions, essay, brief), charts and interactive pieces.
- `assets/site.js`: language selection, figure zoom, side index and search.
- `assets/play.js`: interactive pieces, loaded only by the nine articles that use one. Example values are labelled as such; result charts cite the table or section of the paper.
- `assets/navigation.js`: bilingual sidebar index shown on every article page.
- Print / Imprimir A4: browser printing for the current page; no downloadable book PDFs.

To add a publication, add a new article file, update the index and `assets/navigation.js` in both languages, and update the previous/next links for the relevant neighbours. Keep existing descriptive slugs and filenames stable.

## Updating an existing deployment / Actualizar una publicación existente

Replace the old `papers/` and `assets/` directories with these directories, replace `index.html` and `README.md`, and remove the obsolete `pdf/` directory. / Sustituye las carpetas antiguas `papers/` y `assets/`, reemplaza `index.html` y `README.md`, y elimina la carpeta obsoleta `pdf/`. Keep `404.html`: it redirects the former numbered URLs. / Conserva `404.html`: redirige las URL numeradas antiguas.

## GitHub Pages

Select Settings → Pages → Deploy from a branch → `main` → `/(root)`.

Expected address: https://javicond3.github.io/research-illustrated/

No compilation or external dependencies. The site's content remains readable in Spanish without JavaScript; the selector and laboratories use JavaScript.
