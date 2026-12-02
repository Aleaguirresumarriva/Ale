# Prototipo v0 del mapa AS-IS de alimentos

Prototipo visual y navegable de la investigación v0.2.1 (corte 01/12/2026, cierre D103 / CV-308). **Es una representación visual del material existente. No constituye una nueva validación jurídica.** No cambia niveles, estados de fuente ni textos.

## Cómo abrirlo

1. Abra `index.html` con doble clic en cualquier navegador actual (Chrome, Edge, Firefox o Safari). No necesita servidor, conexión a internet ni Figma: los datos se cargan desde `datos/datos.js`.
2. Si su navegador bloquea archivos locales, sirva la carpeta:

   ```bash
   cd proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v0 && python3 -m http.server 8000
   ```

   y abra `http://localhost:8000`.

Enlaces directos (se pueden guardar como marcadores): `#panorama-rutas`, `#panorama-modulos`, `#panorama-dominios`, `#modulo-R1` … `#modulo-R7`, `#modulo-F1`, `#indice`, `#nodo-R1-03` (para R4-06.1, `#nodo-R4-06-1`).

## Qué contiene

| Vista | Qué muestra | Fuente |
| --- | --- | --- |
| Panorama › Rutas y relaciones | Las 41 rutas del catálogo v0.2 por familia de código y las 21 relaciones documentadas, con su estado en la v0.2.1 | DOCX T288, T446, T447 (v0.2 §5) y T319 (C6 §3) |
| Panorama › Módulos | Módulos de ruta R1–R7 y Fase 1 con su distribución por nivel; módulos M00–M28 por bloque, con los módulos de ruta que los declaran | DOCX T286, T287, T297 |
| Panorama › Dependencias entre dominios | 11 dominios y las dependencias X-001 a X-032 | DOCX T317, T318 (C6 §1 y §2) |
| Módulos | Cada módulo de ruta con sus etapas (submódulos) plegables y sus decisiones; modo de carriles por actor o perspectiva; conexiones documentadas con otros módulos | ZIP `datos/decisiones.csv` + submódulos T002, T027, T045, T072, T151, T213, T297 + plazos de las matrices de ruta (T007, T011, T015, T035, T040, T048, T056, T065) |
| Índice de decisiones | Tabla filtrable de las 341 entradas | ZIP `datos/decisiones.csv` |
| Ficha (panel lateral) | Todo lo que la fuente registra del elemento, sus vínculos, alertas, pendientes, hallazgos y restricciones, y el registro de origen. Lo que la fuente no registra se dice expresamente | Todas las anteriores + matriz, pendientes, hallazgos y restricciones del ZIP |

Navegación: arrastre para desplazar, rueda o botones +/− para el zoom, ⤢ para ajustar; búsqueda por ID o texto (flechas y Enter); filtros por módulo, actor y nivel; «Atrás» en la ficha; «Vista general» para volver.

## Estructura

```
prototipo_mapa_v0/
├── index.html                 Interfaz (sin datos jurídicos)
├── css/estilos.css            Presentación
├── js/base.js                 Acceso a los datos e índices (solo lectura)
├── js/panorama.js             Vista panorámica (SVG con zoom y desplazamiento)
├── js/modulos.js              Vista por módulos y carriles
├── js/ficha.js                Fichas de cada tipo de elemento
├── js/app.js                  Navegación, búsqueda, filtros, índice
├── datos/                     GENERADO: no editar a mano
│   ├── datos.js               Todos los conjuntos en un solo archivo (lo que carga la página)
│   └── *.json                 Los mismos conjuntos por separado, para revisión y otros usos
├── herramientas/
│   ├── construir_datos.py     Genera datos/ desde 00_originales
│   └── trazabilidad.py        Genera trazabilidad_nodos.csv y cifras de cobertura
└── trazabilidad_nodos.csv     Cada elemento visual con su ID documental, su método de vínculo y su registro de origen
```

Para regenerar los datos desde los originales (desde la raíz del repositorio):

```bash
python3 -I proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v0/herramientas/construir_datos.py proyecto-pension-alimentos-peru proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v0/datos
```

```bash
python3 -I proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v0/herramientas/trazabilidad.py proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v0/datos proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v0/trazabilidad_nodos.csv
```

## Modelo de datos usado

Cada registro conserva su ID original y un campo `origen` (archivo, tabla `T###` del DOCX o sección). Los vínculos llevan `metodo`:

| `metodo` | Significado |
| --- | --- |
| `explicito` | El ID está escrito en la fuente |
| `expandido_rango` / `expandido_abreviatura` / `expandido` | Obtenido de un rango o abreviatura de la fuente («R-MOD-01 a 06», «R2-01, 05, 08») |
| `seccion_fase2_a_submodulo` | Etapa asignada por la sección de la Fase 2 donde se registró la decisión (§22 = R4.1, etc.) |
| `rango_tabla_T297` | Etapa de R7 asignada por el rango de la tabla de R7 |
| `prefijo_id_y_seccion_fase1` | Agrupación del prototipo de las cuestiones CO, TI, FI, OP |
| `literal_sin_submodulo_R3x` | R3 bloque C: la fuente no asigna submódulo R3.x; se agrupa por el valor literal |
| `idem_resuelto_a_fila_anterior` | «Ídem» de la fuente resuelto a la fila anterior |
| `division_de_R4-06` | R4-06.1 se ubica en la etapa de R4-06 (CV-287) |

Códigos creados por el prototipo (marcados en la interfaz como «código del prototipo»): `REL-01`–`REL-21` (filas de las relaciones entre rutas), `EV-TITULO` y `EV-PAGO` (eventos que la fuente usa como origen de relaciones), `RA-01`–`RA-14` (restricciones 1 a 14 del agente), `R7.S1`–`R7.S4` (supuestos de R7), `F1` y `F1.CO`/`F1.TI`/`F1.FI`/`F1.OP` (agrupación de la Fase 1).

Reglas de presentación:
- **Color de nivel:** el nivel más cauteloso presente gobierna el color (restricción 6); el texto literal del nivel se muestra siempre. Por eso las barras de distribución no coinciden con el conteo oficial por nivel principal (A 123, B 92, C 87, D 16).
- **Color de relaciones y dependencias:** se lee el texto de su estado. Si menciona CC, «abierto», «tensión» o «discutido», se dibuja como controvertida aunque también diga VT.
- **Sin verde.** Ningún color sugiere que una cuestión está resuelta. A jurídica es azul sólido; C es rayado; D es punteado.

Detalle de cobertura y problemas: `08_reportes/informe_cobertura_prototipo_v0.md` y `08_reportes/problemas_representacion_prototipo_v0.md`.
