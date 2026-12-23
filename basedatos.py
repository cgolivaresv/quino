"""Crea data/kino.db (SQLite) a partir de data/kino.csv.

Ejemplo:  py basedatos.py "SELECT categoria, SUM(ganadores) FROM resultados GROUP BY 1"
"""
import csv, sqlite3, sys
from pathlib import Path

DATOS = Path(__file__).resolve().parent / "data"


def crear(datos=DATOS):
    with open(datos / "kino.csv", encoding="utf-8-sig", newline="") as f:
        filas = list(csv.reader(f, delimiter=";"))[1:]
    db = sqlite3.connect(datos / "kino.db")
    with db:
        db.execute("DROP TABLE IF EXISTS resultados")
        db.execute("DROP TABLE IF EXISTS numeros")
        db.execute("CREATE TABLE resultados(sorteo INT, fecha TEXT, categoria TEXT, ganadores INT, PRIMARY KEY(sorteo, categoria))")
        db.execute("CREATE TABLE numeros(sorteo INT, categoria TEXT, numero INT)")
        for x in filas:
            d, m, a = x[1].split("-")
            db.execute("INSERT INTO resultados VALUES(?,?,?,?)", (int(x[0]), f"{a}-{m}-{d}", x[2], int(x[3])))
            db.executemany("INSERT INTO numeros VALUES(?,?,?)", [(int(x[0]), x[2], int(n)) for n in x[4:]])
    return db


if __name__ == "__main__":
    base = crear()
    if len(sys.argv) > 1:
        for fila in base.execute(sys.argv[1]):
            print(*fila, sep=" | ")
    else:
        print("Base creada en data/kino.db")
