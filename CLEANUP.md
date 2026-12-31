# Cleanup record

Work started on a clean `Dev` checkout at `3c5ce83`. These are local changes. The [redesign proposal](REDESIGN.md) is separate.

## What changed

| Area | Issue and fix |
| --- | --- |
| Board | The old loop expected 16 property rows but only 10 were active. Render from the active lists in `script.js` and size the grid from the same data. Keep seven spaces and ten properties. The dormant drafts are described in the proposal. |
| Cards | Use native buttons, named controls, visible yes/no/unknown text, independent proof links and noninteractive gray placeholders. Concealed answers are absent from button text. Respect reduced motion. |
| Layout | Use the available width, keep both header axes sticky, and keep the instructions in the page flow so they no longer cover cards. Retain the tutorial dismissal preference. |
| Math | Render the simple board symbols directly. Remove the calls that typeset the whole board after each flip. Pin the article scripts to MathJax 3.2.2 and wait for startup when typesetting fetched content. |
| Proofs | Replace 70 copies of the loader with `proof.js`. Retain each page, its element ID and its linked text file. Handle HTTP failures, empty responses, blocked local files and unavailable MathJax. Fix the two demo pages that referenced nonexistent text files. |
| Navigation | Use relative links in HTML and proof text. Add a board link, meaningful titles and a main landmark to article pages. Move repeated page styles to `article.css` and preserve numbered proof steps. |
| Local launch | `launcher.py` now serves static site assets from the checkout on a loopback-only port. It prints the URL, opens a browser, and stops on Ctrl+C. Importing the module no longer opens a window. |
| Maintenance | Expand the README, add `check_site.py` and the optional `check_board.cjs` browser test and remove the tracked Finder metadata from the Git index while leaving the local file alone. No new runtime packages, build system, URL migrations or publication steps. |

## Mathematical edits to review

- **Definitions and lemmas.** Corrected the countability requirement for separability, the pointwise quantifiers for first countability, the singleton basis of a discrete space, and the neighborhood inclusion in Lemma 31.1. Clarified the T1 convention, the product, box and uniform topologies, and the decreasing neighborhood basis in the sequence lemma. Filled unambiguous definition stubs, including compactness variants and subsequences.
- **Real line.** Corrected the metric inequality, the zero-distance condition and the sign of the ball radius. Used rational intervals inside arbitrary neighborhoods to prove second countability. Fixed the separability page heading.
- **K-topology.** Repaired the countable basis argument and the proof that 0 and the closed set K cannot be separated. Corrected three references that named the lower limit line instead.
- **Sorgenfrey line.** Corrected the inclusion directions and strictness argument in the definition. Repaired the Lindelöf subcover construction and the proofs of normality and complete normality for arbitrary subsets. Filled the existing empty separability source using the rationals. This is the only formerly gray card enabled.
- **Sorgenfrey plane.** The nonnormality proof now uses the dense rational plane. The former choice of rational points on the closed antidiagonal was insufficient. It uses density in the intersection of the relevant open neighborhoods. Also clarified the antidiagonal cover in the Lindelöf counterexample.
- **Sequence spaces.** Replaced the finite-dimensional metric citation with the countable product metric and both topology inclusions. Added the missing closure argument for the box topology and boxed the diagonal terms without a TeX color extension. Corrected the product-closure citation to Theorem 19.5 while keeping the existing `Thm-19-9.html` URL. Updated Exercise 32.7 to part (d). Explained the implications between separation properties.

Reference checks used [Munkres, *Topology*, second edition](https://math.ucr.edu/~res/math205B-2018/Munkres%20-%20Topology.pdf), especially §§19–21 and 30–33. The yellow card distinguishes the question in Exercise 32.5 from [Rudin’s conditional result](https://doi.org/10.1016/0016-660X(72)90022-0). The review did not include formal verification.

## Verification

- `python3 check_site.py` checked 125 HTML files, 69 text files and 608 local references. Separate negative fixtures covered wrong-case paths, missing links, empty and orphaned text, a missing loader and unbalanced TeX.
- `node --check script.js`, `node --check proof.js` and `git diff --check HEAD` checked JavaScript syntax and patch whitespace.
- Tested the launcher from a different working directory. Verified the root, nested files, URL-encoded asterisks, query strings, missing files, directory rejection and shutdown.
- Exercised all 65 active cards in Chrome. Checked each destination and heading against the displayed outcome, all 17 definition headers and the five gray positions. Tested keyboard navigation, following links without flipping back, dismissal and reload, blocked storage, missing proof text, direct file access and a blocked math CDN.
- Loaded the site under both a local root and a local copy of the GitHub Pages subpath. The full subpath crawl used a temporary copy of MathJax 3.2.2 and suppressed analytics. All 125 pages loaded, including 70 pages with fetched proof text. The final 320-pixel-wide crawl found 985 typeset expressions, no remaining raw TeX, no MathJax errors, no horizontal overflow in the proof panels and no broken internal links.
- Inspected desktop and mobile layouts, including sticky headers and the open-question card. Automated accessibility checks reported no violations on the tested board states. Browser verification used temporary Playwright, Chrome and axe-core tooling outside the repo.

## Remaining scope

The board has 46 yes, 18 no, one open question and five pending cards. The two inactive I₀ pages still need their intended notation confirmed. External CDN availability, the deployed site, other browser engines and a full independent mathematical review remain outside these checks.

## Dev board follow-up

After cleanup commit `e80c2b3`, restored square cells for the whole board, including headers, and typeset the seven column symbols with MathJax and a native MathML fallback. Brightened the three tutorial colors against a dark background for contrast. The answer and proof or explanation link now share one rotating face. The concealed face is inert, so keyboard focus skips its link.

Chrome checks covered all 65 active cards, square dimensions for all 88 grid items at 1280, 768 and 320 pixels, and a paused flip with the proof link visible on the rotating face. Also checked the mobile explanation link and keyboard navigation. No board data or proof paths changed.

Restored the original 100 × 100 px cells and 5 px gaps from `3c5ce83`. The board stays centered on wider screens and scrolls on narrower screens. The browser test now checks the exact dimensions of every cell.
