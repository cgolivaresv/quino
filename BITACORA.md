# Bitácora

Resumen de lo hecho hasta el 22-12-2026. La explicación con teoría está en la pestaña **Teoría** del sitio.

## Datos
- 939 sorteos (2383 a 3321, 23-12-2020 a 20-12-2026), 5.762 filas, desde kinohistorico.cl (no oficial).
- Contraste con loteria.cl y prensa: 36 filas; 34 iguales y 2 en que la fuente traía un número menos.

## Tablero
- Análisis y gráficos por categoría y período.
- 105 ideas seleccionadas en cuatro tandas e implementadas, con las limitaciones de abajo.

## Preguntas y resultados
| Pregunta | Resultado |
|---|---|
| ¿Hay sesgo o memoria? | 104 pruebas, 7 con p<0,05, ninguna resiste la corrección. 300 parejas: ninguna. |
| ¿Sirve seguir calientes o fríos? (639 sorteos, 8 ventanas) | Entre 7,75 y 7,93 aciertos; azar 7,84. |
| ¿Sirve una regresión logística? | 7,79 en 300 sorteos no vistos. |
| ¿Sirven más parámetros? (1.121 a 6.580.225) | Hasta 14,00 en lo visto; 7,67 a 7,91 en lo nuevo. |
| Los números propios, en 939 sorteos | 7,78 de promedio; 10 o más en 67 (esperado 83); máximo 12. |

## Propuestas anotadas
Ver `data/predicciones.csv`. Primera comparación: sorteo 3322.

## Limitaciones
- La segunda fuente se completa a mano.
- `historia.py` y la descarga del botón «Actualizar ahora» no se probaron contra el sitio real.
- Los premios no vienen en los datos; hay que escribirlos.
- La actualización no es automática.
- En el teléfono, sin el PC encendido no funciona.
- El artefacto publicado en claude.ai quedó en la versión anterior; esta es la del repositorio.
