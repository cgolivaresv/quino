"""Contrasta data/kino.csv con data/segunda_fuente.csv y guarda data/verificacion.json.

Para ampliar la revisión, agrega filas a segunda_fuente.csv:
Sorteo;Categoria;Fuente;Numeros   (los números separados por espacios)
"""
import csv, json
from datetime import date
from pathlib import Path

DATOS = Path(__file__).resolve().parent / "data"


def leer(ruta):
    with open(ruta, encoding="utf-8-sig", newline="") as f:
        return list(csv.reader(f, delimiter=";"))[1:]


def verificar(datos=DATOS):
    propios = {(int(x[0]), x[2]): {int(n) for n in x[4:]} for x in leer(datos / "kino.csv")}
    iguales, diferencias, revisados = 0, [], set()
    segunda = datos / "segunda_fuente.csv"
    for sorteo, categoria, fuente, numeros in (leer(segunda) if segunda.exists() else []):
        clave = (int(sorteo), categoria)
        otros = {int(n) for n in numeros.split()}
        revisados.add(clave)
        if propios.get(clave) == otros:
            iguales += 1
            continue
        nuestros = propios.get(clave, set())
        diferencias.append({"sorteo": clave[0], "categoria": categoria, "fuente": fuente,
                            "faltan_en_fuente": sorted(nuestros - otros), "sobran_en_fuente": sorted(otros - nuestros),
                            "fuente_incompleta": len(otros) != 14})
    informe = {"fecha": date.today().isoformat(), "total": len(propios), "revisados": len(revisados & set(propios)),
               "iguales": iguales, "diferencias": diferencias}
    (datos / "verificacion.json").write_text(json.dumps(informe, ensure_ascii=False, indent=1), encoding="utf-8")
    return informe


if __name__ == "__main__":
    r = verificar()
    print(f"Revisadas {r['revisados']} de {r['total']} filas: {r['iguales']} iguales, {len(r['diferencias'])} con diferencias.")
