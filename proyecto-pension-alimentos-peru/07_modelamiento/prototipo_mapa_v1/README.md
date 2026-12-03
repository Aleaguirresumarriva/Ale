# Prototipo v1 del mapa AS-IS de alimentos

Prototipo visual y navegable de la investigación v0.2.1 (corte 01/12/2026, cierre D103 / CV-308). **Es una representación visual del material existente. No constituye una nueva validación jurídica.** No cambia niveles, estados de fuente ni textos.

## Cómo abrirlo

1. Abra `index.html` con doble clic en cualquier navegador actual (Chrome, Edge, Firefox o Safari). No necesita servidor, conexión a internet ni Figma: los datos se cargan desde `datos/datos.js`.
2. Si su navegador bloquea archivos locales, sirva la carpeta:

   ```bash
   cd proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v1 && python3 -m http.server 8000
   ```

   y abra `http://localhost:8000`.

Enlaces directos (se pueden guardar como marcadores): `#recorrido` (vista inicial), `#caso`, `#arboles-ARB-R4`, `#arboles-ARB-R5`, `#arboles-ARB-R6`, `#arboles-PUE-R4`, `#arboles-SEC-R4`, `#plazos`, `#documentos`, `#registros-D`, `#registros-CV`, `#registros-RE`, `#registros-REV`, `#panorama-rutas`, `#panorama-modulos`, `#panorama-dominios`, `#modulo-R1` … `#modulo-R7`, `#modulo-F1`, `#indice`, `#nodo-R1-03` (para R4-06.1, `#nodo-R4-06-1`).

## Qué contiene

| Vista | Qué muestra | Fuente |
| --- | --- | --- |
| **Recorrido** (v2: diagrama de flujo) | Diagrama de flujo con nomenclatura estándar: proceso, subproceso, rombo de decisión con salidas Sí/No, inicio y fin; bucles de cobro (¿pagó?) y de modificación; insignia H en los puntos de revisión humana; «Vista POC» oculta violencia, filiación, internacional y supuestos especiales. Contenido: diagnóstico, triaje de violencia (paso 0), ¿hay título?, constitución del título, ejecución, REDAM y vía penal, modificación, cierre; R4, R5 y R7 como paralelas o transversales. **Propuesta pendiente de aprobación** | `07_modelamiento/curaduria/recorrido.json`: cada paso y flecha cita su tabla o sección (RU-03, T002, T005, T144, T205, T244, T286, T287, T297, T318, T319) |
| **Árboles** (nueva) | Los árboles de decisión documentados: triaje de violencia (R4.7), triaje internacional (R5.6), triaje de R6 y puertas de entrada de la denuncia (R4.2) | DOCX T144, T205, T244, T091 |
| **Caso** (nueva) | Caso hipotético para la prueba de concepto: separación → acuerdo privado → conciliación extrajudicial → proceso judicial → apelación → sentencia firme → ejecución y REDAM → pago → aumento → vuelta a la ejecución si no paga. Carriles por actor, fases, plazos con su fuente, documentos de entrada y salida, decisiones del agente y alternativas no seguidas | `07_modelamiento/curaduria/caso_ejemplo.json` |
| **Plazos** (nueva) | Catálogo de 137 plazos con su origen, cómputo y carácter, agrupado por módulo y etapa, con filtros. También aparecen en las tarjetas, en la cabecera de cada etapa, en las fichas y en el recorrido | Matrices de ruta (T007, T011, T015, T035, T048, T056), T019, T063, T091, T101 y el texto de decisiones y filas de la matriz |
| **Documentos** (nueva) | Entradas (documentos y requisitos) y salidas (actos y documentos que se producen) por decisión, etapa, ruta y módulo; catálogo de 43 documentos o actos con dónde se producen y dónde se exigen; matriz de títulos T01–T14. **Capa en construcción**: los roles inferidos del texto se marcan | Columnas de la fuente (T288/T446 presupuestos y resultados, T063 requisitos, T178 documentos extranjeros, T263 matriz de títulos, T029 ejecución por título) y detección de menciones con un catálogo controlado |
| **Registros y revisión** (nueva) | D1–D103, CV-001–CV-308, DG-001–DG-038, B01–B17, K1–K9, RU-01–RU-03, derivación por dominio, propuesta rutas ↔ etapas y las marcas de revisión | DOCX T428 y texto, ZIP `registro_cambios.json`, T277, T293, T302, T268, T311, T322, T325, T326, T328, T267, T348, T350, T292, T316 |
| Panorama › Rutas y relaciones | Las 41 rutas del catálogo v0.2 por familia de código y las 21 relaciones documentadas, con su estado en la v0.2.1 | DOCX T288, T446, T447 (v0.2 §5) y T319 (C6 §3) |
| Panorama › Módulos | Módulos de ruta R1–R7 y Fase 1 con su distribución por nivel; módulos M00–M28 por bloque, con los módulos de ruta que los declaran | DOCX T286, T287, T297 |
| Panorama › Dependencias entre dominios | 11 dominios y las dependencias X-001 a X-032 | DOCX T317, T318 (C6 §1 y §2) |
| Módulos | Cada módulo de ruta con sus etapas (submódulos) plegables y sus decisiones; modo de carriles por actor o perspectiva; conexiones documentadas con otros módulos | ZIP `datos/decisiones.csv` + submódulos T002, T027, T045, T072, T151, T213, T297 + plazos de las matrices de ruta (T007, T011, T015, T035, T040, T048, T056, T065) |
| Índice de decisiones | Tabla filtrable de las 341 entradas | ZIP `datos/decisiones.csv` |
| Ficha (panel lateral) | Todo lo que la fuente registra del elemento, sus vínculos, alertas, pendientes, hallazgos y restricciones, y el registro de origen. Lo que la fuente no registra se dice expresamente | Todas las anteriores + matriz, pendientes, hallazgos y restricciones del ZIP |

Novedades de la v1 en las vistas existentes: modo foco en el mapa de rutas (pulse una ruta) y etiquetas bajo demanda; carriles por actor literal, actor procesal o perspectiva (propuesta); numeración según la matriz de ruta (R1–R3); rutas candidatas en cada etapa; en la ficha, filas candidatas inferidas (MIG-008), filas originales del DOCX y el bloque de revisión; filtro por perspectiva; leyenda plegable.

**Modo revisión.** En cada ficha, «Revisión» permite marcar el elemento como correcto, dudoso o error, con una nota. Las marcas se guardan en el navegador y se exportan desde «Registros y revisión › Mis marcas» (copiar o descargar JSON) para enviarlas y aplicarlas en la siguiente iteración. Se importan con el mismo botón.

Navegación: arrastre para desplazar, rueda o botones +/− para el zoom, ⤢ para ajustar; búsqueda por ID o texto (flechas y Enter); filtros por módulo, actor y nivel; «Atrás» en la ficha; «Vista general» para volver.

## Estructura

```
prototipo_mapa_v1/
├── index.html                 Interfaz (sin datos jurídicos)
├── css/estilos.css            Presentación
├── js/base.js                 Acceso a los datos e índices (solo lectura)
├── js/panorama.js             Vista panorámica (SVG con zoom y desplazamiento)
├── js/modulos.js              Vista por módulos y carriles
├── js/ficha.js                Fichas de cada tipo de elemento
├── js/recorrido.js            Recorrido, árboles y registros (v1)
├── js/plazos.js               Vista de plazos
├── js/documentos.js           Entradas y salidas, vista de documentos
├── js/app.js                  Navegación, búsqueda, filtros, índice
├── datos/                     GENERADO: no editar a mano
│   ├── datos.js               Todos los conjuntos en un solo archivo (lo que carga la página)
│   ├── filas_originales.js    Filas literales de las tablas del DOCX por ID
│   └── *.json                 Los mismos conjuntos por separado, para revisión y otros usos
├── herramientas/
│   ├── construir_datos.py     Genera datos/ desde 00_originales
│   └── trazabilidad.py        Genera trazabilidad_nodos.csv y cifras de cobertura
└── trazabilidad_nodos.csv     Cada elemento visual con su ID documental, su método de vínculo y su registro de origen
```

Para regenerar los datos desde los originales (desde la raíz del repositorio):

```bash
python3 -I proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v1/herramientas/construir_datos.py proyecto-pension-alimentos-peru proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v1/datos
```

```bash
python3 -I proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v1/herramientas/trazabilidad.py proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v1/datos proyecto-pension-alimentos-peru/07_modelamiento/prototipo_mapa_v1/trazabilidad_nodos.csv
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
| `inferido_norma_articulo` | Fila candidata con la misma norma y artículo que cita la decisión (MIG-008); `ambiguo` si la norma y el artículo tienen varias filas |
| `cadena_documental` | Ruta ↔ etapa: una decisión de la etapa cita una fila cuyo «módulo / ruta» nombra la ruta, o la etapa y la fila comparten un submódulo de la v0.2 |
| `extraido_del_texto` | Plazo encontrado en el texto de una decisión o de una fila de la matriz; se excluyen las menciones que expresan edad, pena o días-multa, horario de atención o sanción |
| `columna_explicita` / `inferido_por_contexto` / `mencion_sin_rol` | Entradas y salidas: rol tomado de una columna de la fuente; inferido por palabras del texto («anexo», «adjuntar», «requisito» → entrada; «dicta», «expide», «aprueba» → salida); o documento mencionado sin rol determinable. Los escritos de parte y los anexos nunca se marcan como salida |
| `via_fila_citada` | Plazo de una fila de la matriz que la decisión cita por ID |
| `curado_con_fundamento` | Paso o conexión del recorrido escrito a mano, con su cita a la tabla o sección |

**Controles de integridad.** `construir_datos.py` detiene la construcción si hay ID duplicados, vínculos a ID inexistentes, vínculos sin método, o pasos del recorrido sin fundamento o con enlaces rotos. Excepciones documentadas: CO-4 y TI-4, que solo existen divididas.

Códigos creados por el prototipo (marcados en la interfaz como «código del prototipo»): `FL-01`–`FL-23` y `FLX-01`–`FLX-31` (recorrido v2; la v1 con `RC-*` queda en `curaduria/recorrido_v1_archivo.json`), `CS-01`–`CS-34` y `CSX-*` (caso hipotético), `ARB-R4`, `ARB-R5`, `ARB-R6`, `PUE-R4` (árboles), `RE-001`… (rutas ↔ etapas), `PZ-001`… (plazos), `DOC-*` (catálogo de documentos), `ES-0001`… (registros de entrada o salida), `SEC-R4` (ciclo de la medida de protección), `DER-01`–`DER-06` (derivación por dominio), `REL-01`–`REL-21` (filas de las relaciones entre rutas), `EV-TITULO` y `EV-PAGO` (eventos que la fuente usa como origen de relaciones), `RA-01`–`RA-14` (restricciones 1 a 14 del agente), `R7.S1`–`R7.S4` (supuestos de R7), `F1` y `F1.CO`/`F1.TI`/`F1.FI`/`F1.OP` (agrupación de la Fase 1).

Reglas de presentación:
- **Color de nivel:** el nivel más cauteloso presente gobierna el color (restricción 6); el texto literal del nivel se muestra siempre. Por eso las barras de distribución no coinciden con el conteo oficial por nivel principal (A 123, B 92, C 87, D 16).
- **Color de relaciones y dependencias:** se lee el texto de su estado. Si menciona CC, «abierto», «tensión» o «discutido», se dibuja como controvertida aunque también diga VT.
- **Sin verde.** Ningún color sugiere que una cuestión está resuelta. A jurídica es azul sólido; C es rayado; D es punteado.

Detalle de la iteración: `08_reportes/informe_prototipo_v1.md`. La v0 se conserva sin cambios en `07_modelamiento/prototipo_mapa_v0/`.
