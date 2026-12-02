# Plazos en el mapa (prototipo v1)

- **Fecha:** 02/12/2026
- **Dónde:** vista «Plazos» (`#plazos`), tarjetas y cabeceras de etapa en «Módulos», fichas, recorrido y la secuencia «Ciclo de la medida de protección» en «Árboles».

## 1. Criterio

Los plazos se extrajeron solo de la fuente, sin calcular ni completar nada:

1. **La fuente advierte** que sus plazos «son legales y no describen la duración real» (§24.4 y §26). El agente no estima plazos de un caso (RU-02, OP-5), y la duración real (M27.2) sigue pendiente. El mapa muestra plazos legales, no tiempos de tramitación.
2. **El cómputo** («días hábiles» o «calendario») solo se indica cuando la fuente lo dice. En los demás casos figura «no especificado»; no se infiere de una regla general.
3. **Cada plazo conserva su origen y su naturaleza:**
   - plazo legal de una matriz de ruta;
   - plazo de una tabla específica;
   - plazo mencionado en el texto de una decisión (con su nivel);
   - plazo en el extracto de una disposición (con su estado: VT, VT con reserva…).
4. **El carácter** (prescripción, caducidad, perentorio, impugnación, con apercibimiento) solo se marca si la palabra aparece en el texto.
5. **Exclusiones.** Se excluyeron 33 menciones que no son plazos: edades (14), penas y días-multa (16), horarios de atención (2) y una sanción. El detalle queda en `datos/meta.json`.

## 2. Qué se incorporó

| Origen | Plazos |
| --- | --- |
| Columnas «Plazo» de las matrices de ruta de R1 a R3 (T007, T011, T015, T035, T048, T056) | 40 |
| Ciclo de la medida de protección (R4.3, T101) | 8 |
| Puertas de entrada de la denuncia (R4.2, T091) | 4 |
| Efectos de la apelación (R1 §5.1, T019) | 7 |
| Proceso inmediato (ficha H46a, T063) | 6 |
| Texto de decisiones | 15 |
| Extracto de disposiciones de la matriz | 57 |
| **Total** | **137** |

Cómputo: 20 en días hábiles y 2 en días calendario (literales); 115 sin especificar. Hay 18 plazos cualitativos («en la audiencia», «en el día», «sin plazo fijo»).

## 3. Cobertura por módulo

| Módulo | Decisiones con plazo propio | Con plazo propio o de una fila que citan | Total de decisiones |
| --- | --- | --- | --- |
| R1 | 26 | 26 | 72 |
| R2 | 6 | 8 | 36 |
| R3 | 9 | 11 | 46 |
| R4 | 3 | 7 | 55 (más los plazos de etapa de R4.2 y R4.3) |
| R5 | 0 | 0 | 40 |
| R6 | 1 | 1 | 45 |
| R7 | 2 | 4 | 24 |
| F1 | 0 | 0 | 27 |

**Etapas sin ningún plazo documentado:**
- R1.1, R1.11
- R2.1, R2.3, R2.7
- R3.4, R3.5, R3.7 a R3.11
- R4.1, R4.5, R4.6, R4.7
- R5.1 a R5.6
- R6.1, R6.2, R6.3, R6.5, R6.6
- R7.S2
- F1 completo

## 4. Información que falta (lote 11 del registro de validación)

| ID | Qué falta |
| --- | --- |
| PZV-01 | Regla de cómputo (hábiles o calendario) para los 115 plazos sin especificar |
| PZV-02 | Plazos de los procesos de modificación, exoneración y prorrateo (R6) |
| PZV-03 | Plazos internacionales: exhortos, término de la distancia, exequátur (R5) |
| PZV-04 | Plazos de la ejecución de actas, de los intereses y de la imputación (R2) |
| PZV-05 | Plazos penales: remisión, prescripción, reserva del fallo, suspensión, conversión, conmutación (R3) |
| PZV-06 | Plazos de R4.1, R4.5 y R4.6, si existen |
| PZV-07 | Duración real de los procesos (M27.2), solo para el mapa AS-IS |

## 5. Problemas de representación

- **Sin línea de tiempo a escala.** Una barra proporcional sugeriría duraciones reales. Los plazos se muestran como datos legales por etapa, no como cronograma.
- **Plazos que vienen de una fila citada.** Se ven en la decisión con la etiqueta «de la fila citada», porque la fila puede contener plazos de varios actos.
- **Disposiciones sin decisión.** 57 plazos provienen del texto de la matriz; los de filas que ninguna decisión cita por ID se agrupan aparte (MIG-008).
