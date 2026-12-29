# Research Illustrated

Javier Conde Díaz · UPM

A bilingual visual research magazine, organised by theme, with a separate HTML page for each of the 87 publications. / Revista bilingüe de investigación, organizada por temas, con un HTML independiente por publicación.

## Structure / Estructura

- `index.html`: bilingual cover, thematic index and search.
- `papers/`: 87 independent HTML articles with their own ES/EN content, figures and stable links. Each filename contains a stable publication identifier.
- `assets/style.css`: shared editorial design.
- `assets/site.js`: language selection, interactive graphs, diagram exploration and search.
- `pdf/`: printable editions in both languages.

To add a publication, add a new article file, update the index in both languages, and update the previous/next links for the relevant neighbours. Keep existing identifiers and filenames stable.

## GitHub Pages

Select Settings → Pages → Deploy from a branch → `main` → `/(root)`.

Expected address: https://javicond3.github.io/research-illustrated/

No compilation or external dependencies. The site's content remains readable in Spanish without JavaScript; the selector and laboratories use JavaScript.
