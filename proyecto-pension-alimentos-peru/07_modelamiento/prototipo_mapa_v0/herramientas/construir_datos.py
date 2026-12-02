"""Construye la base de datos del prototipo a partir de los originales migrados.

No edita los originales. Cada registro lleva `origen` (archivo, tabla T### o sección).
Las relaciones derivadas por procedimiento (expansión de rangos, «Ídem», mapeo de
sección a submódulo) llevan `metodo` para distinguirlas de las explícitas.

Uso:  python3 -I herramientas/construir_datos.py <raiz_proyecto> <dir_salida>
"""
import csv, json, re, sys, os, hashlib, datetime, collections

RAIZ, SALIDA = sys.argv[1], sys.argv[2]
ZIPD = os.path.join(RAIZ, '00_originales/documentos_extraidos/zip')
DOCX = os.path.join(RAIZ, '00_originales/documentos_extraidos/docx_extraccion_automatica')
os.makedirs(SALIDA, exist_ok=True)

def leer_csv(p): return list(csv.DictReader(open(p, encoding='utf-8', newline='')))
def tabla(t): return leer_csv(os.path.join(DOCX, 'tablas', t + '.csv'))
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
IDX_T = {r['tabla']: r for r in leer_csv(os.path.join(DOCX, 'indice_tablas.csv'))}
def org_t(t, extra=None):
    o = {'archivo': 'DOCX maestro (F-018)', 'tabla': t, 'seccion': IDX_T[t]['ruta']}
    if extra: o.update(extra)
    return o
ORG_DEC = {'archivo': 'ZIP datos/decisiones.csv (F-008)'}
MD = open(os.path.join(DOCX, 'documento_completo_pandoc.md'), encoding='utf-8').read()

# ---------- patrones de ID ----------
RE_DEC = r'R[1-7]-\d{2}(?:\.\d)?|CO-\d[AB]?|TI-\d[AB]?|FI-\d|OP-\d'
RE_FILA = r'[A-GI]-\d{3}'
RE_ID = re.compile(r'\b(' + RE_DEC + '|' + RE_FILA + r'|P-\d{3}|AH-\d{3}|CV-\d{3}|X-\d{3}|R-[A-Z]{3}-\d{2})\b')

def ids_en(texto):
    """IDs explícitos y expansiones de abreviaturas («R2-01, 05, 08») y rangos («R7-01 a R7-05»)."""
    out = []  # (id, metodo)
    if not texto: return out
    for m in RE_ID.finditer(texto):
        out.append((m.group(1), 'explicito'))
    # rangos R1-01 a R1-05 / R1-01 a 05
    for m in re.finditer(r'\b(R[1-7])-(\d{2}) a (?:\1-)?(\d{2})\b', texto):
        a, b = int(m.group(2)), int(m.group(3))
        if 0 < b - a < 60:
            for n in range(a + 1, b):
                out.append(('%s-%02d' % (m.group(1), n), 'expandido_rango'))
    for m in re.finditer(r'\b([A-GI])-(\d{3}) a (?:\1-)?(\d{3})\b', texto):
        a, b = int(m.group(2)), int(m.group(3))
        if 0 < b - a < 80:
            for n in range(a + 1, b):
                out.append(('%s-%03d' % (m.group(1), n), 'expandido_rango'))
    # abreviaturas: R2-01, 05, 08, 09
    for m in re.finditer(r'\b(R[1-7])-\d{2}((?:, \d{2}\b)+)', texto):
        for n in re.findall(r'\d{2}', m.group(2)):
            out.append(('%s-%s' % (m.group(1), n), 'expandido_abreviatura'))
    vistos, res = set(), []
    for i, mt in out:
        if i not in vistos: vistos.add(i); res.append((i, mt))
    return res

# ---------- niveles ----------
def niveles_presentes(nivel):
    return sorted(set(re.findall(r'\b([ABCD])\b', nivel or '')), key='ABCD'.index)

def nivel_visual(dec):
    """Clase visual: el nivel más cauteloso presente gobierna el color (restricción 6)."""
    ls = niveles_presentes(dec.get('nivel_actual', ''))
    if not ls: return 'sin_nivel'
    peor = ls[-1]
    if peor == 'A': return 'A_diseno' if dec.get('tipo_A') == 'A-diseño' else 'A_juridica'
    return peor

# ---------- restricciones del agente ----------
restricciones = []
for m in re.finditer(r'^(\d+)\. \*\*(.+?)\*\*(.*?)(?=^\d+\. \*\*|\Z)', open(os.path.join(ZIPD, 'restricciones_agente.md'), encoding='utf-8').read(), re.S | re.M):
    restricciones.append({'id': 'RA-%02d' % int(m.group(1)), 'numero': int(m.group(1)), 'titulo': m.group(2).strip().rstrip('.'),
                          'texto': re.sub(r'\s+', ' ', m.group(3)).strip(), 'origen': {'archivo': 'ZIP restricciones_agente.md (F-002)', 'seccion': 'Informe final §15.2'}})

# ---------- matriz ----------
mj = {r['id']: r for r in json.load(open(os.path.join(ZIPD, 'datos/matriz.json'), encoding='utf-8'))}
matriz = []
for r in leer_csv(os.path.join(ZIPD, 'datos/matriz.csv')):
    j = mj[r['id']]
    matriz.append({'id': r['id'], 'disposicion': r['disp'], 'texto': r['texto'], 'estado': r['estado'], 'clase_estado': r['clase_estado'],
                   'reserva': r['reserva'] == 'True', 'cuenta': r['cuenta'] == 'True', 'modulo_ruta': r['mod'], 'origen_doc': j['orig'],
                   'observaciones': j['obs'], 'nota_auditoria': r['nota_auditoria'],
                   'origen': {'archivo': 'ZIP datos/matriz.csv + matriz.json (F-012, F-013)', 'id': r['id']}})
MATRIZ = {r['id']: r for r in matriz}

# ---------- pendientes y hallazgos ----------
pendientes = json.load(open(os.path.join(ZIPD, 'datos/pendientes.json'), encoding='utf-8'))
for p in pendientes:
    p['origen'] = {'archivo': 'ZIP datos/pendientes.json (F-015)', 'id': p['id']}
    p['vinculos'] = [{'id': i, 'metodo': mt} for i, mt in ids_en(p['afecta'])]
hallazgos = json.load(open(os.path.join(ZIPD, 'datos/hallazgos_auditoria.json'), encoding='utf-8'))
for h in hallazgos:
    h['origen'] = {'archivo': 'ZIP datos/hallazgos_auditoria.json (F-011)', 'id': h['id']}
    h['vinculos'] = [{'id': i, 'metodo': mt} for i, mt in ids_en(h['elemento'])]

# ---------- submódulos (etapas) ----------
submodulos = []
def add_sub(cod, nombre, contenido, modulo, t, cubre=''):
    submodulos.append({'id': cod, 'modulo': modulo, 'nombre': nombre, 'contenido': contenido, 'cubre_v021': cubre, 'origen': org_t(t)})
for r in tabla('T002'): add_sub(r['Código'], r['Submódulo'], r['Contenido'], 'R1', 'T002', r['v0.2.1'])
for t, mod in (('T027', 'R2'), ('T045', 'R3'), ('T072', 'R4'), ('T151', 'R5')):
    for r in tabla(t): add_sub(r['Código'], r['Submódulo'], r['Contenido'], mod, t)
for r in tabla('T213'): add_sub(r['Submódulo'], r['Tema'], r['Preguntas que abre'], 'R6', 'T213')
for k, r in enumerate(tabla('T297')):
    if r['Supuesto'].startswith('**') or r['Supuesto'].lower().startswith('total'): continue
    add_sub('R7.S%d' % (k + 1), r['Supuesto'], 'Decisiones ' + r['Decisiones'] + '; módulos ' + r['Módulos'], 'R7', 'T297', r['Módulos'])
    submodulos[-1]['rango'] = r['Decisiones']
    submodulos[-1]['codigo_es_del_prototipo'] = True
F1 = [('F1.CO', 'Competencia (CO)', 'M04', 'Fase 1 §2 «Paso 2 — Módulo de competencia (M04)»', 'CO'),
      ('F1.TI', 'Títulos jurídicos (TI)', 'M05 y M17', 'Fase 1 §3 «Paso 3 — Módulo de títulos jurídicos (M05 y M17)»', 'TI'),
      ('F1.FI', 'Filiación (FI)', 'M02', 'Fase 1 §4 «Paso 4 — Módulo de filiación (M02)»', 'FI'),
      ('F1.OP', 'Capa operativa (OP)', 'M27', 'Fase 1 §7 «Datos operativos de los tres ámbitos (paso 5)»', 'OP')]
for cod, nom, mods, sec, pre in F1:
    submodulos.append({'id': cod, 'modulo': 'F1', 'nombre': nom, 'contenido': 'Cuestiones ' + pre + ' de la fase 1', 'cubre_v021': mods,
                       'origen': {'archivo': 'DOCX maestro (F-018)', 'seccion': sec}, 'codigo_es_del_prototipo': True})

# sección de Fase 2 → submódulo (encabezados «## 22. R4.1: …»)
SEC_SUB = {}
for m in re.finditer(r'^## (\d+)\. (R\d\.\d):', MD, re.M): SEC_SUB[m.group(1)] = m.group(2)

# ---------- plazos y vía de las matrices de ruta (R1–R3) ----------
PLAZOS = {}
for t in ('T007', 'T011', 'T015', 'T035', 'T040', 'T048', 'T056', 'T065'):
    for r in tabla(t):
        pl = r.get('Plazo legal', r.get('Plazo'))
        PLAZOS[r['ID']] = {'plazo': pl, 'via': r.get('Vía'), 'ruta_fuente': r.get('Ruta'), 'acto': r.get('Acto o regla'), 'tabla': t}

# ---------- decisiones ----------
dec_rows = leer_csv(os.path.join(ZIPD, 'datos/decisiones.csv'))
R7_RANGOS = [(s['id'], s['rango']) for s in submodulos if s['modulo'] == 'R7']
decisiones, prev_sub = [], None
for r in dec_rows:
    d = dict(r); fam = r['familia']
    d['modulo'] = 'F1' if fam == 'Fase 1' else fam
    etapa, metodo = None, None
    if fam == 'Fase 1':
        etapa, metodo = 'F1.' + r['id'].split('-')[0], 'prefijo_id_y_seccion_fase1'
    elif fam in ('R1', 'R2') or (fam == 'R3' and re.match(r'R3\.\d+$', r['sub'])):
        etapa, metodo = r['sub'], 'explicito'
    elif fam == 'R3':
        s = r['sub']
        if s == 'Ídem':
            s, metodo = prev_sub, 'idem_resuelto_a_fila_anterior'
        else:
            metodo = 'literal_sin_submodulo_R3x'
        etapa = 'R3.C:' + s
    elif fam in ('R4', 'R5', 'R6'):
        if r['sub'].split('.')[0] in SEC_SUB: etapa, metodo = SEC_SUB[r['sub'].split('.')[0]], 'seccion_fase2_a_submodulo'
        elif r['id'] == 'R4-06.1': etapa, metodo = 'R4.1', 'division_de_R4-06'
    elif fam == 'R7':
        n = int(r['id'][3:5])
        for sid, rg in R7_RANGOS:
            a, b = [int(x) for x in re.findall(r'R7-(\d{2})', rg)]
            if a <= n <= b: etapa, metodo = sid, 'rango_tabla_T297'
    if fam == 'R3' and r['sub'] != 'Ídem': prev_sub = r['sub']
    d['etapa'], d['etapa_metodo'] = etapa, metodo
    d['niveles_presentes'] = niveles_presentes(r['nivel_actual'])
    d['nivel_visual'] = nivel_visual(r)
    d['provisional'] = bool(r['nivel_anterior'])
    d['nivel_compuesto'] = len(d['niveles_presentes']) > 1 or bool(re.search(r'\(', r['nivel_actual']))
    pz = PLAZOS.get(r['id'])
    d['matriz_ruta'] = pz
    textos = ' '.join(r[k] for k in ('fuente', 'situacion', 'decision', 'ajuste', 'ajuste_D95', 'ajuste_D99', 'ajuste_D100', 'precision_D99', 'alerta_D100', 'nota_D100', 'verificacion', 'estado'))
    refs = [x for x in ids_en(textos) if x[0] != r['id']]
    d['refs_filas'] = [{'id': i, 'metodo': mt, 'en_fuente': i in r['fuente']} for i, mt in refs if re.fullmatch(RE_FILA, i)]
    d['refs_decisiones'] = [{'id': i, 'metodo': mt} for i, mt in refs if re.fullmatch(RE_DEC, i)]
    d['refs_otras'] = [{'id': i, 'metodo': mt} for i, mt in refs if not re.fullmatch(RE_FILA, i) and not re.fullmatch(RE_DEC, i)]
    d['origen'] = dict(ORG_DEC, id=r['id'], origen_doc=r['origen'])
    decisiones.append(d)
DEC = {d['id']: d for d in decisiones}

# vínculos inversos pendientes/hallazgos → decisiones/filas
for coleccion, clave in ((pendientes, 'pendientes'), (hallazgos, 'hallazgos')):
    for x in coleccion:
        for v in x['vinculos']:
            tgt = DEC.get(v['id']) or MATRIZ.get(v['id'])
            if tgt is not None: tgt.setdefault(clave, []).append({'id': x['id'], 'metodo': v['metodo']})

# restricciones específicas que nombran la decisión
for ra in restricciones:
    for i, mt in ids_en(ra['texto']):
        if i in DEC: DEC[i].setdefault('restricciones_especificas', []).append(ra['id'])

# ---------- módulos ----------
mod_est = []
for r in tabla('T286'):
    mod_est.append({'id': r['Código'], 'bloque': r['Bloque'], 'nombre': r['Módulo'], 'submodulos_v02': [s.strip() for s in r['Submódulos (v0.2)'].split('·')],
                    'donde_se_investigo': r['Dónde se investigó'], 'n_cambios_cv': r['Cambios registrados (CV)'], 'cubierto_por': [], 'origen': org_t('T286', {'id': r['Código']})})
MEST = {m['id']: m for m in mod_est}
mod_ruta = []
for r in tabla('T287'):
    mod_ruta.append({'id': r['Código'], 'nombre': r['Módulo de ruta'], 'cubre_v021': r['Módulos de la v0.2.1 que cubre'], 'n_decisiones_tabla': r['Decisiones'], 'cierre': r['Cierre'], 'origen': org_t('T287', {'id': r['Código']})})
mod_ruta.append({'id': 'R7', 'nombre': 'Supuestos especiales (remanentes de cobertura)', 'cubre_v021': 'M12.3, M08, M17, M01.3, M06, M07, M19, M21, M03.3, M20, M14.2, M14.4', 'n_decisiones_tabla': '24', 'cierre': 'D98',
                 'nota': 'R7 no es una ruta nueva: son supuestos que cruzan las rutas existentes (C3 §7).', 'origen': org_t('T297')})
mod_ruta.append({'id': 'F1', 'nombre': 'Fase 1: módulos estructurales y capa operativa', 'cubre_v021': 'M04, M05, M17, M02, M27', 'n_decisiones_tabla': '22 cuestiones (ver MIG-006)', 'cierre': 'D31 y siguientes',
                 'nota': 'Agrupación del prototipo para las cuestiones CO, TI, FI y OP; no es un módulo de ruta de la fuente.', 'codigo_es_del_prototipo': True, 'origen': org_t('T290')})
for mr in mod_ruta:
    for c in re.findall(r'M\d{2}', mr['cubre_v021']):
        if c in MEST and mr['id'] not in MEST[c]['cubierto_por']: MEST[c]['cubierto_por'].append(mr['id'])

# ---------- rutas v0.2 y relaciones ----------
res_pos = {r['Código']: r['Resultados posibles'] for r in tabla('T446')}
rutas = []
for k, r in enumerate(tabla('T288')):
    rutas.append({'id': r['Código'], 'nombre': r['Ruta'], 'clase': r['Clase'], 'presupuestos': r['Presupuestos (estado en la v0.2)'], 'resultados_posibles': res_pos.get(r['Código'], ''),
                  'cambios_cv': r['Cambios (CV)'], 'familia': r['Código'].split('-')[1], 'orden_catalogo': k, 'origen': org_t('T288', {'id': r['Código'], 'resultados': 'T446 (v0.2 §5.1)'})})
RUTAS = {r['id']: r for r in rutas}
EVENTOS = {'Título previo': {'id': 'EV-TITULO', 'nombre': 'Título previo (T01–T05, T11)'}, 'Pago': {'id': 'EV-PAGO', 'nombre': 'Pago'}}
for ev in EVENTOS.values():
    rutas.append({'id': ev['id'], 'nombre': ev['nombre'], 'clase': 'Evento o condición', 'presupuestos': '', 'resultados_posibles': '', 'cambios_cv': '', 'familia': 'EV', 'orden_catalogo': 99,
                  'es_evento': True, 'nota': 'Aparece como origen de una relación en T447/T319; no es una ruta del catálogo. El código EV-* es del prototipo.', 'origen': org_t('T447')})

def endpoints(txt):
    """Devuelve [(id, metodo)] de un extremo de relación: «R-FIL-01, 02, 04», «R-MOD-01 a 05», eventos."""
    txt = txt.strip(); out = []
    for k, ev in EVENTOS.items():
        if txt.startswith(k): return [(ev['id'], 'evento_de_la_fuente')]
    base = re.sub(r'\s*\(.*?\)', '', txt)
    for parte in re.split(r',\s*|\s+y\s+', base):
        parte = parte.strip()
        m = re.fullmatch(r'(R-[A-Z]{3})-(\d{2})(?: a (?:R-[A-Z]{3}-)?(\d{2}))?', parte)
        if m:
            fam, a = m.group(1), int(m.group(2)); b = int(m.group(3)) if m.group(3) else a
            for n in range(a, b + 1): out.append(('%s-%02d' % (fam, n), 'explicito' if n in (a, b) else 'expandido_rango'))
            last = fam
        elif re.fullmatch(r'\d{2}', parte) and out:
            out.append(('%s-%s' % (out[-1][0][:5], parte), 'expandido_abreviatura'))
    return out

t447, t319 = tabla('T447'), tabla('T319')
relaciones = []
for k, (a, b) in enumerate(zip(t447, t319)):
    rel_id = 'REL-%02d' % (k + 1)
    srcs, dsts = endpoints(a['Origen']), endpoints(a['Destino'])
    cond = re.search(r'\((.*?)\)', a['Origen'])
    rel = {'id': rel_id, 'origen_texto': a['Origen'], 'destino_texto': a['Destino'], 'tipo': a['Tipo'], 'fundamento_v02': a['Fundamento'], 'estado_v02': a['Estado'],
           'automatica_v02': a['¿Automática?'], 'estado_v021': b['Estado en la v0.2.1'], 'cambios_cv': b['Cambios (CV)'], 'relacion_t319': b['Relación'],
           'condicion_origen': cond.group(1) if cond else '', 'codigo_es_del_prototipo': True,
           'aristas': [{'de': s, 'a': d, 'metodo': 'explicito' if ms == md == 'explicito' else 'expandido'} for s, ms in srcs for d, md in dsts],
           'origen': {'archivo': 'DOCX maestro (F-018)', 'tabla': 'T447 (v0.2 §5.2) + T319 (C6 §3)', 'fila': k + 1}}
    relaciones.append(rel)

# ---------- dependencias X ----------
dependencias = []
for r in tabla('T318'):
    dependencias.append({'id': r['X'], 'origen_dominio': r['Origen'], 'destino_dominio': r['Destino'], 'tipo': r['Tipo'], 'que_conecta': r['Qué conecta'], 'fundamento': r['Fundamento'],
                         'estado': r['Estado'], 'revision': r['Revisión'], 'pendiente_o_hallazgo': r['Pendiente o hallazgo'], 'vinculos': [{'id': i, 'metodo': mt} for i, mt in ids_en(r['Fundamento'] + ' ' + r['Pendiente o hallazgo'])], 'origen': org_t('T318', {'id': r['X']})})
for r in tabla('T323'):
    dependencias.append({'id': r['ID'], 'origen_dominio': 'R7', 'destino_dominio': '', 'tipo': 'Dependencia de R7', 'que_conecta': r['Relación'], 'fundamento': '', 'estado': r['Estado'], 'revision': r['Estado'],
                         'pendiente_o_hallazgo': '', 'vinculos': [{'id': i, 'metodo': mt} for i, mt in ids_en(r['Relación'])], 'origen': org_t('T323', {'id': r['ID']})})
for x in dependencias:
    for v in x['vinculos']:
        if v['id'] in DEC: DEC[v['id']].setdefault('dependencias', []).append(x['id'])
DOMINIOS = [r['Origen \\ Destino'] for r in tabla('T317')]

# rutas v0.2 mencionadas explícitamente en decisiones
for d in decisiones:
    d['refs_rutas'] = sorted({o['id'] for o in d['refs_otras'] if o['id'].startswith('R-')} | set(re.findall(r'R-[A-Z]{3}-\d{2}', d.get('sub', '') + ' ' + ((d.get('matriz_ruta') or {}).get('ruta_fuente') or ''))))
    for rid in d['refs_rutas']:
        if rid in RUTAS: RUTAS[rid].setdefault('decisiones_que_la_citan', []).append(d['id'])

# ---------- leyendas y metadatos ----------
leyenda = {
    'niveles': [
        {'clave': 'A_juridica', 'etiqueta': 'A jurídica', 'texto': 'Se afirma como regla, con fuente y fecha de corte.'},
        {'clave': 'A_diseno', 'etiqueta': 'A-diseño', 'texto': 'Gobierna el comportamiento del agente; nunca se presenta como norma.'},
        {'clave': 'B', 'etiqueta': 'B', 'texto': 'Orienta y alerta; la respuesta concluyente requiere revisión humana.'},
        {'clave': 'C', 'etiqueta': 'C', 'texto': 'Orienta con alerta explícita de controversia, sin conclusión.'},
        {'clave': 'D', 'etiqueta': 'D', 'texto': 'No responde el fondo; deriva según la tabla por dominio.'}],
    'estados_fuente': {'VT': 'Verificado en el texto oficial', 'VT-RES': 'VT con reserva: no sostiene decisiones A (CV-275)', 'VE': 'Verificado en fuente oficial distinta de SPIJ',
                       'CC': 'Controvertido', 'EXT': 'Extractos o fuente no oficial', 'PEND': 'No leído', 'NC': 'No consultado', 'PL': 'Proyecto de ley'},
    'origen': 'ZIP README.md (F-001), secciones «Niveles del agente» y «Estados de fuente»'}
fuentes = {}
for rel in ('datos/decisiones.csv', 'datos/matriz.csv', 'datos/matriz.json', 'datos/pendientes.json', 'datos/hallazgos_auditoria.json', 'restricciones_agente.md'):
    fuentes['ZIP ' + rel] = sha(os.path.join(ZIPD, rel))
meta = {'generado': datetime.date.today().isoformat(), 'corte_normativo': '01/12/2026', 'version_fuente': 'v0.2.1 (D103, CV-308)',
        'aviso': 'Representación visual de la investigación existente. No constituye una nueva validación jurídica.', 'sha256_fuentes': fuentes,
        'dominios_c6': DOMINIOS}

datos = {'meta': meta, 'leyenda': leyenda, 'restricciones': restricciones, 'modulos_estructurales': mod_est, 'modulos_ruta': mod_ruta, 'submodulos': submodulos,
         'decisiones': decisiones, 'rutas': rutas, 'relaciones': relaciones, 'dependencias': dependencias, 'matriz': matriz, 'pendientes': pendientes, 'hallazgos': hallazgos}
for k, v in datos.items():
    json.dump(v, open(os.path.join(SALIDA, k + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
with open(os.path.join(SALIDA, 'datos.js'), 'w', encoding='utf-8') as f:
    f.write('// Generado por herramientas/construir_datos.py. No editar a mano.\nwindow.MAPA_DATOS = ')
    json.dump(datos, f, ensure_ascii=False, separators=(',', ':'))
    f.write(';\n')

# resumen en consola
print('decisiones', len(decisiones), 'sin etapa', [d['id'] for d in decisiones if not d['etapa']])
print('metodos etapa', collections.Counter(d['etapa_metodo'] for d in decisiones))
print('rutas', len(rutas), 'relaciones', len(relaciones), 'aristas', sum(len(r['aristas']) for r in relaciones))
print('aristas a ID inexistente', [(r['id'], a) for r in relaciones for a in r['aristas'] if a['de'] not in {x['id'] for x in rutas} or a['a'] not in {x['id'] for x in rutas}])
print('relaciones sin aristas', [r['id'] for r in relaciones if not r['aristas']])
print('dependencias', len(dependencias), 'submodulos', len(submodulos), 'mod_est', len(mod_est))
print('refs decision inexistente', sorted({x['id'] for d in decisiones for x in d['refs_decisiones'] if x['id'] not in DEC}))
print('refs fila inexistente', sorted({x['id'] for d in decisiones for x in d['refs_filas'] if x['id'] not in MATRIZ}))
print('decisiones sin fila explícita', sum(1 for d in decisiones if d['modulo'] != 'F1' and not any(x['en_fuente'] for x in d['refs_filas'])))
print('tamaño datos.js', os.path.getsize(os.path.join(SALIDA, 'datos.js')))
