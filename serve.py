"""Serves public/ locally, without caching."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


port = int(sys.argv[1]) if sys.argv[1:] else 8000
print(f'http://127.0.0.1:{port}')
ThreadingHTTPServer(('127.0.0.1', port), partial(Handler, directory='public')).serve_forever()
