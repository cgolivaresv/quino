"""Entrena modelos con el historial y propone 14 números para el próximo sorteo de Kino.

    py modelo.py

Solo usa Python, sin instalar nada. Tarda menos de un minuto.
Cada predicción queda anotada en data/predicciones.csv para compararla después.
"""
import csv, json, math, random
from datetime import date, timedelta
from pathlib import Path

DATOS = Path(__file__).resolve().parent / "data"
NUMEROS = range(1, 26)
CALENTAMIENTO = 100   # sorteos que solo sirven para calcular las primeras estadísticas
CADA = 100            # cada cuántos sorteos se vuelve a entrenar al evaluar
PRUEBA = 300          # últimos sorteos, reservados para el examen final


def cargar(ruta=DATOS / "kino.csv"):
    """Devuelve los sorteos de Kino, del más antiguo al más nuevo, con las otras categorías."""
    por_sorteo = {}
    with open(ruta, encoding="utf-8-sig", newline="") as f:
        for x in list(csv.reader(f, delimiter=";"))[1:]:
            s = por_sorteo.setdefault(int(x[0]), {"sorteo": int(x[0]), "otros": []})
            numeros = frozenset(map(int, x[4:]))
            if x[2] == "Kino":
                d, m, a = map(int, x[1].split("-"))
                s["fecha"], s["numeros"] = date(a, m, d), numeros
            else:
                s["otros"].append(numeros)
    return [por_sorteo[k] for k in sorted(por_sorteo) if "numeros" in por_sorteo[k]]


def proximo(sorteos):
    """Número y fecha estimada del sorteo siguiente (miércoles, viernes o domingo)."""
    fecha = sorteos[-1]["fecha"] + timedelta(days=1)
    while fecha.weekday() not in (2, 4, 6):
        fecha += timedelta(days=1)
    return sorteos[-1]["sorteo"] + 1, fecha


def variables(sorteos, fecha_siguiente):
    """Para cada sorteo t (y el próximo), 25 filas calculadas SOLO con los sorteos anteriores a t."""
    total = [0] * 26
    por_dia = {}
    por_mes = {}
    pares = [[0] * 26 for _ in range(26)]       # pares[i][j]: veces que j salió justo después de i
    juntos = [[0] * 26 for _ in range(26)]      # juntos[i][j]: veces que salieron en el mismo sorteo
    atraso = [0] * 26
    salida = []
    for t in range(len(sorteos) + 1):
        fecha = sorteos[t]["fecha"] if t < len(sorteos) else fecha_siguiente
        if t >= CALENTAMIENTO:
            ultimo = sorteos[t - 1]
            ventanas = [sorteos[t - w:t] for w in (5, 10, 20, 30, 50, 100)]
            dia = por_dia.get(fecha.weekday(), [0, [0] * 26])
            mes = por_mes.get(fecha.month, [0, [0] * 26])
            filas = []
            for n in NUMEROS:
                v = [sum(n in s["numeros"] for s in w) / len(w) - 0.56 for w in ventanas]
                v.append(total[n] / t - 0.56)
                v += [1.0 if n in sorteos[t - k]["numeros"] else 0.0 for k in (1, 2, 3, 4, 5)]
                v.append(min(atraso[n], 10) / 10)
                v.append(sum(n in o for o in ultimo["otros"]) / max(1, len(ultimo["otros"])) - 0.56)
                v.append(sum(pares[i][n] / max(1, total[i]) for i in ultimo["numeros"]) / 14 - 0.56)
                v.append(sum(juntos[i][n] / max(1, total[i]) for i in ultimo["numeros"] if i != n) / 14 - 0.5)
                v.append(dia[1][n] / dia[0] - 0.56 if dia[0] else 0.0)
                v.append(mes[1][n] / mes[0] - 0.56 if mes[0] else 0.0)
                filas.append(v)
            salida.append(filas)
        else:
            salida.append(None)
        if t == len(sorteos):
            break
        actual = sorteos[t]["numeros"]
        d = por_dia.setdefault(fecha.weekday(), [0, [0] * 26])
        m = por_mes.setdefault(fecha.month, [0, [0] * 26])
        d[0] += 1
        m[0] += 1
        for n in NUMEROS:
            atraso[n] = 0 if n in actual else atraso[n] + 1
        for n in actual:
            total[n] += 1
            d[1][n] += 1
            m[1][n] += 1
            for j in actual:
                juntos[n][j] += 1
            if t:
                for i in sorteos[t - 1]["numeros"]:
                    pares[i][n] += 1
    return salida


def escalar(filas):
    n, k = len(filas), len(filas[0])
    media = [sum(f[i] for f in filas) / n for i in range(k)]
    desv = [math.sqrt(sum((f[i] - media[i]) ** 2 for f in filas) / n) or 1.0 for i in range(k)]
    return lambda f: [(f[i] - media[i]) / desv[i] for i in range(k)]


def sigmoide(z):
    return 1 / (1 + math.exp(-max(-30.0, min(30.0, z))))


def regresion(x, y):
    """Regresión logística."""
    k = len(x[0])
    w, b = [0.0] * k, math.log(0.56 / 0.44)
    az = random.Random(1)
    orden = list(range(len(x)))
    for epoca in range(15):
        az.shuffle(orden)
        paso = 0.01 / (1 + epoca)
        for i in orden:
            f = x[i]
            e = sigmoide(b + sum(a * c for a, c in zip(w, f))) - y[i]
            w = [a - paso * (e * c + 0.0005 * a) for a, c in zip(w, f)]
            b -= paso * e
    return lambda f: sigmoide(b + sum(a * c for a, c in zip(w, f)))


def red(x, y, ocultas=6):
    """Red neuronal de una capa oculta."""
    k = len(x[0])
    az = random.Random(2)
    W = [[az.uniform(-0.2, 0.2) for _ in range(k)] for _ in range(ocultas)]
    c = [0.0] * ocultas
    v = [az.uniform(-0.2, 0.2) for _ in range(ocultas)]
    b = math.log(0.56 / 0.44)
    orden = list(range(len(x)))

    def capa(f):
        return [math.tanh(c[j] + sum(a * q for a, q in zip(W[j], f))) for j in range(ocultas)]

    for epoca in range(15):
        az.shuffle(orden)
        paso = 0.01 / (1 + epoca)
        for i in orden:
            f = x[i]
            h = capa(f)
            e = sigmoide(b + sum(a * q for a, q in zip(v, h))) - y[i]
            for j in range(ocultas):
                g = e * v[j] * (1 - h[j] * h[j])
                v[j] -= paso * (e * h[j] + 0.0005 * v[j])
                W[j] = [a - paso * (g * q + 0.0005 * a) for a, q in zip(W[j], f)]
                c[j] -= paso * g
            b -= paso * e
    return lambda f: sigmoide(b + sum(a * q for a, q in zip(v, capa(f))))


MODELOS = {"Regresión logística": regresion, "Red neuronal": red}


def entrenar(metodo, filas, sorteos, hasta):
    """Entrena con los sorteos anteriores a `hasta` y devuelve un puntuador de 25 filas."""
    x = [f for t in range(CALENTAMIENTO, hasta) for f in filas[t]]
    y = [1.0 if n in sorteos[t]["numeros"] else 0.0 for t in range(CALENTAMIENTO, hasta) for n in NUMEROS]
    norma = escalar(x)
    modelo = metodo([norma(f) for f in x], y)
    return lambda grupo: [modelo(norma(f)) for f in grupo]


def elegir(puntos):
    return sorted(sorted(NUMEROS, key=lambda n: (-puntos[n - 1], n))[:14])


def evaluar(metodo, filas, sorteos, desde, hasta):
    """Aciertos sorteo a sorteo, entrenando siempre solo con el pasado."""
    aciertos = []
    for bloque in range(desde, hasta, CADA):
        puntuar = entrenar(metodo, filas, sorteos, bloque)
        for t in range(bloque, min(bloque + CADA, hasta)):
            aciertos.append(len(sorteos[t]["numeros"] & set(elegir(puntuar(filas[t])))))
    return aciertos


def resumen(aciertos):
    n = len(aciertos)
    media = sum(aciertos) / n
    margen = 1.96 * math.sqrt(14 * 0.56 * 0.44 * 11 / 24 / n)
    return {"sorteos": n, "promedio": round(media, 3), "diez_o_mas": sum(a >= 10 for a in aciertos),
            "azar": 7.84, "azar_desde": round(7.84 - margen, 3), "azar_hasta": round(7.84 + margen, 3)}


def anotar(sorteo, fecha, numeros, modelo, ruta=DATOS / "predicciones.csv"):
    """Guarda la predicción. La primera de cada modelo y sorteo no se reemplaza."""
    if ruta.exists():
        with open(ruta, encoding="utf-8-sig", newline="") as f:
            previas = list(csv.reader(f, delimiter=";"))[1:]
    else:
        previas = []
    for x in previas:
        if int(x[0]) == sorteo and x[2] == modelo:
            return [int(n) for n in x[3].split()]
    previas.append([str(sorteo), fecha.isoformat(), modelo, " ".join(map(str, numeros))])
    with open(ruta, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";", lineterminator="\r\n")
        w.writerow(["Sorteo", "Fecha estimada", "Modelo", "Numeros"])
        w.writerows(previas)
    return numeros


def principal():
    sorteos = cargar()
    numero, fecha = proximo(sorteos)
    print("Calculando estadísticas...")
    filas = variables(sorteos, fecha)
    n = len(sorteos)
    corte = n - PRUEBA
    validacion = {}
    for nombre, metodo in MODELOS.items():
        print(f"Probando: {nombre}...")
        validacion[nombre] = resumen(evaluar(metodo, filas, sorteos, corte - PRUEBA, corte))
    elegido = max(validacion, key=lambda k: validacion[k]["promedio"])
    print(f"Examen final de {elegido} en {PRUEBA} sorteos que no se usaron para elegirlo...")
    examen = resumen(evaluar(MODELOS[elegido], filas, sorteos, corte, n))
    puntos = entrenar(MODELOS[elegido], filas, sorteos, n)(filas[n])
    numeros = anotar(numero, fecha, elegir(puntos), "Modelo base")
    propios = DATOS / "mis_numeros.txt"
    if propios.exists():
        mios = sorted(int(v) for v in propios.read_text(encoding="utf-8").split())
        anotar(numero, fecha, mios, "Mis números")
    informe = {"sorteo": numero, "fecha": fecha.isoformat(), "modelo": elegido, "numeros": numeros,
               "validacion": validacion, "examen": examen,
               "probabilidades": {str(i): round(p, 4) for i, p in zip(NUMEROS, puntos)}}
    (DATOS / "modelo.json").write_text(json.dumps(informe, ensure_ascii=False, indent=1), encoding="utf-8")
    print()
    for nombre, r in validacion.items():
        print(f"  {nombre}: {r['promedio']} aciertos promedio al elegir el modelo")
    print(f"  Examen final: {examen['promedio']} (azar {examen['azar']}, rango normal {examen['azar_desde']} a {examen['azar_hasta']})")
    print(f"\nSorteo {numero} ({fecha:%d-%m-%Y}): {' '.join(map(str, numeros))}")
    print(f"Probabilidades del modelo: de {min(puntos):.1%} a {max(puntos):.1%} (al azar, 56%).")


if __name__ == "__main__":
    principal()
