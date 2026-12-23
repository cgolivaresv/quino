"""Agrega a data/kino.csv los sorteos anteriores al más antiguo guardado."""
import csv, os
from pathlib import Path
from actualizar import CSV, bajar, filas_de


def historia(descargar=bajar, ruta=CSV):
    with open(ruta, encoding="utf-8-sig", newline="") as f:
        cabecera, *filas = list(csv.reader(f, delimiter=";"))
    primero = min(int(x[0]) for x in filas)
    nuevas, vistos, omitidas, pagina = [], set(), 0, 1
    while True:
        lote = descargar(pagina)
        if not lote:
            break
        for s in lote:
            n = int(s["draw_number"])
            if n >= primero or n in vistos:
                continue
            vistos.add(n)
            for juego in s["games"]:
                try:
                    nuevas.extend(filas_de({**s, "games": [juego]}))
                except (ValueError, KeyError, TypeError):
                    omitidas += 1
        print(f"Página {pagina}: {len(vistos)} sorteos antiguos hasta ahora", end="\r")
        pagina += 1
    if not nuevas:
        print(f"\nLa fuente no tiene sorteos anteriores al {primero}.")
        return 0
    todas = sorted(filas + nuevas, key=lambda x: -int(x[0]))
    tmp = Path(f"{ruta}.tmp")
    with open(tmp, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";", lineterminator="\r\n")
        w.writerow(cabecera)
        w.writerows(todas)
    os.replace(tmp, ruta)
    print(f"\nSe agregaron {len(vistos)} sorteos antiguos ({len(nuevas)} filas). Juegos omitidos por formato distinto: {omitidas}.")
    return len(vistos)


if __name__ == "__main__":
    historia()
