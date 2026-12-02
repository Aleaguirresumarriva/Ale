# Curaduría: propuestas pendientes de aprobación

Los archivos de esta carpeta **no son contenido validado**. Son propuestas de presentación y de correspondencia que el prototipo muestra rotuladas como «propuesta». Ninguno modifica niveles, estados ni textos de la investigación.

| Archivo | Qué propone | Cómo se construyó | Cómo se aprueba |
| --- | --- | --- | --- |
| `recorrido.json` | Esqueleto del recorrido de un caso (14 pasos, 19 conexiones) | Escrito a mano; cada paso y conexión cita la tabla o sección del DOCX que lo enuncia | Marcar cada RC/RCX con el modo revisión, o indicar cambios |
| `rutas_etapas_candidatas.csv` | 77 correspondencias entre rutas v0.2 y etapas | **Generado** por `construir_datos.py` a partir de cadenas documentales (decisión → fila de la matriz → «módulo / ruta»; submódulo v0.2 compartido) | Completar la columna `decision_usuaria` (aprobada / corregida / descartada) o marcar RE-### en el prototipo |
| `actores_equivalencias.csv` | Separación de cada valor literal del campo «actor» en actor procesal y perspectiva | Escrito a mano; los casos dudosos llevan nota («Al» y «Ob» de R7, «Demandante» sin perspectiva) | Revisar fila por fila; la columna `estado` pasa a «aprobada» |

Al aprobar una propuesta se registrará como cambio (CV-309 en adelante) con la decisión que la aprueba, como exige el informe final (§15.5).
