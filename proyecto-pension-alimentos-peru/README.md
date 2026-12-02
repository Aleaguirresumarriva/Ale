# Proyecto: mapa AS-IS del procedimiento de pensión de alimentos en el Perú

**Etapa actual:** 1, migración documental. Inspección inicial terminada; la reconstrucción está **pendiente de aprobación**.

| Carpeta | Contenido | Estado |
| --- | --- | --- |
| `00_originales/zip_recibido/` | ZIP recibido, sin cambios (solo lectura) | Original |
| `00_originales/documento_adjunto/` | DOCX maestro (fuente de verdad según el README del ZIP), sin cambios (solo lectura) | Original |
| `00_originales/documentos_extraidos/zip/` | Contenido literal del ZIP (solo lectura) | Original extraído |
| `00_originales/documentos_extraidos/docx_extraccion_automatica/` | Transformación automática del DOCX: Markdown (pandoc), 474 tablas en CSV, bloques con su ruta de encabezados | **Derivado**: no editar ni citar como fuente |
| `00_originales/scripts_extraccion/` | Script de extracción del DOCX | Herramienta |
| `00_originales/MANIFIESTO_SHA256.txt` | Hashes de los originales | Control |
| `01_inventario/inventario_archivos.csv` | Inventario de archivos (E1, versión inicial) | Borrador |
| `08_reportes/informe_inspeccion_inicial.md` | Primer informe: inventario, estructura, duplicidades, hallazgos MIG, riesgos y plan | Borrador para revisión |

Las carpetas 02 a 07 se crearán cuando se apruebe el plan (informe inicial, §8 y §9). Ningún archivo de este proyecto modifica, reemplaza ni resuelve el contenido jurídico del material original.
