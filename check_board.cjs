// Optional browser regression check. See readme.md for the temporary install.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

async function checkBoard() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("https://**", (route) => route.abort());
    await page.goto(pathToFileURL(path.join(__dirname, "index.html")).href, {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    assert.deepEqual(errors, []);

    const result = await page.evaluate(() => {
      const headers = [...document.querySelectorAll(".header")];
      const cells = document.querySelectorAll(".grid-item:not(.header, .corner-cell)");
      const links = headers.map((header) => header.getAttribute("href"));
      const outcomes = { green: "Yes", red: "No", yellow: "Unknown" };
      const expected = [...spaces, ...properties].map((item) => "definitions/" + item.id + ".html");
      if (links.length !== expected.length || links.some((link, i) => link !== expected[i])) {
        throw new Error("Headers do not match the configured spaces and properties");
      }
      for (const property of properties) {
        if (property.cells.length !== spaces.length) {
          throw new Error("Incorrect number of results for " + property.id);
        }
      }
      let active = 0;
      for (const [i, cell] of cells.entries()) {
        const column = i % spaces.length;
        const space = spaces[column].id;
        const property = properties[Math.floor(i / spaces.length)];
        const color = property.cells[column];
        const button = cell.querySelector("button");
        const link = cell.querySelector("a");
        if (color === "gray") {
          if (button || link || !cell.classList.contains("gray")) throw new Error("Invalid pending card");
          continue;
        }
        const file = space + "--" + property.id + ".html";
        const destination = ["proofs", space, property.id, file].join("/");
        const back = cell.querySelector(".back");
        if (!button || !back?.inert || !back.contains(link)) throw new Error("Broken or exposed card " + file);
        if (link.getAttribute("href") !== destination) throw new Error("Expected " + destination);
        button.click();
        if (back.inert || back.firstElementChild.textContent !== outcomes[color]) throw new Error("Wrong answer for " + file);
        link.addEventListener("click", (event) => event.preventDefault(), { once: true });
        link.click();
        if (back.inert) throw new Error("Following a link flipped the card");
        button.click();
        if (!back.inert) throw new Error("Proof still visible after hiding answer");
        links.push(link.getAttribute("href"));
        active++;
      }
      return {
        columns: document.querySelectorAll(".col-header").length,
        rows: document.querySelectorAll(".row-header").length,
        cells: cells.length, active, links,
      };
    });

    const { columns, rows, cells, active, links } = result;
    assert.ok(columns && rows && active, "Board failed to render");
    assert.equal(cells, columns * rows);
    assert.equal(new Set(links).size, columns + rows + active, "Duplicate board links");
    const files = new Set();
    for (const dir of ["definitions", "proofs"]) {
      for (const file of fs.readdirSync(path.join(__dirname, dir), { recursive: true })) {
        if (file.endsWith(".html")) files.add(path.join(dir, file));
      }
    }
    for (const link of links) {
      assert.ok(files.has(path.normalize(link)), "Missing board destination " + link);
    }

    const card = page.locator(".card").first();
    await card.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    assert.ok(await page.locator(".proof-link").first().evaluate((link) => link === document.activeElement));
    for (const width of [1280, 768, 320]) {
      await page.setViewportSize({ width, height: 720 });
      const originalSize = await page.locator(".grid-item").evaluateAll((items) =>
        items.every((item) => {
          const rect = item.getBoundingClientRect();
          return rect.width === 100 && rect.height === 100;
        })
      );
      assert.ok(originalSize, "Expected 100 × 100 px cells at width " + width);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log("Checked", columns, "spaces,", rows, "properties and", active, "active cards.");
  } finally {
    await browser.close();
  }
}

checkBoard().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
