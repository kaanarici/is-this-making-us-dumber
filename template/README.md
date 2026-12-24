# A closer look

A single HTML page for a brief, an illustrated essay or a small exhibition. Open `template.html` in a current browser. Everything works from disk, including the type, illustrations and reading controls. You can share just that file.

## Make it yours

Make a copy of `template.html` and open it in a text editor. Save and refresh your browser as you go.

- Change `<title>` in the head, then find **EDIT THE COVER**. Replace the labels and heading. Delete the entire `<a class="eye">…</a>` element to remove the engraved eye.
- Find **EDIT THE ARTICLES**. Copy, move or delete whole `<article>` elements inside `<main>`. Each needs a unique short `id` and an `<h2>`. Use lowercase letters and hyphens for the ID. Keep it stable once you share a link.
- The index and mobile reading strip follow the articles in document order. An optional `data-index` gives a section a shorter name. An optional `.tag` adds a note on the right.
- For a text brief, delete the example figure and replace the surrounding copy. For an exhibition, replace the drawing and caption with your own. Use inline SVG or an image data URL to keep the page self-contained. Give each set of view controls a different radio `name` and keep SVG IDs unique.
- Replace the example credits with links to your own sources. If you remove the sample picture, remove its return link too. External links need an internet connection when a reader follows them.

A minimal section looks like this.

```html
<article id="opening" data-index="Opening">
  <div class="tag">Brief</div>
  <h2>What did you notice?</h2>
  <p>Write your first paragraph here.</p>
</article>
```

## Change the paper

Set `data-day` on the opening `<html>` tag. The selection stays fixed until you change it. The default is Wednesday yellow.

| Value | Day | Paper |
| --- | --- | --- |
| 1 | Monday | Blue |
| 2 | Tuesday | Pink |
| 3 | Wednesday | Yellow |
| 4 | Thursday | Green |
| 5 | Friday | Orange |
| 6 | Saturday | Red |
| 7 | Sunday | Lilac |

## Reading and sharing

The index stays on the left at wide sizes. Narrow screens put the index above the text and show a compact navigation strip while reading. The page follows the device’s dark mode and reduced motion settings. With JavaScript disabled, readers can still read the articles, switch illustration views and open the notes.

Before sharing, check the page in a narrow window. Try every index link, use Tab and the arrow keys to switch picture views, and open the sources. Reload with the network disabled to check that any media you added still appears.

## Type

The file includes Archivo by the Archivo Project Authors under the SIL Open Font License 1.1. The original WOFF2 font, copyright notice and full license are together in `<style id="archivo">`. Keep that block intact when distributing the embedded font.
