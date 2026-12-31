// IDs match the existing definition and proof filenames.
const spaces = [
  { id: "R", symbol: "ℝ", name: "Real line" },
  { id: "R_l", symbol: "ℝₗ", name: "Sorgenfrey line" },
  { id: "R_l**2", symbol: "ℝₗ²", name: "Sorgenfrey plane" },
  { id: "R_K", symbol: "ℝ", subscript: "K", name: "K-topology" },
  { id: "R**w-Pro", symbol: "ℝ", topology: "Product" },
  { id: "R**w-Uni", symbol: "ℝ", topology: "Uniform" },
  { id: "R**w-Box", symbol: "ℝ", topology: "Box" },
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

function definition(item, type) {
  const link = document.createElement("a");
  link.className = "grid-item header " + type;
  link.href = "definitions/" + item.id + ".html";
  link.textContent = item.label || item.symbol;
  if (item.symbol) {
    link.title = spaceName(item);
    if (item.subscript) {
      const sub = document.createElement("sub");
      sub.textContent = item.subscript;
      link.append(sub);
    }
    if (item.topology) {
      const power = document.createElement("sup");
      power.textContent = "ω";
      link.append(power, document.createElement("br"), " " + item.topology);
    }
    link.setAttribute("aria-label", link.textContent + " — " + link.title);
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
  const front = document.createElement("span");
  front.className = "front";
  const back = document.createElement("span");
  back.className = "back " + color;
  back.setAttribute("aria-hidden", "true");
  card.append(front, back);

  // Keep the link separate so following it never flips the card.
  const link = document.createElement("a");
  link.className = "proof-link";
  const filename = space.id + "--" + property.id + ".html";
  link.href = ["proofs", space.id, property.id, filename].join("/");
  link.textContent = color === "yellow" ? "Explanation" : "Proof";
  link.setAttribute("aria-label", link.textContent + " for " + topic);
  link.hidden = true;

  card.addEventListener("click", () => {
    const shown = card.classList.toggle("flipped");
    card.setAttribute("aria-expanded", String(shown));
    back.textContent = shown ? answers[color] : "";
    const label = shown ? answers[color] + " — " + topic + ". Hide answer" : "Reveal " + topic;
    card.setAttribute("aria-label", label);
    link.hidden = !shown;
  });
  cell.append(card, link);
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
