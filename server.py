from __future__ import annotations

import json
import mimetypes
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from neural_network import ExpressionError, fit_expression
from engineering import fit_heat_pinn, fit_maintenance_network
from pinn import builtin_data
from pinn_torch import fit_inverse_pinn


ROOT = Path(__file__).resolve().parent


class AppHandler(BaseHTTPRequestHandler):
    server_version = "UniversalApproximator/1.0"

    def _send_json(self, payload: dict[str, object], status: HTTPStatus = HTTPStatus.OK) -> None:
        body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802 - required by BaseHTTPRequestHandler
        path = urlparse(self.path).path
        if path == "/api/health":
            self._send_json({"ok": True})
            return
        if path == "/api/pinn/builtin":
            from urllib.parse import parse_qs
            problem = parse_qs(urlparse(self.path).query).get("problem", ["burgers"])[0]
            try:
                rows, reference = builtin_data(problem)
            except ValueError as error:
                self._send_json({"error": str(error)}, HTTPStatus.BAD_REQUEST)
                return
            self._send_json({"rows": rows, "referenceParameter": reference, "problem": problem})
            return
        relative = "index.html" if path in {"", "/"} else path.lstrip("/")
        file_path = (ROOT / relative).resolve()
        if ROOT not in file_path.parents and file_path != ROOT:
            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
            return
        if not file_path.is_file():
            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
            return
        body = file_path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mimetypes.guess_type(file_path.name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self) -> None:  # noqa: N802 - required by BaseHTTPRequestHandler
        route = urlparse(self.path).path
        if route not in {"/api/fit", "/api/heat-pinn", "/api/maintenance", "/api/pinn"}:
            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 1_000_000:
                raise ValueError("Request body is missing or too large")
            payload = json.loads(self.rfile.read(length))
            if route == "/api/pinn":
                result = fit_inverse_pinn(
                    problem=str(payload.get("problem", "burgers")),
                    training=payload.get("training", []),
                    validation=payload.get("validation"),
                    validation_percent=int(payload.get("validationPercent", 20)),
                    width=int(payload.get("width", 16)),
                    epochs=int(payload.get("epochs", 450)),
                    learning_rate=float(payload.get("learningRate", 0.004)),
                    activation=str(payload.get("activation", "tanh")),
                    seed=int(payload.get("seed", 42)),
                    reference_parameter=(float(payload["referenceParameter"]) if payload.get("referenceParameter") is not None else None),
                )
            elif route == "/api/heat-pinn":
                result = fit_heat_pinn(
                    sensors=int(payload.get("sensors", 12)),
                    noise=float(payload.get("noise", 0.01)),
                    steps=int(payload.get("steps", 350)),
                    seed=int(payload.get("seed", 42)),
                )
            elif route == "/api/maintenance":
                result = fit_maintenance_network(
                    hidden=int(payload.get("hidden", 8)),
                    epochs=int(payload.get("epochs", 180)),
                    seed=int(payload.get("seed", 42)),
                )
            else:
                result = fit_expression(
                    str(payload.get("expression", "")),
                    units=int(payload.get("units", 24)),
                    epochs=int(payload.get("epochs", 400)),
                    activation=str(payload.get("activation", "tanh")),
                    decay=float(payload.get("decay", 0.001)),
                    samples=int(payload.get("samples", 161)),
                    seed=int(payload.get("seed", 42)),
                    learning_rate=float(payload.get("learningRate", 1.0)),
                )
        except (ValueError, TypeError, json.JSONDecodeError, ExpressionError, OverflowError) as error:
            self._send_json({"error": str(error)}, HTTPStatus.BAD_REQUEST)
            return
        self._send_json(result)

    def log_message(self, _format: str, *_args: object) -> None:
        return


def main() -> None:
    address = ("127.0.0.1", 8000)
    print(f"Universal Approximator running at http://{address[0]}:{address[1]}")
    ThreadingHTTPServer(address, AppHandler).serve_forever()


if __name__ == "__main__":
    main()
