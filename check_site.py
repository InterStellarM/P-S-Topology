"""Check the static site's internal links and proof sources without a server."""

import posixpath
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
CONTENT = ("definitions", "lemma", "proofs", "theorems")


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []
        self.has_proof = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "line-numbers" in attrs.get("class", "").split():
            self.has_proof = True
        for attr in ("href", "src"):
            if attr in attrs:
                self.urls.append((self.getpos()[0], attrs[attr] or ""))


def check_site():
    paths = [path for path in ROOT.iterdir() if path.is_file()]
    for folder in CONTENT:
        paths.extend(path for path in (ROOT / folder).rglob("*") if path.is_file())

    # Compare strings so a case-insensitive Mac also catches GitHub Pages errors.
    files = {path.relative_to(ROOT).as_posix() for path in paths}
    errors = []
    sources = set()
    links = 0
    pages = sorted(name for name in files if name.endswith((".html", ".txt")))
    for name in pages:
        text = (ROOT / name).read_text(encoding="utf-8")
        if not text.strip():
            errors.append(f"{name} is empty")
        for left, right in [(r"\(", r"\)"), (r"\[", r"\]")]:
            if text.count(left) != text.count(right):
                errors.append(f"{name} has unbalanced {left} and {right}")
        if text.count("$$") % 2:
            errors.append(f"{name} has an unmatched $$ delimiter")

        refs = References()
        refs.feed(text)
        refs.close()
        targets = []
        for line, url in refs.urls:
            parsed = urlsplit(url)
            if parsed.scheme or parsed.netloc or url.startswith("#"):
                continue
            links += 1
            path = unquote(parsed.path)
            target = posixpath.normpath(posixpath.join(posixpath.dirname(name), path))
            if not path or target not in files:
                errors.append(f"{name}:{line} invalid relative link {url!r}")
            targets.append(target)

        if refs.has_proof:
            texts = [target for target in targets if target.endswith(".txt")]
            if len(texts) != 1 or "proof.js" not in targets:
                errors.append(f"{name} needs one proof text link and proof.js")
            sources.update(texts)

    for name in sorted(files - sources):
        if name.endswith(".txt"):
            errors.append(f"{name} has no proof page")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Checked {len(pages)} HTML and text files, {links} local links and {len(sources)} proof sources.")
    return 0


if __name__ == "__main__":
    sys.exit(check_site())
