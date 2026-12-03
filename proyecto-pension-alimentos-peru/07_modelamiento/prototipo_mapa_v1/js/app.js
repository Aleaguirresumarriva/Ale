/* Orquestación: rutas por #hash, búsqueda, filtros, índice, ficha e historial de navegación. */
(function () {
  'use strict';
  const M = window.MAPA; if (!M) return;
  const { D, idx, esc, limpio, sellosDecision, ORDEN_NIVEL, NOMBRE_NIVEL, ACTORES, actorDe } = M;
  const $ = (s) => document.querySelector(s);
  const lienzo = $('#lienzo'), panel = $('#ficha'), cuerpo = $('#cuerpo');
  const estado = { vista: 'recorrido', sel: null, hist: [], filtros: { modulo: '', actor: '', perspectiva: '', niveles: new Set(ORDEN_NIVEL) } };

  /* ---------- filtros ---------- */
  const filtro = {
    pasa(d) {
      const f = estado.filtros;
      if (f.modulo && d.modulo !== f.modulo) return false;
      if (f.actor && actorDe(d) !== f.actor) return false;
      if (f.perspectiva && !(d.perspectivas || []).includes(f.perspectiva)) return false;
      return f.niveles.has(d.nivel_visual);
    },
  };
  function montarFiltros() {
    const sm = $('#f-modulo'), sa = $('#f-actor'), gn = $('#f-niveles'), sp = $('#f-perspectiva');
    sp.innerHTML = '<option value="">Todas</option>' + [...new Set(D.decisiones.flatMap((d) => d.perspectivas || []))].sort().map((a) => `<option>${esc(a)}</option>`).join('');
    sp.onchange = () => { estado.filtros.perspectiva = sp.value; render(); };
    sm.innerHTML = '<option value="">Todos</option>' + D.modulos_ruta.map((m) => `<option value="${m.id}">${m.id} · ${esc(m.nombre)}</option>`).join('');
    sa.innerHTML = '<option value="">Todos</option>' + ACTORES.map((a) => `<option>${esc(a)}</option>`).join('');
    gn.innerHTML = ORDEN_NIVEL.map((k) => `<label><input type="checkbox" id="f-nv-${k}" value="${k}" checked> <span class="sello ${k}">${M.ETQ_NIVEL[k]}</span></label>`).join('');
    sm.onchange = () => { estado.filtros.modulo = sm.value; render(); };
    sa.onchange = () => { estado.filtros.actor = sa.value; render(); };
    gn.onchange = (e) => { const k = e.target.value; e.target.checked ? estado.filtros.niveles.add(k) : estado.filtros.niveles.delete(k); render(); };
    $('#f-limpiar').onclick = () => {
      estado.filtros = { modulo: '', actor: '', perspectiva: '', niveles: new Set(ORDEN_NIVEL) };
      sm.value = ''; sa.value = ''; sp.value = ''; gn.querySelectorAll('input').forEach((i) => { i.checked = true; }); render();
    };
  }

  /* ---------- leyenda ---------- */
  function montarLeyenda() {
    const l = $('#leyenda');
    let plegada = false; try { plegada = localStorage.getItem('mapa-leyenda-plegada') === '1'; } catch (e) {}
    l.classList.toggle('plegada', plegada);
    l.innerHTML = '<button type="button" class="btn ley-toggle" aria-expanded="' + !plegada + '">Leyenda</button>' + D.leyenda.niveles.map((n) => `<span class="item" title="${esc(n.texto)}"><span class="sello ${n.clave}">${M.ETQ_NIVEL[n.clave]}</span>${esc(n.etiqueta)}</span>`).join('') +
      '<span class="sep"></span>' +
      '<span class="item"><svg width="34" height="8" aria-hidden="true"><line x1="0" y1="4" x2="34" y2="4" style="stroke:var(--edge-vt);stroke-width:2"/></svg>VT o coherente</span>' +
      '<span class="item"><svg width="34" height="8" aria-hidden="true"><line x1="0" y1="4" x2="34" y2="4" style="stroke:var(--edge-cc);stroke-width:2;stroke-dasharray:7 4"/></svg>CC, abierta o en tensión</span>' +
      '<span class="item"><svg width="34" height="8" aria-hidden="true"><line x1="0" y1="4" x2="34" y2="4" style="stroke:var(--edge-pend);stroke-width:2;stroke-dasharray:2 4"/></svg>PEND, VE o EXT</span>' +
      '<span class="item"><svg width="34" height="8" aria-hidden="true"><line x1="0" y1="4" x2="34" y2="4" style="stroke:var(--edge-nc);stroke-width:2;stroke-dasharray:3 3"/></svg>NC o sin cambio registrado</span>' +
      '<span class="sep"></span><span class="item"><span class="etq warn">alerta</span>reserva, pendiente o provisional</span>' +
      '<span class="item"><span class="etq inferido">derivado</span>vínculo o código del prototipo</span>' +
      '<span class="item"><span class="banda-propuesta mini">propuesta</span>pendiente de aprobación</span>' +
      `<span class="sep"></span><span class="item muted">Corte ${esc(D.meta.corte_normativo)} · ${esc(D.meta.version_fuente)}</span>`;
    l.querySelector('.ley-toggle').onclick = (e) => { const p = l.classList.toggle('plegada'); e.currentTarget.setAttribute('aria-expanded', String(!p)); try { localStorage.setItem('mapa-leyenda-plegada', p ? '1' : '0'); } catch (er) {} };
  }

  /* ---------- búsqueda ---------- */
  const corpus = [];
  D.decisiones.forEach((d) => corpus.push({ id: d.id, tipo: 'Decisión', t: limpio(d.situacion || d.decision), x: [d.id, d.situacion, d.decision, d.fuente, d.actor].join(' ') }));
  D.rutas.forEach((r) => corpus.push({ id: r.id, tipo: 'Ruta', t: r.nombre, x: [r.id, r.nombre, r.clase, r.presupuestos].join(' ') }));
  D.modulos_estructurales.forEach((m) => corpus.push({ id: m.id, tipo: 'Módulo', t: m.nombre, x: [m.id, m.nombre, m.bloque, m.submodulos_v02.join(' ')].join(' ') }));
  D.modulos_ruta.forEach((m) => corpus.push({ id: m.id, tipo: 'Módulo de ruta', t: m.nombre, x: [m.id, m.nombre].join(' ') }));
  D.submodulos.forEach((s) => corpus.push({ id: s.id, tipo: 'Etapa', t: s.nombre, x: [s.id, s.nombre, s.contenido].join(' ') }));
  D.matriz.forEach((f) => corpus.push({ id: f.id, tipo: 'Disposición', t: f.disposicion + ' · ' + f.texto, x: [f.id, f.disposicion, f.texto].join(' ') }));
  D.pendientes.forEach((p) => corpus.push({ id: p.id, tipo: 'Pendiente', t: p.pendiente, x: [p.id, p.pendiente, p.afecta].join(' ') }));
  D.hallazgos.forEach((h) => corpus.push({ id: h.id, tipo: 'Hallazgo', t: h.elemento + ': ' + h.descripcion, x: [h.id, h.elemento, h.descripcion].join(' ') }));
  D.dependencias.forEach((x) => corpus.push({ id: x.id, tipo: 'Dependencia', t: x.que_conecta, x: [x.id, x.origen_dominio, x.destino_dominio, x.que_conecta, x.fundamento].join(' ') }));
  D.relaciones.forEach((r) => corpus.push({ id: r.id, tipo: 'Relación', t: r.origen_texto + ' → ' + r.destino_texto, x: [r.id, r.relacion_t319, r.tipo].join(' ') }));
  D.restricciones.forEach((r) => corpus.push({ id: r.id, tipo: 'Restricción', t: r.titulo, x: [r.id, r.titulo, r.texto].join(' ') }));
  D.decisiones_usuaria.forEach((r) => corpus.push({ id: r.id, tipo: 'Decisión de la usuaria', t: r.resolucion || r.pregunta || r.contenido, x: [r.id, r.pregunta, r.resolucion, r.contenido].join(' ') }));
  D.cambios.forEach((r) => corpus.push({ id: r.id, tipo: 'Cambio', t: Object.values(r.campos).join(' · '), x: [r.id, Object.values(r.campos).join(' ')].join(' ') }));
  D.diagnostico.forEach((r) => corpus.push({ id: r.id, tipo: 'Diagnóstico', t: Object.values(r.apariciones[0].campos)[0], x: [r.id, JSON.stringify(r.apariciones)].join(' ') }));
  D.bloqueantes.forEach((r) => corpus.push({ id: r.id, tipo: 'Pregunta bloqueante', t: r.que_faltaba, x: [r.id, r.estado_fase0, r.que_faltaba, r.avance].join(' ') }));
  D.criterios.forEach((r) => corpus.push({ id: r.id, tipo: 'Criterio de cierre', t: r.criterio, x: [r.id, r.criterio].join(' ') }));
  D.reglas_unificadas.forEach((r) => corpus.push({ id: r.id, tipo: 'Regla unificada', t: r.regla, x: [r.id, r.regla].join(' ') }));
  D.arboles.forEach((r) => corpus.push({ id: r.id, tipo: 'Árbol', t: r.titulo, x: [r.id, r.titulo].join(' ') }));
  D.documentos.forEach((r) => corpus.push({ id: r.id, tipo: 'Documento', t: r.nombre, x: [r.id, r.nombre, r.tipo].join(' ') }));
  D.titulos.forEach((r) => corpus.push({ id: r.id, tipo: 'Título', t: r.nombre, x: [r.id, r.nombre].join(' ') }));
  D.plazos.forEach((r) => corpus.push({ id: r.id, tipo: 'Plazo', t: r.literal + ' · ' + limpio(r.acto), x: [r.id, r.literal, r.acto, r.base].join(' ') }));
  D.caso.pasos.forEach((r) => corpus.push({ id: r.id, tipo: 'Caso', t: r.titulo, x: [r.id, r.titulo, r.nota || ''].join(' ') }));
  D.recorrido.nodos.forEach((r) => corpus.push({ id: r.id, tipo: 'Recorrido', t: r.titulo, x: [r.id, r.titulo, r.texto].join(' ') }));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  corpus.forEach((c) => { c.n = norm(c.x); c.ni = norm(c.id); });

  function montarBusqueda() {
    const inp = $('#buscar'), res = $('#resultados');
    let act = 0, lista = [];
    const pintar = () => {
      res.innerHTML = lista.map((c, i) => `<button type="button" data-ir="${esc(c.id)}" class="${i === act ? 'activo' : ''}"><span class="id"><b>${esc(c.id)}</b></span><span>${esc(c.tipo)}</span><small>${esc(c.t)}</small></button>`).join('') ||
        '<div class="vacio" style="padding:12px">Sin resultados.</div>';
      res.hidden = false;
    };
    inp.addEventListener('input', () => {
      const q = norm(inp.value.trim()); act = 0;
      if (q.length < 2) { res.hidden = true; return; }
      const exactos = corpus.filter((c) => c.ni === q), pref = corpus.filter((c) => c.ni.startsWith(q) && c.ni !== q);
      const palabras = q.split(/\s+/);
      const resto = corpus.filter((c) => !c.ni.startsWith(q) && palabras.every((p) => c.n.includes(p)));
      lista = [...exactos, ...pref, ...resto].slice(0, 40); pintar();
    });
    inp.addEventListener('keydown', (e) => {
      if (res.hidden) return;
      if (e.key === 'ArrowDown') { act = Math.min(lista.length - 1, act + 1); pintar(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { act = Math.max(0, act - 1); pintar(); e.preventDefault(); }
      if (e.key === 'Enter' && lista[act]) { abrir(lista[act].id); res.hidden = true; }
      if (e.key === 'Escape') res.hidden = true;
    });
    res.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) { abrir(b.dataset.ir); res.hidden = true; } });
    document.addEventListener('click', (e) => { if (!e.target.closest('.busqueda')) res.hidden = true; });
  }

  /* ---------- índice de decisiones ---------- */
  function indice(cont) {
    const ds = D.decisiones.filter(filtro.pasa);
    cont.innerHTML = `<div class="indice"><p class="muted" style="margin:0 0 8px">${ds.length} de ${D.decisiones.length} entradas con los filtros actuales. Pulse una fila para abrir su ficha.</p>` +
      '<div style="overflow-x:auto"><table><thead><tr><th>ID</th><th>Nivel</th><th>Módulo · etapa</th><th>Actor o perspectiva</th><th>Situación o consulta</th><th>Decisión o respuesta</th><th>Fuente</th><th>Alertas</th></tr></thead><tbody>' +
      ds.map((d) => `<tr data-ir="${esc(d.id)}"><td class="id">${esc(d.id)}</td><td>${sellosDecision(d).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join(' ')}<div class="muted" style="font-size:11px">${esc(d.nivel_actual)}</div></td>` +
        `<td>${esc(d.modulo)} · ${esc((d.etapa || '').replace(/^R3\.C:/, 'R3 · '))}</td><td>${esc(actorDe(d))}</td><td>${esc(limpio(d.situacion))}</td><td>${esc(limpio(d.decision))}</td><td>${esc(d.fuente)}</td>` +
        `<td>${d.provisional ? '<span class="etq warn">provisional</span> ' : ''}${(d.pendientes || []).length ? `<span class="etq warn">${d.pendientes.length} pend.</span> ` : ''}${(d.hallazgos || []).length ? `<span class="etq warn">${d.hallazgos.length} AH</span>` : ''}</td></tr>`).join('') +
      '</tbody></table></div></div>';
    cont.querySelector('tbody').addEventListener('click', (e) => { const tr = e.target.closest('[data-ir]'); if (tr) abrir(tr.dataset.ir); });
  }

  /* ---------- navegación ---------- */
  const ctx = {
    abrir: (id) => abrir(id),
    irModulo: (m) => ir('modulo-' + m),
    ir: (v) => ir(v),
    marcarSeleccion: () => {},
    seleccion: () => estado.sel,
  };
  function abrir(id, sinHist) {
    if (!M.obtener(id)) return;
    if (!sinHist && estado.sel && estado.sel !== id) estado.hist.push(estado.sel);
    estado.sel = id;
    cuerpo.classList.add('con-ficha'); panel.hidden = false;
    M.ficha(panel, id, { puedeAtras: estado.hist.length > 0 });
    panel.scrollTop = 0;
    ctx.marcarSeleccion(id);
  }
  function cerrarFicha() { estado.sel = null; estado.hist = []; cuerpo.classList.remove('con-ficha'); panel.hidden = true; ctx.marcarSeleccion(null); }
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ir]'); if (a) { e.preventDefault(); return abrir(a.dataset.ir); }
    const m = e.target.closest('[data-mod]'); if (m) return ir('modulo-' + m.dataset.mod);
    const vi = e.target.closest('[data-vista-ir]'); if (vi) return ir(vi.dataset.vistaIr);
    const acc = e.target.closest('[data-acc]'); if (!acc) return;
    if (acc.dataset.acc === 'guardar-rev' || acc.dataset.acc === 'borrar-rev') {
      const box = acc.closest('[data-rev]'), id = box.dataset.rev;
      const est = (box.querySelector('input:checked') || {}).value || '';
      if (acc.dataset.acc === 'borrar-rev') M.revision.poner(id, '', ''); else M.revision.poner(id, est, box.querySelector('textarea').value.trim());
      M.ficha(panel, id, { puedeAtras: estado.hist.length > 0 }); panel.querySelector('details.rev').open = true;
      const msg = panel.querySelector('[data-msg-rev]'); if (msg) msg.textContent = acc.dataset.acc === 'borrar-rev' ? 'Marca quitada.' : 'Marca guardada en este navegador.';
      return;
    }
    if (acc.dataset.acc === 'cerrar') cerrarFicha();
    if (acc.dataset.acc === 'atras' && estado.hist.length) abrir(estado.hist.pop(), true);
  });
  lienzo.addEventListener('click', (e) => { const a = e.target.closest('a[data-ir]'); if (a) { e.preventDefault(); abrir(a.dataset.ir); } });

  function ir(v) { if (location.hash !== '#' + v) location.hash = v; else render(); }
  function render() {
    const v = estado.vista;
    document.querySelectorAll('.vistas [data-vista]').forEach((b) => b.setAttribute('aria-pressed', String(v.startsWith(b.dataset.vista))));
    $('#filtros').hidden = !(v.startsWith('modulo') || v === 'indice');
    ctx.marcarSeleccion = () => {};
    if (v === 'recorrido') M.recorrido(lienzo, ctx);
    else if (v === 'caso') M.caso(lienzo, ctx);
    else if (v.startsWith('arboles')) M.arboles(lienzo, ctx, v.slice(8));
    else if (v === 'plazos') M.vistaPlazos(lienzo, ctx);
    else if (v === 'documentos') M.vistaDocumentos(lienzo, ctx);
    else if (v.startsWith('registros')) M.registros(lienzo, ctx, v.slice(10));
    else if (v.startsWith('panorama')) M.panorama(lienzo, ctx, v.split('-')[1] || 'rutas');
    else if (v.startsWith('modulo')) M.modulos(lienzo, ctx, v.slice(7) || estado.filtros.modulo || 'R1', filtro);
    else if (v === 'indice') indice(lienzo);
    if (estado.sel) ctx.marcarSeleccion(estado.sel);
  }
  function desdeHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('nodo-')) { const id = h.slice(5).replace(/^(R4-06)-1$/, '$1.1'); const o = M.obtener(id); if (o) { if (o.tipo === 'decision') estado.vista = 'modulo-' + o.reg.modulo; if (o.tipo === 'casopaso') estado.vista = 'caso'; if (o.tipo === 'recnodo' || o.tipo === 'recarista') estado.vista = 'recorrido'; render(); abrir(id); return; } }
    estado.vista = /^(recorrido|caso|panorama(-\w+)?|modulo-[\w]+|indice|plazos|documentos|arboles(-[\w-]+)?|registros(-\w+)?)$/.test(h) ? h : 'recorrido';
    render();
  }
  document.querySelectorAll('.vistas [data-vista]').forEach((b) => { b.onclick = () => ir(b.dataset.vista === 'modulo' ? 'modulo-' + (estado.filtros.modulo || 'R1') : b.dataset.vista === 'panorama' ? 'panorama-rutas' : b.dataset.vista === 'arboles' ? 'arboles-ARB-R4' : b.dataset.vista === 'registros' ? 'registros-D' : b.dataset.vista); });
  $('#inicio').onclick = () => { cerrarFicha(); ir('recorrido'); };
  window.addEventListener('hashchange', desdeHash);
  montarFiltros(); montarLeyenda(); montarBusqueda(); desdeHash();
})();
