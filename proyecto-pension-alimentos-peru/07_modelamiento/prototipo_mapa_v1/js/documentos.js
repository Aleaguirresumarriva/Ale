/* Entradas y salidas: bloque reutilizable para las fichas y vista «Documentos». */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, enlazar, limpio } = M;
  const ETQ_MET = { columna_explicita: 'columna de la fuente', inferido_por_contexto: 'rol inferido del texto', mencion_sin_rol: 'mención sin rol' };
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
          (rs.length > 1 ? ` <span class="muted">${rs.length} menciones</span>` : '') +
          (puente.length ? `<div class="es-puente">${g === grupos.salida ? 'Se exige después en' : 'Se produce en'}: ${puente.slice(0, 8).map((l) => `<a href="#" data-ir="${esc(l)}">${lugarTxt(l)}</a>`).join(', ')}</div>` : '') +
          `<div class="es-cita">${enlazar(limpio(rs[0].cita))}${rs[0].tipo_destino === 'decision' && op.mostrarDecision ? ` <span class="muted">(${enlazar(rs[0].destino)})</span>` : ''}</div></li>`;
      }).join('')}</ul></div>`;
    };
    const html = lista(grupos.entrada, 'Entradas: documentos y requisitos') +
      lista(grupos.entrada_discutida, 'Entradas discutidas', 'La matriz de títulos marca la celda como CC, H o «?»: el título podría no habilitar esta vía.') +
      lista(grupos.salida, 'Salidas: actos y documentos que se producen') +
      lista(grupos.sin_determinar, 'Documentos mencionados sin rol determinado', 'El texto los nombra, pero no permite saber si se exigen o se producen aquí.');
    return html || '<span class="nodoc">Aún no hay entradas ni salidas registradas aquí: la investigación no las anotó para este elemento. Se completan en la validación; mientras tanto, revise la ficha de la etapa o el paso equivalente del «Caso».</span>';
  };
  M.avisoES = '<div class="banda-propuesta"><b>Propuesta para validar.</b> La investigación registró qué debe responder el agente, no la lista de documentos de cada paso. Esta lista se armó con lo que la investigación sí dice (columnas que nombran requisitos o resultados) y con documentos que aparecen en el texto. Lo marcado «rol inferido» o «mención sin rol» es lo que más necesita revisión.</div>';

  M.vistaDocumentos = function (cont, ctx) {
    const tipos = [...new Set(D.documentos.map((d) => d.tipo))];
    const filas = D.documentos.filter((d) => d.n_apariciones).sort((a, b) => tipos.indexOf(a.tipo) - tipos.indexOf(b.tipo) || b.n_apariciones - a.n_apariciones);
    cont.innerHTML = `<div class="pagina">${M.avisoES}
      <p class="muted">${filas.length} documentos o actos con menciones · ${D.entradas_salidas.length} registros (${D.entradas_salidas.filter((e) => e.metodo === 'columna_explicita').length} de columnas de la fuente, ${D.entradas_salidas.filter((e) => e.metodo === 'inferido_por_contexto').length} con rol inferido, ${D.entradas_salidas.filter((e) => e.metodo === 'mencion_sin_rol').length} sin rol). La columna «Título» enlaza con la matriz de títulos T01–T14.</p>
      <div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Documento o acto</th><th>Tipo</th><th>Título</th><th>Se produce en</th><th>Se exige en</th><th>Menciones</th></tr></thead><tbody>
      ${filas.map((d) => `<tr data-ir="${d.id}"><td><b>${esc(d.nombre)}</b> <span class="id muted">${d.id}</span></td><td>${esc(d.tipo)}</td><td>${d.titulo ? `<a href="#" data-ir="${d.titulo}" class="id">${d.titulo}</a>` : '—'}</td>` +
        `<td>${d.se_produce_en.map((l) => `<a href="#" data-ir="${esc(l)}" class="id">${lugarTxt(l)}</a>`).join(', ') || '—'}</td><td>${d.se_exige_en.map((l) => `<a href="#" data-ir="${esc(l)}" class="id">${lugarTxt(l)}</a>`).join(', ') || '—'}</td><td>${d.n_apariciones}</td></tr>`).join('')}
      </tbody></table></div>
      <h3 style="margin:14px 0 6px;font-size:14px">Matriz de títulos (T01–T14) · fuente: T263 y T029</h3>
      <div style="overflow-x:auto"><table class="tabla"><thead><tr><th>Título</th>${Object.keys(D.titulos[0].preguntas).map((q) => `<th title="${esc(q)}">${q}</th>`).join('')}</tr></thead><tbody>
      ${D.titulos.map((t) => `<tr data-ir="${t.id}"><td><b>${t.id}</b> ${esc(t.nombre)}</td>${Object.values(t.preguntas).map((v) => `<td class="celda-q q-${esc(v.replace(/[^A-Za-z?—]/g, '').slice(0, 2) || 'x')}">${esc(v)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      <p class="muted" style="font-size:12px">Q1 ¿puede establecer una obligación? · Q2 ¿mérito ejecutivo? · Q3 ¿cuándo es exigible? · Q4 ¿qué autoridad interviene? · Q5 ¿cómo se ejecuta? · Q6 ¿qué defensas caben? · Q7 ¿consecuencias del incumplimiento? · Q8 ¿habilita el REDAM? · Q9 ¿consecuencia penal? · Q10 ¿cómo se modifica o extingue? (C4 §4). Valores literales de la fuente: V, H, CC, ?, — y sus marcas (†, ‡, *).</p>
    </div>`;
    cont.querySelectorAll('tbody').forEach((tb) => tb.addEventListener('click', (e) => { if (e.target.closest('a')) return; const tr = e.target.closest('[data-ir]'); if (tr) ctx.abrir(tr.dataset.ir); }));
    ctx.marcarSeleccion = () => {};
  };
})();
