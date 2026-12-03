"""Copia la interfaz de prototipo_mapa_v1 y aplica el diccionario español → inglés.
Informa los pares que no se encontraron. Uso: python3 -I traducir_interfaz.py <07_modelamiento>"""
import json, sys, os, shutil, glob
M = sys.argv[1]; SRC = os.path.join(M, 'prototipo_mapa_v1'); DST = os.path.join(M, 'prototipo_mapa_v1_en')
pares = json.load(open(os.path.join(M, 'curaduria/en/interfaz_es_en.json'), encoding='utf-8'))['pares']
pares.sort(key=lambda p: -len(p[0]))
usados = set()
for rel in ['index.html'] + [os.path.relpath(f, SRC) for f in glob.glob(os.path.join(SRC, 'js', '*.js'))] + ['css/estilos.css']:
    s = open(os.path.join(SRC, rel), encoding='utf-8').read()
    for es, en in pares:
        if es in s: s = s.replace(es, en); usados.add(es)
    if rel == 'index.html': s = s.replace('<html lang="es">', '<html lang="en">')
    os.makedirs(os.path.dirname(os.path.join(DST, rel)), exist_ok=True)
    open(os.path.join(DST, rel), 'w', encoding='utf-8').write(s)
falt = [p[0] for p in pares if p[0] not in usados]
print('pares', len(pares), 'aplicados', len(usados), 'no encontrados', len(falt))
for f in falt: print('  NO:', f[:110])
