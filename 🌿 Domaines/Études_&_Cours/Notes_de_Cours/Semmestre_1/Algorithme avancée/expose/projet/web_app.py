"""Serveur web local (sans dépendance externe) pour visualiser les annexes A.1 à A.11."""

from __future__ import annotations

import argparse
import functools
import json
import sys
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from web_engine import build_all_demos

WEB_DIR = BASE_DIR / "web"
SPEED_PRESETS_MS = {
    "lent": 2200,
    "normal": 1100,
    "rapide": 450,
}


def resolve_speed(raw: str) -> tuple[int, str]:
    key = raw.strip().lower()
    if key in SPEED_PRESETS_MS:
        return SPEED_PRESETS_MS[key], key
    try:
        secs = float(raw)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(
            f"Vitesse invalide '{raw}'. Utilisez lent, normal, rapide ou un nombre en secondes."
        ) from exc
    if secs <= 0:
        raise argparse.ArgumentTypeError("La vitesse en secondes doit être > 0.")
    ms = max(150, min(5000, int(round(secs * 1000))))
    return ms, "personnalise"


class AnnexRequestHandler(SimpleHTTPRequestHandler):
    """Gestionnaire HTTP statique + API JSON en mémoire."""

    demos_payload: bytes = b"[]"
    config_payload: bytes = b"{}"

    def log_message(self, format: str, *args) -> None:
        # Garde le terminal propre pendant l'exposé
        return

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, payload: bytes, status: HTTPStatus = HTTPStatus.OK) -> None:
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self) -> None:
        path = self.path.split("?", 1)[0]
        if path == "/api/demos":
            self._send_json(self.demos_payload)
            return
        if path == "/api/config":
            self._send_json(self.config_payload)
            return
        if path == "/api/health":
            self._send_json(b'{"ok": true}')
            return
        if path == "/":
            self.path = "/index.html"
        super().do_GET()


def create_server(host: str, port: int, speed_ms: int, preset: str) -> ThreadingHTTPServer:
    demos_bytes = json.dumps(build_all_demos(), ensure_ascii=False).encode("utf-8")
    config_bytes = json.dumps(
        {"default_speed_ms": speed_ms, "preset": preset}, ensure_ascii=False
    ).encode("utf-8")

    class BoundHandler(AnnexRequestHandler):
        demos_payload = demos_bytes
        config_payload = config_bytes

    handler = functools.partial(BoundHandler, directory=str(WEB_DIR))

    last_err: OSError | None = None
    for candidate in range(port, port + 20):
        try:
            return ThreadingHTTPServer((host, candidate), handler)
        except OSError as exc:
            last_err = exc
    raise OSError(f"Aucun port libre entre {port} et {port + 19} : {last_err}")


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Interface web locale pour visualiser les annexes A.1 à A.11."
    )
    parser.add_argument("--host", default="127.0.0.1", help="Adresse d'écoute (défaut : 127.0.0.1).")
    parser.add_argument("--port", type=int, default=8080, help="Port de départ (défaut : 8080).")
    parser.add_argument(
        "--vitesse",
        "--speed",
        dest="vitesse",
        default="normal",
        help="Vitesse initiale : lent (2.2s), normal (1.1s), rapide (0.45s) ou durée en secondes (ex: 1.5).",
    )
    parser.add_argument(
        "--no-open",
        action="store_true",
        help="Ne pas ouvrir automatiquement le navigateur.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    speed_ms, preset = resolve_speed(args.vitesse)
    server = create_server(args.host, args.port, speed_ms, preset)
    actual_port = server.server_address[1]
    url = f"http://{args.host}:{actual_port}/"

    print(f"Visualiseur web lancé sur {url} (vitesse : {preset}, {speed_ms / 1000:.2f} s/étape)")
    print("Appuyez sur Ctrl+C pour arrêter le serveur.")

    if not args.no_open:
        try:
            webbrowser.open(url)
        except Exception:
            pass

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServeur arrêté.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
