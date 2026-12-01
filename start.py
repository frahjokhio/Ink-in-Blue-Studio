"""
Start Ink in Blue Studio + local Codex App Server with one command.

Usage:
  python start.py
"""

from __future__ import annotations

import atexit
import os
import signal
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
API_PORT = 8000
CODEX_PORT = 4500
CODEX_READYZ = f"http://{HOST}:{CODEX_PORT}/readyz"
CODEX_LISTEN = f"ws://{HOST}:{CODEX_PORT}"

_codex_proc: subprocess.Popen[str] | None = None
_started_codex = False


def _port_open(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.4)
        return sock.connect_ex((HOST, port)) == 0


def _codex_ready() -> bool:
    try:
        with urllib.request.urlopen(CODEX_READYZ, timeout=1.5) as response:
            return int(getattr(response, "status", 200) or 200) == 200
    except (urllib.error.URLError, TimeoutError, OSError):
        return False


def _find_codex_cli() -> str:
    from shutil import which

    found = which("codex")
    if found:
        return found
    raise RuntimeError(
        "Could not find `codex` on PATH. Install/authenticate Codex CLI first, "
        "then retry: python start.py"
    )


def ensure_codex_app_server() -> None:
    global _codex_proc, _started_codex

    if _codex_ready():
        print(f"[ok] Codex App Server already running on {CODEX_LISTEN}")
        return

    if _port_open(CODEX_PORT) and not _codex_ready():
        raise RuntimeError(
            f"Port {CODEX_PORT} is in use, but {CODEX_READYZ} is not ready. "
            "Stop whatever is using that port, then retry."
        )

    codex = _find_codex_cli()
    print(f"[..] Starting Codex App Server → {CODEX_LISTEN}")
    creationflags = 0
    if os.name == "nt":
        # New process group so FastAPI Ctrl+C does not instantly kill Codex mid-cleanup,
        # while we can still terminate the tree on exit if we started it.
        creationflags = subprocess.CREATE_NEW_PROCESS_GROUP  # type: ignore[attr-defined]

    _codex_proc = subprocess.Popen(
        [codex, "app-server", "--listen", CODEX_LISTEN],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        text=True,
        creationflags=creationflags,
    )
    _started_codex = True

    deadline = time.time() + 20
    while time.time() < deadline:
        if _codex_proc.poll() is not None:
            raise RuntimeError(
                "Codex App Server exited immediately. "
                "Run manually to inspect errors:\n"
                f"  codex app-server --listen {CODEX_LISTEN}"
            )
        if _codex_ready():
            print(f"[ok] Codex App Server ready ({CODEX_READYZ})")
            return
        time.sleep(0.35)

    stop_codex_if_started()
    raise RuntimeError(
        f"Timed out waiting for Codex App Server at {CODEX_READYZ}. "
        f"Try: codex app-server --listen {CODEX_LISTEN}"
    )


def stop_codex_if_started() -> None:
    global _codex_proc, _started_codex
    if not _started_codex or _codex_proc is None:
        return
    proc = _codex_proc
    _codex_proc = None
    _started_codex = False
    if proc.poll() is not None:
        return
    print("[..] Stopping Codex App Server started by this script…")
    try:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                check=False,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        else:
            proc.send_signal(signal.SIGTERM)
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
    except Exception as exc:  # noqa: BLE001
        print(f"[warn] Could not stop Codex cleanly: {exc}")


def main() -> int:
    os.chdir(ROOT)
    atexit.register(stop_codex_if_started)

    try:
        ensure_codex_app_server()
    except Exception as exc:  # noqa: BLE001
        print(f"[error] {exc}", file=sys.stderr)
        return 1

    print(f"[..] Starting FastAPI → http://{HOST}:{API_PORT}")
    print("     Press Ctrl+C to stop the app (and Codex if this script started it).")
    cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "app.main:app",
        "--host",
        HOST,
        "--port",
        str(API_PORT),
        "--reload",
    ]
    try:
        return subprocess.call(cmd, cwd=str(ROOT))
    except KeyboardInterrupt:
        return 0
    finally:
        stop_codex_if_started()


if __name__ == "__main__":
    raise SystemExit(main())
