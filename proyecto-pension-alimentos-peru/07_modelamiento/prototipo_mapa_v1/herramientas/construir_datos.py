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
BLOQUES = [json.loads(l) for l in open(os.path.join(DOCX, 'blocks.jsonl'), encoding='utf-8')]
# MIG-007 (aprobado tratarlas así): OP-2 a OP-5 se registran como reglas operativas SIN nivel asignado.
_campos = list(dec_rows[0].keys())
for b in BLOQUES:
    m = re.match(r'(OP-[2-5]) (.+?)\. (.*)', b.get('texto', ''))
    if m and b['ruta'].startswith('Fase 1'):
        r = {k: '' for k in _campos}
        r.update({'id': m.group(1), 'familia': 'Fase 1', 'situacion': m.group(2), 'decision': m.group(3),
                  'estado': 'Regla operativa aprobada en D31; la fuente no le asigna nivel (MIG-007)', 'origen': 'Fase 1 §7.4 (texto)'})
        dec_rows.append(r)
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


# =====================================================================
# v1: registros adicionales, vínculos inferidos y propuestas de curaduría
# =====================================================================
CURA = os.path.join(RAIZ, '07_modelamiento/curaduria')
PROBLEMAS = []   # integridad: se informan y detienen la construcción si son graves

def limpio_md(t): return (t or '').replace('**', '')

def filas_tabla(t):
    rows = list(csv.reader(open(os.path.join(DOCX, 'tablas', t + '.csv'), encoding='utf-8', newline='')))
    return rows[0], rows[1:]

# --- MIG-008: vínculos decisión → fila inferidos por norma y artículo ---
CODIGOS = r'(CC|CPC|CNA|CP|NCPP|LOPJ|TUO|Ley \d{5}|D\. ?Leg\. \d+)'
def pares_norma(txt):
    out = set()
    t = re.sub(r'\([^)]*\)', ' ', txt or '')
    for seg in re.split(r'[;·]', t):
        m = re.search(r'\b' + CODIGOS + r'\b', seg)
        if not m: continue
        cod = re.sub(r'\s+', ' ', m.group(1)).replace('D.Leg.', 'D. Leg.')
        resto = seg[m.end():]
        resto = re.sub(r'\b(?:arts?|inc|lit|num)\.?', ' ', resto, flags=re.I)
        for a in re.findall(r'\b(\d{1,4}(?:-[A-Z])?)\b', resto):
            if len(a) <= 4 and not (cod.startswith('Ley') and a == cod[4:]):
                out.add((cod, a))
    return out
IDX_NORMA = collections.defaultdict(list)
for f in matriz:
    for par in pares_norma(f['disposicion']):
        IDX_NORMA[par].append(f['id'])
for d in decisiones:
    if d['modulo'] == 'F1' or any(r['en_fuente'] for r in d['refs_filas']): continue
    cands = {}
    for par in sorted(pares_norma(d['fuente'])):
        ids = IDX_NORMA.get(par, [])
        for i in ids:
            c = cands.setdefault(i, {'id': i, 'metodo': 'inferido_norma_articulo', 'normas': [], 'ambiguo': False, 'en_fuente': False})
            c['normas'].append('%s %s' % par); c['ambiguo'] = c['ambiguo'] or len(ids) > 1
    cands = list(cands.values())
    d['filas_inferidas'] = cands
    for c in cands: MATRIZ[c['id']].setdefault('inferida_desde', []).append(d['id'])

# --- registro de cambios CV ---
cambios = []
for x in json.load(open(os.path.join(ZIPD, 'datos/registro_cambios.json'), encoding='utf-8')):
    campos = dict(zip(x['encabezado'], x['columnas']))
    txt = ' '.join(x['columnas'])
    dd = re.findall(r'\bD\d{1,3}\b', txt)
    cambios.append({'id': x['id'], 'campos': campos, 'aprobado_en': sorted(set(dd), key=lambda s: int(s[1:])),
                    'vinculos': [{'id': i, 'metodo': mt} for i, mt in ids_en(txt)], 'origen': {'archivo': 'ZIP datos/registro_cambios.json (F-017)', 'id': x['id']}})

# --- decisiones de la usuaria D1–D103 ---
dusu = {}
h, rows = filas_tabla('T428')
for r in rows:
    for n in re.findall(r'D(\d+)', r[0]) + ([str(k) for k in range(int(re.findall(r'D(\d+)', r[0])[0]), int(re.findall(r'D(\d+)', r[0])[-1]) + 1)] if ' a ' in r[0] else []):
        dusu.setdefault('D' + n, {'id': 'D' + n, 'pregunta': '', 'resolucion': '', 'contenido': r[1], 'resultado': r[2], 'apariciones': [], 'origen': org_t('T428')})
for k, b in enumerate(BLOQUES):
    if b['tipo'] == 'tabla': continue
    m = re.match(r'\s*(D\d{1,3})\b\s*(aprobada|aprobado|\(|:)', b['texto'])
    if not m: continue
    did = m.group(1)
    e = dusu.setdefault(did, {'id': did, 'pregunta': '', 'resolucion': '', 'contenido': '', 'resultado': '', 'apariciones': [], 'origen': {'archivo': 'DOCX maestro (F-018)', 'seccion': b['ruta']}})
    txt = b['texto']
    if '¿' in txt and m.group(2) == ':':
        e['pregunta'] = e['pregunta'] or txt
    else:
        extra_txt = []
        j = k + 1
        while len(txt) + sum(map(len, extra_txt)) < 120 and j < len(BLOQUES) and BLOQUES[j]['tipo'] == 'p' and j < k + 6:
            extra_txt.append(BLOQUES[j]['texto']); j += 1
        e['resolucion'] = (e['resolucion'] + ' ' if e['resolucion'] else '') + ' '.join([txt] + extra_txt)
    e['apariciones'].append(b['ruta'])
decisiones_usuaria = sorted(dusu.values(), key=lambda x: int(x['id'][1:]))
for e in decisiones_usuaria:
    e['vinculos'] = [{'id': i, 'metodo': mt} for i, mt in ids_en(e['pregunta'] + ' ' + e['resolucion'] + ' ' + e['contenido'])]
falt = [i for i in range(1, 104) if 'D%d' % i not in dusu]
if falt: PROBLEMAS.append(('aviso', 'Decisiones D sin texto localizado: %s' % falt))

# --- diagnóstico DG, propuestas C7, bloqueantes B, criterios K, RU, derivación ---
diagnostico = {}
for t in ('T277', 'T302', 'T293', 'T268', 'T311', 'T322', 'T325', 'T326', 'T328'):
    h, rows = filas_tabla(t)
    for r in rows:
        # Una fila puede agrupar varios hallazgos («DG-022 y DG-030»): se registra en cada uno, con el ID literal.
        for did in re.findall(r'DG-\d{3}', r[0]):
            e = diagnostico.setdefault(did, {'id': did, 'apariciones': [], 'origen': org_t(t)})
            e['apariciones'].append({'tabla': t, 'seccion': IDX_T[t]['ruta'], 'id_literal': r[0], 'campos': dict(zip(h[1:], r[1:]))})
diagnostico = sorted(diagnostico.values(), key=lambda x: x['id'])
h, rows = filas_tabla('T330')
propuestas_c7 = [{'id': r[0], 'propuesta': r[1], 'efecto': r[2], 'origen': org_t('T330')} for r in rows]
h, rows = filas_tabla('T267')
bloqueantes = [{'id': re.match(r'B\d{2}', r[0]).group(0), 'codigo_literal': r[0], 'estado_fase0': r[1], 'que_faltaba': r[2], 'avance': r[3], 'origen': org_t('T267')} for r in rows]
h, rows = filas_tabla('T348'); fin = {r[0]: r[1] for r in filas_tabla('T350')[1]}
criterios = [{'id': r[0], 'criterio': r[1], 'estado_paso5': r[2], 'evidencia': r[3], 'estado_final_D101': fin.get(r[0], ''), 'origen': org_t('T348', {'estado_final': 'T350'})} for r in rows]
h, rows = filas_tabla('T292')
reglas_unificadas = [{'id': r[0], 'regla': r[1], 'integra': r[2], 'base': r[3], 'nivel': r[4], 'origen': org_t('T292')} for r in rows]
h, rows = filas_tabla('T316')
derivacion = []
for k, r in enumerate(rows):
    derivacion.append({'id': 'DER-%02d' % (k + 1), 'dominio': r[0], 'pendientes': re.findall(r'P-\d{3}', r[1]), 'ruta_derivacion': r[2], 'codigo_es_del_prototipo': True, 'origen': org_t('T316')})
P_DOM = {p: x['id'] for x in derivacion for p in x['pendientes']}
for p in pendientes:
    if p['id'] in P_DOM: p['derivacion_dominio'] = P_DOM[p['id']]

# --- árboles de decisión documentados ---
def arbol(aid, t, titulo, cols):
    h, rows = filas_tabla(t)
    pasos, cur = [], None
    for r in rows:
        c = dict(zip(h, r))
        paso, preg = c[cols[0]], c[cols[1]]
        if preg or cur is None or (paso and paso != cur['paso']):
            cur = {'paso': paso, 'pregunta': preg, 'ramas': []}; pasos.append(cur)
        cur['ramas'].append({'si': c[cols[2]], 'destino': c[cols[3]], 'vinculos': [{'id': i, 'metodo': mt} for i, mt in ids_en(c[cols[3]])]})
    return {'id': aid, 'titulo': titulo, 'tabla': t, 'pasos': pasos, 'origen': org_t(t)}
arboles = [arbol('ARB-R4', 'T144', 'Árbol de triaje de violencia (R4.7, §34.1)', ['Nivel', 'Pregunta que resuelve', 'Si la respuesta es sí', 'Decisiones']),
           arbol('ARB-R5', 'T205', 'Árbol de triaje internacional (R5.6, §47.1)', ['Paso', 'Pregunta', 'Si la respuesta es…', 'Ruta']),
           arbol('ARB-R6', 'T244', 'Árbol de triaje de R6 (R6.6, §60.1)', ['Paso', 'Pregunta', 'Si la respuesta es…', 'Ruta'])]
h, rows = filas_tabla('T091')
arboles.append({'id': 'PUE-R4', 'titulo': 'Puertas de entrada de la denuncia por violencia (R4.2, §24.4)', 'tabla': 'T091', 'tipo': 'puertas',
                'pasos': [{'paso': r[0], 'pregunta': r[1], 'ramas': [{'si': 'Plazo: ' + r[2], 'destino': 'Remite a: ' + r[3], 'vinculos': []}]} for r in rows], 'origen': org_t('T091')})
h, rows = filas_tabla('T101')
arboles.append({'id': 'SEC-R4', 'titulo': 'Ciclo de la medida de protección (R4.3, §26.1)', 'tabla': 'T101', 'tipo': 'secuencia',
                'pasos': [{'paso': str(k + 1), 'pregunta': r[0] + (' · ' + r[1] if r[1] and r[1] != '—' else ''), 'ramas': [{'si': 'Plazo legal: ' + r[2], 'destino': r[3] + (' (' + r[4] + ')' if r[4] else ''), 'vinculos': []}]} for k, r in enumerate(rows)],
                'origen': org_t('T101')})
for a in arboles: a['codigo_es_del_prototipo'] = True
# R1–R3: orden de la fila en su matriz de ruta (para mostrar, no como secuencia aprobada)
for t in ('T007', 'T011', 'T015', 'T035', 'T040', 'T048', 'T056', 'T065'):
    for n, r in enumerate(tabla(t)):
        if r['ID'] in DEC: DEC[r['ID']]['orden_matriz'] = {'tabla': t, 'n': n + 1, 'seccion': IDX_T[t]['ruta']}

# --- filas originales del DOCX por ID (decisiones, rutas, pendientes, X, M) ---
IDS_ORIG = set(DEC) | set(RUTAS) | {p['id'] for p in pendientes} | {x['id'] for x in dependencias} | set(MEST)
filas_originales = collections.defaultdict(list)
for t, info in IDX_T.items():
    h, rows = filas_tabla(t)
    for r in rows:
        k = r[0].replace('**', '').strip()
        if k in IDS_ORIG:
            filas_originales[k].append({'tabla': t, 'seccion': info['ruta'], 'encabezado': h, 'fila': r})

# --- propuesta: rutas v0.2 ↔ etapas (cadenas documentales) ---
cand = collections.defaultdict(list)
for d in decisiones:
    for r in d['refs_filas']:
        if not r['en_fuente']: continue
        mod = MATRIZ[r['id']]['modulo_ruta']
        for code in set(re.findall(r'R-[A-Z]{3}-\d{2}', mod)):
            cand[(code, d['etapa'])].append({'tipo': 'decision_cita_fila', 'decision': d['id'], 'fila': r['id'], 'mod_fila': mod})
for s in submodulos:
    for mcode in set(re.findall(r'M\d{2}\.\d+', s.get('cubre_v021', ''))):
        for f in matriz:
            if re.search(r'(?<![\d.])' + re.escape(mcode) + r'(?![\d])', f['modulo_ruta']):
                for code in set(re.findall(r'R-[A-Z]{3}-\d{2}', f['modulo_ruta'])):
                    cand[(code, s['id'])].append({'tipo': 'submodulo_comun', 'submodulo_v02': mcode, 'fila': f['id'], 'mod_fila': f['modulo_ruta']})
rutas_etapas = []
for (code, et), ev in sorted(cand.items()):
    if code not in RUTAS: continue
    rutas_etapas.append({'id': 'RE-%03d' % (len(rutas_etapas) + 1), 'ruta': code, 'etapa': et, 'evidencias': ev, 'n_evidencias': len(ev),
                         'estado': 'propuesta (pendiente de aprobación)', 'codigo_es_del_prototipo': True})
for x in rutas_etapas:
    RUTAS[x['ruta']].setdefault('etapas_candidatas', []).append(x['id'])
with open(os.path.join(CURA, 'rutas_etapas_candidatas.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['id', 'ruta', 'etapa', 'n_evidencias', 'evidencias', 'estado', 'decision_usuaria'])
    for x in rutas_etapas:
        w.writerow([x['id'], x['ruta'], x['etapa'], x['n_evidencias'], ' | '.join(
            (e['decision'] + ' cita ' + e['fila'] if e['tipo'] == 'decision_cita_fila' else e['submodulo_v02'] + ' en ' + e['fila']) + ' (' + e['mod_fila'] + ')' for e in x['evidencias']), x['estado'], ''])

# --- propuesta: actor procesal y perspectiva ---
EQ = {r['token_literal'].strip().lower(): r for r in leer_csv(os.path.join(CURA, 'actores_equivalencias.csv'))}
sin_eq = collections.Counter()
for d in decisiones:
    ap, pe = [], []
    for tok in [t.strip() for t in re.split(r';', d.get('actor') or '') if t.strip() and t.strip() != '—']:
        e = EQ.get(tok.lower())
        if not e: sin_eq[tok] += 1; continue
        if e['actor_procesal'] and e['actor_procesal'] not in ap: ap.append(e['actor_procesal'])
        if e['perspectiva'] and e['perspectiva'] not in pe: pe.append(e['perspectiva'])
    d['actores_procesales'], d['perspectivas'] = ap, pe
if sin_eq: PROBLEMAS.append(('error', 'Tokens de actor sin equivalencia: %s' % dict(sin_eq)))


# =====================================================================
# Plazos: catálogo extraído de la fuente (sin estimar duraciones reales: OP-5, RU-02)
# =====================================================================
NUM = r'(\d{1,3}|un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|treinta|sesenta|noventa)'
RX_PZ = re.compile(NUM + r'\s+(días?|horas?|meses|mes|años?|semanas?)(?:\s+(hábiles|naturales|calendario))?', re.I)
RX_EDAD = re.compile(r'(mayor|menor|edad|cumpl\w*|hasta los|de los|tiene|tenga|años de edad)\W*(de\s+)?$', re.I)
CUALIT = re.compile(r'en la audiencia|en el día|de inmediato|inmediat|sin plazo|en cualquier momento|al día siguiente|en el acto', re.I)
def computo(frase):
    f = frase.lower()
    if 'hábil' in f: return 'días hábiles (literal)'
    if 'calendario' in f or 'natural' in f: return 'días calendario (literal)'
    return 'no especificado en la fuente'
def caracter(contexto):
    c = contexto.lower(); out = []
    for k, v in (('prescri', 'prescripción'), ('caduc', 'caducidad'), ('perentori', 'perentorio'), ('improrrog', 'improrrogable'), ('apela', 'impugnación'), ('apercib', 'con apercibimiento')):
        if k in c: out.append(v)
    return out
EXCLUIDOS = collections.Counter()
RX_PENA = re.compile(r'\bpena|privativa|prisión|lesión|muerte|desobediencia|resistencia|inhabilita|jornadas|reclusión', re.I)
def menciones(texto):
    out = []
    for m in RX_PZ.finditer(texto or ''):
        antes = texto[max(0, m.start() - 25):m.start()]
        cerca = texto[max(0, m.start() - 120):min(len(texto), m.end() + 40)]
        if m.group(2).lower().startswith('año') and RX_EDAD.search(antes): EXCLUIDOS['edad'] += 1; continue   # edades, no plazos
        despues = texto[m.end():m.end() + 20]
        if re.match(r',?\s*todos los días', despues) or re.search(r'atención\s+(las\s+)?$', antes): EXCLUIDOS['horario de atención'] += 1; continue
        if re.search(r'detención de hasta\s+$|multa de hasta\s+$', antes): EXCLUIDOS['sanción'] += 1; continue
        u = m.group(2).lower()
        es_rango = re.search(r'\d+\s*(meses|años)?\s+a\s+$', antes) or (re.match(r'\s+a\s+\d', despues) and u[:3] in ('año', 'mes'))
        if (u[:3] in ('año', 'mes') and (es_rango or RX_PENA.search(cerca))) or re.match(r'\s*-?\s*multa', despues) or re.match(r'-multa', despues):
            EXCLUIDOS['pena'] += 1; continue   # penas y días-multa, no plazos
        a0, b0 = max(0, m.start() - 90), min(len(texto), m.end() + 60)
        while a0 > 0 and texto[a0 - 1] not in ' .;:(«': a0 -= 1       # no cortar palabras
        while b0 < len(texto) and texto[b0] not in ' .;:)»': b0 += 1
        ctx = ('…' if a0 > 0 else '') + texto[a0:b0].strip() + ('…' if b0 < len(texto) else '')
        out.append({'literal': m.group(0), 'cantidad': m.group(1), 'unidad': m.group(2).lower(), 'computo': computo(m.group(0)), 'contexto': ctx, 'caracter': caracter(ctx)})
    return out

plazos = []
def nuevo_pz(**k):
    k['id'] = 'PZ-%03d' % (len(plazos) + 1); k['codigo_es_del_prototipo'] = True
    k.setdefault('caracter', caracter(k.get('acto', '') + ' ' + k.get('literal', '')))
    plazos.append(k); return k

# A. Columnas «Plazo» de las matrices de ruta (R1–R3): ligadas a la decisión por su ID.
for t in ('T007', 'T011', 'T015', 'T035', 'T048', 'T056'):
    col = 'Plazo legal' if t in ('T007', 'T011', 'T015') else 'Plazo'
    for r in tabla(t):
        v = (r.get(col) or '').strip()
        if not v or v == '—': continue
        d = DEC.get(r['ID'])
        nuevo_pz(literal=v, acto=r.get('Acto o regla', ''), actor=r.get('Actor', ''), consecuencia=r.get('Consecuencia o decisión', r.get('Consecuencia', '')),
                 base=r.get('Fuente vigente', r.get('Fuente', '')), naturaleza='Plazo legal (columna «%s» de la matriz de ruta)' % col,
                 computo=computo(v), cualitativo=not RX_PZ.search(v), modulo=d['modulo'] if d else '', etapa=d['etapa'] if d else r.get('Submódulo', ''),
                 decisiones=[r['ID']], filas=[i for i, mt in ids_en(r.get('Fuente vigente', r.get('Fuente', ''))) if i in MATRIZ],
                 metodo='explicito', origen=org_t(t, {'fila': r['ID']}))

# B. Tablas específicas de plazos.
def tabla_pz(t, col_pz, col_acto, col_actor, col_base, col_cons, modulo, etapa, naturaleza, metodo_etapa):
    h, rows = filas_tabla(t)
    for r in rows:
        c = dict(zip(h, r)); v = (c.get(col_pz) or '').strip()
        if not v or v == '—': continue
        acto = ' · '.join(c.get(x, '') for x in col_acto if c.get(x))
        nuevo_pz(literal=v, acto=acto, actor=c.get(col_actor, '') if col_actor else '', consecuencia=c.get(col_cons, '') if col_cons else '', base=c.get(col_base, ''),
                 naturaleza=naturaleza, computo=computo(v), cualitativo=not RX_PZ.search(v), modulo=modulo, etapa=etapa, etapa_metodo=metodo_etapa,
                 decisiones=[i for i, mt in ids_en(' '.join(r)) if i in DEC], filas=[i for i, mt in ids_en(' '.join(r)) if i in MATRIZ], metodo='explicito', origen=org_t(t, {'fila': r[0]}))
tabla_pz('T019', 'Plazo', ['Vía', 'Resolución', 'Efecto'], None, 'Norma', None, 'R1', '', 'Plazo legal para apelar (R1 §5.1, efectos de la apelación)', 'sin etapa explícita (sección de cierre de R1)')
tabla_pz('T101', 'Plazo legal', ['Etapa'], 'Autoridad', 'Base', 'Qué pasa y con qué consecuencia', 'R4', 'R4.3', 'Plazo legal (§26.1; la fuente advierte que no describe la duración real)', 'seccion_fase2_a_submodulo')
tabla_pz('T091', 'Plazo legal', ['Puerta', 'Qué hace al recibir'], None, 'Remite a', None, 'R4', 'R4.2', 'Plazo legal (§24.4; la fuente advierte que no describe la duración real)', 'seccion_fase2_a_submodulo')
tabla_pz('T063', 'Momento y plazos', ['Supuesto'], 'Actores', 'Fuente', 'Excepciones', 'R3', '', 'Momento y plazos del proceso inmediato (ficha H46a, §16.3)', 'sin etapa explícita (ficha consolidada de R3)')

# C. Menciones en el texto de las decisiones (situación y decisión).
for d in decisiones:
    for campo in ('situacion', 'decision'):
        for mm in menciones(limpio_md(d.get(campo, ''))):
            if any(p['decisiones'] == [d['id']] and mm['literal'] in p['literal'] for p in plazos if p['metodo'] == 'explicito'): continue
            nuevo_pz(literal=mm['literal'], acto=mm['contexto'], actor=d.get('actor', ''), consecuencia='', base=d.get('fuente', ''), caracter=mm['caracter'],
                     naturaleza='Plazo mencionado en el texto de la decisión (%s); nivel %s' % (campo, d.get('nivel_actual') or 'sin nivel'),
                     computo=mm['computo'], cualitativo=False, modulo=d['modulo'], etapa=d['etapa'], decisiones=[d['id']], filas=[], metodo='extraido_del_texto',
                     origen={'archivo': 'ZIP datos/decisiones.csv (F-008)', 'id': d['id'], 'campo': campo})

# D. Menciones en el extracto de las filas de la matriz (texto normativo).
for f in matriz:
    for mm in menciones(f['texto']):
        nuevo_pz(literal=mm['literal'], acto=mm['contexto'], actor='', consecuencia='', base=f['disposicion'], caracter=mm['caracter'],
                 naturaleza='Plazo en el extracto de la disposición (%s, estado %s)' % (f['disposicion'], f['clase_estado']),
                 computo=mm['computo'], cualitativo=False, modulo='', etapa='', decisiones=[], filas=[f['id']], metodo='extraido_del_texto', estado_fila=f['clase_estado'],
                 origen={'archivo': 'ZIP datos/matriz.csv (F-012)', 'id': f['id'], 'campo': 'texto'})

# Vínculos inversos y propagación a decisiones que citan la fila (marcada).
for p in plazos:
    for i in p['decisiones']: DEC[i].setdefault('plazos', []).append({'id': p['id'], 'metodo': p['metodo']})
    for i in p['filas']: MATRIZ[i].setdefault('plazos', []).append(p['id'])
for d in decisiones:
    for r in d['refs_filas']:
        if r['en_fuente']:
            for pid in MATRIZ[r['id']].get('plazos', []):
                if not any(x['id'] == pid for x in d.get('plazos', [])):
                    d.setdefault('plazos', []).append({'id': pid, 'metodo': 'via_fila_citada', 'fila': r['id']})


# =====================================================================
# Entradas y salidas: documentos, requisitos y actos (catálogo controlado + roles)
# =====================================================================
# Catálogo controlado de documentos y actos. El código DOC-* es del prototipo; los títulos usan el código de la fuente (T01–T14).
VOCAB = [
 # (id, nombre, tipo, regex, titulo_fuente)
 ('DOC-DEM', 'Demanda', 'Escrito de parte', r'\bdemanda\b', ''),
 ('DOC-CON', 'Contestación de la demanda', 'Escrito de parte', r'contestaci[oó]n', ''),
 ('DOC-APE', 'Recurso de apelación', 'Escrito de parte', r'apelaci[oó]n|\bapela\b|apelable', ''),
 ('DOC-FOR', 'Formulario oficial', 'Escrito de parte', r'formulario', ''),
 ('DOC-PLQ', 'Propuesta de liquidación de las partes', 'Escrito de parte', r'propuesta de (la )?liquidaci|propuesta de las partes', ''),
 ('DOC-DEN', 'Denuncia', 'Escrito de parte', r'\bdenuncia\b', ''),
 ('DOC-SOL', 'Solicitud o pedido de parte', 'Escrito de parte', r'\bsolicitud\b|\ba pedido\b|\bpedido de\b', ''),
 ('DOC-NAC', 'Partida o acta de nacimiento', 'Anexo o medio probatorio', r'partida de nacimiento|acta de nacimiento', ''),
 ('DOC-DJI', 'Declaración jurada de impuesto a la renta o certificación jurada de ingresos', 'Anexo o medio probatorio', r'declaraci[oó]n jurada|certificaci[oó]n jurada', ''),
 ('DOC-ADN', 'Prueba de ADN', 'Anexo o medio probatorio', r'\bADN\b', ''),
 ('DOC-CPG', 'Constancias de pago o de depósito', 'Anexo o medio probatorio', r'constancias? de (pago|dep[oó]sito)|prueba del pago|acreditar? (el|haber) pag', ''),
 ('DOC-CCE', 'Copias certificadas', 'Anexo o medio probatorio', r'copias? certificadas?|copia certificada', ''),
 ('DOC-APO', 'Apostilla, legalización o traducción oficial', 'Anexo o medio probatorio', r'apostill|legalizaci[oó]n|traducci[oó]n oficial', ''),
 ('DOC-POD', 'Poder o representación acreditada', 'Anexo o medio probatorio', r'\bpoder (otorgado|por acta|especial)|\bcon poder\b', ''),
 ('DOC-FVR', 'Ficha de valoración del riesgo', 'Anexo o medio probatorio', r'ficha de (valoraci[oó]n del )?riesgo|\bla ficha\b', ''),
 ('DOC-INF', 'Informe (policial, social, del equipo técnico o de entidades)', 'Comunicación o informe', r'\binformes?\b', ''),
 ('DOC-AAD', 'Auto admisorio', 'Resolución judicial', r'auto admisorio|admite la demanda', ''),
 ('DOC-INA', 'Resolución de inadmisibilidad o improcedencia', 'Resolución judicial', r'inadmisib|improceden', ''),
 ('DOC-SEN', 'Sentencia de alimentos', 'Resolución judicial', r'\bsentencia\b(?! (extranjera|penal|modificatoria))', 'T04'),
 ('DOC-SMO', 'Sentencia modificatoria', 'Resolución judicial', r'sentencia modificatoria|pensi[oó]n modificada', 'T11'),
 ('DOC-SPE', 'Sentencia penal', 'Resolución judicial', r'sentencia penal|\bcondena\b', 'T12'),
 ('DOC-SEX', 'Sentencia extranjera', 'Resolución judicial', r'sentencia extranjera', 'T13'),
 ('DOC-EXQ', 'Resolución de exequátur', 'Resolución judicial', r'exequ[aá]tur', ''),
 ('DOC-ASA', 'Asignación anticipada', 'Resolución judicial', r'asignaci[oó]n anticipada', 'T06'),
 ('DOC-LIQ', 'Liquidación de devengados', 'Resolución judicial', r'liquidaci[oó]n', 'T07'),
 ('DOC-REQ', 'Requerimiento de pago con apercibimiento', 'Resolución judicial', r'requerimiento|requiere el pago|apercibimiento', ''),
 ('DOC-MEJ', 'Mandato ejecutivo', 'Resolución judicial', r'mandato ejecutivo', ''),
 ('DOC-EMB', 'Medida de embargo o retención', 'Resolución judicial', r'embargo|retenci[oó]n', ''),
 ('DOC-MPR', 'Medida de protección', 'Resolución judicial', r'medidas? de protecci[oó]n', ''),
 ('DOC-CVI', 'Cautelar de alimentos en proceso por violencia', 'Resolución judicial', r'cautelar de alimentos', 'T14'),
 ('DOC-AEE', 'Asignación económica de emergencia', 'Resolución judicial', r'asignaci[oó]n econ[oó]mica de emergencia', 'T09'),
 ('DOC-OFI', 'Oficio', 'Comunicación o informe', r'\boficio\b|\boficia\b', ''),
 ('DOC-NOT', 'Notificación (cédula, casilla electrónica, edictos)', 'Comunicación o informe', r'notificaci[oó]n|\bnotifica\b|edictos?|casilla', ''),
 ('DOC-EXH', 'Exhorto', 'Comunicación o informe', r'exhorto', ''),
 ('DOC-RCF', 'Remisión de copias al fiscal', 'Comunicación o informe', r'remisi[oó]n (de copias )?al fiscal|remite copias|copias al (fiscal|Ministerio P)', ''),
 ('DOC-RED', 'Inscripción o cancelación en el REDAM', 'Registro', r'\bREDAM\b', ''),
 ('DOC-ACC', 'Acta de conciliación extrajudicial', 'Acta o acuerdo', r'acta de (un )?(centro de )?conciliaci[oó]n(?! judicial)|acta de un centro', 'T01'),
 ('DOC-ADN2', 'Acta de DEMUNA', 'Acta o acuerdo', r'acta de (la )?DEMUNA', 'T02'),
 ('DOC-ACJ', 'Acta de conciliación judicial', 'Acta o acuerdo', r'conciliaci[oó]n judicial|conciliaci[oó]n en la audiencia', 'T03'),
 ('DOC-TRJ', 'Transacción judicial', 'Acta o acuerdo', r'transacci[oó]n judicial', 'T08'),
 ('DOC-APR', 'Acuerdo privado o transacción extrajudicial', 'Acta o acuerdo', r'acuerdo privado|transacci[oó]n extrajudicial', 'T10'),
 ('DOC-ESC', 'Escritura pública (acuerdo notarial)', 'Acta o acuerdo', r'escritura p[uú]blica|acuerdo notarial', ''),
 ('DOC-AAU', 'Acta de audiencia', 'Acta o acuerdo', r'acta de (la )?audiencia', ''),
]
RX_ENT = re.compile(r'anex|adjunt|acompañ|requisit|presenta|exig|previa|sobre la propuesta|a pedido|\bpide\b|solicit|aporta|acredit|con el mandato|con la copia|debe (indicar|presentar|acreditar)|sin (ese|el|la) ', re.I)
RX_SAL = re.compile(r'dicta|expide|emite|ordena|notific|oficia|aprueba|declara|admite|resuelve|se inscribe|inscribe|remite|fija|otorga|concede|efecto de sentencia|surte|cancela|practica|liquida|informa', re.I)
RX_DOC = [(v[0], re.compile(v[3], re.I)) for v in VOCAB]
DOCS = {v[0]: {'id': v[0], 'nombre': v[1], 'tipo': v[2], 'titulo_fuente': v[4], 'codigo_es_del_prototipo': True,
               'origen': {'archivo': 'Catálogo controlado del prototipo (herramientas/construir_datos.py)', 'nota': 'vocabulario para detectar menciones; no es contenido de la fuente'}} for v in VOCAB}

def rol_por_contexto(texto, ini, fin):
    antes = texto[max(0, ini - 45):ini]; despues = texto[fin:fin + 30]
    e = bool(RX_ENT.search(antes)); sal = bool(RX_SAL.search(antes)) or bool(re.match(r'\s*(que )?se (dicta|expide|aprueba|emite|fija)', despues, re.I))
    if e and not sal: return 'entrada'
    if sal and not e: return 'salida'
    return 'sin_determinar'

def detectar(texto):
    out = {}
    for did, rx in RX_DOC:
        for m in rx.finditer(texto or ''):
            rol = rol_por_contexto(texto, m.start(), m.end())
            a0 = max(0, m.start() - 70); b0 = min(len(texto), m.end() + 50)
            cita = ('…' if a0 else '') + texto[a0:b0].strip() + ('…' if b0 < len(texto) else '')
            # Los escritos de parte y los anexos los aporta una parte: si el juez actúa sobre ellos («admite la demanda»), son entrada del acto.
            if rol == 'salida' and DOCS[did]['tipo'] in ('Escrito de parte', 'Anexo o medio probatorio'): rol = 'entrada'
            prev = out.get(did)
            if not prev or (prev['rol'] == 'sin_determinar' and rol != 'sin_determinar'):
                out[did] = {'doc': did, 'rol': rol, 'cita': cita}
    return list(out.values())

es_registros = []
def reg_es(destino_tipo, destino_id, doc, rol, cita, metodo, origen):
    es_registros.append({'tipo_destino': destino_tipo, 'destino': destino_id, 'doc': doc, 'rol': rol, 'cita': cita, 'metodo': metodo, 'origen': origen})

# 1) Decisiones: situación (acto) y decisión (consecuencia); en R1–R3 la columna «Consecuencia» de la matriz de ruta es salida explícita.
for d in decisiones:
    for campo in ('situacion', 'decision'):
        for x in detectar(limpio_md(d.get(campo, ''))):
            reg_es('decision', d['id'], x['doc'], x['rol'], x['cita'], 'inferido_por_contexto' if x['rol'] != 'sin_determinar' else 'mencion_sin_rol', {'archivo': 'ZIP datos/decisiones.csv (F-008)', 'id': d['id'], 'campo': campo})
# 2) Rutas v0.2: presupuestos = entradas; resultados posibles = salidas (columnas explícitas).
for r in rutas:
    if r.get('es_evento'): continue
    for x in detectar(r['presupuestos']): reg_es('ruta', r['id'], x['doc'], 'entrada', x['cita'], 'columna_explicita', org_t('T288', {'columna': 'Presupuestos'}))
    for x in detectar(r['resultados_posibles']):
        if x['doc'] in ('DOC-DEM', 'DOC-SOL', 'DOC-APE'): continue   # «demanda infundada», «a pedido»: no son productos de la ruta
        reg_es('ruta', r['id'], x['doc'], 'salida', x['cita'], 'columna_explicita', org_t('T446', {'columna': 'Resultados posibles'}))
    for t in re.findall(r'\bT(\d{2})\b', r['resultados_posibles']):
        did = next((k for k, v in DOCS.items() if v['titulo_fuente'] == 'T' + t), None)
        if did: reg_es('ruta', r['id'], did, 'salida', r['resultados_posibles'], 'columna_explicita', org_t('T446', {'columna': 'Resultados posibles', 'titulo': 'T' + t}))
# 3) Proceso inmediato (T063): «Requisitos» = entradas.
h, rows = filas_tabla('T063')
for rr in rows:
    for x in detectar(rr[1]): reg_es('etapa', 'R3.6', x['doc'], 'entrada', rr[0] + ': ' + x['cita'], 'columna_explicita', org_t('T063', {'fila': rr[0], 'columna': 'Requisitos'}))
# 4) Documentos extranjeros (T178): entradas del proceso con una parte afuera (R5.3).
h, rows = filas_tabla('T178')
for rr in rows:
    for x in detectar(rr[1]): reg_es('etapa', 'R5.3', x['doc'], 'entrada', rr[0] + ': ' + x['cita'], 'columna_explicita', org_t('T178', {'fila': rr[0]}))

# 5) Títulos T01–T14: matriz de las 10 preguntas (T263) y matriz de ejecución por título (T029).
PREG = {'Q1': '¿Puede establecer una obligación?', 'Q2': '¿Tiene mérito ejecutivo?', 'Q3': '¿Cuándo es exigible?', 'Q4': '¿Qué autoridad interviene?', 'Q5': '¿Cómo se ejecuta?',
        'Q6': '¿Qué defensas caben?', 'Q7': '¿Consecuencias del incumplimiento?', 'Q8': '¿Habilita el REDAM?', 'Q9': '¿Consecuencia penal?', 'Q10': '¿Cómo se modifica o extingue?'}
h, rows = filas_tabla('T263')
titulos = []
eje = {re.match(r'(T\d{2})', r[0]).group(1): dict(zip(filas_tabla('T029')[0], r)) for r in filas_tabla('T029')[1] if re.match(r'T\d{2}\b', r[0])}
for rr in rows:
    tid = rr[0][:3]
    titulos.append({'id': tid, 'nombre': rr[0][4:], 'preguntas': {q: v for q, v in zip(h[1:], rr[1:])}, 'ejecucion': eje.get(tid, {}),
                    'doc': next((k for k, v in DOCS.items() if v['titulo_fuente'] == tid), ''), 'origen': org_t('T263', {'fila': tid, 'ejecucion': 'T029'})})
    did = titulos[-1]['doc']
    if did:
        DOCS[did]['titulo'] = tid
        q = titulos[-1]['preguntas']
        # Relaciones explícitas de la matriz de títulos: el título como entrada de la ejecución, del REDAM y de la vía penal.
        if q.get('Q2', '').startswith('V'): reg_es('modruta', 'R2', did, 'entrada', 'Matriz de títulos, Q2 (mérito ejecutivo) = ' + q['Q2'], 'columna_explicita', org_t('T263', {'celda': tid + ' Q2'}))
        if q.get('Q8', '').startswith('V'): reg_es('etapa', 'R3.1', did, 'entrada', 'Matriz de títulos, Q8 (habilita el REDAM) = ' + q['Q8'], 'columna_explicita', org_t('T263', {'celda': tid + ' Q8'}))
        if q.get('Q9', '').startswith('V'): reg_es('modruta', 'R3', did, 'entrada', 'Matriz de títulos, Q9 (consecuencia penal) = ' + q['Q9'], 'columna_explicita', org_t('T263', {'celda': tid + ' Q9'}))
        for q_, v in q.items():
            if q_ in ('Q2', 'Q8', 'Q9') and (v.startswith('CC') or v == '?' or v.startswith('H')):
                reg_es('modruta', {'Q2': 'R2', 'Q8': 'R3', 'Q9': 'R3'}[q_], did, 'entrada_discutida', 'Matriz de títulos, %s (%s) = %s' % (q_, PREG[q_], v), 'columna_explicita', org_t('T263', {'celda': tid + ' ' + q_}))
        via = eje.get(tid, {}).get('Vía', '')
        for x in detectar(via): reg_es('modruta', 'R2', x['doc'], x['rol'] if x['rol'] != 'sin_determinar' else 'sin_determinar', tid + ' · ' + x['cita'], 'columna_explicita' if x['rol'] != 'sin_determinar' else 'mencion_sin_rol', org_t('T029', {'fila': tid, 'columna': 'Vía'}))

# Agregación por destino y puentes (documento que sale en un lugar y entra en otro).
def etapa_de(tipo, i):
    if tipo == 'decision': return DEC[i]['etapa']
    if tipo == 'etapa': return i
    return None
for e in es_registros:
    e['etapa'] = etapa_de(e['tipo_destino'], e['destino'])
    e['modulo'] = DEC[e['destino']]['modulo'] if e['tipo_destino'] == 'decision' else (e['destino'] if e['tipo_destino'] == 'modruta' else (e['destino'].split('.')[0] if e['tipo_destino'] == 'etapa' else ''))
for k, e in enumerate(es_registros): e['id'] = 'ES-%04d' % (k + 1)
for e in es_registros:
    DOCS[e['doc']].setdefault('apariciones', []).append(e['id'])
    if e['tipo_destino'] == 'decision': DEC[e['destino']].setdefault('entradas_salidas', []).append(e['id'])
    if e['tipo_destino'] == 'ruta': RUTAS[e['destino']].setdefault('entradas_salidas', []).append(e['id'])
documentos = list(DOCS.values())
for dd in documentos:
    aps = [es_registros[int(i[3:]) - 1] for i in dd.get('apariciones', [])]
    lugar = lambda x: x['etapa'] or x['modulo'] or x['destino']
    dd['se_produce_en'] = sorted({lugar(x) for x in aps if x['rol'] == 'salida'})
    dd['se_exige_en'] = sorted({lugar(x) for x in aps if x['rol'] in ('entrada', 'entrada_discutida')})
    dd['n_apariciones'] = len(aps)

# --- recorrido (propuesta curada) ---
recorrido = json.load(open(os.path.join(CURA, 'recorrido.json'), encoding='utf-8'))
caso = json.load(open(os.path.join(CURA, 'caso_ejemplo.json'), encoding='utf-8'))
# Validación de la usuaria (D104): se agrega a cada paso; la propuesta original se conserva.
VAL = json.load(open(os.path.join(CURA, 'validacion_caso_respuestas.json'), encoding='utf-8'))
for pso in caso['pasos']:
    r = VAL['pasos'].get(pso['id'])
    if not r: continue
    pso['propuesta_original'] = {'entradas': pso['entradas'], 'salidas': pso['salidas'], 'plazos': pso['plazos']}
    pso['validacion'] = dict(r, fecha=VAL['fecha'], archivo=VAL['archivo'], decision='D104',
                             cv='CV-%03d' % (309 + sorted(VAL['pasos'], key=lambda x: int(x[3:])).index(pso['id'])),
                             pendiente=VAL['pendientes_paso'].get(pso['id'], ''), descartes=VAL['descartes'].get(pso['id'], []),
                             plazos=VAL['plazos'].get(pso['id'], []))
caso['criterio_entradas_salidas'] = VAL['criterio_entradas_salidas']
caso['notas_validacion'] = VAL['notas']
# Registros posteriores a la migración (CV-309 en adelante y D104 en adelante).
TRZ = os.path.join(RAIZ, '06_trazabilidad')
for r in leer_csv(os.path.join(TRZ, 'registro_cambios_posteriores.csv')):
    cambios.append({'id': r['id'], 'campos': {'Fecha': r['fecha'], 'Cambio': r['cambio'], 'Aprobado en': r['aprobado_en'], 'Afecta a': r['afecta']},
                    'aprobado_en': [r['aprobado_en']], 'posterior_a_la_migracion': True, 'vinculos': [{'id': i, 'metodo': mt} for i, mt in ids_en(r['cambio'] + ' ' + r['afecta'])],
                    'origen': {'archivo': '06_trazabilidad/registro_cambios_posteriores.csv', 'id': r['id'], 'fuente': r['fuente']}})
for r in leer_csv(os.path.join(TRZ, 'decisiones_posteriores.csv')):
    decisiones_usuaria.append({'id': r['id'], 'pregunta': r['pregunta'], 'resolucion': r['resolucion'] + ' (' + r['fecha'] + ')', 'contenido': '', 'resultado': '',
                               'apariciones': ['Posterior a la migración: ' + r['fuente']], 'posterior_a_la_migracion': True, 'vinculos': [],
                               'origen': {'archivo': '06_trazabilidad/decisiones_posteriores.csv', 'id': r['id']}})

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
         'decisiones': decisiones, 'rutas': rutas, 'relaciones': relaciones, 'dependencias': dependencias, 'matriz': matriz, 'pendientes': pendientes, 'hallazgos': hallazgos,
         'cambios': cambios, 'decisiones_usuaria': decisiones_usuaria, 'diagnostico': diagnostico, 'propuestas_c7': propuestas_c7, 'bloqueantes': bloqueantes,
         'criterios': criterios, 'reglas_unificadas': reglas_unificadas, 'derivacion': derivacion, 'arboles': arboles, 'rutas_etapas': rutas_etapas, 'recorrido': recorrido, 'plazos': plazos, 'documentos': documentos, 'entradas_salidas': es_registros, 'titulos': titulos, 'caso': caso}

# ---------- controles de integridad: detienen la construcción si fallan ----------
TODOS = set()
for k in ('decisiones', 'rutas', 'relaciones', 'dependencias', 'matriz', 'pendientes', 'hallazgos', 'modulos_estructurales', 'modulos_ruta', 'submodulos', 'restricciones',
          'cambios', 'decisiones_usuaria', 'diagnostico', 'propuestas_c7', 'bloqueantes', 'criterios', 'reglas_unificadas', 'derivacion', 'arboles', 'rutas_etapas', 'plazos', 'documentos', 'entradas_salidas', 'titulos'):
    ids = [x['id'] for x in datos[k]]
    dup = [i for i, n in collections.Counter(ids).items() if n > 1]
    if dup: PROBLEMAS.append(('error', 'IDs duplicados en %s: %s' % (k, dup)))
    TODOS |= set(ids)
TODOS |= {n['id'] for n in recorrido['nodos']}
EXCEPCIONES = {'CO-4': 'solo existe dividida en CO-4A y CO-4B (MIG-006)', 'TI-4': 'solo existe dividida en TI-4A y TI-4B (CV-266)'}
for d in decisiones:
    for r in d['refs_decisiones'] + d['refs_filas'] + d.get('filas_inferidas', []):
        if r['id'] not in TODOS and r['id'] not in EXCEPCIONES: PROBLEMAS.append(('error', '%s remite a %s, que no existe' % (d['id'], r['id'])))
        if not r.get('metodo'): PROBLEMAS.append(('error', 'vínculo sin método en %s → %s' % (d['id'], r['id'])))
for n in recorrido['nodos']:
    for e in n['enlaces']:
        if e not in TODOS: PROBLEMAS.append(('error', 'recorrido %s enlaza %s, que no existe' % (n['id'], e)))
    if not n.get('fundamento'): PROBLEMAS.append(('error', 'recorrido %s sin fundamento' % n['id']))
TODOS |= {p['id'] for p in caso['pasos']} | set(DOCS)
for pso in caso['pasos']:
    for i in pso['decisiones'] + pso['filas'] + pso['entradas'] + pso['salidas']:
        if i not in TODOS: PROBLEMAS.append(('error', 'caso %s remite a %s, que no existe' % (pso['id'], i)))
    for pl in pso['plazos']:
        if pl['fuente'] not in TODOS and not pl['fuente'].startswith(('PZV-', 'P-')): PROBLEMAS.append(('error', 'caso %s: fuente de plazo %s inexistente' % (pso['id'], pl['fuente'])))
    if not pso.get('fundamento'): PROBLEMAS.append(('error', 'caso %s sin fundamento' % pso['id']))
ids_caso = {p['id'] for p in caso['pasos']}
for a, b, _ in caso['flujo']:
    if a not in ids_caso or b not in ids_caso: PROBLEMAS.append(('error', 'flujo del caso con paso inexistente: %s → %s' % (a, b)))
for a in recorrido['aristas']:
    if a['de'] not in TODOS or a['a'] not in TODOS: PROBLEMAS.append(('error', 'arista %s con extremo inexistente' % a['id']))
    if not a.get('fundamento'): PROBLEMAS.append(('error', 'arista %s sin fundamento' % a['id']))
for niv, msg in PROBLEMAS: print('[%s] %s' % (niv.upper(), msg))
if any(n == 'error' for n, _ in PROBLEMAS):
    sys.exit('Construcción detenida por errores de integridad.')
meta['plazos_excluidos'] = dict(EXCLUIDOS, criterio='Menciones que expresan edad, pena o días-multa, horario de atención o sanción, no un plazo')
meta['controles'] = {'avisos': [m for n, m in PROBLEMAS], 'excepciones_documentadas': EXCEPCIONES}
for k, v in datos.items():
    json.dump(v, open(os.path.join(SALIDA, k + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
with open(os.path.join(SALIDA, 'filas_originales.js'), 'w', encoding='utf-8') as f:
    f.write('// Generado. Filas literales de las tablas del DOCX por ID.\nwindow.MAPA_FILAS_ORIG = ')
    json.dump(filas_originales, f, ensure_ascii=False, separators=(',', ':')); f.write(';\n')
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
