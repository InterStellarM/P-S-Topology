# Topology Jeopardy

[Open the live board](https://interstellarm.github.io/P-S-Topology/) · [Run locally](#run-locally) · [Preview the backup](#preview-the-backup)

Compare seven spaces across ten topological properties. For example, is the Sorgenfrey line separable? Find the **Separable** row and the **ℝₗ** column, flip the white card, then open **Proof** to see why.

Choose the card again to hide the answer. Blue row and column headers open definitions. Use Tab to move between controls and Enter or Space to flip a focused card.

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

The site needs no build step. Use a local HTTP server for formatted proofs. Opening `index.html` directly lets you flip cards, but proof pages will link to the raw text. MathJax loads from a CDN to typeset board headers and equations. Offline, the headers use native MathML and proofs display their TeX source.

## Preview the backup

The [`pre-cleanup-3c5ce83` tag](https://github.com/InterStellarM/P-S-Topology/tree/pre-cleanup-3c5ce83) preserves the site as it appeared on `main` before the cleanup and redesign. You can compare it with the live board without switching branches.

1. [Download the backup ZIP](https://github.com/InterStellarM/P-S-Topology/archive/refs/tags/pre-cleanup-3c5ce83.zip) and extract it, or use an existing extracted copy.
2. Open a terminal in the extracted folder containing `index.html`. The old launcher opens a local file, so start an HTTP server instead.

   ```sh
   python3 -m http.server 8262 --bind 127.0.0.1
   ```

3. Open [the backup on this computer](http://127.0.0.1:8262/) and [the live board](https://interstellarm.github.io/P-S-Topology/) in separate tabs. The backup link works only while the server is running. Press Ctrl+C in the terminal to stop it.

## Edit the site

Develop on `Dev` and [check changes](#check-changes) before merging into `main`. GitHub Pages publishes the live board when you push to `main`.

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
