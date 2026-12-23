"""Agrega a data/kino.csv los sorteos nuevos publicados en kinohistorico.cl."""
import csv, json, os, urllib.request
from pathlib import Path

CSV = Path(__file__).resolve().parent / "data" / "kino.csv"
API = "https://api.kinohistorico.cl/draws?page={}&limit=50"


def bajar(pagina):
    pedido = urllib.request.Request(API.format(pagina), headers={"User-Agent": "quino/1.0"})
    with urllib.request.urlopen(pedido, timeout=30) as r:
        return json.load(r)["data"]


def filas_de(sorteo):
    a, m, d = sorteo["draw_date"][:10].split("-")
    for juego in sorteo["games"]:
        nums = sorted(int(n) for n in juego["numbers"])
        if len(set(nums)) != 14 or nums[0] < 1 or nums[-1] > 25:
            raise ValueError(f"Sorteo {sorteo['draw_number']}, {juego['game_name']}: números inválidos {nums}")
        yield [str(sorteo["draw_number"]), f"{d}-{m}-{a}", juego["game_name"], str(juego["winners_count"]), *map(str, nums)]


def actualizar(descargar=bajar, ruta=CSV):
    with open(ruta, encoding="utf-8-sig", newline="") as f:
        cabecera, *filas = list(csv.reader(f, delimiter=";"))
    ultimo = max(int(x[0]) for x in filas)
    nuevas, vistos, pagina = [], set(), 1
    while True:
        lote = descargar(pagina)
        if not lote:
            raise RuntimeError(f"La descarga terminó antes de llegar al sorteo {ultimo}; no se cambió nada.")
        for s in lote:
            n = int(s["draw_number"])
            if n > ultimo and n not in vistos:
                vistos.add(n)
                nuevas.extend(filas_de(s))
        if min(int(s["draw_number"]) for s in lote) <= ultimo:
            break
        pagina += 1
    if not nuevas:
        print(f"Sin sorteos nuevos. El último es el {ultimo}.")
        return 0
    todas = sorted(nuevas + filas, key=lambda x: -int(x[0]))
    tmp = Path(f"{ruta}.tmp")
    with open(tmp, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";", lineterminator="\r\n")
        w.writerow(cabecera)
        w.writerows(todas)
    os.replace(tmp, ruta)
    print(f"Se agregaron {len(vistos)} sorteos ({len(nuevas)} filas). Último: {todas[0][0]}.")
    return len(vistos)


if __name__ == "__main__":
    actualizar()
    from verificar import verificar
    verificar()
