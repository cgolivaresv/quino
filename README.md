# quino

Tablero de análisis de los sorteos del Kino (2020–2026). Datos de kinohistorico.cl, que no es el sitio oficial de Lotería.

La explicación completa está en la pestaña **Teoría** y el resumen de lo hecho en [BITACORA.md](BITACORA.md).

## Verlo en tu PC (PowerShell)

    cd $HOME\proyectos\quino
    py servidor.py

Abrir http://localhost:8000. Se detiene con Ctrl+C. También sirve `.\iniciar.cmd`.
No cierres la ventana mientras lo uses.

## Verlo en el teléfono (misma Wi-Fi)

    py servidor.py --red

La ventana muestra la dirección para el teléfono. Si Windows pregunta, permite solo redes privadas.
Cualquiera en tu red podrá ver el tablero. En el teléfono se puede «Agregar a pantalla de inicio», pero la copia sin conexión solo funciona en localhost.

## Datos (PowerShell)

    py actualizar.py      sorteos nuevos (o el botón «Actualizar ahora» en la pestaña Datos)
    py historia.py        sorteos anteriores a diciembre de 2020, si la fuente los tiene
    py verificar.py       contrasta con data/segunda_fuente.csv
    py basedatos.py       crea data/kino.db (SQLite)

## Sitio público (GitHub Pages)

Con el repositorio público y Settings > Pages > Source = «GitHub Actions», cada cambio en `main` publica el sitio.
También se vuelve a publicar lunes, jueves y sábado, intentando traer el sorteo nuevo. La versión pública no muestra tus números.

## Modelo

    py modelo.py          entrena y propone 14 números para el próximo sorteo (tarda menos de un minuto)

    py -m pip install numpy      (una sola vez)
    py modelo_grande.py          compara redes de distinto tamaño

Tus números fijos están en `data/mis_numeros.txt`; `py modelo.py` los anota en el marcador junto a las propuestas.

Cada propuesta queda en `data/predicciones.csv`. Ningún modelo cambia la probabilidad de un sorteo al azar.

## Pruebas

    py pruebas.py         programas de datos

Con el servidor encendido, http://localhost:8000/pruebas.html revisa los cálculos de la página.

## Respaldar cambios (PowerShell)

    git add -A
    git commit -m "Describe el cambio"
    git push

## Archivos

- `index.html`, `tema.css`: la página
- `app.js`, `ideas.js`: análisis, juegos y gráficos
- `teoria.js`: la pestaña Teoría
- `datos.js`: carga `data/kino.csv`
- `servidor.py`: sirve la página y atiende el botón de actualizar
- `vendor/`: D3, incluido para funcionar sin internet
