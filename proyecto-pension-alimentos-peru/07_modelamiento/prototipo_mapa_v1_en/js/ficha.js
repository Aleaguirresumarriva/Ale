/* Ficha jurídica de cada nodo. Muestra solo lo que consta en la fuente y dice expresamente lo que no consta. */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, limpio, enlazar, sellosDecision, claseEstado } = M;
  const NO = (t) => `<span class="nodoc">${esc(t || 'Not recorded as a field in the migrated source.')}</span>`;
  const campo = (dt, dd) => `<div class="campo"><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`;
  const val = (v) => (v && String(v).trim() && v !== '—' ? enlazar(v) : null);
  const campoV = (dt, v, vacio) => campo(dt, val(v) || NO(vacio));
  const sec = (titulo, html, abierta = true) => `<details class="sec"${abierta ? ' open' : ''}><summary>${esc(titulo)}</summary>${html}</details>`;
  const enlaceRel = (id, det, extra = '') => `<button type="button" class="rel" data-ir="${esc(id)}"><span class="id"><b>${esc(id)}</b></span><span>${extra}</span>${det ? `<span class="det">${det}</span>` : ''}</button>`;
  const metodoEtq = (m) => (m && m !== 'explicito' ? ` <span class="etq inferido" title="Link derived by a procedure, not written this way in the source">${esc(m.replace(/_/g, ' '))}</span>` : '');
  const origen = (o) => `<div class="origen"><b>Source record.</b> ${Object.entries(o || {}).map(([k, v]) => `${esc(k)}: ${esc(Array.isArray(v) ? v.join('; ') : v)}`).join(' · ')}</div>`;

  function restriccionesNivel(d) {
    const ids = new Set();
    (d.niveles_presentes || []).forEach((l) => ids.add(l === 'A' ? 'RA-01' : { B: 'RA-02', C: 'RA-03', D: 'RA-04' }[l]));
    if (d.provisional) ids.add('RA-05');
    if (d.nivel_compuesto) ids.add('RA-06');
    if ((d.niveles_presentes || []).includes('A')) ids.add('RA-07');
    (d.restricciones_especificas || []).forEach((r) => ids.add(r));
    return [...ids].filter(Boolean);
  }

  function filaRel(r, extra) {
    const f = idx.fila[r.id]; if (!f) return '';
    return enlaceRel(r.id, `${esc(f.texto).slice(0, 220)}${f.texto.length > 220 ? '…' : ''}`,
      `${esc(f.disposicion)} <span class="etq estado-${esc(f.clase_estado)}">${esc(f.clase_estado)}</span>${f.reserva ? ' <span class="etq warn">reserva</span>' : ''}${extra || ''}`);
  }

  function fichaDecision(d) {
    const sellos = sellosDecision(d);
    const fam13 = /^R[123]$/.test(d.familia);
    const al = [];
    const nv = d.nivel_visual;
    const leyN = { A_juridica: ['A', 'Level A (legal): stated as a rule, with its source and cut-off date (01/12/2026).'], A_diseno: ['A', 'A-design: an agent behavior rule. Not legal content.'], B: ['B', 'Level B: guides and warns; a conclusive answer requires human review.'], C: ['C', 'Level C: guides with an explicit controversy warning, no conclusion.'], D: ['D', 'Level D: does not answer the merits; refers per the domain table.'], sin_nivel: ['D', 'No level in the source.'] }[nv];
    al.push(`<div class="alerta nivel-${leyN[0]}"><b>Current level: ${esc(d.nivel_actual || '—')}.</b> ${esc(leyN[1])}</div>`);
    if (d.nivel_compuesto) al.push(`<div class="alerta"><b>Compound level.</b> The lower level governs the indicated part (restriction 6). The card color follows the most cautious level.</div>`);
    if (d.provisional) al.push(`<div class="alerta"><b>Provisional level (formerly ${esc(d.nivel_anterior)}).</b> Applied as the current level; returning to A requires documentary evidence and a new traceable validation (D99).</div>`);
    if (nv === 'sin_nivel') al.push('<div class="alerta"><b>No level assigned in the source.</b> Operational rule approved in D31 that the source does not classify by level (MIG-007). None is assigned.</div>');
    if (d.alerta_D100) al.push(`<div class="alerta"><b>D100 alert.</b> ${enlazar(d.alerta_D100)}</div>`);
    const noVT = (d.refs_filas || []).filter((r) => r.en_fuente && idx.fila[r.id] && idx.fila[r.id].clase_estado !== 'VT');
    const infNoVT = (d.filas_inferidas || []).filter((r) => idx.fila[r.id] && idx.fila[r.id].clase_estado !== 'VT');
    if (infNoVT.length && (d.niveles_presentes || []).includes('A')) al.push(`<div class="alerta"><b>Check (inference):</b> among the inferred candidate rows there are non-full-VT rows: ${infNoVT.map((r) => `<a href="#" data-ir="${r.id}" class="id">${r.id}</a> (${esc(idx.fila[r.id].clase_estado)})`).join(', ')}. Not a conclusion: the link is unconfirmed.</div>`);
    if (noVT.length) al.push(`<div class="alerta"><b>Source with rows that are not full VT:</b> ${noVT.map((r) => `<a href="#" data-ir="${r.id}" class="id">${r.id}</a> (${esc(idx.fila[r.id].clase_estado)})`).join(', ')}. No A statement relies on them (restriction 7).</div>`);
    if ((d.pendientes || []).length) al.push(`<div class="alerta"><b>${d.pendientes.length} pending item(s) affect this decision:</b> ${d.pendientes.map((p) => `<a href="#" data-ir="${p.id}" class="id">${p.id}</a>`).join(', ')}.</div>`);
    if ((d.hallazgos || []).length) al.push(`<div class="alerta"><b>Audit findings:</b> ${d.hallazgos.map((p) => `<a href="#" data-ir="${p.id}" class="id">${p.id}</a> (${esc((idx.hallazgo[p.id] || {}).estado_cierre || '').split(' (')[0]})`).join(', ')}.</div>`);

    const filasF = (d.refs_filas || []).filter((r) => r.en_fuente);
    const filasO = (d.refs_filas || []).filter((r) => !r.en_fuente);
    const pz = d.matriz_ruta || {};
    let h = `<div class="ficha-tipo">Agent decision · ${esc(d.modulo)} · stage ${esc((d.etapa || '').replace(/^R3\.C:/, 'R3 · '))}</div>` +
      `<h2>${esc(limpio(d.situacion || d.decision).slice(0, 180))}</h2>` +
      `<div class="sellos"><span class="id"><b>${esc(d.id)}</b></span>${sellos.map((s) => `<span class="sello ${s.clase}" title="${esc(M.NOMBRE_NIVEL[s.clase])}">${s.txt}</span>`).join('')}${d.tipo_A ? `<span class="etq">${esc(d.tipo_A)}</span>` : ''}</div>` +
      `<div class="alertas">${al.join('')}</div>`;
    h += sec('What happens', campoV(fam13 ? 'Situation or act' : 'Query or situation', d.situacion, 'The source does not separate situation and answer in this entry.') +
      campoV(fam13 ? 'Consequence or decision' : 'Agent answer', d.decision) +
      campoV('Actor or perspective (literal)', d.actor) +
      campo('Procedural actor and perspective (proposal)', (d.actores_procesales || []).length + (d.perspectivas || []).length ? `${(d.actores_procesales || []).map((a) => `<span class="etq inferido">${esc(a)}</span>`).join(' ')} ${(d.perspectivas || []).map((a) => `<span class="etq inferido">${esc(a)}</span>`).join(' ')}` : NO('No actor in the source.')) +
      (d.orden_matriz ? campo('Position in the route matrix', `${d.orden_matriz.n} row of ${esc(d.orden_matriz.tabla)} <span class="muted">(${esc(d.orden_matriz.seccion.split(' > ').slice(-1)[0])}). Not an approved sequence.</span>`) : '') +
      (d.etapa_metodo && d.etapa_metodo !== 'explicito' ? campo('Placement in the stage', `<span class="etq inferido">${esc(M.METODO_ETAPA[d.etapa_metodo] || d.etapa_metodo)}</span>`) : ''));
    const pzs = M.plazosDe(d);
    const listaPz = (arr) => `<div class="lista-rel">${arr.map((x) => enlaceRel(x.id, `${enlazar(limpio(x.reg.acto)).slice(0, 260)}<br><span class="muted">${esc(x.reg.naturaleza)} · counting: ${esc(x.reg.computo)}${x.fila ? ` · via row ${x.fila}` : ''}</span>`, `${M.plazoChip(x.reg)} ${(x.reg.caracter || []).map((c) => `<span class="etq">${esc(c)}</span>`).join(' ')}${x.metodo !== 'explicito' ? ` <span class="etq inferido">${x.metodo === 'via_fila_citada' ? 'from the cited row' : 'extracted from text'}</span>` : ''}`)).join('')}</div>`;
    h += sec(`Deadlines (${pzs.length})`,
      (pzs.length ? listaPz(pzs) : NO(d.matriz_ruta ? `No deadline in the route matrix (${d.matriz_ruta.tabla}), in the decision text or in the rows it cites.` : 'The source records no deadline for this decision or the rows it cites.')) +
      '<div class="muted" style="font-size:12px;margin-top:6px">Legal deadlines per the source; they do not describe actual duration. Counting (business or calendar days) is shown only when the source says so.</div>', pzs.length > 0);
    const esd = M.esDe('decision', d.id);
    h += sec(`Inputs and outputs (${esd.length})`, M.avisoES + M.bloqueES(esd, { puentes: true, lugar: d.etapa }) +
      `<div class="muted" style="font-size:12px;margin-top:6px">Inputs and outputs for the whole stage are in the <a href="#" data-ir="${esc(d.etapa)}">stage card ${esc((d.etapa || '').replace(/^R3\.C:/, 'R3 · '))}</a>.</div>` +
      (d.matriz_ruta && d.matriz_ruta.via ? campo('Track', enlazar(d.matriz_ruta.via)) : ''), esd.length > 0);
    h += sec('Legal basis',
      campoV('Basis or source (literal text)', d.fuente, 'No source recorded in the entry.') +
      campoV('Status in the source table', d.estado) +
      campo('Matrix rows cited in the source', filasF.length ? `<div class="lista-rel">${filasF.map((r) => filaRel(r, metodoEtq(r.metodo))).join('')}</div>` : NO('The source cites the statute without a matrix row ID. The link is not inferred in this prototype (MIG-008).')) +
      ((d.filas_inferidas || []).length ? campo('Candidate rows inferred by statute and article', `<div class="banda-propuesta"><b>Inference pending review (MIG-008).</b> The source cites the statute without a row ID; these rows cover the same statute and article. They are not a confirmed basis.</div><div class="lista-rel">${d.filas_inferidas.map((r) => filaRel(r, ` <span class="etq inferido">${esc(r.normas.join(', '))}${r.ambiguo ? ' · ambiguous' : ''}</span>`)).join('')}</div>`) : '') +
      (filasO.length ? campo('Rows mentioned in adjustments or notes', `<div class="lista-rel">${filasO.map((r) => filaRel(r, metodoEtq(r.metodo))).join('')}</div>`) : '') +
      campo('Case law', NO('The source does not separate case-law grounds; when they exist, they appear as matrix rows or in the source text.')));
    const relD = d.refs_decisiones || [];
    const entrantes = D.decisiones.filter((o) => (o.refs_decisiones || []).some((r) => r.id === d.id));
    h += sec('Relations and routes',
      campo('Decisions this entry mentions', relD.length ? `<div class="lista-rel">${relD.map((r) => { const o = idx.decision[r.id]; return o ? enlaceRel(r.id, esc(limpio(o.decision).slice(0, 140)), `${sellosDecision(o).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' ')}${metodoEtq(r.metodo)}`) : `<div class="rel"><span class="id">${esc(r.id)}</span><span class="nodoc">does not exist as its own entry</span></div>`; }).join('')}</div>` : NO('None.')) +
      campo('Decisions that mention it', entrantes.length ? `<div class="lista-rel">${entrantes.map((o) => enlaceRel(o.id, esc(limpio(o.decision).slice(0, 140)), sellosDecision(o).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' '))).join('')}</div>` : NO('None.')) +
      campo('Catalog routes cited', (d.refs_rutas || []).length ? `<div class="lista-rel">${d.refs_rutas.map((r) => (idx.ruta[r] ? enlaceRel(r, '', esc(idx.ruta[r].nombre)) : `<span class="etq">${esc(r)} (Phase 2 code, not in the v0.2 catalog)</span>`)).join('')}</div>` : NO('The entry cites no catalog routes. The correspondence between decisions and routes is not documented as a table.')) +
      campo('Dependencies (C6)', (d.dependencias || []).length ? `<div class="lista-rel">${d.dependencias.map((x) => enlaceRel(x, esc(idx.dependencia[x].que_conecta).slice(0, 160))).join('')}</div>` : NO('None names it.')) +
      campo('Possible outcomes', NO('The source does not list alternative outcomes per decision; the consequence is under «What happens».')), false);
    const ras = restriccionesNivel(d);
    h += sec('Pending items, findings and agent restrictions',
      campo('Pending items', (d.pendientes || []).length ? `<div class="lista-rel">${d.pendientes.map((p) => { const x = idx.pendiente[p.id]; return enlaceRel(p.id, esc(x.pendiente), `<span class="etq ${x.clase === 'bloqueante' ? 'warn' : ''}">${esc(x.clase)}</span> ${esc(x.certeza)}${metodoEtq(p.metodo)}`); }).join('')}</div>` : NO('None names it under «affects».')) +
      campo('Audit findings', (d.hallazgos || []).length ? `<div class="lista-rel">${d.hallazgos.map((p) => { const x = idx.hallazgo[p.id]; return enlaceRel(p.id, esc(x.descripcion).slice(0, 220) + '…', `${esc(x.impacto)} · ${esc(x.estado_cierre)}${metodoEtq(p.metodo)}`); }).join('')}</div>` : NO('None.')) +
      campo('Applicable agent restrictions', `<div class="lista-rel">${ras.map((r) => enlaceRel(r, esc(idx.restriccion[r].texto).slice(0, 200), esc(idx.restriccion[r].titulo))).join('')}</div><div class="muted" style="font-size:12px">RA-01 to RA-07 are shown by the decision’s level; the others because the restriction names the decision.</div>`), false);
    const hist = [['Previous level', d.nivel_anterior], ['v0.2.1 adjustment', d.ajuste], ['D95 adjustment', d.ajuste_D95], ['D99 adjustment', d.ajuste_D99], ['D99 clarification', d.precision_D99], ['D100 adjustment', d.ajuste_D100], ['D100 note', d.nota_D100], ['Verification', d.verificacion], ['Origin in the document', d.origen && d.origen.origen_doc]]
      .filter(([, v]) => v && v !== '—');
    h += sec('History and traceability', hist.map(([k, v]) => campoV(k, v)).join('') + origen(d.origen), false);
    return h;
  }

  function fichaRuta(r) {
    const sal = D.relaciones.filter((x) => x.aristas.some((a) => a.de === r.id));
    const ent = D.relaciones.filter((x) => x.aristas.some((a) => a.a === r.id));
    const lr = (lista, lado) => (lista.length ? `<div class="lista-rel">${lista.map((x) => enlaceRel(x.id, `${esc(x.origen_texto)} → ${esc(x.destino_texto)} · v0.2.1: ${enlazar(x.estado_v021)}`, `${esc(x.tipo)} <span class="etq estado-${claseEstado(x.estado_v021) === 'VT' ? 'VT' : claseEstado(x.estado_v021) === 'CC' ? 'CC' : 'PEND'}">${esc(claseEstado(x.estado_v021))}</span>`)).join('')}</div>` : NO(lado));
    let h = `<div class="ficha-tipo">${r.es_evento ? 'Source event or condition' : 'v0.2 catalog route'}</div><h2>${esc(r.nombre)}</h2><div class="sellos"><span class="id"><b>${esc(r.id)}</b></span><span class="etq">${esc(r.clase)}</span></div>`;
    h += `<div class="alertas"><div class="alerta"><b>Routes have no agent level.</b> The status in parentheses in the prerequisites is v0.2’s; later changes are in the CVs and relations.</div>${r.nota ? `<div class="alerta">${esc(r.nota)}</div>` : ''}</div>`;
    h += sec('What it is', campoV('Class', r.clase) + campoV('Entry conditions (prerequisites, v0.2 status)', r.presupuestos) + campoV('Possible outcomes (v0.2 §5.1)', r.resultados_posibles) + campoV('Recorded changes', r.cambios_cv, 'No CV recorded in the catalog.'));
    h += sec('Next routes (outgoing relations)', lr(sal, 'No documented relations leave this route.'));
    h += sec('Previous routes (incoming relations)', lr(ent, 'No documented relations reach this route.'));
    const re = (r.etapas_candidatas || []).map((i) => idx.rutaetapa[i]);
    h += sec('Candidate stages (proposal)', re.length ? `<div class="banda-propuesta"><b>Proposal pending approval.</b> Correspondence derived from documentary chains; not a table in the source.</div><div class="lista-rel">${re.map((x) => enlaceRel(x.id, x.evidencias.slice(0, 3).map((e) => (e.tipo === 'decision_cita_fila' ? `${e.decision} cites ${e.fila}` : `${e.submodulo_v02} in ${e.fila}`) + ` («${e.mod_fila}»)`).map(enlazar).join('<br>') + (x.evidencias.length > 3 ? `<br>… and ${x.evidencias.length - 3} more` : ''), `stage <b>${esc(x.etapa.replace(/^R3\.C:/, 'R3 · '))}</b> · ${x.n_evidencias} piece(s) of evidence`)).join('')}</div>` : NO('No documentary chain links it to a stage.'));
    h += sec('Decisions that cite it', (r.decisiones_que_la_citan || []).length ? `<div class="lista-rel">${r.decisiones_que_la_citan.map((i) => enlaceRel(i, esc(limpio(idx.decision[i].decision)).slice(0, 140), sellosDecision(idx.decision[i]).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' '))).join('')}</div>` : NO('No decision cites this route code. There is no correspondence table between v0.2 routes and decisions R1–R7.'));
    h += sec('Inputs and outputs', M.avisoES + M.bloqueES(M.esDe('ruta', r.id), { puentes: true, lugar: r.id }));
    return h + origen(r.origen);
  }

  function fichaRelacion(x) {
    let h = `<div class="ficha-tipo">Relation between routes</div><h2>${esc(x.origen_texto)} → ${esc(x.destino_texto)}</h2><div class="sellos"><span class="id">${esc(x.id)}</span><span class="etq inferido">prototype code</span><span class="etq">${esc(x.tipo)}</span></div>`;
    h += sec('Status', campoV('Status in v0.2.1 (C6 §3)', x.estado_v021) + campoV('Changes (CV)', x.cambios_cv) + campoV('Status in v0.2', x.estado_v02) + campoV('Basis (v0.2 §5.2)', x.fundamento_v02) + campoV('Automatic? (v0.2)', x.automatica_v02) + campoV('Condition at origin', x.condicion_origen, 'None.'));
    h += sec('Represented endpoints', `<div class="lista-rel">${x.aristas.map((a) => enlaceRel(a.de, '', `→ <a href="#" data-ir="${a.a}" class="id">${a.a}</a>${metodoEtq(a.metodo)}`)).join('')}</div><div class="muted" style="font-size:12px">«expanded»: the endpoint was obtained from a range or abbreviation in the source («R-MOD-01 to 06»).</div>`);
    return h + origen(x.origen);
  }

  function fichaSimple(tipo, x) {
    const titulos = { casopaso: 'Hypothetical case step', documento: 'Document or act', titulo: 'Support obligation title', plazo: 'Deadline', cambio: 'Change record', dusuaria: 'User decision', dg: 'C7 diagnosis', propuesta: 'C7 proposal', bloqueante: 'Blocking question', criterio: 'Closing criterion', regla: 'Unified rule', derivacion: 'Referral by domain', arbol: 'Decision tree', rutaetapa: 'Route ↔ stage correspondence', recnodo: 'Case flow', recarista: 'Flow connection', fila: 'Matrix provision', pendiente: 'Pending item', hallazgo: 'Audit finding', dependencia: 'Dependency (C6)', modulo: 'Structural module', modruta: 'Route module', etapa: 'Stage (submodule)', restriccion: 'Agent restriction' };
    let h = `<div class="ficha-tipo">${titulos[tipo]}</div>`;
    if (tipo === 'fila') {
      h += `<h2>${esc(x.disposicion)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq estado-${esc(x.clase_estado)}">${esc(x.clase_estado)}</span>${x.reserva ? '<span class="etq warn">VT with reservation</span>' : ''}${x.cuenta ? '' : '<span class="etq warn">not counted: traceability only</span>'}</div>`;
      h += `<div class="alertas"><div class="alerta${x.clase_estado === 'VT' ? ' nivel-A' : ''}"><b>${esc(x.clase_estado)}:</b> ${esc(D.leyenda.estados_fuente[x.clase_estado] || '')}. The text is a working extract, not a full transcription; it is checked against SPIJ before production.</div></div>`;
      h += campoV('Content (extract)', x.texto) + campoV('Status (literal text)', x.estado) + campoV('Module and route', x.modulo_ruta, 'No module or route in the export (MIG-010).') +
        campoV('Origin in the document', (x.origen_doc || []).join('; ')) + campoV('Observations', (x.observaciones || []).join(' · ')) + campoV('Audit note', x.nota_auditoria, 'None.');
      if ((x.plazos || []).length) h += sec(`Deadlines in the extract (${x.plazos.length})`, `<div class="lista-rel">${x.plazos.map((pid) => enlaceRel(pid, enlazar(limpio(idx.plazo[pid].acto)), M.plazoChip(idx.plazo[pid]))).join('')}</div>`);
      const usan = D.decisiones.filter((d) => (d.refs_filas || []).some((r) => r.id === x.id));
      h += sec('Decisions that cite it', usan.length ? `<div class="lista-rel">${usan.map((d) => enlaceRel(d.id, esc(limpio(d.decision)).slice(0, 140), sellosDecision(d).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' '))).join('')}</div>` : NO('None by ID. Some decisions may cite the same statute without an ID (MIG-008).'));
      if ((x.pendientes || []).length) h += sec('Pending items', x.pendientes.map((p) => enlaceRel(p.id, esc(idx.pendiente[p.id].pendiente))).join(''));
    } else if (tipo === 'pendiente') {
      h += `<h2>${esc(x.pendiente)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq ${x.clase === 'bloqueante' ? 'warn' : ''}">${esc(x.clase)}</span>${x.critico ? '<span class="etq warn">critical</span>' : ''}</div>`;
      h += campoV('Certainty', x.certeza) + campoV('Agent restriction', x.restriccion) + campoV('Affects', x.afecta) + campoV('What would resolve it', x.donde_resolverlo) + campoV('Domain', x.dominio) + campoV('Referral', x.derivacion) +
        (x.derivacion_dominio ? campo('Referral route by domain (D101)', enlaceRel(x.derivacion_dominio, esc(idx.derivacion[x.derivacion_dominio].ruta_derivacion), esc(idx.derivacion[x.derivacion_dominio].dominio))) : '');
    } else if (tipo === 'hallazgo') {
      h += `<h2>${esc(x.elemento)}: ${esc(x.tipo)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq">${esc(x.auditoria)}</span><span class="etq ${/Abierto|reserva/i.test(x.estado_cierre) ? 'warn' : ''}">${esc(x.estado_cierre)}</span></div>`;
      h += campoV('Impact', x.impacto) + campoV('Description', x.descripcion) + campoV('Proposed correction', x.correccion_propuesta) + campoV('Owner', x.responsable) + campoV('Source consulted', x.fuente_consultada) + campoV('Stage', x.etapa);
    } else if (tipo === 'dependencia') {
      h += `<h2>${esc(x.origen_dominio)}${x.destino_dominio ? ' → ' + esc(x.destino_dominio) : ''}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq">${esc(x.tipo)}</span><span class="etq ${claseEstado(x.estado + ' ' + x.revision) !== 'VT' ? 'warn' : ''}">${esc(x.revision)}</span></div>`;
      h += campoV('What it connects', x.que_conecta) + campoV('Basis', x.fundamento) + campoV('Status', x.estado) + campoV('Review', x.revision) + campoV('Pending item or finding', x.pendiente_o_hallazgo, 'None.');
    } else if (tipo === 'modulo') {
      h += `<h2>${esc(x.nombre)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq">${esc(x.bloque)}</span></div>`;
      h += campo('Submodules (v0.2)', `<ul>${x.submodulos_v02.map((s) => `<li>${enlazar(s)}</li>`).join('')}</ul>`) + campoV('Where it was researched', x.donde_se_investigo) + campoV('Recorded changes (CV)', x.n_cambios_cv) +
        campo('Route modules that declare it', x.cubierto_por.length ? x.cubierto_por.map((r) => `<button type="button" class="btn" data-mod="${r}">${r}</button>`).join(' ') : NO('No route module names it in its coverage column.')) +
        campo('Stages and decisions', NO('This prototype’s stages are in the route modules; v0.2 submodules have no decisions assigned by ID.'));
    } else if (tipo === 'modruta') {
      h += `<h2>${esc(x.nombre)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + campoV('Covers', x.cubre_v021) + campoV('Decisions (table)', x.n_decisiones_tabla) + campoV('Closed', x.cierre) + campoV('Note', x.nota, 'None.') +
        `<button type="button" class="btn" data-mod="${x.id}">Open the module</button>` +
        (M.esDe('modruta', x.id).length ? sec('Module inputs per the title matrix and the enforcement track', M.bloqueES(M.esDe('modruta', x.id), { puentes: true, lugar: x.id })) : '');
    } else if (tipo === 'etapa') {
      h += `<h2>${esc(x.nombre)}</h2><div class="sellos"><span class="id"><b>${esc(x.id)}</b></span>${x.codigo_es_del_prototipo ? '<span class="etq inferido">prototype code</span>' : ''}</div>` + campoV('Content', x.contenido) + campoV('v0.2.1 modules', x.cubre_v021) +
        `<button type="button" class="btn" data-mod="${x.modulo}">Open ${esc(x.modulo)}</button>`;
      const ese = M.esEtapa(x.id);
      h += sec(`Stage inputs and outputs (${ese.length} records)`, M.avisoES + M.bloqueES(ese, { puentes: true, lugar: x.id, mostrarDecision: true }));
      const pzE = D.plazos.filter((p) => p.etapa === x.id);
      if (pzE.length) h += sec(`Stage deadlines (${pzE.length})`, `<div class="lista-rel">${pzE.map((p) => enlaceRel(p.id, enlazar(limpio(p.acto)).slice(0, 200), M.plazoChip(p))).join('')}</div>`, false);
    } else if (tipo === 'cambio') {
      h += `<h2>${esc(x.campos['Cambio'] || x.campos['Qué cambia'] || x.campos['Qué se corrige'] || x.id)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span>${x.aprobado_en.map((a) => `<a href="#" data-ir="${a}" class="etq id">${a}</a>`).join('')}</div>`;
      h += Object.entries(x.campos).map(([k, v]) => campoV(k, v)).join('');
    } else if (tipo === 'dusuaria') {
      h += `<h2>User decision ${x.id}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + campoV('Question', x.pregunta, 'Question not located.') + campoV('Resolution', x.resolucion || x.resultado) + campoV('Content (D1–D24 register)', x.contenido, '—') +
        campo('Where it appears', `<ul>${[...new Set(x.apariciones)].map((a) => `<li>${esc(a)}</li>`).join('')}</ul>`);
      const cvs = D.cambios.filter((c) => c.aprobado_en.includes(x.id));
      h += sec('Changes it approves', cvs.length ? `<div class="lista-rel">${cvs.map((c) => enlaceRel(c.id, enlazar(c.campos['Cambio'] || Object.values(c.campos).join(' · ')).slice(0, 400))).join('')}</div>` : NO('No CV cites it.'));
    } else if (tipo === 'dg') {
      h += `<h2>Diagnosis finding ${x.id}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + x.apariciones.map((a) => `<div class="campo"><dt>${esc(a.tabla)} · ${esc(a.seccion.split(' > ').slice(-1)[0])}</dt><dd>${Object.entries(a.campos).map(([k, v]) => `<b>${esc(k)}:</b> ${enlazar(v)}`).join('<br>')}</dd></div>`).join('');
    } else if (tipo === 'proposal') {
      h += `<h2>Proposal ${x.id} (C7)</h2>` + campoV('Proposal', x.propuesta) + campoV('Effect if approved', x.efecto);
    } else if (tipo === 'bloqueante') {
      h += `<h2>Blocking question ${esc(x.codigo_literal)}</h2>` + campoV('Status at close of phase 0', x.estado_fase0) + campoV('What was missing', x.que_faltaba) + campoV('Progress in phases 1 and 2', x.avance);
    } else if (tipo === 'criterio') {
      h += `<h2>${esc(x.criterio)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + campoV('Status at step 5', x.estado_paso5) + campoV('Evidence or what is missing', x.evidencia) + campoV('Final status (D101)', x.estado_final_D101);
    } else if (tipo === 'regla') {
      h += `<h2>Unified rule ${x.id}</h2><div class="sellos"><span class="etq">${esc(x.nivel)}</span></div>` + campoV('Rule', x.regla) + campoV('Replaces or integrates', x.integra) + campoV('Basis', x.base);
    } else if (tipo === 'derivacion') {
      h += `<h2>Referral: ${esc(x.dominio)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">prototype code</span></div>` + campoV('Referral route', x.ruta_derivacion) + campo('Pending items', x.pendientes.map((p) => `<a href="#" data-ir="${p}" class="id">${p}</a>`).join(', '));
    } else if (tipo === 'arbol') {
      h += `<h2>${esc(x.titulo)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">prototype code</span></div><p>${x.pasos.length} documented steps in ${esc(x.tabla)}.</p><button type="button" class="btn" data-vista-ir="arboles-${x.id}">Open the tree</button>`;
    } else if (tipo === 'rutaetapa') {
      h += `<h2>${esc(x.ruta)} ↔ ${esc(x.etapa.replace(/^R3\.C:/, 'R3 · '))}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">proposal</span></div>` +
        `<div class="banda-propuesta"><b>Proposal pending approval.</b> Use review mode to approve, correct or discard it.</div>` +
        campo('Route', enlaceRel(x.ruta, '', esc(idx.ruta[x.ruta].nombre))) + campo('Documentary evidence', `<div class="lista-rel">${x.evidencias.map((e) => `<div class="rel"><span class="id">${esc(e.fila)}</span><span>${e.tipo === 'decision_cita_fila' ? `decision ${enlazar(e.decision)} cites it in its source` : `shares submodule ${esc(e.submodulo_v02)}`}</span><span class="det">Row module / route: «${esc(e.mod_fila)}»</span></div>`).join('')}</div>`);
    } else if (tipo === 'recnodo' || tipo === 'recarista') {
      const rc = tipo === 'recnodo';
      const FORMA = { proceso: 'process', subproceso: 'subprocess (opens its module)', decision: 'decision (diamond)', terminador: 'start or end', evento: 'event or result', nota: 'note' };
      h += `<h2>${esc(rc ? x.titulo : idx.recnodo[x.de].titulo + ' → ' + idx.recnodo[x.a].titulo)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">prototype code</span><span class="etq">${esc(rc ? FORMA[x.tipo] || x.tipo : x.tipo + (x.etiqueta ? ' · ' + x.etiqueta : ''))}</span>${x.fuera_poc ? '<span class="etq warn">outside the POC</span>' : ''}</div>` +
        `<div class="banda-propuesta"><b>Proposed flow step, pending approval.</b> Each step and connection rests on the cited quote; the source warns that routes do not chain automatically.</div>` +
        (x.revision_humana ? `<div class="alertas"><div class="alerta nivel-B"><b>Human review.</b> ${enlazar(x.revision_humana)}</div></div>` : '') +
        (rc ? campoV('What it is', x.texto) : '') +
        (rc && x.tipo === 'decision' ? campo('Exits', `<div class="lista-rel">${D.recorrido.aristas.filter((a) => a.de === x.id).map((a) => enlaceRel(a.a, '', `<b>${esc(a.etiqueta || 'next')}</b> → ${esc(idx.recnodo[a.a].titulo)}`)).join('')}</div>`) : '') +
        campo('Basis', `<div class="lista-rel">${x.fundamento.map((f) => `<div class="rel"><span class="id">${enlazar(f.ref)}</span><span>${enlazar(f.cita)}</span></div>`).join('')}</div>`) +
        (rc ? campo('Open', `<div class="conexiones">${x.enlaces.map((e) => (idx.modruta[e] ? `<button type="button" data-mod="${e}">Module ${e}</button>` : idx.arbol[e] ? `<button type="button" data-vista-ir="arboles-${e}">${esc(idx.arbol[e].titulo)}</button>` : `<button type="button" data-ir="${e}">${e}</button>`)).join('')}</div>`) : '');
    } else if (tipo === 'casopaso') {
      const carril = D.caso.carriles.find((c) => c.id === x.carril), fase = D.caso.fases.find((f) => f.id === x.fase);
      const docs = (arr) => arr.length ? arr.map((i) => `<a href="#" data-ir="${i}" class="etq">${esc(idx.documento[i] ? idx.documento[i].nombre : i)}</a>`).join(' ') : NO('None recorded for this step.');
      h += `<h2>${esc(x.titulo)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">hypothetical case</span><span class="etq">${esc(fase ? fase.id + ' · ' + fase.nombre : '')}</span>${x.tipo === 'alternativa' ? '<span class="etq warn">alternative not taken</span>' : ''}</div>` +
        (x.revision_humana ? `<div class="alertas"><div class="alerta nivel-B"><b>Human review.</b> ${enlazar(x.revision_humana)}</div></div>` : '') +
        (x.validacion ? (() => { const v = x.validacion; const lis = (arr) => arr.length ? `<ul class="val-lista">${arr.map((t) => `<li>${enlazar(t)}</li>`).join('')}</ul>` : '<span class="muted">None</span>';
          return `<div class="val-bloque"><div class="val-cab"><span class="val-sello">✓ Validated by the legal team</span> <span class="muted">${esc(v.fecha)} · ${enlazar(v.decision)} · ${enlazar(v.cv)} · answer: <b>${esc(v.respuesta)}</b></span></div>` +
            (v.pendiente ? `<div class="alerta nivel-B" style="margin-top:6px"><b>Still pending.</b> ${enlazar(v.pendiente)}</div>` : '') +
            `<div class="campo"><dt>Inputs (validated)</dt><dd>${lis(v.entradas)}</dd></div><div class="campo"><dt>Outputs (validated)</dt><dd>${lis(v.salidas)}</dd></div>` +
            (v.plazos.length ? `<div class="campo"><dt>Deadlines provided in the validation</dt><dd><div class="lista-rel">${v.plazos.map((q) => `<div class="rel"><span class="etq plazo">⏱ ${esc(q.texto)}</span><span class="det">${esc(q.fuente)}${q.pendiente ? ' · <b>to be verified</b>' : ''}</span></div>`).join('')}</div></dd></div>` : '') +
            `<div class="campo"><dt>Statute or source</dt><dd>${enlazar(v.normas)}</dd></div><div class="campo"><dt>Comment</dt><dd>${enlazar(v.comentario)}</dd></div>` +
            (v.descartes.length ? `<div class="campo"><dt>Documents discarded for this step</dt><dd>${v.descartes.map((i) => esc(idx.documento[i] ? idx.documento[i].nombre : i)).join(', ')}</dd></div>` : '') + '</div>'; })() : '') +
        campo('Actor', esc(carril ? carril.nombre : x.carril)) +
        campo('Deadlines from the research', (x.validacion && x.validacion.plazos.length ? (x.plazos = x.plazos.filter((p) => !/^(PZV|P)-/.test(p.fuente))) : x.plazos).length ? `<div class="lista-rel">${x.plazos.map((p) => `<div class="rel"><span class="etq plazo">⏱ ${esc(p.texto)}</span><span class="det">Source: ${enlazar(p.fuente)}${p.fila ? ' · row ' + enlazar(p.fila) : ''}${/^(PZV|P)-/.test(p.fuente) ? ' (pending validation)' : ''}</span></div>`).join('')}</div><div class="muted" style="font-size:12px">Legal deadlines per the source; they do not describe actual duration.</div>` : NO('The source records no deadline for this step.')) +
        (x.validacion ? sec('Original proposal (history, before validation)', campo('Proposed inputs', docs(x.entradas)) + campo('Proposed outputs', docs(x.salidas)), false) :
          campo('Inputs (documents and requirements)', docs(x.entradas)) + campo('Outputs (acts and documents)', docs(x.salidas))) +
        campo('Applicable agent decisions', x.decisiones.length ? `<div class="lista-rel">${x.decisiones.map((i) => { const dd = idx.decision[i]; return dd ? enlaceRel(i, esc(limpio(dd.situacion || dd.decision)).slice(0, 160), M.sellosDecision(dd).map((q) => `<span class="sello ${q.clase}">${q.txt}</span>`).join(' ')) : enlaceRel(i, '', ''); }).join('')}</div>` : NO('None.')) +
        (x.filas.length ? campo('Matrix rows', x.filas.map((i) => `<a href="#" data-ir="${i}" class="id">${i}</a>`).join(', ')) : '') +
        campoV('Note', x.nota, '—') +
        campo('Basis', `<div class="lista-rel">${x.fundamento.map((f) => `<div class="rel"><span class="id">${enlazar(f.ref)}</span><span>${enlazar(f.cita)}</span></div>`).join('')}</div>`) +
        campo('Next', D.caso.flujo.filter((f) => f[0] === x.id).map((f) => `<a href="#" data-ir="${f[1]}">${esc(f[2] ? f[2] + ' → ' : '')}${esc(idx.casopaso[f[1]].titulo)}</a>`).join('<br>') || NO('End of the case.'));
    } else if (tipo === 'restriccion') {
      h += `<h2>${esc(x.titulo)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq inferido">prototype code for restriction ${x.numero}</span></div>` + campoV('Text', x.texto);
    }
    return h + origen(x.origen);
  }

  M.ficha = function (cont, id, nav) {
    const o = M.obtener(id);
    if (!o) { cont.innerHTML = `<div class="ficha-in"><div class="vacio">«${esc(id)}» not found.</div></div>`; return; }
    const cuerpo = o.tipo === 'decision' ? fichaDecision(o.reg) : o.tipo === 'ruta' ? fichaRuta(o.reg) : o.tipo === 'relacion' ? fichaRelacion(o.reg) : fichaSimple(o.tipo, o.reg);
    const rev = M.revision.de(id) || {};
    const revHTML = `<details class="sec rev"${rev.estado ? ' open' : ''}><summary>Review ${rev.estado ? `<span class="punto-rev-html ${rev.estado}"></span> ${esc(M.ETQ_REV[rev.estado])}` : '<span class="muted">not marked</span>'}</summary>` +
      `<div class="rev-in" data-rev="${esc(id)}">${['correcto', 'dudoso', 'error'].map((e) => `<label><input type="radio" name="rev-${esc(id)}" value="${e}" ${rev.estado === e ? 'checked' : ''}> ${M.ETQ_REV[e]}</label>`).join('')}` +
      `<textarea rows="2" placeholder="Note (what is right, what is missing, what to fix)" aria-label="Review note">${esc(rev.nota || '')}</textarea><div><button type="button" class="btn" data-acc="guardar-rev">Save mark</button> <button type="button" class="btn" data-acc="borrar-rev">Remove</button> <span class="muted" data-msg-rev></span></div></div></details>`;
    const orig = M.FILAS_ORIG[id] || [];
    const origHTML = orig.length ? sec(`Original rows in the DOCX (${orig.length})`, orig.map((o) => `<div class="fila-orig"><div class="muted">${esc(o.tabla)} · ${esc(o.seccion)}</div><table>${o.encabezado.map((hh, i) => `<tr><th>${esc(hh)}</th><td>${enlazar(o.fila[i] || '')}</td></tr>`).join('')}</table></div>`).join(''), false) : '';
    cont.innerHTML = `<div class="ficha-in"><div class="ficha-nav"><button type="button" class="btn" data-acc="atras" ${nav.puedeAtras ? '' : 'disabled'}>← Back</button>` +
      `${o.tipo === 'decision' ? `<button type="button" class="btn" data-mod="${o.reg.modulo}">View in ${esc(o.reg.modulo)}</button>` : ''}` +
      '<button type="button" class="btn" data-acc="cerrar" style="margin-left:auto">Close</button></div>' + cuerpo + origHTML + revHTML + '</div>';
  };
})();
