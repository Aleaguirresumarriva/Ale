# Cambios tras la revisión preliminar del 02/12/2026

- **Fuente:** notas de la reunión «Agent first law firm: Alimentos – Revisión preliminar» (Gemini, 02/12/2026), con Arturo Izaguirre, Alexandra Aguirre y Manuel De La Colina.
- **Fecha de los cambios:** 03/12/2026.

## 1. Qué pidió la reunión y qué se hizo

| Pedido | Estado | Dónde |
| --- | --- | --- |
| Usar bien la nomenclatura: cuadrado = proceso, rombo = decisión | Hecho | Recorrido v2 |
| Conectores condicionales explícitos (Sí/No) en lugar de líneas directas | Hecho: 31 conexiones con su etiqueta y su fundamento | Recorrido v2 |
| Condicional de filiación y punto de control humano para la estrategia (filiación antes, en paralelo o acumulada) | Hecho: rombo FL-08 y subproceso FL-09 con insignia H | Recorrido v2 |
| Conector «no hay acuerdo → vía judicial» | Hecho: FL-12 → FL-13 «No (o parcial: por lo no acordado)» | Recorrido v2 |
| Bucle de ejecución y cobro: ¿se pagó? → cierre o REDAM/vía penal | Hecho: FL-15, FL-16, FL-17 y FL-18, con retorno a la ejecución | Recorrido v2 |
| Mapear el triaje de riesgo, pero fuera del POC | Hecho: se mantiene, marcado «fuera del POC» | Recorrido v2 |
| Simplificar el flujo del POC (sin violencia ni filiación) | Hecho: casilla «Vista POC» que oculta violencia, filiación, internacional y supuestos especiales | Recorrido v2 |
| Identificar dónde se requiere validación humana de un abogado | Hecho: insignia H en el recorrido y en el caso, con el motivo y las decisiones B, C o D que la causan | Recorrido v2 y Caso |
| Caso hipotético como columna vertebral del POC | Hecho: vista «Caso» con 34 pasos, 7 actores, 11 fases, plazos, documentos y decisiones | Caso |
| Documento en inglés con el escenario y las etapas, para Roy | **Pendiente** | — |

## 2. El caso hipotético

Ana y Luis, casados, con un hijo (Mateo, 7 años). Se separan y siguen estas fases:

1. Intentan un acuerdo privado: no hay acuerdo.
2. Van a una conciliación extrajudicial: el centro expide un acta por falta de acuerdo.
3. Ana demanda alimentos en representación de Mateo ante el juzgado de paz letrado, en proceso único.
4. El juez admite la demanda con asignación anticipada; Luis contesta en 5 días; hay audiencia única y sentencia.
5. Luis apela; el juzgado de familia confirma; la sentencia queda firme.
6. Luis no paga. Ana pide la liquidación (traslado de 3 días), el juez la aprueba y requiere el pago (3 días), se ordena la retención en la remuneración y se inscribe a Luis en el REDAM.
7. Con la retención se cubre la deuda y se cancela la inscripción en el REDAM.
8. Un año después, Ana pide un aumento. Se repiten las etapas del proceso y se dicta la sentencia de aumento.
9. Si Luis paga la nueva pensión, el caso termina. Si no, se vuelve a la ejecución.

Para cada paso se indica:
- el actor (el carril);
- la fase;
- los plazos, con su fuente (decisión o fila de la matriz);
- los documentos de entrada y de salida;
- las decisiones del agente con su nivel;
- la revisión humana, cuando corresponde;
- el fundamento.

Las alternativas no seguidas van en un carril aparte. Por ejemplo: «si hay acuerdo, acta con acuerdo que es título ejecutivo» o «vía penal con consentimiento de Ana».

**Lo que el caso deja ver como pendiente:**
- No hay plazos documentados para los centros de conciliación (P-073) ni para el proceso de aumento (PZV-02).
- Desde cuándo se devenga la pensión (R1-49, C) y desde cuándo rige el aumento (R6-25, C) siguen sin resolver.
- La imputación de los pagos parciales (R2-36, B) no tiene regla especial.

## 3. Otras mejoras que sugieren las notas

1. **Documento en inglés para Roy.** Puedo generarlo desde el caso y el recorrido, con los mismos IDs, para que sirva de especificación de la prueba de concepto.
2. **Columna vertebral del POC como datos.** El caso ya está en un JSON estructurado (pasos, actores, plazos, documentos, decisiones, revisión humana) que un equipo técnico puede consumir directamente.
3. **Reglas de decisión para el robot.** Cada rombo del recorrido es una pregunta que el agente puede hacer. El siguiente paso natural es redactar, para cada rombo, qué dato se pregunta y qué respuestas llevan a cada rama, tomándolo de los árboles documentados (T144, T205, T244).
4. **Una vista «solo POC» en todo el prototipo.** Hoy la casilla existe solo en el recorrido; puede extenderse a módulos, plazos y documentos.
5. **Validación humana como capa propia.** Puede agregarse un listado único de los puntos H, con el abogado responsable y el estado de cada uno.
