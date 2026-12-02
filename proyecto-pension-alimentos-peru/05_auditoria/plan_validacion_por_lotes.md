# Plan de validación por lotes

- **Fecha:** 02/12/2026
- **Registro de seguimiento:** `05_auditoria/validaciones_pendientes.csv` (125 ítems en 12 lotes; cubre los 75 pendientes, los hallazgos abiertos o en reserva y las verificaciones externas del informe final §15.3). Lo genera `generar_lotes.py`.
- **Orden:** el que sugiere la propia investigación (C5 §5): primero los críticos, luego la vigencia temporal y luego lo internacional. Agregué los hallazgos de impacto alto y las verificaciones documentales de §15.3.

## Cómo funciona

1. Te envío un lote a la vez, con lo que falta en cada punto, dónde buscarlo y qué decisiones desbloquea.
2. Tú buscas la información y me la envías (PDF, enlace o texto pegado). Una respuesta parcial o un «no encontré nada» también sirve: queda documentado.
3. Yo registro lo que aportas en el CSV (`informacion_aportada`, `fuente_aportada`, `fecha_aporte`). Luego cruzo la información con la matriz y las decisiones afectadas, y te propongo los efectos: una fila nueva o un cambio de estado de una fila, y una redacción o un nivel para cada decisión.
4. **Nada cambia sin tu aprobación.** Ninguna decisión sube de nivel sin evidencia documental de la vigencia y una validación trazable (D99). Cada cambio aprobado se registra como CV-309 en adelante, con la decisión que lo aprueba (§15.5).

## Qué necesito por cada fuente

| Tipo | Datos mínimos |
| --- | --- |
| Norma | Número y artículo; texto vigente; fecha de publicación; modificatorias; fuente oficial (SPIJ o El Peruano) y fecha de consulta |
| Jurisprudencia | Número (casación, expediente o pleno), órgano y sala, fecha, fuente oficial, párrafo o fundamento pertinente, y si es vinculante o un criterio |
| Dato institucional | Entidad, documento o respuesta, fecha y enlace |

## Lotes

| Lote | Tema | Ítems |
| --- | --- | --- |
| 1 | Puntos críticos (P-001 a P-006) | 6 |
| 2 | Hallazgos de impacto alto (AH-001, 002, 003, 005, 007, 011) | 6 |
| 3 | Vigencia temporal (P-007 a P-011) | 5 |
| 4 | Verificaciones oficiales documentales (Directiva 022, Apostilla, Ley 26872 art. 12, textos CE-PJ, Convención Interamericana, PL 9138 y 9609, filas VE/NC/PL) | 7 |
| 5 | Bloque internacional | 8 |
| 6 | Competencia, filiación y títulos | 13 |
| 7 | Violencia y vía penal | 15 |
| 8 | Proceso, modificación y ejecución | 10 |
| 9 | Pendientes complementarios restantes y validación de hallazgos cerrados por construcción | 40 |
| 10 | Cotejo integral en SPIJ de las filas VT al nuevo corte | 1 (tarea grande) |
| 11 | Plazos: vacíos detectados al incorporar los plazos (PZV-01 a PZV-07). Se agregaron a mano: `generar_lotes.py` no los regenera | 7 |
| 12 | Entradas y salidas: documentos y requisitos que la fuente no detalla (DOCV-01 a DOCV-07). También agregados a mano | 7 |

---

## Lote 1: puntos críticos

Los seis están aceptados en nivel B o C hasta su validación (K4, por aceptación expresa en D101). Van primero porque aparecen en casi toda ejecución (C5 §5).

### 1.1 · P-003 · Imputación de pagos parciales

- **Cuestión:** si un pago parcial se imputa primero a las pensiones devengadas, a los intereses o a la reparación civil del proceso penal.
- **Estado actual:** CC crítico. Solo hay régimen general de imputación (CC 1256 a 1259, fila D-023, VT). B13 sigue abierta.
- **Afecta:** TI-8 (B), M18.5, X-015 y la relación penal → ejecución (REL-15, RCX-16).
- **Necesito:**
  1. Una norma específica de imputación en alimentos, si existe (CPC, CNA, reglamento del REDAM, Directiva 022-2022-CE-PJ).
  2. Casaciones, plenos jurisdiccionales o acuerdos plenarios sobre el orden de imputación de pagos parciales de alimentos.
  3. Criterio sobre si lo pagado como reparación civil en el proceso por omisión a la asistencia familiar se descuenta de los devengados civiles.
- **Dónde buscar:** buscador de jurisprudencia del Poder Judicial; plenos jurisdiccionales de familia y penales; casaciones publicadas en El Peruano.

### 1.2 · P-002 · Acta de conciliación o auto impago como base de la vía penal

- **Cuestión:** si el incumplimiento de un acta de conciliación o de un auto (no de una sentencia) habilita la denuncia por omisión a la asistencia familiar.
- **Estado actual:** CC crítico, con fuente secundaria (JUR-SEC). El CPC 566-A habla de «sentencia firme».
- **Afecta:** TI-1 (B), X-007, matriz de títulos T01 a T03 (Q9) y la relación R-EJE-02 → R-PEN-01 («presupuesto discutido»).
- **Necesito:** el **texto oficial completo** de las casaciones **1292-2024 Junín** y **1977-2019 Lima Norte** (sala, fecha y fundamentos), y cualquier pronunciamiento posterior que las confirme o contradiga.
- **Dónde buscar:** buscador de jurisprudencia del Poder Judicial o separata de casaciones de El Peruano.

### 1.3 · P-001 · Conciliar alimentos cuando hay violencia entre las partes

- **Cuestión:** si la prohibición de conciliar en casos de violencia alcanza la conciliación de alimentos fuera del proceso de violencia (centros de conciliación, juez de paz, DEMUNA).
- **Estado actual:** CC crítico. Dentro del proceso de violencia no se concilia (VT); fuera de él, el alcance es discutido (H58, B03, B11). La fila F-101 (Ley 26872, art. 7-A h) es VT con reserva.
- **Afecta:** R4-40 (B), R6-36 (B con validación humana), filas C-039, F-101 y F-142, y el triaje de R4.
- **Necesito:**
  1. El **texto oficial vigente del art. 7-A, literal h, de la Ley 26872**, con las modificaciones de la Ley 29990 y del D. Leg. 1196. Con esto se puede levantar la reserva de F-101.
  2. Jurisprudencia o criterio institucional sobre su alcance: opiniones o directivas del MINJUSDH (Dirección de Conciliación Extrajudicial) y del MIMP para las DEMUNA.
- **Dónde buscar:** SPIJ o El Peruano para el texto; portal del MINJUSDH y del MIMP para los criterios.

### 1.4 · P-004 · Remisión de oficio al fiscal con alimentista mayor de edad

- **Cuestión:** si el juez remite de oficio las copias al fiscal (CPC 566-A) cuando el alimentista es mayor de edad.
- **Estado actual:** CC crítico. El CP 149 no distingue la edad del alimentista (B17).
- **Afecta:** R2-15 (B), R2-16 (C), X-014. Se relaciona con P-037 (consentimiento del representante según la Directiva 022).
- **Necesito:** casaciones, plenos o resoluciones superiores que apliquen el CPC 566-A a alimentistas mayores de edad, en especial sobre la remisión de oficio y quién da el consentimiento.
- **Dónde buscar:** buscador de jurisprudencia del Poder Judicial; plenos jurisdiccionales de familia.

### 1.5 · P-005 · Ley aplicable a alimentos con elemento extranjero sin tratado

- **Cuestión:** qué ley rige los alimentos cuando hay un elemento extranjero y no se aplica ningún tratado.
- **Estado actual:** CC crítico. Las normas del Libro X del CC están leídas, pero falta cómo se aplican.
- **Afecta:** R5-05 (C), R-G1 y la mitad de las decisiones de R5 en nivel C.
- **Necesito:**
  1. Jurisprudencia peruana que aplique los **arts. 2077, 2084 y 2098 del CC** a alimentos.
  2. El estado de la **Convención Interamericana sobre Obligaciones Alimentarias** para el Perú: ratificación, vigencia, reservas y autoridad central. Esto también cierra P-017 (lote 4).
- **Dónde buscar:** buscador de jurisprudencia del Poder Judicial; Archivo Nacional de Tratados del Ministerio de Relaciones Exteriores; texto de la R.L. 28279 en El Peruano; registro de firmas y ratificaciones de la OEA.

### 1.6 · P-006 · Inscripción directa en el REDAM a pedido de parte

- **Cuestión:** si el acreedor puede pedir la inscripción directa en el REDAM (Ley 28970, art. 4.6, modificado por la Ley 31932) cuando el reglamento y la directiva no están adecuados.
- **Estado actual:** CC. R3-08 bajó de B a C por D42. La ficha H42 distingue H42a (VT) y H42b (CC).
- **Afecta:** R3-08 (C), TI-2 (C).
- **Necesito:**
  1. Si después de la Ley 31932 se publicó una modificación del reglamento del REDAM (D.S. 008-2019-JUS) o una nueva directiva o resolución del Consejo Ejecutivo del Poder Judicial que la adecúe (la Directiva 018-2022-CE-PJ es anterior).
  2. La práctica actual: si el REDAM recibe la inscripción directa, y con qué requisitos y formato.
- **Dónde buscar:** El Peruano (normas legales posteriores a la Ley 31932); resoluciones administrativas del CE-PJ; portal del REDAM del Poder Judicial (o una consulta directa).

---

## Lote 1: resultado (02/12/2026)

Análisis en `05_auditoria/lote1_analisis.md`; fuentes en `evidencias_aportadas.csv` (EVI-001 a EVI-015). Ninguna decisión cambia de nivel. Hay ocho propuestas (PROP-L1-01 a PROP-L1-08) pendientes de aprobación. Sigue abierto: el texto oficial de las casaciones, el cotejo de la Ley 29990 en SPIJ, la ratificación de la Convención Interamericana y la práctica del REDAM.

## Lote 2: hallazgos de auditoría de impacto alto

Los seis tienen la misma estructura: una decisión afirmaba en A algo que otra parte de la investigación deja controvertido. Hoy rige una **bajada provisional**: el agente no afirma el punto discutido. Cerrar cada hallazgo requiere dos cosas: información que se puede buscar (**a buscar**) y una decisión del equipo legal (**a decidir**).

### 2.1 · AH-001 y AH-002 · Conciliación en el proceso de alimentos con indicios de violencia

- **Decisiones:** R1-72 (A con bajada provisional), R1-31 (C) y R1-60 (A). Las tres no son coherentes entre sí.
- **Punto:** el CNA 170, segundo párrafo (texto de la Ley 29990), dice «En los procesos de violencia familiar no hay audiencia de conciliación». ¿Alcanza al proceso de alimentos cuando hay indicios de violencia?
- **A buscar:**
  1. El texto oficial de la **Ley 29990** (El Peruano, 26/01/2013). Sirve también para P-001.
  2. Jurisprudencia o plenos de familia sobre la conciliación en la audiencia única de alimentos cuando hay violencia.
- **A decidir:** dejar una sola regla para R1-72, R1-31 y R1-60. La auditoría propone limitar R1-72 al texto y remitir el proceso de alimentos a R4.5 y R1-31 en nivel B o C.

### 2.2 · AH-003 · Competencia del juez de paz letrado sin prueba del vínculo (CO-1)

- **Decisión:** R1-01 (con bajada provisional en la parte «sin prueba del vínculo»).
- **Punto:** el CNA 96 (Ley 29824) no exige prueba del vínculo; el TUO de la LOPJ, art. 57, lit. a), sí exige «prueba indubitable del vínculo familiar».
- **A buscar:**
  1. El texto vigente del art. 57 del TUO de la LOPJ, por si fue modificado después de las Leyes 27155 y 28439.
  2. Jurisprudencia o plenos jurisdiccionales de familia sobre qué norma prevalece.
- **A decidir:** cerrar CO-1, por ejemplo con el criterio de ley posterior y especial, y dejar constancia.

### 2.3 · AH-005 · Desde cuándo se deben las pensiones (TI-5, B08)

- **Decisión:** R2-05 (con bajada provisional en el inicio del devengo).
- **Punto:** el CPC 568 fija que los intereses corren desde el día siguiente a la notificación de la demanda. ¿Rige esa fecha también para el devengo de las pensiones?
- **A buscar:**
  1. Casaciones o plenos sobre el inicio del devengo en la fijación de alimentos.
  2. El estado del proyecto de ley en seguimiento (PL-03 del monitor). Coincide con P-007 (lote 3).
- **A decidir:** separar R2-05: el contenido de la liquidación y los intereses en A; el inicio del devengo en C, con remisión a TI-5.

### 2.4 · AH-007 · Asignación anticipada: ¿siempre en el auto admisorio o de oficio a los 3 días?

- **Decisiones:** R1-23 y R1-24 (con bajada provisional). Se apoyan en B-007 y B-040, ambas VT con reserva.
- **Punto:** el CNA 167-A, lit. f (Ley 31464) la incluye en el auto admisorio sin pedido. El CPC 675 (Ley 29803) la concede a pedido, o de oficio si no se pide en 3 días.
- **A buscar:**
  1. Los textos vigentes de ambos artículos.
  2. Jurisprudencia o directivas sobre cómo se articulan en el proceso único y en el sumarísimo.
- **A decidir:** qué regla prevalece en cada vía, o redactar ambas decisiones sin afirmar cuál prevalece.

### 2.5 · AH-011 · Qué títulos habilitan el REDAM

- **Decisión:** R3-02 (con bajada provisional).
- **Punto:**
  - La Ley 28970, art. 1, habla de devengadas «durante el proceso judicial de alimentos».
  - El reglamento (D.S. 008-2019-JUS, art. 2.2) amplía a procesos cautelares y a la ejecución de actas de conciliación extrajudicial.
  - Siguen abiertos el acta de DEMUNA (TI-2) y la cautelar por violencia (TI-7).
- **A buscar:**
  1. El texto vigente del reglamento (arts. 2.2 y 4.1) y cualquier modificación posterior.
  2. Jurisprudencia o práctica del REDAM sobre inscripciones por acta de DEMUNA o por cautelar de violencia. Coincide con P-023 y con la consulta de P-006.
- **A decidir:** si el reglamento puede ampliar la ley. Mientras tanto, limitar R3-02 al texto y excluir expresamente el acta de DEMUNA y la cautelar de violencia.
