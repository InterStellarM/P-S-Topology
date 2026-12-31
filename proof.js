// Each proof links to its text even when scripts or local fetches are blocked.
async function loadProof(container) {
  const source = container.querySelector("a");
  if (location.protocol === "file:") {
    container.prepend("For the formatted proof, run python3 launcher.py from the project folder. ");
    return;
  }

  try {
    const response = await fetch(source.href);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const text = (await response.text()).trim();
    if (!text) throw new Error("Empty proof");

    // Only repository-authored files belong here. They contain links, emphasis
    // and TeX. Preserve equation newlines instead of inserting HTML inside TeX.
    const lines = text.split(/\r?\n\s*\r?\n/).map((block) => {
      const line = document.createElement("div");
      line.innerHTML = block.trim();
      return line;
    });
    container.replaceChildren(...lines);
  } catch (error) {
    container.prepend("Could not load this proof. ");
    console.error(source.href, error);
    return;
  }

  const math = window.MathJax;
  if (!math?.startup) return;
  try {
    await math.startup.promise;
    await math.typesetPromise([container]);
  } catch (error) {
    // Leave the readable source in place if typesetting fails.
    console.warn("Could not typeset the proof.", error);
  }
}

loadProof(document.querySelector(".line-numbers"));
