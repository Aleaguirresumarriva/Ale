/* Ficha jurídica de cada nodo. Muestra solo lo que consta en la fuente y dice expresamente lo que no consta. */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, limpio, enlazar, sellosDecision, claseEstado } = M;
  const NO = (t) => `<span class="nodoc">${esc(t || 'No consta como campo en la fuente migrada.')}</span>`;
  const campo = (dt, dd) => `<div class="campo"><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`;
  const val = (v) => (v && String(v).trim() && v !== '—' ? enlazar(v) : null);
  const campoV = (dt, v, vacio) => campo(dt, val(v) || NO(vacio));
  const sec = (titulo, html, abierta = true) => `<details class="sec"${abierta ? ' open' : ''}><summary>${esc(titulo)}</summary>${html}</details>`;
  const enlaceRel = (id, det, extra = '') => `<button type="button" class="rel" data-ir="${esc(id)}"><span class="id"><b>${esc(id)}</b></span><span>${extra}</span>${det ? `<span class="det">${det}</span>` : ''}</button>`;
  const metodoEtq = (m) => (m && m !== 'explicito' ? ` <span class="etq inferido" title="Vínculo derivado por procedimiento, no escrito así en la fuente">${esc(m.replace(/_/g, ' '))}</span>` : '');
  const origen = (o) => `<div class="origen"><b>Registro de origen.</b> ${Object.entries(o || {}).map(([k, v]) => `${esc(k)}: ${esc(Array.isArray(v) ? v.join('; ') : v)}`).join(' · ')}</div>`;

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
    const leyN = { A_juridica: ['A', 'Nivel A jurídico: se afirma como regla, con su fuente y la fecha de corte (01/12/2026).'], A_diseno: ['A', 'A-diseño: regla de comportamiento del agente. No es contenido normativo.'], B: ['B', 'Nivel B: orienta y alerta; la respuesta concluyente requiere revisión humana.'], C: ['C', 'Nivel C: orienta con alerta explícita de controversia, sin conclusión.'], D: ['D', 'Nivel D: no responde el fondo; deriva según la tabla por dominio.'], sin_nivel: ['D', 'Sin nivel en la fuente.'] }[nv];
    al.push(`<div class="alerta nivel-${leyN[0]}"><b>Nivel actual: ${esc(d.nivel_actual || '—')}.</b> ${esc(leyN[1])}</div>`);
    if (d.nivel_compuesto) al.push(`<div class="alerta"><b>Nivel compuesto.</b> El nivel menor gobierna el extremo señalado (restricción 6). El color de la tarjeta sigue al nivel más cauteloso.</div>`);
    if (d.provisional) al.push(`<div class="alerta"><b>Nivel provisional (antes ${esc(d.nivel_anterior)}).</b> Se aplica como nivel vigente; volver al A exige evidencia documental y una nueva validación trazable (D99).</div>`);
    if (nv === 'sin_nivel') al.push('<div class="alerta"><b>Sin nivel asignado en la fuente.</b> Regla operativa aprobada en D31 que la fuente no clasifica por nivel (MIG-007). No se le asigna uno.</div>');
    if (d.alerta_D100) al.push(`<div class="alerta"><b>Alerta D100.</b> ${enlazar(d.alerta_D100)}</div>`);
    const noVT = (d.refs_filas || []).filter((r) => r.en_fuente && idx.fila[r.id] && idx.fila[r.id].clase_estado !== 'VT');
    const infNoVT = (d.filas_inferidas || []).filter((r) => idx.fila[r.id] && idx.fila[r.id].clase_estado !== 'VT');
    if (infNoVT.length && (d.niveles_presentes || []).includes('A')) al.push(`<div class="alerta"><b>Revisar (inferencia):</b> entre las filas candidatas inferidas hay filas no VT plenas: ${infNoVT.map((r) => `<a href="#" data-ir="${r.id}" class="id">${r.id}</a> (${esc(idx.fila[r.id].clase_estado)})`).join(', ')}. No es una conclusión: el vínculo no está confirmado.</div>`);
    if (noVT.length) al.push(`<div class="alerta"><b>Fuente con filas que no son VT plenas:</b> ${noVT.map((r) => `<a href="#" data-ir="${r.id}" class="id">${r.id}</a> (${esc(idx.fila[r.id].clase_estado)})`).join(', ')}. Ninguna afirmación A se apoya en ellas (restricción 7).</div>`);
    if ((d.pendientes || []).length) al.push(`<div class="alerta"><b>${d.pendientes.length} pendiente(s) afectan a esta decisión:</b> ${d.pendientes.map((p) => `<a href="#" data-ir="${p.id}" class="id">${p.id}</a>`).join(', ')}.</div>`);
    if ((d.hallazgos || []).length) al.push(`<div class="alerta"><b>Hallazgos de auditoría:</b> ${d.hallazgos.map((p) => `<a href="#" data-ir="${p.id}" class="id">${p.id}</a> (${esc((idx.hallazgo[p.id] || {}).estado_cierre || '').split(' (')[0]})`).join(', ')}.</div>`);

    const filasF = (d.refs_filas || []).filter((r) => r.en_fuente);
    const filasO = (d.refs_filas || []).filter((r) => !r.en_fuente);
    const pz = d.matriz_ruta || {};
    let h = `<div class="ficha-tipo">Decisión del agente · ${esc(d.modulo)} · etapa ${esc((d.etapa || '').replace(/^R3\.C:/, 'R3 · '))}</div>` +
      `<h2>${esc(limpio(d.situacion || d.decision).slice(0, 180))}</h2>` +
      `<div class="sellos"><span class="id"><b>${esc(d.id)}</b></span>${sellos.map((s) => `<span class="sello ${s.clase}" title="${esc(M.NOMBRE_NIVEL[s.clase])}">${s.txt}</span>`).join('')}${d.tipo_A ? `<span class="etq">${esc(d.tipo_A)}</span>` : ''}</div>` +
      `<div class="alertas">${al.join('')}</div>`;
    h += sec('Qué sucede', campoV(fam13 ? 'Situación o acto' : 'Consulta o situación', d.situacion, 'La fuente no separa la situación de la respuesta en esta entrada.') +
      campoV(fam13 ? 'Consecuencia o decisión' : 'Respuesta del agente', d.decision) +
      campoV('Actor o perspectiva (literal)', d.actor) +
      campo('Actor procesal y perspectiva (propuesta)', (d.actores_procesales || []).length + (d.perspectivas || []).length ? `${(d.actores_procesales || []).map((a) => `<span class="etq inferido">${esc(a)}</span>`).join(' ')} ${(d.perspectivas || []).map((a) => `<span class="etq inferido">${esc(a)}</span>`).join(' ')}` : NO('Sin actor en la fuente.')) +
      (d.orden_matriz ? campo('Posición en la matriz de ruta', `${d.orden_matriz.n}.ª fila de ${esc(d.orden_matriz.tabla)} <span class="muted">(${esc(d.orden_matriz.seccion.split(' > ').slice(-1)[0])}). No es una secuencia aprobada.</span>`) : '') +
      (d.etapa_metodo && d.etapa_metodo !== 'explicito' ? campo('Ubicación en la etapa', `<span class="etq inferido">${esc(M.METODO_ETAPA[d.etapa_metodo] || d.etapa_metodo)}</span>`) : ''));
    const pzs = M.plazosDe(d);
    const listaPz = (arr) => `<div class="lista-rel">${arr.map((x) => enlaceRel(x.id, `${enlazar(limpio(x.reg.acto)).slice(0, 260)}<br><span class="muted">${esc(x.reg.naturaleza)} · cómputo: ${esc(x.reg.computo)}${x.fila ? ` · vía la fila ${x.fila}` : ''}</span>`, `${M.plazoChip(x.reg)} ${(x.reg.caracter || []).map((c) => `<span class="etq">${esc(c)}</span>`).join(' ')}${x.metodo !== 'explicito' ? ` <span class="etq inferido">${x.metodo === 'via_fila_citada' ? 'de la fila citada' : 'extraído del texto'}</span>` : ''}`)).join('')}</div>`;
    h += sec(`Plazos (${pzs.length})`,
      (pzs.length ? listaPz(pzs) : NO(d.matriz_ruta ? `Sin plazo en la matriz de ruta (${d.matriz_ruta.tabla}) ni en el texto de la decisión o de las filas que cita.` : 'La fuente no registra plazo para esta decisión ni en las filas que cita.')) +
      '<div class="muted" style="font-size:12px;margin-top:6px">Plazos legales según la fuente; no describen la duración real. El cómputo (hábiles o calendario) solo se indica cuando la fuente lo dice.</div>', pzs.length > 0);
    const esd = M.esDe('decision', d.id);
    h += sec(`Entradas y salidas (${esd.length})`, M.avisoES + M.bloqueES(esd, { puentes: true, lugar: d.etapa }) +
      `<div class="muted" style="font-size:12px;margin-top:6px">Las entradas y salidas de toda la etapa están en la <a href="#" data-ir="${esc(d.etapa)}">ficha de la etapa ${esc((d.etapa || '').replace(/^R3\.C:/, 'R3 · '))}</a>.</div>` +
      (d.matriz_ruta && d.matriz_ruta.via ? campo('Vía', enlazar(d.matriz_ruta.via)) : ''), esd.length > 0);
    h += sec('Fundamento jurídico',
      campoV('Base o fuente (texto literal)', d.fuente, 'Sin fuente registrada en la entrada.') +
      campoV('Estado en la tabla de origen', d.estado) +
      campo('Filas de la matriz citadas en la fuente', filasF.length ? `<div class="lista-rel">${filasF.map((r) => filaRel(r, metodoEtq(r.metodo))).join('')}</div>` : NO('La fuente cita la norma sin ID de fila de la matriz. El vínculo no se infiere en este prototipo (MIG-008).')) +
      ((d.filas_inferidas || []).length ? campo('Filas candidatas inferidas por norma y artículo', `<div class="banda-propuesta"><b>Inferencia pendiente de revisión (MIG-008).</b> La fuente cita la norma sin ID de fila; estas filas tratan la misma norma y artículo. No son fundamento confirmado.</div><div class="lista-rel">${d.filas_inferidas.map((r) => filaRel(r, ` <span class="etq inferido">${esc(r.normas.join(', '))}${r.ambiguo ? ' · ambigua' : ''}</span>`)).join('')}</div>`) : '') +
      (filasO.length ? campo('Filas mencionadas en ajustes o notas', `<div class="lista-rel">${filasO.map((r) => filaRel(r, metodoEtq(r.metodo))).join('')}</div>`) : '') +
      campo('Jurisprudencia', NO('La fuente no separa los fundamentos jurisprudenciales; cuando existen, figuran como filas de la matriz o en el texto de la fuente.')));
    const relD = d.refs_decisiones || [];
    const entrantes = D.decisiones.filter((o) => (o.refs_decisiones || []).some((r) => r.id === d.id));
    h += sec('Relaciones y rutas',
      campo('Decisiones que esta entrada menciona', relD.length ? `<div class="lista-rel">${relD.map((r) => { const o = idx.decision[r.id]; return o ? enlaceRel(r.id, esc(limpio(o.decision).slice(0, 140)), `${sellosDecision(o).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' ')}${metodoEtq(r.metodo)}`) : `<div class="rel"><span class="id">${esc(r.id)}</span><span class="nodoc">no existe como entrada propia</span></div>`; }).join('')}</div>` : NO('Ninguna.')) +
      campo('Decisiones que la mencionan', entrantes.length ? `<div class="lista-rel">${entrantes.map((o) => enlaceRel(o.id, esc(limpio(o.decision).slice(0, 140)), sellosDecision(o).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' '))).join('')}</div>` : NO('Ninguna.')) +
      campo('Rutas del catálogo citadas', (d.refs_rutas || []).length ? `<div class="lista-rel">${d.refs_rutas.map((r) => (idx.ruta[r] ? enlaceRel(r, '', esc(idx.ruta[r].nombre)) : `<span class="etq">${esc(r)} (código de la Fase 2, no está en el catálogo v0.2)</span>`)).join('')}</div>` : NO('La entrada no cita rutas del catálogo. La correspondencia entre decisiones y rutas no está documentada como tabla.')) +
      campo('Dependencias (C6)', (d.dependencias || []).length ? `<div class="lista-rel">${d.dependencias.map((x) => enlaceRel(x, esc(idx.dependencia[x].que_conecta).slice(0, 160))).join('')}</div>` : NO('Ninguna que la nombre.')) +
      campo('Posibles resultados', NO('La fuente no enumera resultados alternativos por decisión; la consecuencia consta en «Qué sucede».')), false);
    const ras = restriccionesNivel(d);
    h += sec('Pendientes, hallazgos y restricciones del agente',
      campo('Pendientes', (d.pendientes || []).length ? `<div class="lista-rel">${d.pendientes.map((p) => { const x = idx.pendiente[p.id]; return enlaceRel(p.id, esc(x.pendiente), `<span class="etq ${x.clase === 'bloqueante' ? 'warn' : ''}">${esc(x.clase)}</span> ${esc(x.certeza)}${metodoEtq(p.metodo)}`); }).join('')}</div>` : NO('Ninguno la nombra en «afecta».')) +
      campo('Hallazgos de auditoría', (d.hallazgos || []).length ? `<div class="lista-rel">${d.hallazgos.map((p) => { const x = idx.hallazgo[p.id]; return enlaceRel(p.id, esc(x.descripcion).slice(0, 220) + '…', `${esc(x.impacto)} · ${esc(x.estado_cierre)}${metodoEtq(p.metodo)}`); }).join('')}</div>` : NO('Ninguno.')) +
      campo('Restricciones del agente aplicables', `<div class="lista-rel">${ras.map((r) => enlaceRel(r, esc(idx.restriccion[r].texto).slice(0, 200), esc(idx.restriccion[r].titulo))).join('')}</div><div class="muted" style="font-size:12px">RA-01 a RA-07 se muestran por el nivel de la decisión; las demás, porque la restricción nombra la decisión.</div>`), false);
    const hist = [['Nivel anterior', d.nivel_anterior], ['Ajuste v0.2.1', d.ajuste], ['Ajuste D95', d.ajuste_D95], ['Ajuste D99', d.ajuste_D99], ['Precisión D99', d.precision_D99], ['Ajuste D100', d.ajuste_D100], ['Nota D100', d.nota_D100], ['Verificación', d.verificacion], ['Origen en el documento', d.origen && d.origen.origen_doc]]
      .filter(([, v]) => v && v !== '—');
    h += sec('Historial y trazabilidad', hist.map(([k, v]) => campoV(k, v)).join('') + origen(d.origen), false);
    return h;
  }

  function fichaRuta(r) {
    const sal = D.relaciones.filter((x) => x.aristas.some((a) => a.de === r.id));
    const ent = D.relaciones.filter((x) => x.aristas.some((a) => a.a === r.id));
    const lr = (lista, lado) => (lista.length ? `<div class="lista-rel">${lista.map((x) => enlaceRel(x.id, `${esc(x.origen_texto)} → ${esc(x.destino_texto)} · v0.2.1: ${enlazar(x.estado_v021)}`, `${esc(x.tipo)} <span class="etq estado-${claseEstado(x.estado_v021) === 'VT' ? 'VT' : claseEstado(x.estado_v021) === 'CC' ? 'CC' : 'PEND'}">${esc(claseEstado(x.estado_v021))}</span>`)).join('')}</div>` : NO(lado));
    let h = `<div class="ficha-tipo">${r.es_evento ? 'Evento o condición de la fuente' : 'Ruta del catálogo v0.2'}</div><h2>${esc(r.nombre)}</h2><div class="sellos"><span class="id"><b>${esc(r.id)}</b></span><span class="etq">${esc(r.clase)}</span></div>`;
    h += `<div class="alertas"><div class="alerta"><b>Las rutas no tienen nivel del agente.</b> El estado entre paréntesis en los presupuestos es el de la v0.2; los cambios posteriores constan en los CV y en las relaciones.</div>${r.nota ? `<div class="alerta">${esc(r.nota)}</div>` : ''}</div>`;
    h += sec('Qué es', campoV('Clase', r.clase) + campoV('Condiciones de entrada (presupuestos, estado en la v0.2)', r.presupuestos) + campoV('Posibles resultados (v0.2 §5.1)', r.resultados_posibles) + campoV('Cambios registrados', r.cambios_cv, 'Sin CV registrado en el catálogo.'));
    h += sec('Rutas posteriores (relaciones que salen)', lr(sal, 'No hay relaciones documentadas que salgan de esta ruta.'));
    h += sec('Rutas previas (relaciones que llegan)', lr(ent, 'No hay relaciones documentadas que lleguen a esta ruta.'));
    const re = (r.etapas_candidatas || []).map((i) => idx.rutaetapa[i]);
    h += sec('Etapas candidatas (propuesta)', re.length ? `<div class="banda-propuesta"><b>Propuesta pendiente de aprobación.</b> Correspondencia derivada de cadenas documentales; no consta como tabla en la fuente.</div><div class="lista-rel">${re.map((x) => enlaceRel(x.id, x.evidencias.slice(0, 3).map((e) => (e.tipo === 'decision_cita_fila' ? `${e.decision} cita ${e.fila}` : `${e.submodulo_v02} en ${e.fila}`) + ` («${e.mod_fila}»)`).map(enlazar).join('<br>') + (x.evidencias.length > 3 ? `<br>… y ${x.evidencias.length - 3} más` : ''), `etapa <b>${esc(x.etapa.replace(/^R3\.C:/, 'R3 · '))}</b> · ${x.n_evidencias} evidencia(s)`)).join('')}</div>` : NO('No se encontró ninguna cadena documental que la vincule con una etapa.'));
    h += sec('Decisiones que la citan', (r.decisiones_que_la_citan || []).length ? `<div class="lista-rel">${r.decisiones_que_la_citan.map((i) => enlaceRel(i, esc(limpio(idx.decision[i].decision)).slice(0, 140), sellosDecision(idx.decision[i]).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' '))).join('')}</div>` : NO('Ninguna decisión cita este código de ruta. No existe una tabla de correspondencia entre rutas v0.2 y decisiones R1–R7.'));
    h += sec('Entradas y salidas', M.avisoES + M.bloqueES(M.esDe('ruta', r.id), { puentes: true, lugar: r.id }));
    return h + origen(r.origen);
  }

  function fichaRelacion(x) {
    let h = `<div class="ficha-tipo">Relación entre rutas</div><h2>${esc(x.origen_texto)} → ${esc(x.destino_texto)}</h2><div class="sellos"><span class="id">${esc(x.id)}</span><span class="etq inferido">código del prototipo</span><span class="etq">${esc(x.tipo)}</span></div>`;
    h += sec('Estado', campoV('Estado en la v0.2.1 (C6 §3)', x.estado_v021) + campoV('Cambios (CV)', x.cambios_cv) + campoV('Estado en la v0.2', x.estado_v02) + campoV('Fundamento (v0.2 §5.2)', x.fundamento_v02) + campoV('¿Automática? (v0.2)', x.automatica_v02) + campoV('Condición en el origen', x.condicion_origen, 'Ninguna.'));
    h += sec('Extremos representados', `<div class="lista-rel">${x.aristas.map((a) => enlaceRel(a.de, '', `→ <a href="#" data-ir="${a.a}" class="id">${a.a}</a>${metodoEtq(a.metodo)}`)).join('')}</div><div class="muted" style="font-size:12px">«expandido»: el extremo se obtuvo de un rango o abreviatura de la fuente («R-MOD-01 a 06»).</div>`);
    return h + origen(x.origen);
  }

  function fichaSimple(tipo, x) {
    const titulos = { casopaso: 'Paso del caso hipotético', documento: 'Documento o acto', titulo: 'Título de la obligación alimentaria', plazo: 'Plazo', cambio: 'Registro de cambios', dusuaria: 'Decisión de la usuaria', dg: 'Diagnóstico C7', propuesta: 'Propuesta C7', bloqueante: 'Pregunta bloqueante', criterio: 'Criterio de cierre', regla: 'Regla unificada', derivacion: 'Derivación por dominio', arbol: 'Árbol de decisión', rutaetapa: 'Correspondencia ruta ↔ etapa', recnodo: 'Recorrido del caso', recarista: 'Conexión del recorrido', fila: 'Disposición de la matriz', pendiente: 'Pendiente', hallazgo: 'Hallazgo de auditoría', dependencia: 'Dependencia (C6)', modulo: 'Módulo estructural', modruta: 'Módulo de ruta', etapa: 'Etapa (submódulo)', restriccion: 'Restricción del agente' };
    let h = `<div class="ficha-tipo">${titulos[tipo]}</div>`;
    if (tipo === 'fila') {
      h += `<h2>${esc(x.disposicion)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq estado-${esc(x.clase_estado)}">${esc(x.clase_estado)}</span>${x.reserva ? '<span class="etq warn">VT con reserva</span>' : ''}${x.cuenta ? '' : '<span class="etq warn">no cuenta: solo trazabilidad</span>'}</div>`;
      h += `<div class="alertas"><div class="alerta${x.clase_estado === 'VT' ? ' nivel-A' : ''}"><b>${esc(x.clase_estado)}:</b> ${esc(D.leyenda.estados_fuente[x.clase_estado] || '')}. El texto es un extracto de trabajo, no una transcripción completa; se coteja en SPIJ antes de producción.</div></div>`;
      h += campoV('Contenido (extracto)', x.texto) + campoV('Estado (texto literal)', x.estado) + campoV('Módulo y ruta', x.modulo_ruta, 'Sin módulo ni ruta en la exportación (MIG-010).') +
        campoV('Origen en el documento', (x.origen_doc || []).join('; ')) + campoV('Observaciones', (x.observaciones || []).join(' · ')) + campoV('Nota de auditoría', x.nota_auditoria, 'Ninguna.');
      if ((x.plazos || []).length) h += sec(`Plazos en el extracto (${x.plazos.length})`, `<div class="lista-rel">${x.plazos.map((pid) => enlaceRel(pid, enlazar(limpio(idx.plazo[pid].acto)), M.plazoChip(idx.plazo[pid]))).join('')}</div>`);
      const usan = D.decisiones.filter((d) => (d.refs_filas || []).some((r) => r.id === x.id));
      h += sec('Decisiones que la citan', usan.length ? `<div class="lista-rel">${usan.map((d) => enlaceRel(d.id, esc(limpio(d.decision)).slice(0, 140), sellosDecision(d).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' '))).join('')}</div>` : NO('Ninguna por ID. Puede haber decisiones que citen la misma norma sin ID (MIG-008).'));
      if ((x.pendientes || []).length) h += sec('Pendientes', x.pendientes.map((p) => enlaceRel(p.id, esc(idx.pendiente[p.id].pendiente))).join(''));
    } else if (tipo === 'pendiente') {
      h += `<h2>${esc(x.pendiente)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq ${x.clase === 'bloqueante' ? 'warn' : ''}">${esc(x.clase)}</span>${x.critico ? '<span class="etq warn">crítico</span>' : ''}</div>`;
      h += campoV('Certeza', x.certeza) + campoV('Restricción del agente', x.restriccion) + campoV('Afecta a', x.afecta) + campoV('Qué lo resolvería', x.donde_resolverlo) + campoV('Dominio', x.dominio) + campoV('Derivación', x.derivacion) +
        (x.derivacion_dominio ? campo('Ruta de derivación por dominio (D101)', enlaceRel(x.derivacion_dominio, esc(idx.derivacion[x.derivacion_dominio].ruta_derivacion), esc(idx.derivacion[x.derivacion_dominio].dominio))) : '');
    } else if (tipo === 'hallazgo') {
      h += `<h2>${esc(x.elemento)}: ${esc(x.tipo)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq">${esc(x.auditoria)}</span><span class="etq ${/Abierto|reserva/i.test(x.estado_cierre) ? 'warn' : ''}">${esc(x.estado_cierre)}</span></div>`;
      h += campoV('Impacto', x.impacto) + campoV('Descripción', x.descripcion) + campoV('Corrección propuesta', x.correccion_propuesta) + campoV('Responsable', x.responsable) + campoV('Fuente consultada', x.fuente_consultada) + campoV('Etapa', x.etapa);
    } else if (tipo === 'dependencia') {
      h += `<h2>${esc(x.origen_dominio)}${x.destino_dominio ? ' → ' + esc(x.destino_dominio) : ''}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq">${esc(x.tipo)}</span><span class="etq ${claseEstado(x.estado + ' ' + x.revision) !== 'VT' ? 'warn' : ''}">${esc(x.revision)}</span></div>`;
      h += campoV('Qué conecta', x.que_conecta) + campoV('Fundamento', x.fundamento) + campoV('Estado', x.estado) + campoV('Revisión', x.revision) + campoV('Pendiente o hallazgo', x.pendiente_o_hallazgo, 'Ninguno.');
    } else if (tipo === 'modulo') {
      h += `<h2>${esc(x.nombre)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq">${esc(x.bloque)}</span></div>`;
      h += campo('Submódulos (v0.2)', `<ul>${x.submodulos_v02.map((s) => `<li>${enlazar(s)}</li>`).join('')}</ul>`) + campoV('Dónde se investigó', x.donde_se_investigo) + campoV('Cambios registrados (CV)', x.n_cambios_cv) +
        campo('Módulos de ruta que lo declaran', x.cubierto_por.length ? x.cubierto_por.map((r) => `<button type="button" class="btn" data-mod="${r}">${r}</button>`).join(' ') : NO('Ningún módulo de ruta lo nombra en su columna de cobertura.')) +
        campo('Etapas y decisiones', NO('Las etapas de este prototipo están en los módulos de ruta; los submódulos de la v0.2 no tienen decisiones asignadas por ID.'));
    } else if (tipo === 'modruta') {
      h += `<h2>${esc(x.nombre)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + campoV('Cubre', x.cubre_v021) + campoV('Decisiones (tabla)', x.n_decisiones_tabla) + campoV('Cierre', x.cierre) + campoV('Nota', x.nota, 'Ninguna.') +
        `<button type="button" class="btn" data-mod="${x.id}">Abrir el módulo</button>` +
        (M.esDe('modruta', x.id).length ? sec('Entradas del módulo según la matriz de títulos y la vía de ejecución', M.bloqueES(M.esDe('modruta', x.id), { puentes: true, lugar: x.id })) : '');
    } else if (tipo === 'etapa') {
      h += `<h2>${esc(x.nombre)}</h2><div class="sellos"><span class="id"><b>${esc(x.id)}</b></span>${x.codigo_es_del_prototipo ? '<span class="etq inferido">código del prototipo</span>' : ''}</div>` + campoV('Contenido', x.contenido) + campoV('Módulos de la v0.2.1', x.cubre_v021) +
        `<button type="button" class="btn" data-mod="${x.modulo}">Abrir ${esc(x.modulo)}</button>`;
      const ese = M.esEtapa(x.id);
      h += sec(`Entradas y salidas de la etapa (${ese.length} registros)`, M.avisoES + M.bloqueES(ese, { puentes: true, lugar: x.id, mostrarDecision: true }));
      const pzE = D.plazos.filter((p) => p.etapa === x.id);
      if (pzE.length) h += sec(`Plazos de la etapa (${pzE.length})`, `<div class="lista-rel">${pzE.map((p) => enlaceRel(p.id, enlazar(limpio(p.acto)).slice(0, 200), M.plazoChip(p))).join('')}</div>`, false);
    } else if (tipo === 'cambio') {
      h += `<h2>${esc(x.campos['Cambio'] || x.campos['Qué cambia'] || x.campos['Qué se corrige'] || x.id)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span>${x.aprobado_en.map((a) => `<a href="#" data-ir="${a}" class="etq id">${a}</a>`).join('')}</div>`;
      h += Object.entries(x.campos).map(([k, v]) => campoV(k, v)).join('');
    } else if (tipo === 'dusuaria') {
      h += `<h2>Decisión de la usuaria ${x.id}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + campoV('Pregunta', x.pregunta, 'No se localizó la pregunta.') + campoV('Resolución', x.resolucion || x.resultado) + campoV('Contenido (registro D1–D24)', x.contenido, '—') +
        campo('Dónde aparece', `<ul>${[...new Set(x.apariciones)].map((a) => `<li>${esc(a)}</li>`).join('')}</ul>`);
      const cvs = D.cambios.filter((c) => c.aprobado_en.includes(x.id));
      h += sec('Cambios que aprueba', cvs.length ? `<div class="lista-rel">${cvs.map((c) => enlaceRel(c.id, enlazar(c.campos['Cambio'] || Object.values(c.campos).join(' · ')).slice(0, 400))).join('')}</div>` : NO('Ningún CV la cita.'));
    } else if (tipo === 'dg') {
      h += `<h2>Hallazgo del diagnóstico ${x.id}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + x.apariciones.map((a) => `<div class="campo"><dt>${esc(a.tabla)} · ${esc(a.seccion.split(' > ').slice(-1)[0])}</dt><dd>${Object.entries(a.campos).map(([k, v]) => `<b>${esc(k)}:</b> ${enlazar(v)}`).join('<br>')}</dd></div>`).join('');
    } else if (tipo === 'propuesta') {
      h += `<h2>Propuesta ${x.id} (C7)</h2>` + campoV('Propuesta', x.propuesta) + campoV('Efecto si se aprueba', x.efecto);
    } else if (tipo === 'bloqueante') {
      h += `<h2>Pregunta bloqueante ${esc(x.codigo_literal)}</h2>` + campoV('Estado al cierre de la fase 0', x.estado_fase0) + campoV('Qué faltaba', x.que_faltaba) + campoV('Avance en la fase 1 y la fase 2', x.avance);
    } else if (tipo === 'criterio') {
      h += `<h2>${esc(x.criterio)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span></div>` + campoV('Estado en el paso 5', x.estado_paso5) + campoV('Evidencia o lo que falta', x.evidencia) + campoV('Estado final (D101)', x.estado_final_D101);
    } else if (tipo === 'regla') {
      h += `<h2>Regla unificada ${x.id}</h2><div class="sellos"><span class="etq">${esc(x.nivel)}</span></div>` + campoV('Regla', x.regla) + campoV('Sustituye o integra', x.integra) + campoV('Base', x.base);
    } else if (tipo === 'derivacion') {
      h += `<h2>Derivación: ${esc(x.dominio)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">código del prototipo</span></div>` + campoV('Ruta de derivación', x.ruta_derivacion) + campo('Pendientes', x.pendientes.map((p) => `<a href="#" data-ir="${p}" class="id">${p}</a>`).join(', '));
    } else if (tipo === 'arbol') {
      h += `<h2>${esc(x.titulo)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">código del prototipo</span></div><p>${x.pasos.length} pasos documentados en ${esc(x.tabla)}.</p><button type="button" class="btn" data-vista-ir="arboles-${x.id}">Abrir el árbol</button>`;
    } else if (tipo === 'rutaetapa') {
      h += `<h2>${esc(x.ruta)} ↔ ${esc(x.etapa.replace(/^R3\.C:/, 'R3 · '))}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">propuesta</span></div>` +
        `<div class="banda-propuesta"><b>Propuesta pendiente de aprobación.</b> Use el modo revisión para aprobarla, corregirla o descartarla.</div>` +
        campo('Ruta', enlaceRel(x.ruta, '', esc(idx.ruta[x.ruta].nombre))) + campo('Evidencias documentales', `<div class="lista-rel">${x.evidencias.map((e) => `<div class="rel"><span class="id">${esc(e.fila)}</span><span>${e.tipo === 'decision_cita_fila' ? `la decisión ${enlazar(e.decision)} la cita en su fuente` : `comparte el submódulo ${esc(e.submodulo_v02)}`}</span><span class="det">Módulo / ruta de la fila: «${esc(e.mod_fila)}»</span></div>`).join('')}</div>`);
    } else if (tipo === 'recnodo' || tipo === 'recarista') {
      const rc = tipo === 'recnodo';
      const FORMA = { proceso: 'proceso', subproceso: 'subproceso (abre su módulo)', decision: 'decisión (rombo)', terminador: 'inicio o fin', evento: 'evento o resultado', nota: 'nota' };
      h += `<h2>${esc(rc ? x.titulo : idx.recnodo[x.de].titulo + ' → ' + idx.recnodo[x.a].titulo)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">código del prototipo</span><span class="etq">${esc(rc ? FORMA[x.tipo] || x.tipo : x.tipo + (x.etiqueta ? ' · ' + x.etiqueta : ''))}</span>${x.fuera_poc ? '<span class="etq warn">fuera del POC</span>' : ''}</div>` +
        `<div class="banda-propuesta"><b>Paso del recorrido propuesto, pendiente de aprobación.</b> Cada paso y conexión se apoya en la cita indicada; la fuente advierte que las rutas no se encadenan automáticamente.</div>` +
        (x.revision_humana ? `<div class="alertas"><div class="alerta nivel-B"><b>Revisión humana.</b> ${enlazar(x.revision_humana)}</div></div>` : '') +
        (rc ? campoV('Qué es', x.texto) : '') +
        (rc && x.tipo === 'decision' ? campo('Salidas', `<div class="lista-rel">${D.recorrido.aristas.filter((a) => a.de === x.id).map((a) => enlaceRel(a.a, '', `<b>${esc(a.etiqueta || 'sigue')}</b> → ${esc(idx.recnodo[a.a].titulo)}`)).join('')}</div>`) : '') +
        campo('Fundamento', `<div class="lista-rel">${x.fundamento.map((f) => `<div class="rel"><span class="id">${enlazar(f.ref)}</span><span>${enlazar(f.cita)}</span></div>`).join('')}</div>`) +
        (rc ? campo('Abrir', `<div class="conexiones">${x.enlaces.map((e) => (idx.modruta[e] ? `<button type="button" data-mod="${e}">Módulo ${e}</button>` : idx.arbol[e] ? `<button type="button" data-vista-ir="arboles-${e}">${esc(idx.arbol[e].titulo)}</button>` : `<button type="button" data-ir="${e}">${e}</button>`)).join('')}</div>`) : '');
    } else if (tipo === 'casopaso') {
      const carril = D.caso.carriles.find((c) => c.id === x.carril), fase = D.caso.fases.find((f) => f.id === x.fase);
      const docs = (arr) => arr.length ? arr.map((i) => `<a href="#" data-ir="${i}" class="etq">${esc(idx.documento[i] ? idx.documento[i].nombre : i)}</a>`).join(' ') : NO('Ninguno registrado en este paso.');
      h += `<h2>${esc(x.titulo)}</h2><div class="sellos"><span class="id">${x.id}</span><span class="etq inferido">caso hipotético</span><span class="etq">${esc(fase ? fase.id + ' · ' + fase.nombre : '')}</span>${x.tipo === 'alternativa' ? '<span class="etq warn">alternativa no seguida</span>' : ''}</div>` +
        (x.revision_humana ? `<div class="alertas"><div class="alerta nivel-B"><b>Revisión humana.</b> ${enlazar(x.revision_humana)}</div></div>` : '') +
        (x.validacion ? (() => { const v = x.validacion; const lis = (arr) => arr.length ? `<ul class="val-lista">${arr.map((t) => `<li>${enlazar(t)}</li>`).join('')}</ul>` : '<span class="muted">Ninguna</span>';
          return `<div class="val-bloque"><div class="val-cab"><span class="val-sello">✓ Validado por el equipo legal</span> <span class="muted">${esc(v.fecha)} · ${enlazar(v.decision)} · ${enlazar(v.cv)} · respuesta: <b>${esc(v.respuesta)}</b></span></div>` +
            (v.pendiente ? `<div class="alerta nivel-B" style="margin-top:6px"><b>Queda pendiente.</b> ${enlazar(v.pendiente)}</div>` : '') +
            `<div class="campo"><dt>Entradas (validadas)</dt><dd>${lis(v.entradas)}</dd></div><div class="campo"><dt>Salidas (validadas)</dt><dd>${lis(v.salidas)}</dd></div>` +
            (v.plazos.length ? `<div class="campo"><dt>Plazos aportados en la validación</dt><dd><div class="lista-rel">${v.plazos.map((q) => `<div class="rel"><span class="etq plazo">⏱ ${esc(q.texto)}</span><span class="det">${esc(q.fuente)}${q.pendiente ? ' · <b>por verificar</b>' : ''}</span></div>`).join('')}</div></dd></div>` : '') +
            `<div class="campo"><dt>Norma o fuente</dt><dd>${enlazar(v.normas)}</dd></div><div class="campo"><dt>Comentario</dt><dd>${enlazar(v.comentario)}</dd></div>` +
            (v.descartes.length ? `<div class="campo"><dt>Documentos descartados para este paso</dt><dd>${v.descartes.map((i) => esc(idx.documento[i] ? idx.documento[i].nombre : i)).join(', ')}</dd></div>` : '') + '</div>'; })() : '') +
        campo('Actor', esc(carril ? carril.nombre : x.carril)) +
        campo('Plazos de la investigación', (x.validacion && x.validacion.plazos.length ? (x.plazos = x.plazos.filter((p) => !/^(PZV|P)-/.test(p.fuente))) : x.plazos).length ? `<div class="lista-rel">${x.plazos.map((p) => `<div class="rel"><span class="etq plazo">⏱ ${esc(p.texto)}</span><span class="det">Fuente: ${enlazar(p.fuente)}${p.fila ? ' · fila ' + enlazar(p.fila) : ''}${/^(PZV|P)-/.test(p.fuente) ? ' (pendiente de validación)' : ''}</span></div>`).join('')}</div><div class="muted" style="font-size:12px">Plazos legales según la fuente; no describen la duración real.</div>` : NO('La fuente no registra plazo para este paso.')) +
        (x.validacion ? sec('Propuesta original (historial, antes de la validación)', campo('Entradas propuestas', docs(x.entradas)) + campo('Salidas propuestas', docs(x.salidas)), false) :
          campo('Entradas (documentos y requisitos)', docs(x.entradas)) + campo('Salidas (actos y documentos)', docs(x.salidas))) +
        campo('Decisiones del agente que aplican', x.decisiones.length ? `<div class="lista-rel">${x.decisiones.map((i) => { const dd = idx.decision[i]; return dd ? enlaceRel(i, esc(limpio(dd.situacion || dd.decision)).slice(0, 160), M.sellosDecision(dd).map((q) => `<span class="sello ${q.clase}">${q.txt}</span>`).join(' ')) : enlaceRel(i, '', ''); }).join('')}</div>` : NO('Ninguna.')) +
        (x.filas.length ? campo('Filas de la matriz', x.filas.map((i) => `<a href="#" data-ir="${i}" class="id">${i}</a>`).join(', ')) : '') +
        campoV('Nota', x.nota, '—') +
        campo('Fundamento', `<div class="lista-rel">${x.fundamento.map((f) => `<div class="rel"><span class="id">${enlazar(f.ref)}</span><span>${enlazar(f.cita)}</span></div>`).join('')}</div>`) +
        campo('Siguiente', D.caso.flujo.filter((f) => f[0] === x.id).map((f) => `<a href="#" data-ir="${f[1]}">${esc(f[2] ? f[2] + ' → ' : '')}${esc(idx.casopaso[f[1]].titulo)}</a>`).join('<br>') || NO('Fin del caso.'));
    } else if (tipo === 'restriccion') {
      h += `<h2>${esc(x.titulo)}</h2><div class="sellos"><span class="id"><b>${x.id}</b></span><span class="etq inferido">código del prototipo para la restricción ${x.numero}</span></div>` + campoV('Texto', x.texto);
    }
    return h + origen(x.origen);
  }

  M.ficha = function (cont, id, nav) {
    const o = M.obtener(id);
    if (!o) { cont.innerHTML = `<div class="ficha-in"><div class="vacio">No se encontró «${esc(id)}».</div></div>`; return; }
    const cuerpo = o.tipo === 'decision' ? fichaDecision(o.reg) : o.tipo === 'ruta' ? fichaRuta(o.reg) : o.tipo === 'relacion' ? fichaRelacion(o.reg) : fichaSimple(o.tipo, o.reg);
    const rev = M.revision.de(id) || {};
    const revHTML = `<details class="sec rev"${rev.estado ? ' open' : ''}><summary>Revisión ${rev.estado ? `<span class="punto-rev-html ${rev.estado}"></span> ${esc(M.ETQ_REV[rev.estado])}` : '<span class="muted">sin marcar</span>'}</summary>` +
      `<div class="rev-in" data-rev="${esc(id)}">${['correcto', 'dudoso', 'error'].map((e) => `<label><input type="radio" name="rev-${esc(id)}" value="${e}" ${rev.estado === e ? 'checked' : ''}> ${M.ETQ_REV[e]}</label>`).join('')}` +
      `<textarea rows="2" placeholder="Nota (qué está bien, qué falta, qué corregir)" aria-label="Nota de revisión">${esc(rev.nota || '')}</textarea><div><button type="button" class="btn" data-acc="guardar-rev">Guardar marca</button> <button type="button" class="btn" data-acc="borrar-rev">Quitar</button> <span class="muted" data-msg-rev></span></div></div></details>`;
    const orig = M.FILAS_ORIG[id] || [];
    const origHTML = orig.length ? sec(`Filas originales en el DOCX (${orig.length})`, orig.map((o) => `<div class="fila-orig"><div class="muted">${esc(o.tabla)} · ${esc(o.seccion)}</div><table>${o.encabezado.map((hh, i) => `<tr><th>${esc(hh)}</th><td>${enlazar(o.fila[i] || '')}</td></tr>`).join('')}</table></div>`).join(''), false) : '';
    cont.innerHTML = `<div class="ficha-in"><div class="ficha-nav"><button type="button" class="btn" data-acc="atras" ${nav.puedeAtras ? '' : 'disabled'}>← Atrás</button>` +
      `${o.tipo === 'decision' ? `<button type="button" class="btn" data-mod="${o.reg.modulo}">Ver en ${esc(o.reg.modulo)}</button>` : ''}` +
      '<button type="button" class="btn" data-acc="cerrar" style="margin-left:auto">Cerrar</button></div>' + cuerpo + origHTML + revHTML + '</div>';
  };
})();
