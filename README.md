# Tokyo & Beyond

Updated website source — 2026-12-03.

All chapter handwriting uses the bundled HanziPen TC Regular face at one shared 22px size, matching the fireworks section's closing handwritten note. This includes notes, prompts, and Previous/Next chapter labels. The entrance and Photo Wall retain their existing handwriting.

The tea-room photograph in chapter three and the Photo Wall now uses the supplied high-quality original PNG. The wall retains its left-focused crop, and chapter image deduplication is preserved.

The Mount Fuji photograph from Oishi Park in chapter one's closing section also uses the supplied high-quality original PNG. The photograph now uses the merged closing layout described below.

This is a buildless static website. All editable HTML, CSS, JavaScript, images, and fonts are included in `dist/`. No package installation or build step is required.

## Navbar and kimono layouts — 2026-12-03

The masthead’s uppercase English title uses Source Sans Variable Regular, matching the sticker entrance subtitle, at its existing size. The horizontal Japanese title retains Zen Maru Gothic.

Chapter three’s kimono section uses three tailored layouts:

- Finding Your Combination: a larger primary photograph on the left, with the fabric and obi photographs side by side beneath the right-hand text.
- Layer by Layer: a larger photograph above the paragraphs.
- Out into the Street: a larger main photograph on the left; the smaller bag photograph sits to the left of the handwritten note in the right column.

## Preview locally

Extract this ZIP, open a terminal in the extracted `Tokyo and Beyond Website` folder, and run:

```sh
python3 -m http.server 8766 --directory dist
```

Then open <http://localhost:8766/>. If that port is already in use, replace `8766` with another port and use the matching URL.

## Main routes

- `#home`: the original sticker entrance.
- `#chapters`: five looping vertical chapter columns.
- `#contents`: the separate Photo Wall contents page. Choose a chapter to zoom in, then use the handwritten Read chapter note at the right edge to enter the article. Focused photographs are static. The matching note at the left edge of the white title panel returns to the full Photo Wall.
- `#place-intro`: chapter one.
- `#read-2` through `#read-5`: the other chapter pages.

## Editing and hosting

`dist/index.html` is the entry page. `dist/site.js` handles routing. `dist/chapter-stream.js` and `dist/chapter-stream.css` control the five chapter columns. Images are in `dist/img/`, and fonts are in `dist/fonts/`.

For static hosting, upload the contents of `dist/` as the website root. Keep all relative file paths intact. This portable archive excludes Git metadata and hosting-account configuration.

The latest update fills columns four and five to the same top and bottom edges as the other columns, removes the ivory back photograph from column four, and replaces the counter and water photographs in column five. Photo Wall chapter five shares the four column-five photographs. The masthead uses horizontal 東京の旅. The entrance has a smaller Tokyo & Beyond subtitle at the former second-line position; Places · Seasons · Culture has been removed. Their added photographs, natural proportions, alternating scroll directions, hover titles, and chapter links remain intact. `DESIGN.md` records the current design and historical decisions; its latest notes take precedence over older book-specific notes.

## Merged chapter update — 2026-12-03

The homepage, chapter selection, Photo Wall, and navigation retain the latest approved version. Chapters four and five include the incoming Claude changes: a new ivory furisode opening that slides left, and a water-fortune introduction whose photograph fades in as its text fades out. The complete source and both new images are included.

Body text in all five chapters now uses two-sided justification, with the final line aligned left, matching the book’s paragraph layout.

Justified paragraphs use natural line wrapping at word boundaries. Automatic hyphenation is disabled; existing hyphens in names and compound words remain unchanged.

The latest image refinement aligns the two kimono detail photographs, fits the first water-fortune photograph to the copy height, enlarges the next photograph, and replaces every active twin-slip photograph with the supplied high-quality PNG.

## Merged first-chapter presentation — 2026-12-03

Claude’s latest update is merged with the current approved site. Each of chapter one’s four destinations ends with a large photograph that holds while its heading rises into view, then releases into the body copy and Visit notes below. Route titles enter first, followed by their copy. Route and closing headings use the chapter-three title scale and mixed case. Senso-ji’s Main Hall photograph uses the new higher-resolution version.

The merge retains the latest homepage and Photo Wall, chapter-three image layouts, all supplied high-quality PNG replacements, disabled automatic hyphenation, and 22px Regular chapter handwriting.
