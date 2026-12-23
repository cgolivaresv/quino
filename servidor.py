"""Sirve el tablero y atiende el botón «Actualizar».

py servidor.py          solo este PC      (http://localhost:8000)
py servidor.py --red    también tu red    (para verlo en el teléfono)
"""
import json, socket, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from actualizar import actualizar
from verificar import verificar

RAIZ = Path(__file__).resolve().parent
PUERTO = int(next((a for a in sys.argv[1:] if a.isdigit()), 8000))


class Manejador(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        if any(p.startswith(".") for p in self.path.split("?")[0].split("/") if p):
            self.send_error(404)
            return None
        return super().send_head()

    def responder(self, codigo, datos):
        cuerpo = json.dumps(datos, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_POST(self):
        permitidos = {f"localhost:{PUERTO}", f"127.0.0.1:{PUERTO}"}
        origen = self.headers.get("Origin", "").replace("http://", "")
        if (self.path != "/actualizar" or self.client_address[0] != "127.0.0.1"
                or self.headers.get("Host") not in permitidos or origen not in permitidos):
            return self.responder(403, {"error": "Solo se puede actualizar desde este PC."})
        try:
            nuevos = actualizar()
            verificar()
            self.responder(200, {"nuevos": nuevos})
        except Exception as e:
            self.responder(500, {"error": str(e)})


if __name__ == "__main__":
    red = "--red" in sys.argv
    verificar()
    servidor = ThreadingHTTPServer(("0.0.0.0" if red else "127.0.0.1", PUERTO), partial(Manejador, directory=str(RAIZ)))
    print(f"Tablero en http://localhost:{PUERTO}  (Ctrl+C para detener)")
    if red:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(("10.255.255.255", 1))
            print(f"Desde el teléfono, en la misma Wi-Fi: http://{s.getsockname()[0]}:{PUERTO}")
        except OSError:
            print("No pude detectar la dirección de este PC en la red.")
        finally:
            s.close()
        print("Aviso: cualquiera en tu red podrá ver el tablero.")
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
