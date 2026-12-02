# Extracción automática del DOCX: material derivado

- **Origen:** `00_originales/documento_adjunto/Arquitectura_de_investigacion_AS-IS_Procedimiento_de_alimentos_en_el_Peru_1.docx` (SHA-256 `b0036e230ac906946cb77188e141534148f04651697ccd107ce1174fe5ff1c6a`).
- **Fecha:** 02/12/2026.
- **Herramientas:** pandoc (`documento_completo_pandoc.md`, GFM) y python-docx (`../../scripts_extraccion/extract_docx.py`).
- **Archivos:**
  - `indice_tablas.csv`: 474 tablas (T001 a T474) con la ruta de encabezados, el número de filas y columnas y el encabezado de cada una.
  - `tablas/T###.csv`: cada tabla, celda por celda. No hay celdas combinadas en el original.
  - `blocks.jsonl`: párrafos y tablas en orden, con estilo y ruta de encabezados.
- **Limitaciones:** python-docx no conserva negritas ni cursivas (pandoc sí). Los textos no se han corregido ni normalizado.

Es material derivado. Ante cualquier diferencia, prevalece el DOCX original.
