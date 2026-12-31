# Proposed redesign for Topology Jeopardy

**Status** — Proposal only. The current site still uses individual HTML pages, neighboring proof text files and a client-rendered board. It can continue to grow in this form.

## When to revisit the structure

Adding one proof currently requires coordinating the property row, space order, filenames, HTML metadata and text link. This is workable for individual corrections. Before adding several rows or renaming the spaces, consider the following stages. Each can be reviewed and stopped independently.

### 1. Make the board data independent of display order

Store spaces, properties and results in one small catalog. Key each result by a stable pair such as `R_l` and `Separable`. Use explicit outcomes such as yes, no, open and pending. Derive color and link labels from the outcome. Keep the current URLs in a separate path field.

Start by exporting the active board. Require a comparison against the existing 70 positions, including five pending entries. A test should reorder two spaces and confirm that answers and links follow their IDs. Reject duplicate IDs, missing definitions, missing proof pages and unsupported outcomes.

### 2. Pilot generated proof pages

Try one short proof, one proof with a multiline equation and one with a comment. A small generator could combine the current text, heading, references and comment into static HTML. Embedding the numbered steps at build time would remove the runtime text request and make a downloaded copy more useful.

Keep the existing hand-authored pages until the pilot matches their rendered mathematics, links and accessibility. Decide whether the extra build step is worth it before migrating more pages. If it is, document one local preview command and keep the output compatible with GitHub Pages. A framework or database is unnecessary for this pilot.

### 3. Plan portable URLs before renaming anything

Asterisks in names such as `R**w-Box` complicate shell commands and Windows checkouts. The file `theorems/Thm-19-9.html` contains Theorem 19.5. Inventory old URLs and agree on stable names before a move. For example, `real-sequences-box` could be the canonical path while the display label stays mathematical.

Test the migration on a preview. If generated pages are adopted, generate compatibility pages for the old paths at publish time so those paths need not remain in the source checkout. Check bookmarked URLs as well as the board. Keep a copy of the previous published output for rollback.

### 4. Expand coverage in reviewed batches

The existing pending cells are separability of the Sorgenfrey plane and four box-topology properties — separability, Lindelöfness, complete regularity and complete normality. They can be filled independently of the redesign.

The old script at commit `3c5ce83` also contains unused columns for products indexed by J and for I₀ and I₀², plus commented rows for connectedness, path connectedness and four compactness properties. Those draft results have no complete set of supporting proofs. Confirm the intended index set, order topologies and notation before using them. Keep the existing T1 convention for the separation axioms explicit.

For each batch, compare the displayed conclusion with the proof, verify any numbered references, and run the link and browser checks. Once the manual checks stabilize, consider running them on pull requests. Keep publication separate from validation.
