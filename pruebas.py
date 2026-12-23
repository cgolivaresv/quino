"""Pruebas de los programas de datos:  py pruebas.py"""
import shutil, tempfile, unittest
from pathlib import Path

from actualizar import actualizar
from basedatos import crear
from historia import historia
import modelo
from verificar import leer, verificar

DATOS = Path(__file__).resolve().parent / "data"


def sorteo(n, fecha="2030-01-01"):
    return {"draw_number": n, "draw_date": fecha,
            "games": [{"game_code": "KINO", "game_name": "Kino", "winners_count": 0, "numbers": list(range(1, 15))}]}


class Pruebas(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        for nombre in ("kino.csv", "segunda_fuente.csv"):
            shutil.copy(DATOS / nombre, self.tmp / nombre)
        self.filas = leer(self.tmp / "kino.csv")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_datos_validos(self):
        claves = [(x[0], x[2]) for x in self.filas]
        self.assertEqual(len(claves), len(set(claves)), "hay filas repetidas")
        for x in self.filas:
            numeros = [int(n) for n in x[4:]]
            self.assertEqual(len(set(numeros)), 14, x[:3])
            self.assertTrue(all(1 <= n <= 25 for n in numeros), x[:3])

    def test_actualizar(self):
        ultimo = max(int(x[0]) for x in self.filas)
        paginas = lambda p: [sorteo(ultimo + 1), sorteo(ultimo)] if p == 1 else []
        self.assertEqual(actualizar(paginas, self.tmp / "kino.csv"), 1)
        self.assertEqual(actualizar(paginas, self.tmp / "kino.csv"), 0)
        self.assertEqual(len(leer(self.tmp / "kino.csv")), len(self.filas) + 1)

    def test_historia(self):
        primero = min(int(x[0]) for x in self.filas)
        paginas = lambda p: [sorteo(primero), sorteo(primero - 1, "2020-01-01")] if p == 1 else []
        self.assertEqual(historia(paginas, self.tmp / "kino.csv"), 1)
        self.assertEqual(len(leer(self.tmp / "kino.csv")), len(self.filas) + 1)

    def test_verificar(self):
        r = verificar(self.tmp)
        self.assertEqual(r["revisados"], r["iguales"] + len(r["diferencias"]))
        self.assertTrue(all(d["fuente_incompleta"] for d in r["diferencias"]))

    def test_modelo_no_mira_el_futuro(self):
        sorteos = modelo.cargar(self.tmp / "kino.csv")[:130]
        cambiados = sorteos[:120] + [{**s, "numeros": frozenset(range(1, 15))} for s in sorteos[120:]]
        fecha = modelo.proximo(sorteos)[1]
        self.assertEqual(modelo.variables(sorteos, fecha)[120], modelo.variables(cambiados, fecha)[120])

    def test_prediccion_no_se_reemplaza(self):
        ruta = self.tmp / "predicciones.csv"
        sorteos = modelo.cargar(self.tmp / "kino.csv")
        numero, fecha = modelo.proximo(sorteos)
        modelo.anotar(numero, fecha, list(range(1, 15)), "a", ruta)
        self.assertEqual(modelo.anotar(numero, fecha, list(range(12, 26)), "b", ruta), list(range(1, 15)))

    def test_base_de_datos(self):
        db = crear(self.tmp)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM resultados").fetchone()[0], len(self.filas))
        self.assertEqual(db.execute("SELECT COUNT(*) FROM numeros").fetchone()[0], 14 * len(self.filas))
        db.close()


if __name__ == "__main__":
    unittest.main()
