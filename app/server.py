import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def main() -> None:
    port = int(os.environ.get("PORT", "3000"))
    static_dir = Path(__file__).resolve().parent / "static"
    static_dir.mkdir(parents=True, exist_ok=True)

    handler = partial(SimpleHTTPRequestHandler, directory=str(static_dir))
    server = ThreadingHTTPServer(("0.0.0.0", port), handler)
    print(f"KiranaVoice running at http://localhost:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down KiranaVoice server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
