# quino

Tablero de análisis de los sorteos del Kino (2020–2026). Datos de kinohistorico.cl, que no es el sitio oficial de Lotería.

## Verlo en localhost (PowerShell, en tu PC)

    cd $HOME\proyectos\quino
    py -m http.server 8000 --bind 127.0.0.1

Abrir http://localhost:8000. Se detiene con Ctrl+C. También sirve `.\iniciar.cmd`.

## Agregar sorteos nuevos

    py actualizar.py

## Respaldar cambios

    git add -A
    git commit -m "Describe el cambio"
    git push

## Archivos

- `index.html`, `tema.css`: la página
- `app.js`: análisis y gráficos
- `datos.js`: carga `data/kino.csv`
- `vendor/`: D3, incluido para funcionar sin internet
