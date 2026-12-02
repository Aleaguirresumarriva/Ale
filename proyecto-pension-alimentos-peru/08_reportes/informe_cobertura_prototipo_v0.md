# Informe de cobertura — Prototipo v0 del mapa AS-IS

- **Fecha:** 02/12/2026
- **Prototipo:** `07_modelamiento/prototipo_mapa_v0/`
- **Base:** v0.2.1 consolidada (DOCX maestro F-018, que prevalece) y datos del ZIP (F-008 a F-017), sin modificaciones.
- **Estado:** para revisión. No amplía la cobertura ni constituye el mapa definitivo.

## 1. Criterios aplicados

- Solo material migrado. No se añadió ninguna etapa, decisión, relación ni fundamento.
- Niveles, estados de fuente y textos se muestran tal como constan. La única transformación de texto es quitar las marcas `**` de la exportación (MIG-005).
- Todo vínculo que no está escrito literalmente en la fuente lleva un método visible («derivado» en la interfaz y `metodo` en los datos).
- Ante una contradicción no resuelta, se muestra el estado más cauteloso y el texto completo.
- Decisiones de la etapa 1 que siguen pendientes de tu respuesta (informe inicial §10) se trataron así, sin resolverlas:
  - **MIG-008:** no se infieren vínculos decisión → fila.
  - **MIG-007:** OP-2 a OP-5 no se representan.
  - **MIG-006:** CO-4 y TI-4 se muestran divididas, como en los datos.

## 2. Qué está representado

| Elemento | Total en la fuente | Representado | Cómo |
| --- | --- | --- | --- |
| Decisiones R1–R7 | 318 | **318** | Tarjeta en su módulo y etapa, fila del índice, ficha |
| Entradas de la Fase 1 (CO, TI, FI, OP) | 23 | **23** | Módulo «F1» (agrupación del prototipo) |
| Módulos de ruta R1–R7 | 7 | **7** | Panorama › Módulos y vista Módulos |
| Submódulos o etapas de R1–R7 | 52 (R1 11, R2 7, R3 11, R4 7, R5 6, R6 6, R7 4 supuestos) | **52** + 7 grupos literales de R3 bloque C | Columnas plegables |
| Módulos estructurales M00–M28 | 29 | **29** | Tarjetas por bloque, con cobertura por R |
| Rutas del catálogo v0.2 | 41 | **41** + 2 eventos de la fuente | Nodos del mapa de rutas |
| Relaciones entre rutas (v0.2 §5.2 / C6 §3) | 21 | **21** (74 extremos; 27 explícitos y 47 expandidos de rangos) | Flechas con tipo y estado v0.2.1 |
| Dependencias X | 39 | **39** (32 en el grafo de dominios; X-033 a X-039 en fichas) | Flechas y fichas |
| Filas de la matriz | 472 | **472** | Ficha y búsqueda; 181 enlazadas por ID desde decisiones |
| Pendientes | 75 | **75** | Ficha y búsqueda; 53 enlazados a decisiones por «afecta» |
| Hallazgos AH | 44 | **44** | Ficha y búsqueda; enlazados a 48 decisiones |
| Restricciones del agente | 14 | **14** | Ficha; se muestran en cada decisión según su nivel o porque la nombran |

### 2.1 Cómo se ubicó cada decisión en su etapa

| Método | Decisiones |
| --- | --- |
| Submódulo explícito en la fuente (R1, R2, R3.1–R3.6) | 138 |
| Sección de la Fase 2 donde se registró (R4, R5, R6) | 139 |
| Rango de la tabla de R7 (C3 §7) | 24 |
| Agrupación de la Fase 1 por prefijo | 23 |
| Valor literal sin submódulo R3.x (R3 bloque C) | 13 |
| «Ídem» resuelto a la fila anterior | 3 |
| División de R4-06 (R4-06.1) | 1 |

Todo método distinto de «explícito» aparece en la columna de la etapa y en la ficha.

### 2.2 Campos de la ficha y su disponibilidad

| Campo pedido | Disponibilidad en la fuente | Cómo se muestra |
| --- | --- | --- |
| Identificador, nombre, descripción | Siempre | Literal |
| Actor | 74 valores distintos, que mezclan actor procesal y perspectiva del usuario | Literal |
| Qué sucede / por qué jurídicamente | Situación, decisión y base o fuente | Literal, con enlaces a filas solo cuando el ID está escrito |
| Condiciones de entrada | Solo en rutas (presupuestos v0.2) | En decisiones: «no consta como campo» |
| Documentos y requisitos | No existe como campo | «No consta como campo» |
| Plazos | 154 decisiones de R1–R3 están en matrices de ruta; 40 tienen plazo | Literal, con la tabla de origen. La fuente no clasifica la naturaleza del plazo |
| Posibles resultados | Solo en rutas (v0.2 §5.1) | En decisiones: «no consta» |
| Rutas posteriores | Relaciones entre rutas; menciones explícitas entre decisiones | Listas navegables |
| Fundamentos jurisprudenciales | No están separados de la matriz | Aviso en la ficha |
| Nivel, reservas, pendientes, restricciones | Siempre | Alertas visibles al inicio de la ficha |

## 3. Qué queda pendiente

| Contenido | Motivo | Propuesta |
| --- | --- | --- |
| Correspondencia entre las 41 rutas v0.2 y las decisiones R1–R7 | No existe como tabla. Solo 2 rutas son citadas por decisiones (REP-01) | Construir una tabla de correspondencia con fundamento documental, previa aprobación |
| Orden procedimental dentro de cada etapa | La fuente no lo documenta; las tarjetas van en orden de ID (REP-02) | Definirlo en la fase de modelamiento, con aprobación |
| Vínculos decisión → fila en 161 decisiones | MIG-008, pendiente de tu decisión | Tabla de vínculos inferidos marcados para revisión |
| OP-2 a OP-5 | Sin nivel en la fuente (MIG-007) | Pendiente de tu decisión |
| Tabla de derivación por dominio (Pendientes §11, D101) | No se extrajo; la restricción 4 remite a ella | Extraerla del DOCX en la próxima iteración |
| B01–B17, DG-001–038, K1–K9, AU-01–07, D1–D103, RU-01–03, PJ-01–21 | No están en los datos estructurados (MIG-001) | Extraerlos del DOCX con su tabla de origen |
| Rutas, instituciones y preguntas de la v0.1; submódulos de la v0.2 como nodos | Solo se representa la v0.2.1; la v0.2 entra como texto en las fichas de módulos | Vista histórica en una iteración posterior |
| Matrices por bloque de la Fase 0 y matrices de ruta completas de la Fase 2 | El prototipo usa la matriz consolidada; de las matrices de ruta solo toma plazo y vía | Vincular cada tabla T### a la ficha cuando se apruebe |
| Registro de cambios CV como entidad navegable | Los CV aparecen como texto | Incluir el registro (CV-001 a CV-308) en la próxima iteración |

## 4. Verificaciones hechas

- La base se genera con `herramientas/construir_datos.py` desde `00_originales/`. No hay ediciones manuales. Los SHA-256 de las fuentes usadas quedan en `datos/meta.json`.
- 341 de 341 entradas tienen etapa; no hay referencias a ID inexistentes, salvo «CO-4», que la fuente solo tiene dividida (REP-18).
- Ninguna decisión cuyo nivel más cauteloso es A cita en su fuente una fila que no sea VT plena (restricción 7). R3-35, «A, C», cita E-011 (CC) y se representa en C.
- Prueba en navegador sin conexión (Chromium): escritorio 1440 × 900 en tema claro y oscuro, y ancho de 400 px. Sin errores de consola y sin desplazamiento horizontal de la página.
