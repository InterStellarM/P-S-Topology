// IDs match the existing definition and proof filenames.
const spaces = [
  { id: "R", symbol: "ℝ", name: "Real line" },
  { id: "R_l", symbol: "ℝ", subscript: "l", name: "Sorgenfrey line" },
  { id: "R_l**2", symbol: "ℝ", subscript: "l", power: "2", name: "Sorgenfrey plane" },
  { id: "R_K", symbol: "ℝ", subscript: "K", name: "K-topology" },
  { id: "R**w-Pro", symbol: "ℝ", power: "ω", topology: "Product" },
  { id: "R**w-Uni", symbol: "ℝ", power: "ω", topology: "Uniform" },
  { id: "R**w-Box", symbol: "ℝ", power: "ω", topology: "Box" },
];

// One result per space in the order above. Gray means no proof is available.
const properties = [
  //                                                                 R        R_l      R_l²     R_K      Product  Uniform  Box
  { id: "1st-Countable", label: "1st countable",             cells: ["green", "green", "green", "green", "green", "green", "red"] },
  { id: "2nd-Countable", label: "2nd countable",             cells: ["green", "red",   "red",   "green", "green", "red",   "red"] },
  { id: "Separable",     label: "Separable",                 cells: ["green", "green", "gray",  "green", "green", "red",   "gray"] },
  { id: "Lindelof",      label: "Lindelöf",                  cells: ["green", "green", "red",   "green", "green", "red",   "gray"] },
  { id: "T2",            label: "Hausdorff (T2)",            cells: ["green", "green", "green", "green", "green", "green", "green"] },
  { id: "T3",            label: "Regular (T3)",              cells: ["green", "green", "green", "red",   "green", "green", "green"] },
  { id: "T3-5",          label: "Completely regular (T3.5)", cells: ["green", "green", "green", "red",   "green", "green", "gray"] },
  { id: "T4",            label: "Normal (T4)",               cells: ["green", "green", "red",   "red",   "green", "green", "yellow"] },
  { id: "T5",            label: "Completely normal (T5)",    cells: ["green", "green", "red",   "red",   "green", "green", "gray"] },
  { id: "Metrizable",    label: "Metrizable",                cells: ["green", "red",   "red",   "red",   "green", "green", "red"] },
];

const answers = { green: "Yes", red: "No", yellow: "Unknown" };

function spaceName(space) {
  return space.name || "Real sequences, " + space.topology.toLowerCase() + " topology";
}

// MathJax typesets these headers. Native MathML also works when the CDN is offline.
function spaceSymbol(space) {
  const element = (tag) => document.createElementNS("http://www.w3.org/1998/Math/MathML", tag);
  const math = element("math");
  const base = element("mi");
  base.setAttribute("mathvariant", "normal");
  base.textContent = space.symbol;
  if (!space.subscript && !space.power) {
    math.append(base);
    return math;
  }

  const scripts = element(space.subscript ? (space.power ? "msubsup" : "msub") : "msup");
  scripts.append(base);
  if (space.subscript) {
    const sub = element("mi");
    sub.textContent = space.subscript;
    scripts.append(sub);
  }
  if (space.power) {
    const sup = element(space.power === "2" ? "mn" : "mi");
    sup.textContent = space.power;
    scripts.append(sup);
  }
  math.append(scripts);
  return math;
}

function definition(item, type) {
  const link = document.createElement("a");
  link.className = "grid-item header " + type;
  link.href = "definitions/" + item.id + ".html";
  if (item.symbol) {
    link.title = spaceName(item);
    link.append(spaceSymbol(item));
    if (item.topology) link.append(document.createElement("br"), " " + item.topology);
    link.setAttribute("aria-label", link.textContent + " — " + link.title);
  } else {
    link.textContent = item.label;
  }
  return link;
}

function makeCard(space, property, color) {
  const cell = document.createElement("div");
  const topic = spaceName(space) + " — " + property.label;
  cell.className = "grid-item";
  if (!Object.hasOwn(answers, color)) {
    cell.classList.add("gray");
    cell.textContent = "Pending";
    cell.title = topic + " — proof pending";
    return cell;
  }

  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.setAttribute("aria-label", "Reveal " + topic);
  card.setAttribute("aria-expanded", "false");
  const back = document.createElement("span");
  back.className = "back " + color;
  const answer = document.createElement("span");
  answer.setAttribute("aria-hidden", "true");
  answer.textContent = answers[color];
  back.inert = true;

  // Keep the link separate so following it never flips the card.
  const link = document.createElement("a");
  link.className = "proof-link";
  const filename = space.id + "--" + property.id + ".html";
  link.href = ["proofs", space.id, property.id, filename].join("/");
  link.textContent = color === "yellow" ? "Explanation" : "Proof";
  link.setAttribute("aria-label", link.textContent + " for " + topic);
  back.append(answer, link);

  card.addEventListener("click", () => {
    const shown = card.classList.toggle("flipped");
    card.setAttribute("aria-expanded", String(shown));
    back.inert = !shown;
    const label = shown ? answers[color] + " — " + topic + ". Hide answer" : "Reveal " + topic;
    card.setAttribute("aria-label", label);
  });
  cell.append(card, back);
  return cell;
}

const grid = document.querySelector(".grid-container");
grid.style.setProperty("--spaces", spaces.length);
for (const space of spaces) {
  grid.append(definition(space, "col-header"));
}
for (const property of properties) {
  if (property.cells.length !== spaces.length) {
    console.warn("Expected one result per space for " + property.id);
  }
  grid.append(definition(property, "row-header"));
  spaces.forEach((space, index) => {
    grid.append(makeCard(space, property, property.cells[index]));
  });
}

const tutorial = document.getElementById("tutorial-bar");
const storageKey = "topology-jeopardy-tutorial-dismissed";
try {
  tutorial.hidden = localStorage.getItem(storageKey) === "1";
} catch {
  // Some browsers disable storage, especially when opening a local file.
}
document.getElementById("tutorial-dismiss").addEventListener("click", () => {
  tutorial.hidden = true;
  try {
    localStorage.setItem(storageKey, "1");
  } catch {
    // Dismissal still works for this page.
  }
});
