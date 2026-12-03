"""Builds the English data layer: reads the Spanish datos.js and applies curaduria/en/datos_en.json.
Usage: python3 -I construir_datos_en.py <07_modelamiento>"""
import json, os, sys, shutil
M = sys.argv[1]
SRC = os.path.join(M, 'prototipo_mapa_v1', 'datos'); DST = os.path.join(M, 'prototipo_mapa_v1_en', 'datos')
os.makedirs(DST, exist_ok=True)
s = open(os.path.join(SRC, 'datos.js'), encoding='utf-8').read()
D = json.loads(s[s.index('{'):s.rindex('}') + 1])
T = json.load(open(os.path.join(M, 'curaduria', 'en', 'datos_en.json'), encoding='utf-8'))
faltan = []
def put(obj, k, v, ref):
    if v is None or v == '': faltan.append(ref); return
    obj[k] = v
def lista_plazos(orig, trad, ref):
    if not orig: return
    if not trad or len(trad) != len(orig): faltan.append(ref + ' plazos'); return
    for o, t in zip(orig, trad): o['texto'] = t

D['meta']['aviso'] = T['aviso_corpus']; D['meta']['idioma'] = 'en'
for n in D['leyenda']['niveles']:
    n['etiqueta'], n['texto'] = T['leyenda'][n['clave']]
D['leyenda']['estados_fuente'] = {"VT": "Verified in the official text", "VT-RES": "VT with reservation: does not support A decisions (CV-275)", "VE": "Verified in an official source other than SPIJ", "CC": "Disputed", "EXT": "Excerpts or unofficial source", "PEND": "Not read", "NC": "Not consulted", "PL": "Bill"}
MR = {"R1": "Child support court proceeding", "R2": "Enforcement and collection", "R3": "REDAM and criminal route", "R4": "Violence and protection mechanisms", "R5": "International scope", "R6": "Dynamics: modification, release, termination and closing", "R7": "Special cases (coverage remnants)", "F1": "Phase 1: structural modules and operational layer"}
for m in D['modulos_ruta']: m['nombre'] = MR.get(m['id'], m['nombre'])
AR = {"ARB-R4": "Violence triage tree (R4.7, §34.1)", "ARB-R5": "International triage tree (R5.6, §47.1)", "ARB-R6": "R6 triage tree (R6.6, §60.1)", "PUE-R4": "Entry points of the violence complaint (R4.2, §24.4)", "SEC-R4": "Protection order cycle (R4.3, §26.1)"}
for a in D['arboles']: a['titulo'] = AR.get(a['id'], a['titulo'])

R = D['recorrido']; TR = T['recorrido']
R['nota'] = TR['nota']; R['poc'] = TR['poc']; R['estado'] = 'presentation proposal, pending the legal team\'s approval'
for n in R['nodos']:
    t = TR['nodos'].get(n['id'])
    if not t: faltan.append(n['id']); continue
    n['titulo'] = t[0]; n['texto'] = t[1]
    if n.get('revision_humana'): put(n, 'revision_humana', t[2], n['id'] + ' revision')
for a in R['aristas']:
    if a.get('etiqueta'): put(a, 'etiqueta', TR['aristas'].get(a['id']), a['id'])

C = D['caso']; TC = T['caso']
C['titulo'] = TC['titulo']; C['estado'] = TC['estado']; C['hechos'] = TC['hechos']
if len(TC['supuestos']) != len(C['supuestos']): faltan.append('supuestos')
C['supuestos'] = TC['supuestos']
for x in C['carriles']: x['nombre'] = TC['carriles'][x['id']]
for x in C['fases']: x['nombre'] = TC['fases'][x['id']]
C['flujo'] = [[a, b, TC['flujo'].get(e, e) if e else e] for a, b, e in C['flujo']]
for e in set(e for _, _, e in C['flujo'] if e and e not in TC['flujo'].values()): faltan.append('flujo ' + e)
C['criterio_entradas_salidas'] = "Legal team's criterion (CS-08): the brief a party files is the output of that party's step and the input of the court's step. A step's inputs are the documents the actor gathers or receives."
C['notas_validacion'] = {
 "How to read": "The four yellow columns are the answers. 'Correct it' = the proposal has an error; 'Complete it' = it is right but documents are missing; 'Correct' = no changes needed.",
 "CS-08 · VT": "Closed. Prior conciliation is not required to sue for support; it is optional (Law 26872, art. 9, letter i, added by Law 29876). Do not show conciliation as a mandatory stage.",
 "CS-10 · VT, version traceability pending": "Text of LOPJ art. 155-E checked by the team in El Peruano. Further impact: the judgment and the order ending the proceeding are also served by notice (para. 2), reflected in CS-14 and CS-17. The compendium's version or update date still needs to be recorded.",
 "CS-16 · Partial closure": "2026 fee schedule verified (R.A. 000481-2025-CE-PJ; URP S/ 550). Note: the 50% reduction is for the claimant, not for Luis. Lawyer to appeal: still open. LOPJ art. 155-G (service when there is no lawyer) concerns service, not who may appeal, and was not verified; it does not close this point.",
 "CS-26 · VT": "Art. 1 of Law 28970 verified: two cases (three installments in a judgment or conciliation with res judicata; arrears from the proceeding unpaid after three months). Registration requires the art. 4 procedure: model it as its own route.",
 "To verify (CS-14)": "Relation between CNA art. 173-A (written judgment within 3 days) and CPC art. 555 (5 days) for minors.",
 "To verify (CS-18, CS-27)": "The names of the decisions ('cúmplase lo ejecutoriado', zero-balance calculation) come from court practice, not an express rule.",
 "To verify (CS-26)": "Whether REDAM has adapted its procedure to Law 31932 (no later directive found).",
 "Steps whose 'other documents' do not belong": "CS-02: 'Court settlement'; CS-14: 'Appeal' (belongs in CS-16); CS-17: 'Report'; CS-21: 'Appeal' (an objection lies here).",
 "Relevant legal change (CS-05)": "The 7-business-day hearing period of Leg. Decree 1070 was replaced by 10 business days by Law 31165 (13/04/2021)."}
if len(C['notas_validacion']) != len(json.loads(s[s.index('{'):s.rindex('}') + 1])['caso']['notas_validacion']): faltan.append('notas_validacion')
for p in C['pasos']:
    t = TC['pasos'].get(p['id'])
    if not t: faltan.append(p['id']); continue
    p['titulo'] = t['titulo']
    for k in ('nota', 'revision_humana'):
        if p.get(k): put(p, k, t.get(k), p['id'] + ' ' + k)
    lista_plazos(p.get('plazos'), t.get('plazos'), p['id'])
    if p.get('propuesta_original'): lista_plazos(p['propuesta_original'].get('plazos'), t.get('plazos'), p['id'] + ' orig')
    v = p.get('validacion'); tv = TC['validacion'].get(p['id'])
    if v:
        if not tv: faltan.append(p['id'] + ' validacion'); continue
        v['respuesta'] = tv['respuesta']; v['comentario'] = tv['comentario']
        for k in ('entradas', 'salidas'):
            if len(tv[k]) != len(v[k]): faltan.append(p['id'] + ' ' + k)
            v[k] = tv[k]
        lista_plazos(v.get('plazos'), tv.get('plazos'), p['id'] + ' val')
        if v.get('pendiente'): put(v, 'pendiente', tv.get('pendiente'), p['id'] + ' pendiente')
for d in D['documentos']: put(d, 'nombre', T['documentos'].get(d['id']), d['id'])
if faltan: print('MISSING:', faltan); sys.exit(1)
with open(os.path.join(DST, 'datos.js'), 'w', encoding='utf-8') as f:
    f.write('// Generated by herramientas/construir_datos_en.py from the Spanish data. Do not edit by hand.\nwindow.MAPA_DATOS = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
shutil.copy(os.path.join(SRC, 'filas_originales.js'), os.path.join(DST, 'filas_originales.js'))
print('ok')
