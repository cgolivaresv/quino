"""Redes neuronales con cada vez más parámetros, comparadas en sorteos vistos y no vistos.

    py -m pip install numpy      (una sola vez)
    py modelo_grande.py
    py modelo_grande.py --maximo    (agrega una red de 6,5 millones; tarda varios minutos)
"""
import json
import sys

try:
    import numpy as np
except ImportError:
    raise SystemExit("Falta numpy. Ejecuta:  py -m pip install numpy")

from modelo import CALENTAMIENTO, DATOS, NUMEROS, PRUEBA, anotar, cargar, elegir, proximo, resumen, variables

REZAGOS = 20
TAMANOS = [(8,), (64, 32), (256, 128), (512, 512, 256)]


def entradas(sorteos, fecha):
    """A las variables de modelo.py suma la historia reciente de cada número y el sorteo anterior completo."""
    base = variables(sorteos, fecha)
    n = len(sorteos)
    presente = np.zeros((n + 1, 25), dtype=np.float32)
    for t, s in enumerate(sorteos):
        presente[t, [v - 1 for v in s["numeros"]]] = 1
    cual = np.eye(25, dtype=np.float32)
    bloques = []
    for t in range(CALENTAMIENTO, n + 1):
        rezagos = presente[t - REZAGOS:t][::-1].T                  # 25 x REZAGOS
        anteriores = np.tile(presente[t - 3:t].ravel(), (25, 1))   # los 3 sorteos anteriores completos
        bloques.append(np.hstack([np.array(base[t], dtype=np.float32), rezagos, anteriores, cual]))
    x = np.stack(bloques)                                          # sorteos x 25 x variables
    y = presente[CALENTAMIENTO:n]
    return x, y


def entrenar(x, y, capas, vueltas=30, lote=256):
    az = np.random.default_rng(7)
    x2, y2 = x.reshape(-1, x.shape[-1]), y.reshape(-1, 1)
    medidas = [x2.shape[1], *capas, 1]
    pesos = [(az.standard_normal((a, b)) * np.sqrt(1 / a)).astype(np.float32) for a, b in zip(medidas, medidas[1:])]
    sesgos = [np.zeros(b, dtype=np.float32) for b in medidas[1:]]
    params = pesos + sesgos
    m = [np.zeros_like(p) for p in params]
    v = [np.zeros_like(p) for p in params]
    paso = 0
    for _ in range(vueltas):
        orden = az.permutation(len(x2))
        for i in range(0, len(x2), lote):
            idx = orden[i:i + lote]
            h = [x2[idx]]
            for w, b in zip(pesos[:-1], sesgos[:-1]):
                h.append(np.tanh(h[-1] @ w + b))
            p = 1 / (1 + np.exp(-np.clip(h[-1] @ pesos[-1] + sesgos[-1], -30, 30)))
            e = (p - y2[idx]) / len(idx)
            gw, gb = [None] * len(pesos), [None] * len(pesos)
            for k in range(len(pesos) - 1, -1, -1):
                gw[k], gb[k] = h[k].T @ e, e.sum(0)
                if k:
                    e = (e @ pesos[k].T) * (1 - h[k] ** 2)
            paso += 1
            for j, g in enumerate(gw + gb):
                m[j] = 0.9 * m[j] + 0.1 * g
                v[j] = 0.999 * v[j] + 0.001 * g * g
                params[j] -= 0.001 * (m[j] / (1 - 0.9 ** paso)) / (np.sqrt(v[j] / (1 - 0.999 ** paso)) + 1e-8)

    def puntuar(z):
        h = z.reshape(-1, z.shape[-1])
        for w, b in zip(pesos[:-1], sesgos[:-1]):
            h = np.tanh(h @ w + b)
        return (1 / (1 + np.exp(-np.clip(h @ pesos[-1] + sesgos[-1], -30, 30)))).reshape(-1, 25)

    return puntuar, sum(p.size for p in params)


def aciertos(puntos, y):
    return [int(sum(y[t, n - 1] for n in elegir(list(puntos[t])))) for t in range(len(y))]


def principal():
    sorteos = cargar()
    numero, fecha = proximo(sorteos)
    print("Calculando estadísticas...")
    x, y = entradas(sorteos, fecha)
    pasado, siguiente = x[:-1], x[-1:]
    media, desv = pasado[:-PRUEBA].mean((0, 1)), pasado[:-PRUEBA].std((0, 1))
    desv[desv == 0] = 1
    pasado, siguiente = (pasado - media) / desv, (siguiente - media) / desv
    print(f"{x.shape[-1]} variables por número. Se entrena con {len(y) - PRUEBA} sorteos y se examina con {PRUEBA}.\n")
    print(f"{'Parámetros':>12} {'Sorteos vistos':>16} {'Sorteos nuevos':>16}")
    tabla = []
    pruebas = [(capas, 30) for capas in TAMANOS]
    if "--maximo" in sys.argv:
        pruebas.append(((2048, 2048, 1024), 12))
    for capas, vueltas in pruebas:
        puntuar, cuantos = entrenar(pasado[:-PRUEBA], y[:-PRUEBA], capas, vueltas)
        visto = resumen(aciertos(puntuar(pasado[:-PRUEBA]), y[:-PRUEBA]))["promedio"]
        nuevo = resumen(aciertos(puntuar(pasado[-PRUEBA:]), y[-PRUEBA:]))
        tabla.append({"parametros": cuantos, "vistos": visto, "nuevos": nuevo["promedio"]})
        print(f"{cuantos:>12,} {visto:>16.2f} {nuevo['promedio']:>16.2f}".replace(",", "."))
    print(f"\nAl azar: 7,84 (en {PRUEBA} sorteos, normal entre {nuevo['azar_desde']} y {nuevo['azar_hasta']})")
    puntuar, _ = entrenar(pasado, y, TAMANOS[-1])
    p = [float(v) for v in puntuar(siguiente)[0]]
    numeros = anotar(numero, fecha, elegir(p), "Red grande")
    informe = {"sorteo": numero, "tabla": tabla, "numeros": numeros}
    (DATOS / "modelo_grande.json").write_text(json.dumps(informe, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\nRed grande, sorteo {numero}: {' '.join(map(str, numeros))}")
    print(f"Sus probabilidades van de {min(p):.1%} a {max(p):.1%} (al azar, 56%).")


if __name__ == "__main__":
    principal()
