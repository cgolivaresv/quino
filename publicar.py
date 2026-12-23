"""Arma en _site/ la versión pública del sitio. La usa GitHub Pages.

No incluye tus números (data/mis_numeros.txt) ni sus filas del marcador.
"""
import shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ARCHIVOS = ["index.html", "tema.css", "datos.js", "app.js", "ideas.js", "teoria.js", "sw.js", "manifest.json",
            "icono-192.png", "icono-512.png"]
DATOS = ["kino.csv", "segunda_fuente.csv", "verificacion.json", "predicciones.csv", "experimentos.json",
         "modelo.json", "modelo_grande.json"]


def publicar(destino=RAIZ / "_site"):
    shutil.rmtree(destino, ignore_errors=True)
    (destino / "data").mkdir(parents=True)
    for nombre in ARCHIVOS:
        shutil.copy(RAIZ / nombre, destino / nombre)
    shutil.copytree(RAIZ / "vendor", destino / "vendor")
    for nombre in DATOS:
        origen = RAIZ / "data" / nombre
        if origen.exists():
            shutil.copy(origen, destino / "data" / nombre)
    marcador = destino / "data" / "predicciones.csv"
    if marcador.exists():
        lineas = marcador.read_bytes().splitlines(keepends=True)
        marcador.write_bytes(b"".join(l for l in lineas if "Mis números".encode() not in l))
    # marca la versión pública: oculta lo que solo sirve en tu PC
    pagina = destino / "index.html"
    html = pagina.read_text(encoding="utf-8")
    html = html.replace("</head>", "<style>#botones,#t-tuyos{display:none}</style>\n</head>", 1)
    html = html.replace('<div class="kn">', '<div class="kn">\n<p><strong>Sitio no oficial y sin relación con Lotería.</strong> '
                        'Es un ejercicio de análisis: nada de lo que ves aumenta la probabilidad de ganar. Juego solo para mayores de 18 años.</p>', 1)
    pagina.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    publicar()
    print("Listo: _site/")
