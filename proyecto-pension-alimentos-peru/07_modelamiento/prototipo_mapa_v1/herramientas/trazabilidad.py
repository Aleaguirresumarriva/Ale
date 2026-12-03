"""Genera la relación entre nodos visuales e identificadores documentales, y cifras de cobertura.
Uso: python3 -I herramientas/trazabilidad.py <dir_datos> <csv_salida>"""
import json, sys, csv, os, collections
D = sys.argv[1]; L = lambda k: json.load(open(os.path.join(D, k + '.json'), encoding='utf-8'))
dec, rut, rel, dep, mest, mr, sub, mat, pen, hal, ra = (L(k) for k in ('decisiones', 'rutas', 'relaciones', 'dependencias', 'modulos_estructurales', 'modulos_ruta', 'submodulos', 'matriz', 'pendientes', 'hallazgos', 'restricciones'))
fil = []
def o2s(o): return ' · '.join(f'{k}: {"; ".join(v) if isinstance(v, list) else v}' for k, v in (o or {}).items())
for d in dec:
    fil.append(['tarjeta', 'Módulos (' + d['modulo'] + ', etapa ' + str(d['etapa']) + ') · Índice · ficha', d['id'], 'decisión', d['nivel_actual'], d['etapa_metodo'], o2s(d['origen'])])
for r in rut:
    fil.append(['nodo SVG', 'Panorama > Rutas y relaciones', r['id'], 'evento de la fuente (código del prototipo)' if r.get('es_evento') else 'ruta v0.2', '', 'codigo_prototipo' if r.get('es_evento') else 'explicito', o2s(r['origen'])])
for x in rel:
    fil.append(['flecha SVG', 'Panorama > Rutas y relaciones', x['id'], 'relación entre rutas (código del prototipo)', '', '; '.join(sorted({a['metodo'] for a in x['aristas']})), o2s(x['origen']) + ' · texto: ' + x['relacion_t319']])
for x in dep:
    vis = 'Panorama > Dependencias entre dominios' if x['destino_dominio'] else 'solo ficha (decisiones R7 vinculadas)'
    fil.append(['flecha SVG' if x['destino_dominio'] else 'ficha', vis, x['id'], 'dependencia C6', '', 'explicito', o2s(x['origen'])])
for m in mest: fil.append(['tarjeta', 'Panorama > Módulos', m['id'], 'módulo estructural', '', 'explicito', o2s(m['origen'])])
for m in mr: fil.append(['tarjeta y columna', 'Panorama > Módulos · Módulos', m['id'], 'módulo de ruta' + (' (agrupación del prototipo)' if m.get('codigo_es_del_prototipo') else ''), '', 'codigo_prototipo' if m.get('codigo_es_del_prototipo') else 'explicito', o2s(m['origen'])])
for s in sub: fil.append(['columna (etapa)', 'Módulos > ' + s['modulo'], s['id'], 'submódulo' + (' (código del prototipo)' if s.get('codigo_es_del_prototipo') else ''), '', 'codigo_prototipo' if s.get('codigo_es_del_prototipo') else 'explicito', o2s(s['origen'])])
for k, lst in (('disposición', mat), ('pendiente', pen), ('hallazgo', hal), ('restricción (código RA del prototipo)', ra)):
    for x in lst: fil.append(['ficha', 'Búsqueda y fichas vinculadas', x['id'], k, x.get('clase_estado', ''), 'explicito', o2s(x['origen'])])
rec = L('recorrido')
for n in rec['nodos']: fil.append(['nodo SVG', 'Recorrido', n['id'], 'paso del recorrido (código del prototipo; propuesta)', n['tipo'], 'curado_con_fundamento', ' | '.join(f['ref'] + ': ' + f['cita'] for f in n['fundamento'])])
for a in rec['aristas']: fil.append(['flecha SVG', 'Recorrido', a['id'], 'conexión del recorrido (código del prototipo; propuesta)', a['tipo'], 'curado_con_fundamento', ' | '.join(f['ref'] + ': ' + f['cita'] for f in a['fundamento'])])
cs = L('caso')
for pso in cs['pasos']: fil.append(['nodo SVG', 'Caso (carril ' + pso['carril'] + ', ' + pso['fase'] + ')', pso['id'], 'paso del caso hipotético (código del prototipo)', pso['tipo'], 'curado_con_fundamento', ' | '.join(f['ref'] + ': ' + f['cita'] for f in pso['fundamento'])])
for a, b, e in cs['flujo']: fil.append(['flecha SVG', 'Caso', a + ' → ' + b, 'flujo del caso hipotético', e, 'curado', ''])
for a in L('arboles'): fil.append(['árbol', 'Árboles', a['id'], 'árbol documentado (código del prototipo)', '', 'explicito', o2s(a['origen'])])
for x in L('rutas_etapas'): fil.append(['vínculo', 'Ficha de ruta · columna de etapa · Registros', x['id'], 'ruta ↔ etapa (propuesta)', '', 'cadena_documental', '; '.join(e.get('decision', e.get('submodulo_v02', '')) + '→' + e['fila'] for e in x['evidencias'])])
for d in dec:
    for r in d.get('filas_inferidas', []): fil.append(['vínculo', 'Ficha de decisión', d['id'] + ' → ' + r['id'], 'decisión → fila inferida (MIG-008)', 'ambigua' if r['ambiguo'] else '', r['metodo'], 'norma y artículo: ' + ', '.join(r['normas'])])
for k, t in (('cambios', 'cambio CV'), ('decisiones_usuaria', 'decisión de la usuaria'), ('diagnostico', 'diagnóstico DG'), ('bloqueantes', 'pregunta bloqueante'), ('criterios', 'criterio de cierre'), ('reglas_unificadas', 'regla unificada'), ('derivacion', 'derivación por dominio (código del prototipo)')):
    for x in L(k): fil.append(['ficha y registro', 'Registros y revisión', x['id'], t, '', 'explicito', o2s(x.get('origen'))])
for e in L('entradas_salidas'): fil.append(['entrada o salida', 'Fichas de decisión, etapa, ruta y documento · Documentos', e['id'] + ' · ' + e['destino'] + ' · ' + e['doc'], 'rol: ' + e['rol'], '', e['metodo'], o2s(e['origen'])])
for p in L('plazos'): fil.append(['chip y fila', 'Plazos · tarjetas · etapas · fichas', p['id'], 'plazo (código del prototipo): ' + p['literal'], p['computo'], p['metodo'], o2s(p['origen'])])
with open(sys.argv[2], 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['elemento_visual', 'donde_se_ve', 'id_documental', 'tipo', 'nivel_o_estado', 'metodo_de_vinculo', 'registro_de_origen']); w.writerows(fil)
print('filas', len(fil))
print('etapas por metodo', collections.Counter(d['etapa_metodo'] for d in dec))
print('decisiones con fila explicita en fuente', sum(1 for d in dec if any(r['en_fuente'] for r in d['refs_filas'])))
print('con pendientes', sum(1 for d in dec if d.get('pendientes')), 'con AH', sum(1 for d in dec if d.get('hallazgos')))
print('con plazo', sum(1 for d in dec if d.get('matriz_ruta') and d['matriz_ruta'].get('plazo') not in (None, '', '—')), 'en matriz de ruta', sum(1 for d in dec if d.get('matriz_ruta')))
used = {d['etapa'] for d in dec}; print('etapas declaradas sin decisiones', [s['id'] for s in sub if s['id'] not in used])
print('aristas metodo', collections.Counter(a['metodo'] for x in rel for a in x['aristas']))
print('rutas sin relaciones', [r['id'] for r in rut if not any(a['de'] == r['id'] or a['a'] == r['id'] for x in rel for a in x['aristas'])])
print('rutas citadas por decisiones', sum(1 for r in rut if r.get('decisiones_que_la_citan')))
print('fila citadas por decisiones', len({r['id'] for d in dec for r in d['refs_filas']}))
print('pend sin vinculo a decision', [p['id'] for p in pen if not any(v['id'] in {d['id'] for d in dec} for v in p['vinculos'])])
print('actores distintos', len({d['actor'] for d in dec}))
print('mod est sin R', [m['id'] for m in mest if not m['cubierto_por']])
print('A con fila no VT en fuente', [(d['id'], [r['id'] for r in d['refs_filas'] if r['en_fuente']]) for d in dec if d['nivel_visual'] in ('A_juridica',) and any(r['en_fuente'] and next(m for m in mat if m['id']==r['id'])['clase_estado']!='VT' for r in d['refs_filas'])])
