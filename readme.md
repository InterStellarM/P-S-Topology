# Topology Jeopardy

[Open the published board](https://interstellarm.github.io/P-S-Topology/)

Compare seven spaces across ten topological properties. Choose a white card to reveal an answer, then follow **Proof** or **Explanation**. Choose the card again to hide the answer. Blue row and column headers open definitions. Use Tab to move between controls and Enter or Space to flip a focused card.

| Color | Meaning |
| --- | --- |
| Green | The property holds. |
| Red | The property fails. |
| Yellow | See the explanation of the open question. |
| Gray | This proof has not been added to the board. |

## Run locally

From this directory, run the launcher with Python 3.8 or newer.

```sh
python3 launcher.py
```

It opens the board in your default browser and prints a loopback URL. Keep the terminal open while studying. Press Ctrl+C to stop the server. The port is chosen automatically, so a new session may show the tutorial again.

The site needs no build step. A static HTTP server also works. Opening `index.html` directly lets you preview the board, but browsers can block requests for the separate proof files under `file://`. MathJax loads from a CDN on the reference pages. Without network access the board still works and proofs display their TeX source.

## Edit the site

- `index.html`, `script.js` and `styles.css` handle the board. In `script.js`, each property has one result per entry in `spaces`, in the same order. Keep a cell gray until its page exists.
- `definitions/`, `theorems/` and `lemma/` contain standalone reference pages. A header with ID `R_l` links to `definitions/R_l.html`.
- `proofs/` contains individual proof pages and their text. `proofs/general/` holds shared results and `proofs/test/` holds rendering examples.
- `article.css` styles the reference and proof pages. `proof.js` reads the text link inside `.line-numbers`, splits the proof into numbered blocks and typesets it with MathJax.

### Add a proof to an existing row

1. Use the space and property IDs from `script.js`. Follow the pattern `proofs/<space>/<property>/<space>--<property>.html`. See [the separability proof for the Sorgenfrey line](proofs/R_l/Separable/R_l--Separable.html).
2. Copy a nearby HTML page and its matching `.txt` file. Update the title, heading, source link and element ID. Use the same filename stem for both files.
3. Separate proof steps with blank lines. Use `\(...\)` for inline math and `$$...$$` for displayed equations. Use `\lt` for less than in TeX to avoid accidental HTML tags.
4. Use relative links from the containing HTML page, including links in the proof text. Proof files can contain HTML and must be trusted, reviewed content.
5. Set the cell color and verify the proof, its references and its return link. Filenames are case-sensitive on the published site. Existing names containing `**` need quoting in a shell.

## Check changes

```sh
python3 check_site.py
```

This offline check covers authored file links, proof sources and paired TeX delimiters. It does not execute JavaScript or check mathematical correctness. Open the board as well, flip the changed card and follow its link. Check a narrow window to verify the sticky labels and scroll behavior.

### Optional browser test

With Google Chrome and Node.js 20 or newer, you can also check the generated board, all its internal destinations, keyboard focus and narrow-screen layout. The following macOS commands install Playwright in a temporary directory outside the checkout. The test opens the local board with external requests blocked.

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" --ignore-scripts --no-audit --no-fund playwright-core@1.66.1
NODE_PATH="$tools_dir/node_modules" node check_board.cjs
```

See the [cleanup log](CLEANUP.md) for the verification record and the [proposed redesign](REDESIGN.md) for future options.
