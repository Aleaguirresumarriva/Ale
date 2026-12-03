/* Entradas y salidas: bloque reutilizable para las fichas y vista «Documentos». */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, enlazar, limpio } = M;
  const ETQ_MET = { columna_explicita: 'source column', inferido_por_contexto: 'role inferred from text', mencion_sin_rol: 'mention without role' };
  const lugarTxt = (l) => esc(String(l).replace(/^R3\.C:/, 'R3 · '));
  const docLink = (id) => `<a href="#" data-ir="${id}" class="doc-link">${esc(idx.documento[id].nombre)}</a>`;

  /** Bloque HTML de entradas y salidas a partir de una lista de registros. Agrupa por documento. */
  M.bloqueES = function (regs, opciones) {
    const op = opciones || {};
    const grupos = { entrada: {}, entrada_discutida: {}, salida: {}, sin_determinar: {} };
    regs.forEach((e) => { (grupos[e.rol][e.doc] = grupos[e.rol][e.doc] || []).push(e); });
    const lista = (g, titulo, nota) => {
      const ks = Object.keys(g);
      if (!ks.length) return '';
      return `<div class="es-grupo"><div class="es-tit">${titulo} <span class="muted">(${ks.length})</span></div>${nota ? `<div class="muted es-nota">${nota}</div>` : ''}<ul class="es-lista">${ks.map((k) => {
        const rs = g[k], d = idx.documento[k];
        const mets = [...new Set(rs.map((r) => r.metodo))];
        const puente = op.puentes ? (g === grupos.salida ? d.se_exige_en : d.se_produce_en).filter((l) => l !== op.lugar) : [];
        return `<li><span class="es-doc">${docLink(k)}${d.titulo ? ` <a href="#" data-ir="${d.titulo}" class="etq id">${d.titulo}</a>` : ''}</span>` +
          `${mets.map((m) => `<span class="etq ${m === 'columna_explicita' ? '' : 'inferido'}">${ETQ_MET[m]}</span>`).join(' ')}` +
          (rs.length > 1 ? ` <span class="muted">${rs.length} mentions</span>` : '') +
          (puente.length ? `<div class="es-puente">${g === grupos.salida ? 'Required later in' : 'Produced in'}: ${puente.slice(0, 8).map((l) => `<a href="#" data-ir="${esc(l)}">${lugarTxt(l)}</a>`).join(', ')}</div>` : '') +
          `<div class="es-cita">${enlazar(limpio(rs[0].cita))}${rs[0].tipo_destino === 'decision' && op.mostrarDecision ? ` <span class="muted">(${enlazar(rs[0].destino)})</span>` : ''}</div></li>`;
      }).join('')}</ul></div>`;
    };
    const html = lista(grupos.entrada, 'Inputs: documents and requirements') +
      lista(grupos.entrada_discutida, 'Disputed inputs', 'The title matrix marks the cell CC, H or «?»: the title may not enable this track.') +
      lista(grupos.salida, 'Outputs: acts and documents produced') +
      lista(grupos.sin_determinar, 'Documents mentioned without a determined role', 'The text names them but does not show whether they are required or produced here.');
    return html || '<span class="nodoc">No inputs or outputs recorded here yet: the research did not note them for this item. They are completed during validation; meanwhile, see the stage card or the equivalent step in «Case».</span>';
  };
  M.avisoES = '<div class="banda-propuesta"><b>Proposal to validate.</b> The research recorded what the agent should answer, not each step’s document list. This list was built from what the research does say (columns naming requirements or outcomes) and from documents appearing in the text. Items marked «inferred role» or «mention without role» most need review.</div>';

  M.vistaDocumentos = function (cont, ctx) {
    const tipos = [...new Set(D.documentos.map((d) => d.tipo))];
    const filas = D.documentos.filter((d) => d.n_apariciones).sort((a, b) => tipos.indexOf(a.tipo) - tipos.indexOf(b.tipo) || b.n_apariciones - a.n_apariciones);
    cont.innerHTML = `<div class="pagina">${M.avisoES}
      <p class="muted">${filas.length} documents or acts with mentions · ${D.entradas_salidas.length} records (${D.entradas_salidas.filter((e) => e.metodo === 'columna_explicita').length} from source columns, ${D.entradas_salidas.filter((e) => e.metodo === 'inferido_por_contexto').length} with inferred role, ${D.entradas_salidas.filter((e) => e.metodo === 'mencion_sin_rol').length} without role). The «Title» column links to the title matrix T01–T14.</p>
      <div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Document or act</th><th>Type</th><th>Title</th><th>Produced in</th><th>Required in</th><th>Mentions</th></tr></thead><tbody>
      ${filas.map((d) => `<tr data-ir="${d.id}"><td><b>${esc(d.nombre)}</b> <span class="id muted">${d.id}</span></td><td>${esc(d.tipo)}</td><td>${d.titulo ? `<a href="#" data-ir="${d.titulo}" class="id">${d.titulo}</a>` : '—'}</td>` +
        `<td>${d.se_produce_en.map((l) => `<a href="#" data-ir="${esc(l)}" class="id">${lugarTxt(l)}</a>`).join(', ') || '—'}</td><td>${d.se_exige_en.map((l) => `<a href="#" data-ir="${esc(l)}" class="id">${lugarTxt(l)}</a>`).join(', ') || '—'}</td><td>${d.n_apariciones}</td></tr>`).join('')}
      </tbody></table></div>
      <h3 style="margin:14px 0 6px;font-size:14px">Title matrix (T01–T14) · source: T263 and T029</h3>
      <div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Title</th>${Object.keys(D.titulos[0].preguntas).map((q) => `<th title="${esc(q)}">${q}</th>`).join('')}</tr></thead><tbody>
      ${D.titulos.map((t) => `<tr data-ir="${t.id}"><td><b>${t.id}</b> ${esc(t.nombre)}</td>${Object.values(t.preguntas).map((v) => `<td class="celda-q q-${esc(v.replace(/[^A-Za-z?—]/g, '').slice(0, 2) || 'x')}">${esc(v)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      <p class="muted" style="font-size:12px">Q1 can it establish an obligation? · Q2 directly enforceable? · Q3 when is it due? · Q4 which authority acts? · Q5 how is it enforced? · Q6 what defenses apply? · Q7 consequences of non-payment? · Q8 does it enable REDAM? · Q9 criminal consequence? · Q10 how is it modified or extinguished? (C4 §4). Literal source values: V, H, CC, ?, — and their marks (†, ‡, *).</p>
    </div>`;
    cont.querySelectorAll('tbody').forEach((tb) => tb.addEventListener('click', (e) => { if (e.target.closest('a')) return; const tr = e.target.closest('[data-ir]'); if (tr) ctx.abrir(tr.dataset.ir); }));
    ctx.marcarSeleccion = () => {};
  };
})();
