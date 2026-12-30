"""Hava Teli: yalnizca bu bilgisayardan acilir."""
import os, threading, webbrowser, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs"); A = "http://localhost:8777/"
class I(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".task": "application/octet-stream"}
    def __init__(self, *a): super().__init__(*a, directory=K)
    def end_headers(self): self.send_header("Cache-Control", "no-cache"); super().end_headers()
    def log_message(self, *a): pass
ThreadingHTTPServer.request_queue_size = 64; ThreadingHTTPServer.allow_reuse_address = False  # ayni kapida iki sunucu acilmasin
ac = "--sessiz" not in sys.argv
try: s = ThreadingHTTPServer(("127.0.0.1", 8777), I)
except OSError: s = None
if ac: threading.Timer(0.5, webbrowser.open, [A]).start()
if s: print("Hava Teli acik:", A, "\nKapatmak icin bu pencereyi kapat."); s.serve_forever()
