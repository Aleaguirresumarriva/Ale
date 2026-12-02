# Paquete de migración: agente de alimentos (Perú), v0.2.1

Fuente aprobada para empezar el trabajo en Claude Code. Corte normativo: **01/12/2026**. Cierre de la auditoría en Claude Chat: **D103** (CV-308).

La fuente de verdad sigue siendo el documento «Arquitectura de investigación AS-IS — Procedimiento de alimentos en el Perú», grupo de pestañas «v0.2.1 consolidada». Este paquete es una exportación estructurada de ese documento. Si algo no coincide, prevalece el documento.

## Contenido

| Archivo | Qué contiene |
| --- | --- |
| `restricciones_agente.md` | Las 14 restricciones obligatorias del agente (informe final, 15.2). Leer primero |
| `informe_final_cierre.md` | Informe final de cierre: estado, restricciones, validaciones humanas, limitaciones, condiciones de migración |
| `datos/decisiones.json` / `.csv` | 318 decisiones del agente (R1 a R7) y 23 entradas de Fase 1 (CO, TI, FI, OP), con nivel actual, nivel anterior, ajustes y precisiones |
| `datos/matriz.json` / `.csv` | Matriz normativa: 472 filas, 468 que cuentan (`cuenta`), con estado, clase de estado y marca de reserva |
| `datos/pendientes.json` / `.csv` | 75 pendientes (42 bloqueantes, 33 complementarios), con certeza, restricción y ruta de derivación |
| `datos/hallazgos_auditoria.json` / `.csv` | 44 hallazgos de auditoría (AH-001 a AH-044) con estado de cierre |
| `datos/registro_cambios.json` / `.csv` | CV-001 a CV-308 |
| `fuente/*.md` | Exportación de las pestañas 2, 3, 4 y 8 de la v0.2.1 (registro, inventario, matriz, auditoría) |

## Niveles del agente

| Nivel | Comportamiento |
| --- | --- |
| A jurídica | Se afirma como regla, con fuente y fecha de corte |
| A-diseño | Gobierna el comportamiento del agente; nunca se presenta como norma |
| B | Orienta y alerta; la respuesta concluyente requiere revisión humana |
| C | Orienta con alerta explícita de controversia, sin conclusión |
| D | No responde el fondo; deriva según la tabla por dominio |

- **Decisiones con dos niveles** (por ejemplo, «A, C»): el nivel menor gobierna el extremo señalado. El campo `nivel_actual` empieza por el nivel principal.
- **Niveles provisionales** (`nivel_anterior` presente): se aplican como el nivel actual. Volver al A exige evidencia documental de la vigencia y una nueva validación trazable (D99).

## Estados de fuente (matriz)

- **VT:** verificado en el texto oficial.
- **VT-RES:** VT con reserva; las 41 filas no sostienen decisiones A (CV-275).
- **VE:** verificado en fuente oficial distinta de SPIJ, incluidas las compilaciones de El Peruano (D101).
- **CC:** controvertido.
- **EXT:** extractos o fuente no oficial.
- **PEND:** no leído.
- **NC:** no consultado.
- **PL:** proyecto de ley.

## Conteos al cierre

- **Decisiones R1 a R7:** 318 (A 123, de las cuales 118 son jurídicas y 5 A-diseño; B 92; C 87; D 16).
- **Matriz:** VT 380, VT con reserva 41, VE 15, EXT 8, PEND 14, CC 7, NC 2, PL 1.
- **Hallazgos:** 24 cerrados, 4 en reserva con medida provisional, 16 abiertos para el equipo legal.

## Notas para la implementación

- Los IDs son estables y deben conservarse.
- Todo cambio posterior se registra como CV-309 en adelante, con la decisión que lo aprueba.
- No hay BPMN ni diagramas definitivos en este paquete: el modelamiento técnico empieza en Claude Code.
- Los textos de la matriz son extractos de trabajo, no transcripciones completas. Antes de producción se coteja todo en SPIJ (15.3).
- Las decisiones de la usuaria (D1 a D103) constan en el documento; este paquete no las reproduce una por una.
- `decisiones.csv` usa los campos de origen de cada fase. En R1 a R3, `situacion` describe el caso y `decision` la consecuencia; en R4 a R7, `situacion` es la consulta y `decision` la respuesta del agente.
