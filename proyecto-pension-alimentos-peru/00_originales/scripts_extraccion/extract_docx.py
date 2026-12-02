"""Extrae el DOCX en orden: bloques (párrafos y tablas) con su ruta de encabezados.
Salida: blocks.jsonl, tablas/T###.csv, indice_tablas.csv"""
import sys, json, csv, os, re
from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out+'/tablas', exist_ok=True)
doc = Document(src)
body = doc.element.body
path = []  # list of (level, text)
tab = None
blocks=[]; tidx=[]; tn=0; pn=0
def heading_level(p):
    s = p.style.name if p.style is not None else ''
    m = re.match(r'(Heading|Título|Title)\s*(\d*)', s)
    if s == 'Title': return 0
    if m and m.group(2): return int(m.group(2))
    return None
for el in body.iterchildren():
    tag = el.tag.split('}')[1]
    if tag == 'p':
        p = Paragraph(el, doc); pn+=1
        lvl = heading_level(p); txt = p.text
        if lvl is not None and txt.strip():
            path = [x for x in path if x[0] < lvl] + [(lvl, txt.strip())]
        blocks.append({'n':len(blocks),'tipo':'h%d'%lvl if lvl is not None else 'p','estilo':p.style.name if p.style is not None else '','ruta':' > '.join(t for _,t in path),'texto':txt})
    elif tag == 'tbl':
        t = Table(el, doc); tn+=1
        rows = [[c.text for c in r.cells] for r in t.rows]
        ncols = sorted(set(len(r) for r in rows))
        fn = 'T%03d.csv'%tn
        with open(out+'/tablas/'+fn,'w',newline='',encoding='utf-8') as f: csv.writer(f).writerows(rows)
        ruta = ' > '.join(t for _,t in path)
        tidx.append({'tabla':'T%03d'%tn,'bloque':len(blocks),'ruta':ruta,'filas_total':len(rows),'filas_datos':max(len(rows)-1,0),'columnas':'/'.join(map(str,ncols)),'encabezado':' | '.join(rows[0]) if rows else ''})
        blocks.append({'n':len(blocks),'tipo':'tabla','ruta':ruta,'tabla':'T%03d'%tn})
with open(out+'/blocks.jsonl','w',encoding='utf-8') as f:
    for b in blocks: f.write(json.dumps(b,ensure_ascii=False)+'\n')
with open(out+'/indice_tablas.csv','w',newline='',encoding='utf-8') as f:
    w=csv.DictWriter(f,fieldnames=list(tidx[0].keys())); w.writeheader(); w.writerows(tidx)
print('parrafos',pn,'tablas',tn,'bloques',len(blocks))
from collections import Counter
print(Counter(b.get('estilo') for b in blocks if b['tipo']!='tabla').most_common(20))
