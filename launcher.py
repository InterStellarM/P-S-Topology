"""Serve the board and its proof files on the local machine."""

import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class SiteHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        # Only serve site assets, even if the checkout contains other files.
        path = Path(self.translate_path(self.path)).resolve()
        if path == ROOT:
            self.path = "/index.html"
        elif (
            ROOT not in path.parents
            or path.suffix not in {".html", ".txt", ".css", ".js"}
            or any(part.startswith(".") for part in path.relative_to(ROOT).parts)
            or not path.is_file()
        ):
            self.send_error(404)
            return None
        return super().send_head()


def main():
    handler = partial(SiteHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Serving Topology Jeopardy at {url} (Ctrl+C to stop)", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
