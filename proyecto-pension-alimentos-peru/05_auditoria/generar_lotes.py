import json, csv, sys, re
P = sys.argv[1]; OUT = sys.argv[2]
L = lambda k: json.load(open(P + k + '.json', encoding='utf-8'))
pen = {x['id']: x for x in L('pendientes')}; hal = {x['id']: x for x in L('hallazgos')}; dec = {x['id']: x for x in L('decisiones')}
LOTES = [
 (1, 'Puntos críticos (C5 §5, orden 1)', ['P-003', 'P-002', 'P-001', 'P-004', 'P-005', 'P-006']),
 (2, 'Hallazgos de auditoría de impacto alto (informe final §15.3)', ['AH-001', 'AH-002', 'AH-003', 'AH-005', 'AH-007', 'AH-011']),
 (3, 'Vigencia temporal (C5 §5, orden 2)', ['P-007', 'P-008', 'P-009', 'P-010', 'P-011']),
 (4, 'Verificaciones oficiales documentales (§15.3)', ['P-071', 'P-072', 'P-073', 'P-074', 'P-017', 'EXT-PL', 'P-055']),
 (5, 'Bloque internacional (C5 §5, orden 3)', ['P-016', 'P-018', 'P-041', 'P-042', 'P-043', 'P-044', 'P-045', 'P-046']),
 (6, 'Competencia, filiación y títulos', ['P-019', 'P-020', 'P-021', 'P-031', 'P-026', 'P-027', 'P-028', 'P-029', 'P-030', 'P-022', 'P-023', 'P-024', 'P-025']),
 (7, 'Violencia y vía penal', ['P-032', 'P-033', 'P-034', 'P-035', 'P-036', 'P-037', 'P-047', 'P-048', 'P-049', 'P-050', 'P-051', 'P-054', 'P-056', 'AH-014', 'AH-022']),
 (8, 'Proceso, modificación y ejecución', ['P-012', 'P-013', 'P-014', 'P-015', 'P-038', 'P-039', 'P-040', 'P-063', 'P-052', 'P-053']),
]
asignados = {i for _, _, ids in LOTES for i in ids}
resto_p = [i for i in pen if i not in asignados]
resto_h = [i for i, h in hal.items() if i not in asignados and re.search(r'Abierto|reserva|construcción', h['estado_cierre'])]
LOTES.append((9, 'Pendientes complementarios restantes y validación de hallazgos cerrados por construcción', resto_p + resto_h))
LOTES.append((10, 'Cotejo integral en SPIJ de las filas VT al nuevo corte (§15.3)', ['EXT-SPIJ']))
EXTRA = {
 'EXT-PL': {'cuestion': 'Estado de los PL 9138/2024-CR y 9609/2024-CR (violencia económica por mora) tras el cambio de periodo legislativo', 'certeza': 'PL', 'restriccion': 'R4-06.1 en C; ningún proyecto se presenta como vigente', 'afecta': 'R4-06.1; F-035; AH-016, AH-044', 'donde': 'Proyectos de ley del Congreso (estado y fecha)', 'tipo': 'Dato oficial con fecha'},
 'EXT-SPIJ': {'cuestion': 'Cotejo de las 380 filas VT de la matriz en SPIJ al nuevo corte', 'certeza': 'VT al 01/12/2026', 'restriccion': 'Requisito antes de producción', 'afecta': 'Toda la matriz', 'donde': 'SPIJ (texto actualizado y notas de modificación)', 'tipo': 'Texto normativo oficial'},
}
def tipo_info(txt):
    t = txt.lower()
    if 'jurisprud' in t or 'casaci' in t or 'criterio' in t: return 'Jurisprudencia o criterio judicial'
    if 'reglamento' in t or 'directiva' in t or 'texto' in t or 'ley' in t or 'norma' in t or 'r.l.' in t: return 'Texto normativo o administrativo oficial'
    if 'tratado' in t or 'convención' in t or 'apostilla' in t: return 'Dato oficial de tratados'
    if 'práctica' in t or 'estadística' in t or 'formulario' in t: return 'Dato institucional'
    return 'Por definir con el equipo legal'
rows = []
for n, titulo, ids in LOTES:
    for k, i in enumerate(ids, 1):
        if i in pen:
            x = pen[i]
            rows.append([n, titulo, k, i, 'pendiente ' + x['clase'], x['pendiente'], x['certeza'], x['restriccion'], x['afecta'], x['donde_resolverlo'] or '(sin indicación en la fuente)', tipo_info(x['donde_resolverlo'] + ' ' + x['certeza']), x.get('derivacion', '')])
        elif i in hal:
            x = hal[i]
            rows.append([n, titulo, k, i, 'hallazgo ' + x.get('auditoria', x.get('etapa', '')), x['elemento'] + ': ' + x.get('descripcion', x.get('tipo', '')), 'impacto ' + x['impacto'], x['estado_cierre'], x['elemento'], x['correccion_propuesta'], 'Criterio del equipo legal (con fuente)', x['responsable']])
        else:
            x = EXTRA[i]
            rows.append([n, titulo, k, i, 'verificación externa', x['cuestion'], x['certeza'], x['restriccion'], x['afecta'], x['donde'], x['tipo'], ''])
with open(OUT, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(['lote', 'tema_del_lote', 'orden', 'id', 'tipo', 'cuestion', 'estado_o_certeza_actual', 'restriccion_o_nivel_actual', 'afecta', 'que_lo_resolveria_segun_la_fuente', 'tipo_de_informacion', 'derivacion_o_responsable',
                'estado_seguimiento', 'informacion_aportada', 'fuente_aportada', 'fecha_aporte', 'decision_usuaria', 'cv_asignado'])
    for r in rows: w.writerow(r + ['pendiente', '', '', '', '', ''])
import collections
print(len(rows), collections.Counter(r[0] for r in rows))
print('pendientes cubiertos', len({r[3] for r in rows if r[3].startswith('P-')}), 'de', len(pen))
