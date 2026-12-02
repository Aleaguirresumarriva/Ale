# Informe de inspección inicial — Etapa 1 (migración documental)

- **Proyecto:** Mapa AS-IS del procedimiento de pensión de alimentos en el Perú
- **Fecha de la inspección:** 02/12/2026
- **Corte normativo declarado por el material:** 01/12/2026
- **Estado de este informe:** borrador para revisión. **No cierra la migración.** Requiere la aprobación de la usuaria antes de reconstruir la arquitectura y las matrices (E3 a E11).
- **Alcance:** inspección, inventario, control de lectura y primeros controles de integridad. No se ha reconstruido ni normalizado todavía ningún contenido jurídico, no se han asignado niveles ni se ha corregido nada.

---

## 1. Qué se recibió

Se recibieron **dos adjuntos**, no uno:

| ID | Archivo | Tamaño | SHA-256 (inicio) |
| --- | --- | --- | --- |
| F-000 | `paquete_migracion_alimentos_v021.zip` | 324 880 B | `7b50793e2922…` |
| F-018 | `Arquitectura_de_investigación_AS-IS___Procedimiento_de_alimentos_en_el_Perú_1.docx` | 593 777 B | `b0036e230ac9…` |

El DOCX llegó **fuera del ZIP**. Es importante porque el `README.md` del ZIP declara: *«La fuente de verdad sigue siendo el documento “Arquitectura de investigación AS-IS…”, grupo de pestañas “v0.2.1 consolidada”. Este paquete es una exportación estructurada de ese documento. Si algo no coincide, prevalece el documento.»* El DOCX adjunto es ese documento (título idéntico en los metadatos; exportación de Claude Docs, revisión 69).

Ambos originales se copiaron sin cambios a `00_originales/`, con manifiesto SHA-256 (`00_originales/MANIFIESTO_SHA256.txt`) y permisos de solo lectura. Los hashes de las copias coinciden con los de los adjuntos.

## 2. Número total de archivos y tipos

| Ámbito | Archivos | Detalle |
| --- | --- | --- |
| ZIP | 17 archivos + 2 carpetas (`fuente/`, `datos/`) | 7 Markdown, 5 CSV, 5 JSON |
| DOCX | 1 | 8 partes internas (XML); sin imágenes, sin comentarios, sin control de cambios |
| **Total de documentos de trabajo** | **18** (+ el contenedor ZIP) | |

**No hay** en el material: PDF, XLSX, TXT, imágenes, anexos escaneados, textos completos de normas, sentencias ni doctrina. Las fuentes jurídicas solo aparecen **citadas** (la matriz contiene «extractos de trabajo, no transcripciones completas», según el README) y 17 hipervínculos del DOCX (El Peruano, Congreso, LP Derecho).

Inventario completo, con tamaño, fecha, tipo, versión, estado aparente, relaciones, duplicidades y hash: `01_inventario/inventario_archivos.csv` (entregable E1, versión inicial).

## 3. Documentos que no se pudieron leer

**Ninguno.** Todos los archivos se leyeron íntegramente:

- ZIP: CRC correcto; todos los archivos en UTF-8 válido.
- CSV: todas las filas tienen el número de columnas del encabezado (decisiones 20, matriz 11, pendientes 10, hallazgos 10, registro 2). Sin filas rotas.
- JSON: todos parsean; mismos ID y mismo orden que su CSV par.
- DOCX: 2 780 párrafos y **474 tablas** extraídas con su ruta de encabezados. Ninguna tabla tiene celdas combinadas ni filas con número irregular de columnas, por lo que la extracción conserva filas, columnas e identificadores.

Incidencia menor: el ZIP no marca los nombres como UTF-8. `unzip` los resolvió bien, pero algunas librerías leen `8. Auditoría y cierre.md` con caracteres corruptos (ver MIG-016).

## 4. Estructura documental encontrada

### 4.1 El DOCX (documento maestro)

El DOCX contiene **toda la historia del proyecto**, en pestañas que se conservan sin sobrescribirse. En orden físico dentro del archivo:

| Pestaña | Contenido | Tablas | Rol en la jerarquía documental |
| --- | --- | --- | --- |
| Fase 2 / Fase 2. Módulos de ruta (§1–§59) | Investigación R1 a R6: planes, bloques, matrices de ruta, decisiones, hallazgos H63+, cambios propuestos | 243 | Resultados de investigación (con propuestas y aprobaciones D) |
| Fase 2 (continuación) (§60–§63) | Cierre de R6, plan de consolidación, R7 (supuestos especiales, 24 decisiones) | 16 | Resultados de investigación |
| **v0.2.1 consolidada** (portada + 8 subpestañas) | Versión de referencia para la migración (D102) | 1 | Versión consolidada |
| ↳ 1. Arquitectura integrada (C4) | Arquitectura v0.2.1 por bloque; B01–B17; DG-022–025; monitor normativo | 9 | Versión consolidada |
| ↳ 2. Registro de cambios (C1) | CV-001 a CV-308 | 16 | Trazabilidad |
| ↳ 3. Inventario maestro (C3) | 29 módulos + M04.7, rutas, decisiones, RU-01–03, ajustes D95/D98/D99/D100 | 12 | Versión consolidada |
| ↳ 4. Matriz maestra (C2) | 452 + 20 filas de disposiciones | 8 | Versión consolidada |
| ↳ 5. Controvertidos y pendientes (C5) | P-001 a P-075; anexos A y B; derivación por dominio | 11 | Pendientes y controvertidos |
| ↳ 6. Dependencias (C6) | X-01 a X-39; relaciones de rutas v0.2 → v0.2.1 | 7 | Versión consolidada |
| ↳ 7. Diagnóstico (C7) | DG-001 a DG-038: vacíos, duplicidades, inconsistencias | 7 | Hallazgos |
| ↳ 8. Auditoría y cierre (C8) | AU-01–AU-07, AH-001–AH-044, K1–K9, glosario, informe final (§15) | 21 | Auditoría y cierre |
| Fase 1 | Módulos estructurales: M04, M05/M17, M02, capa operativa M27 (CO, TI, FI, OP) | 18 | Resultados de investigación |
| Fase 0 | Verificación normativa, bloques A a G de la matriz, H1–H62, monitor legislativo | 55 | Resultados de investigación |
| Cierre fase 0 y v0.2.1 | Registro D1–D24, cambios v0.2 → v0.2.1, condiciones para la fase 1 | 10 | Aprobaciones y cambios |
| v0.2 consolidada | Arquitectura v0.2 (29 módulos, 9 bloques, rutas, modelo de datos, B01–B17) | 21 | Arquitectura consolidada (se conserva intacta) |
| v0.1 (antecedente) | Arquitectura de investigación original | 19 | Arquitectura original |

Observación: las pestañas no están en orden cronológico dentro del archivo (Fase 2 aparece primero y v0.1 al final). La secuencia real es v0.1 → v0.2 → Fase 0 → cierre F0 → Fase 1 → Fase 2 → v0.2.1 → auditoría.

### 4.2 El ZIP (exportación estructurada)

| Grupo | Archivos | Relación con el DOCX |
| --- | --- | --- |
| Guía | `README.md`, `restricciones_agente.md`, `informe_final_cierre.md` | Copias o resúmenes de la pestaña 8 §15 |
| `fuente/` | Pestañas 2, 3, 4 y 8 de la v0.2.1 en Markdown | **Idénticas palabra por palabra** al DOCX (verificado: 10 741, 16 945, 20 633 y 8 770 palabras, sin diferencias) |
| `datos/` | Decisiones, matriz, pendientes, hallazgos y registro de cambios, en CSV y JSON | Estado consolidado al cierre, con los ajustes de D95 a D101 ya aplicados |

La numeración de `fuente/` (2, 3, 4, 8) **no indica archivos perdidos**: las pestañas 1, 5, 6 y 7 no se exportaron como Markdown, pero están completas en el DOCX.

### 4.3 Conteos verificados contra el README y el informe final

| Elemento | Declarado | Encontrado en `datos/` | Resultado |
| --- | --- | --- | --- |
| Decisiones R1–R7 | 318: A 123 (118 jurídicas, 5 A-diseño), B 92, C 87, D 16 | 318: A 123 (118 + 5), B 92, C 87, D 16 (por nivel principal) | Coincide |
| Entradas de Fase 1 | 23 | 23 | Coincide (ver MIG-006) |
| Matriz | 472 filas, 468 cuentan: VT 380, VT-RES 41, VE 15, EXT 8, PEND 14, CC 7, NC 2, PL 1 | Idéntico | Coincide |
| Pendientes | 75: 42 bloqueantes, 33 complementarios | 75: 42 / 33 | Coincide |
| Hallazgos | 44: 24 cerrados, 4 en reserva, 16 abiertos | 24 / 4 / 16 | Coincide |
| Registro de cambios | CV-001 a CV-308 | 308, sin huecos ni duplicados | Coincide (el informe §15.1 dice CV-306; ver MIG-015) |
| Decisiones de la usuaria | D1 a D103 | Todas mencionadas en el DOCX; no hay tabla estructurada | Ver MIG-001 |
| Hallazgos de construcción H | H1 a H242 | Todos mencionados en el DOCX | Coincide |
| Series AU, K, DG, X, RU, PJ, B | AU-01–07, K1–K9, DG-001–038, X-01–39, RU-01–03, PJ-01–21, B01–B17 | Presentes, sin huecos | Coincide |

Los ID de decisiones, matriz, pendientes, hallazgos y cambios de `datos/` **existen todos** en las tablas del DOCX (salvo las excepciones explicadas en MIG-007 y MIG-013). No se encontraron ID duplicados ni referencias a ID inexistentes en los campos de `datos/`.

## 5. Posibles duplicidades

Ninguna duplicidad requiere eliminar nada. Todas son **intencionales o derivadas**, y se conservan:

1. `fuente/*.md` = pestañas 2, 3, 4 y 8 del DOCX (idénticas).
2. `restricciones_agente.md` = `informe_final_cierre.md` §15.2 = DOCX pestaña 8 §15.2.
3. Pares CSV/JSON de los cinco conjuntos de `datos/`. **No son equivalentes:**
   - `decisiones.json` tiene solo 8 de los 20 campos del CSV (le faltan situación, actor, fuente, nivel anterior y todos los ajustes). Fuente preferente: **CSV**.
   - `matriz.csv` añade `nota_auditoria`; el JSON conserva `orig` y `obs` como listas. Hay que usar ambos.
   - `hallazgos_auditoria.json` añade `auditoria` (AU-01/02 o AU-03 a 07).
   - `registro_cambios.csv` aplana en un solo campo `detalle` columnas que proceden de **9 esquemas de tabla distintos**; el JSON los conserva. Fuente preferente: **JSON**.
4. Dentro del DOCX, varias entidades aparecen en una tabla base y después en tablas de ajuste (por ejemplo, 6 decisiones en la tabla PR-8, 14 hallazgos en las tablas de AU-01/02 y de correcciones). Son registros de historia, no duplicados.
5. En la matriz, 4 filas no cuentan (`cuenta = False`: B-051, F-136, F-137, F-142). El DOCX lo explica: se conservan solo por trazabilidad (duplican B-030, A-035 y otras).

## 6. Hallazgos preliminares de integridad

Se registran con prefijo **MIG** para no confundirlos con los códigos del proyecto (H, DG, AH, P, CV). Ninguno se ha corregido.

| ID | Archivo / ubicación | Descripción | Impacto | Elementos afectados | Propuesta de tratamiento | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| MIG-001 | ZIP en conjunto | Solo hay datos estructurados para decisiones, matriz, pendientes, hallazgos y CV. **No hay datos estructurados** de módulos, rutas, dependencias X, diagnóstico DG, decisiones de la usuaria D1–D103, criterios K, auditorías AU, reglas RU, preguntas B01–B17, PJ ni monitor normativo. Existen solo como tablas o texto del DOCX. Las D25–D103 están dispersas en el texto, no en tabla. | Alto para E3, E4 y E8 | Catálogo de módulos y rutas, registro de aprobaciones | Extraerlos de las tablas del DOCX con referencia a la tabla de origen (T###) y su ruta de encabezados | Abierto |
| MIG-002 | `datos/decisiones.json` | Subconjunto de 8 campos del CSV | Medio | 341 entradas | Usar el CSV como fuente; documentar el JSON como vista reducida | Abierto |
| MIG-003 | `datos/registro_cambios.csv` | Aplana 9 esquemas de columnas en un solo campo | Medio | 308 CV | Normalizar desde el JSON, conservando el esquema de origen | Abierto |
| MIG-004 | `datos/decisiones.csv` y DOCX pestaña 3 §3.3 (T291) | El ZIP trae el **estado actual** (con ajustes aplicados); el DOCX conserva la tabla base y los ajustes en secciones posteriores (§6 a §9, auditoría §10 y §11). Hay 69 diferencias de nivel (45 decisiones sin nivel en T291 que se asignaron en D95/PR-3; 22 bajadas de A a B y 2 de A a C en D99/D100) y 5 diferencias de fuente (R1-14, R1-18, R2-01, R3-30, R4-06). Se comprobó por muestreo que las 5 de fuente están respaldadas (CV-287, CV-288; AH-006, AH-008, AH-010, AH-016). | Alto: el estado consolidado solo existe en el ZIP | 69 + 5 decisiones | Reconciliar ID por ID cada diferencia con el CV y la D que la aprueban, antes de usar los datos como base | Abierto |
| MIG-005 | `datos/decisiones.csv` | 12 diferencias de «situación» con el DOCX son solo marcas de negrita `**` del Markdown; el texto es igual | Bajo | R1-09, R1-12, R1-18, R1-52, R2-02, R2-06, R2-16, R2-24, R2-33, R3-01, R3-02, R3-25 | Conservar; registrar que `**` es formato | Abierto |
| MIG-006 | DOCX (Fase 1 §8; C8 §1; informe §15.1) y `datos/` | El número de cuestiones de Fase 1 varía: «20 cuestiones (CO-4 dividida)» (Fase 1 §8), «22 cuestiones» (C8 §1), «22 preguntas, CO-4 dividida en CO-4A y CO-4B» (§15.1), 23 entradas en `datos/`. La tabla C3 §3.2 lista CO-4 y TI-4 sin dividir y CO-5 dos veces. TI-4 también se dividió (TI-4A/TI-4B, CV-266). | Medio | CO-4, TI-4, CO-5 | Documentar la serie y aclarar con la usuaria qué se cuenta como cuestión y qué como entrada | Requiere decisión |
| MIG-007 | `datos/decisiones.*` | Las reglas **OP-2 a OP-5** (aprobadas en D31, Fase 1 §7) no están en el conjunto de decisiones; solo OP-1 (C) y OP-6 (D). El DOCX no les asigna nivel. | Medio | OP-2, OP-3, OP-4, OP-5 | No asignar nivel. Registrarlas como reglas operativas sin nivel y pedir decisión | Requiere decisión |
| MIG-008 | `datos/decisiones.csv`, campo `fuente` | 161 de las 318 decisiones R citan la norma («CNA 96», «CPC 547») sin el ID de fila de la matriz. El vínculo decisión → disposición tendría que inferirse por coincidencia de texto. | Alto para E5, E6 y el control «A apoyada en filas con reserva» | 161 decisiones | Proponer una tabla de vínculos con método explícito (exacto / inferido / ambiguo) y revisión humana de los inferidos | Requiere decisión |
| MIG-009 | `datos/decisiones.csv` | R3-35 (nivel «A, C», A jurídica) cita E-011, que es CC. Puede ser coherente si el CC gobierna el extremo C (restricción 6), y está documentado en DG-029 y PR-8. | Medio | R3-35, E-011 | Verificar el extremo al que se aplica cada nivel; no cambiar nada | Abierto |
| MIG-010 | `datos/matriz.*`, campo `mod` | 40 filas sin módulo ni ruta: B-044, B-049–B-051, E-020, E-021, E-023, G-001–G-013 y F-144–F-163 | Medio | 40 filas | Buscar el módulo en la sección del DOCX de donde procede cada fila; si no consta, dejarlo vacío y señalarlo | Abierto |
| MIG-011 | `datos/matriz.*`, `estado` → `clase_estado` | 64 filas tienen un estado textual compuesto («VT texto / CC alcance», «VT; EXT (fecha de vigencia)») que la exportación asignó a una clase. Se conserva el texto original, pero la clase es una interpretación de la exportación. | Medio | 41 VT-RES, 19 VT, 4 VE | Cotejar con la lista de las 41 filas VT con reserva del DOCX (CV-275) | Abierto |
| MIG-012 | DOCX pestaña 5, Anexo A (T309) | El anexo «Filas que no son VT plenas» tiene 77 filas; los datos actuales tienen 88. Faltan B-087, C-007 y F-145–F-151, F-153, F-154 (incorporadas después, en R7, D99 y D100). | Bajo-medio | 11 filas | Registrar el anexo como foto de D93; no actualizarlo | Abierto |
| MIG-013 | Varios | Convenciones de ID no uniformes: R4-06.1 (división, regla X.1, CV-304); CO-4A y TI-4B; abreviaturas como «R2-01, 05, 08, 09» en AH-006. Un parser ingenuo pierde referencias. | Medio para los controles automáticos | R4-06.1, AH-006 y otros | Definir reglas de expansión documentadas antes de los controles de referencias | Abierto |
| MIG-014 | DOCX C3 §3.1, §7, §8 y §9 | El conteo de decisiones cambia a lo largo del tiempo: 293 (A 142, B 57, C 81, D 13) → 317 con R7 (A 151, B 66, C 84, D 16) → 318 tras D99 (A 129, B 87, C 86, D 16) → 318 tras D100 (A 123, B 92, C 87, D 16). Es historia, no error. | Bajo | — | Conservar la serie en el registro de trazabilidad (E8) | Abierto |
| MIG-015 | `informe_final_cierre.md` §15.1 | Dice «CV-001 a CV-306»; el registro llega a CV-308. CV-307 (D102) y CV-308 (D103) se registraron después de redactar §15.1. | Bajo | CV-307, CV-308 | Registrar como desfase temporal | Abierto |
| MIG-016 | ZIP | Los nombres de archivo no llevan la bandera UTF-8 | Bajo | `fuente/8. Auditoría y cierre.md` | Usar siempre la copia extraída con `unzip` | Controlado |
| MIG-017 | Todo el material | No hay textos de fuentes primarias (normas, sentencias, doctrina, directivas). La matriz solo tiene extractos de trabajo. | Alto para `03_investigacion_juridica/` | Toda la matriz | No crear carpetas con contenido que aparente fuentes. Registrar solo citas y enlaces | Requiere decisión |
| MIG-018 | Todo el material | Casi todos los hechos fechados (D1–D103, verificaciones, corte) llevan la misma fecha, 01/12/2026. La fecha no sirve para ordenar. | Medio para E8 | Registro de aprobaciones | Ordenar por la numeración D y CV, no por fecha | Abierto |
| MIG-019 | Repositorio | El repositorio ya contenía dos XLSX ajenos al proyecto (fuentes de doctrina y laudos de Bolivia) | Ninguno | — | No se tocan. El proyecto vive en `proyecto-pension-alimentos-peru/` | Informativo |

**Controles todavía no ejecutados** (necesitan la reconstrucción de E3 a E7): rutas sin módulo, decisiones sin ruta, pendientes sin decisiones afectadas (en datos, todos tienen `afecta`), decisiones que dependen de otras de menor nivel, referencias circulares entre decisiones, uso de filas PEND como fundamento concluyente y diferencias v0.2 → v0.2.1 por sección.

## 7. Riesgos iniciales

1. **Dos capas de verdad.** El DOCX prevalece, pero solo el ZIP tiene el estado consolidado de decisiones y matriz. Si se usa uno sin el otro, se pierde la historia (DOCX) o el estado actual (ZIP). Mitigación: MIG-004.
2. **Vínculos decisión ↔ disposición implícitos** en la mitad de las decisiones (MIG-008). Es el principal riesgo para aplicar la restricción 7 (ninguna A sobre filas no VT).
3. **Clasificación de estados hecha por la exportación** (MIG-011). Podría haber una fila VT-RES mal clasificada como VT, lo que afectaría la restricción 7.
4. **Entidades sin datos estructurados** (MIG-001): rutas, módulos y aprobaciones D tendrán que extraerse del DOCX. Es un proceso propenso a errores si no se conserva el origen T### de cada fila.
5. **Ausencia de fuentes primarias** (MIG-017): nada de esta etapa permite verificar normas. Todo estado VT se hereda del material y debe presentarse como tal.
6. **Tentación de «normalizar» niveles compuestos** («B (Perú); D (extranjero)», «A (orden del triaje)»). Deben conservarse literalmente; cualquier campo derivado (por ejemplo, nivel principal) se marcará como derivado.

## 8. Ajustes propuestos a la estructura de carpetas

La estructura propuesta se mantiene, con estos ajustes justificados:

| Cambio | Motivo |
| --- | --- |
| `00_originales/documento_adjunto/` (nuevo) | El DOCX maestro llegó fuera del ZIP |
| `00_originales/documentos_extraidos/zip/` y `.../docx_extraccion_automatica/` | Separar la extracción literal del ZIP de la transformación automática del DOCX (Markdown de pandoc, 474 tablas en CSV, bloques en JSONL). Lo segundo es derivado y se rotula así |
| `00_originales/scripts_extraccion/` y `MANIFIESTO_SHA256.txt` | Reproducibilidad y prueba de que los originales no cambian |
| `03_investigacion_juridica/` organizada por los **bloques de la matriz** (A: Código Civil, CNA y filiación; B: proceso civil y de alimentos; C: conciliación y DEMUNA; D: ejecución, REDAM y cumplimiento; E: vía penal; F: violencia y dinámica de la pensión; G: elemento extranjero, parte interna; I: ámbito internacional R5) en lugar de normativa/jurisprudencia/doctrina | El material no tiene documentos de fuentes; solo filas de matriz con prefijo de bloque. Las subcarpetas por tipo quedarían vacías o con contenido aparente (MIG-017) |
| `04_matrices/matriz_actores.csv` y `matriz_documentos.csv`: **en suspenso** | No hay un inventario de actores ni de documentos procesales en el material. Los actores solo aparecen como columna de las decisiones. Crearlos sería construir contenido nuevo |
| `06_trazabilidad/registro_decisiones_usuaria.csv` (nuevo) | D1–D103 es la columna vertebral de las aprobaciones y hoy no existe como tabla |
| `05_auditoria/` añade `auditorias_AU.csv` y `diagnostico_DG.csv` | AU-01 a AU-07 y DG-001 a DG-038 son series propias del material, distintas de los hallazgos AH |

Cada archivo normalizado llevará en cada fila: `origen_archivo`, `origen_tabla` (T### del DOCX) o la sección, y `estado_aprobacion` tal como aparece en el original.

## 9. Plan concreto de migración (tras tu aprobación)

| Paso | Qué se hace | Entregables | Punto de control |
| --- | --- | --- | --- |
| 1 | Reconciliar `datos/` con el DOCX: cada diferencia de nivel o fuente se vincula a su CV y D (MIG-004, 005, 011, 012) | Informe de reconciliación | Revisión contigo |
| 2 | Extraer del DOCX las entidades sin datos: módulos (v0.1, v0.2, v0.2.1), rutas (v0.1, v0.2, v0.2.1 y R1–R7), X, DG, RU, B01–B17, K, AU, D1–D103 | E3, E4, parte de E8 | Revisión contigo |
| 3 | Normalizar decisiones (CSV + historial de niveles), matriz y fuentes, sin alterar textos ni niveles; campos derivados marcados como tales | E5, E6 | Revisión contigo |
| 4 | Registro maestro de pendientes, hallazgos AH, DG, reservas y validaciones de §15.3, con sus relaciones | E7 | — |
| 5 | Trazabilidad: CV ↔ D ↔ AH ↔ documento ↔ versión; serie de conteos (MIG-014) | E8 | — |
| 6 | Controles automáticos completos de la sección 7 de tu encargo | E9 | Revisión contigo |
| 7 | Catálogo documental y mapa de dependencias | E2 | — |
| 8 | Propuesta conceptual de modelo de datos (sin implementarlo), partiendo del modelo de datos de la v0.2 §6 y de la v0.2.1 §9 | E10 | Revisión contigo |
| 9 | Informe de migración con las decisiones que necesitan tu aprobación | E11 | Aprobación final |

## 10. Decisiones que necesito de ti antes de continuar

1. **¿Apruebas la jerarquía de fuentes?** El DOCX prevalece; `datos/` se usa como estado consolidado solo donde cada diferencia quede respaldada por un CV o una D. Si una diferencia no tiene respaldo, se registra como hallazgo y no se aplica.
2. **¿Apruebas los ajustes de carpetas de la sección 8?** En particular, organizar `03_investigacion_juridica/` por bloques de la matriz y dejar en suspenso `matriz_actores` y `matriz_documentos`.
3. **MIG-008:** ¿autorizas proponer vínculos decisión → fila de la matriz por coincidencia de norma y artículo, marcados como «inferido» y sujetos a tu revisión, o prefieres dejar esas 161 decisiones sin vínculo a fila?
4. **MIG-006 y MIG-007:** ¿cómo quieres tratar el conteo de Fase 1 y las reglas OP-2 a OP-5 (sin nivel en el original)? Mi propuesta: registrarlas tal cual, como «reglas operativas sin nivel asignado», sin asignarles uno.
5. **MIG-017:** ¿tienes, o vas a aportar, las exportaciones del SPIJ u otras fuentes primarias que se usaron en Claude Chat? Si no, la carpeta de investigación jurídica solo contendrá referencias.
