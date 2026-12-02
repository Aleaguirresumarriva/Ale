# Informe del prototipo v1 del mapa AS-IS

- **Fecha:** 02/12/2026
- **Prototipo:** `07_modelamiento/prototipo_mapa_v1/`. La v0 se conserva sin cambios en `prototipo_mapa_v0/`.
- **Base:** la misma de la v0 (DOCX maestro F-018 y datos del ZIP), sin modificaciones. Ningún nivel, estado de fuente ni texto se cambió.
- **Mandato:** «haz todo como consideres mejor». Las decisiones que tomé para avanzar están en la sección 3. Todo lo que no es literal de la fuente se muestra como **propuesta pendiente de aprobación** y puede revisarse dentro del prototipo.

## 1. Qué cambió respecto de la v0

| Mejora | Qué resuelve | Estado del contenido |
| --- | --- | --- |
| **Vista «Recorrido»** (nueva vista inicial) | El mapa ahora cuenta el recorrido de un caso: diagnóstico → paso 0 de violencia → ¿hay título? → filiación, vías autocompositivas o R1 → título → R2 → R3; R6 con retroalimentación a R2; cierre; R4, R5 y R7 como paralelas o transversales | **Propuesta.** 14 pasos y 19 conexiones, cada uno con su cita (RU-03, T002, T005, T144, T205, T244, T286, T287, T297, T318, T319) |
| **Vista «Árboles»** | Los cuatro árboles de decisión que la fuente sí documenta, con sus bifurcaciones y los ID enlazados: triaje de violencia (R4.7), triaje internacional (R5.6), triaje de R6 y puertas de entrada de la denuncia (R4.2) | Literal (T144, T205, T244, T091) |
| **Rutas ↔ etapas** (REP-01) | 77 correspondencias candidatas para 23 de las 41 rutas, con su evidencia. Se ven en la ficha de cada ruta, en la cabecera de cada etapa y en el registro RE | **Propuesta** generada por cadenas documentales |
| **Orden de la matriz de ruta** (REP-02) | Opción «Numerar según la matriz de ruta» en R1 a R3: posición de cada decisión en su tabla de la Fase 2 | Literal, rotulado como «no es una secuencia aprobada» |
| **Actor procesal y perspectiva** (REP-03) | Carriles por actor literal, por actor procesal o por perspectiva, y filtro por perspectiva | **Propuesta** (`curaduria/actores_equivalencias.csv`, 49 equivalencias) |
| **Filas candidatas inferidas** (MIG-008) | 86 de las 161 decisiones sin ID de fila tienen filas candidatas por norma y artículo (38 con más de una candidata). Las 75 restantes no tienen coincidencia exacta | **Inferencia** marcada; nunca se presenta como fundamento confirmado |
| **OP-2 a OP-5** (MIG-007) | Incorporadas al módulo F1 como reglas operativas sin nivel, con alerta | Literal (Fase 1 §7), sin nivel asignado |
| **Registros navegables** (MIG-001, REP-20) | D1–D103 (pregunta y resolución), CV-001–CV-308, DG-001–DG-038, propuestas PR de C7, B01–B17, K1–K9, RU-01–RU-03 y la tabla de derivación por dominio (enlazada desde cada pendiente). Todos aparecen en la búsqueda y se enlazan donde se citan | Literal |
| **Filas originales del DOCX** | La ficha muestra la fila literal de cada tabla del DOCX donde aparece el ID (decisiones, rutas, módulos, pendientes, dependencias) | Literal |
| **Modo revisión** | Cada ficha permite marcar el elemento como correcto, dudoso o error, con una nota. Las marcas se exportan e importan en JSON | Marcas de la usuaria, guardadas en su navegador |
| **Interfaz** | Modo foco en el mapa de rutas, etiquetas bajo demanda, leyenda plegable, menú de vistas ampliado | — |
| **Controles automáticos** | La construcción se detiene ante ID duplicados, vínculos rotos o sin método, y pasos del recorrido sin fundamento | 0 errores en la construcción actual |

## 2. Hallazgos de esta iteración

- **REP-08 (triaje R4.7) aclarado.** R4.7 no tiene decisiones propias porque su árbol (T144) remite a decisiones de R4.1 a R4.6 (R4-03, R4-12, R4-22, R4-47 en urgencia; R4-01, R4-11, R4-13 en riesgo). Ahora se ve en la vista «Árboles» y en el paso RC-01.
- **DG-033 lo anticipaba.** El propio diagnóstico registra que conviven dos sistemas de códigos con R: las rutas v0.2 (R-JUD-01) y las decisiones (R1-01). La tabla de correspondencia propuesta es la forma de unirlos.
- **Una fila de diagnóstico agrupa dos hallazgos** («DG-022 y DG-030»). Se registra en ambos, conservando el ID literal.
- **Sin actor en la fuente.** 61 entradas tienen el actor vacío o «—»; no se les asigna carril de actor procesal ni de perspectiva.
- **D1–D103.** Todas tienen texto localizado. 16 no tienen una pregunta separada en la fuente (la resolución aparece sola).

## 3. Decisiones que tomé para avanzar (puedes revertirlas)

1. **Recorrido.** Usé RU-03, el orden de submódulos de R1 y las salidas de T005 como esqueleto. No añadí pasos que la fuente no enuncie.
2. **MIG-008.** Inferí vínculos solo por coincidencia exacta de norma y artículo, siempre marcados y sin efecto sobre niveles. Si una decisión con A tiene entre sus candidatas una fila no VT, la ficha muestra «Revisar (inferencia)», no una conclusión. En la construcción actual no hay ningún caso.
3. **MIG-007.** OP-2 a OP-5 entran sin nivel, con el sello «—» y una alerta.
4. **MIG-006.** CO-4 y TI-4 siguen representadas solo divididas; sus menciones sin dividir son una excepción documentada del control de integridad.
5. **Actor y perspectiva.** «Demandante» y «Demandado» no reciben perspectiva, porque en R6 el demandante puede ser el obligado. «Al» y «Ob» (R7) se leen como alimentista y obligado, con nota.
6. **La v1 es una carpeta nueva.** La v0 queda como registro.

## 4. Qué necesito que revises

En orden de impacto:

1. **El recorrido** (`#recorrido`): ¿los 14 pasos y 19 conexiones representan bien el procedimiento? Marca cada uno con el modo revisión o dime los cambios.
2. **Las 77 correspondencias ruta ↔ etapa** (`#registros-RE` o `curaduria/rutas_etapas_candidatas.csv`).
3. **La tabla de actores** (`curaduria/actores_equivalencias.csv`), en especial «Al», «Ob» y los casos sin perspectiva.
4. **La muestra de vínculos inferidos**: revisa algunas decisiones con filas inferidas (por ejemplo, R1-01 a R1-06) para validar el método antes de extenderlo.

Para devolverme la revisión: «Registros y revisión › Mis marcas › Copiar marcas», y pega el JSON en el chat. Lo que apruebes se registrará como CV-309 en adelante, con la decisión que lo aprueba (§15.5 del informe final).

## 5. Pendiente para la v2

- Aplicar tus marcas de revisión y consolidar lo aprobado como contenido no propuesto.
- 18 rutas sin correspondencia candidata y 13 rutas aisladas (REP-11).
- Orden procedimental de R4 a R7 (no documentado) y asignación de R3-31 a R3-46 a R3.7–R3.11 (REP-07).
- Centrar el mapa al abrir un elemento desde la búsqueda, y un minimapa.
- Vista histórica v0.1 → v0.2 → v0.2.1.

## 6. Verificación

- Construcción desde `00_originales/` sin errores de integridad (`herramientas/construir_datos.py`).
- `trazabilidad_nodos.csv`: 1 926 filas (cada elemento visual con su ID, su método de vínculo y su registro de origen).
- Prueba en Chromium sin conexión: recorrido, árboles (4), registros (9 pestañas), módulos con los tres modos de carriles y la numeración, modo foco, fichas de cada tipo nuevo, guardado de una marca de revisión, 1440 px y 400 px. Sin errores de consola y sin desplazamiento horizontal.
