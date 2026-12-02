# Entradas y salidas en el mapa (prototipo v1)

- **Fecha:** 02/12/2026
- **Dónde:** en las fichas (sección «Entradas y salidas» de cada decisión, etapa, ruta, módulo y documento), en la cabecera de cada etapa («Entradas n · Salidas n») y en la vista nueva «Documentos» (`#documentos`), que incluye la matriz de títulos T01–T14.
- **Estado:** capa en construcción, pendiente de validación. La fuente no tiene un campo de documentos y requisitos (REP-04).

## 1. Diseño

- **Entradas:** los documentos y requisitos que se necesitan para habilitar un acto, una etapa o una vía.
- **Salidas:** los actos y documentos que se producen.
- **Niveles en los que se muestran:**
  - **decisión**, el acto concreto;
  - **etapa**, que agrega sus decisiones y lo registrado para la etapa;
  - **ruta** (presupuestos y resultados);
  - **módulo**, por ejemplo los títulos que habilitan la ejecución en R2.
- **Puentes entre etapas.** Un mismo documento puede salir de una etapa y entrar en otra; por ejemplo, la sentencia sale de R1.8 y entra en la liquidación y en la vía penal. La ficha lo indica con «Se exige después en» y «Se produce en». Así se conectan etapas por los documentos que comparten, sin inventar una secuencia.

## 2. De dónde sale cada dato

| Método | Registros | Qué es |
| --- | --- | --- |
| Columna de la fuente | 76 | Presupuestos y resultados de las rutas (T288, T446); requisitos del proceso inmediato (T063); documentos extranjeros (T178); matriz de títulos, en las celdas Q2 (mérito ejecutivo), Q8 (REDAM) y Q9 (vía penal) (T263); vía de ejecución por título (T029) |
| Rol inferido del texto | 65 | Mención de un documento con una palabra que indica el rol: «anexo», «adjuntar», «requisito», «acreditar» → entrada; «dicta», «expide», «aprueba», «inscribe» → salida |
| Mención sin rol | 228 | El texto nombra el documento, pero no permite saber si se exige o se produce |
| **Total** | **369** | |

**Reglas de prudencia:**
- Los escritos de parte y los anexos nunca se marcan como salida. En «el juez admite la demanda», la demanda es la entrada.
- Cuando la matriz de títulos marca una celda como CC, H o «?», el título figura como **entrada discutida** (23 registros).
- El catálogo de 43 documentos y actos (DOC-*) es un vocabulario del prototipo para detectar menciones, no contenido de la fuente. Los títulos conservan sus códigos de origen (T01–T14).

## 3. Cobertura

| Situación | Etapas |
| --- | --- |
| Con entradas y salidas | 10: R1.3, R1.4, R1.8, R1.9, R2.2, R2.4, R3.2, R3.4, R3.6, R5.3 |
| Solo una de las dos, o solo menciones sin rol | 32 |
| Sin ningún documento | 14: R2.1, R2.7, R3.7 a R3.11, R4.7, R5.2, R5.6, R6.3, R6.6, R7.S2, F1.CO |

Otros niveles: 20 de las 41 rutas tienen entradas o salidas.

## 4. Información que falta (lote 12 del registro de validación)

| ID | Qué falta |
| --- | --- |
| DOCV-01 | Requisitos y anexos de la demanda por vía y el formulario oficial vigente (OP-3) |
| DOCV-02 | Requisitos de la demanda de modificación o exoneración, incluida la acreditación de estar al día (CPC 565-A) |
| DOCV-03 | Anexos de la demanda de ejecución de actas (CPC 690-A a 690-C) |
| DOCV-04 | Solicitud de inscripción y de cancelación en el REDAM (Anexo II del reglamento) |
| DOCV-05 | Requisitos para conciliar en un centro de conciliación o en la DEMUNA |
| DOCV-06 | Requisitos del exequátur |
| DOCV-07 | Piezas que se remiten al fiscal, según el texto oficial de la Casación 1977-2019 |

## 5. Cómo validarla

Abre la ficha de una etapa y marca cada entrada o salida con el modo revisión (correcto, dudoso o error), con una nota. Las que apruebes pasarán de «inferido» a validado y se registrarán como CV. Propongo empezar por R1 y R2, que son las etapas con más datos.
