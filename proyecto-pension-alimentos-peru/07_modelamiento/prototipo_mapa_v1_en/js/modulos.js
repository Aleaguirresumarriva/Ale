/* Vista por módulos: etapas (submódulos) plegables con sus decisiones; modo de carriles por actor. */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, limpio, sellosDecision, decisionesDe, etapasDe, distribucion, ORDEN_NIVEL, NOMBRE_NIVEL, actorDe } = M;
  const plegadas = new Set();
  let modoCarriles = '', escala = 1, numerar = false, soloPlazos = false;

  const METODO = {
    explicito: null,
    seccion_fase2_a_submodulo: 'Stage assigned by the Phase 2 section where the decision was recorded (field «sub»).',
    rango_tabla_T297: 'Stage assigned by the decision range in the R7 table (C3 §7).',
    prefijo_id_y_seccion_fase1: 'Prototype grouping by prefix (CO, TI, FI, OP) and Phase 1 section.',
    literal_sin_submodulo_R3x: 'The source assigns no R3.x submodule: grouped by the literal value of field «sub».',
    idem_resuelto_a_fila_anterior: '«Ídem» in the source, resolved to the previous row.',
    'division_de_R4-06':'Decision created by splitting R4-06 (CV-287); placed in R4-06’s stage.',
  };
  M.METODO_ETAPA = METODO;

  function tarjeta(d, f) {
    const ok = f.pasa(d) && (!soloPlazos || (d.plazos || []).length > 0);
    const pzs = M.plazosDe(d);
    const propios = pzs.filter((x) => x.metodo !== 'via_fila_citada');
    const pz = propios.length ? M.plazoChip(propios[0].reg, propios.length > 1 ? `<span class="etq plazo">+${propios.length - 1}</span>` : '') :
      (pzs.length ? `<span class="etq plazo inferido" title="Deadlines in the matrix rows the decision cites">⏱ ${pzs.length} in cited rows</span>` : '');
    const alertas = [];
    if (d.provisional) alertas.push(`<span class="etq warn" title="Provisional level">provisional · formerly ${esc(d.nivel_anterior)}</span>`);
    if (d.nivel_compuesto) alertas.push('<span class="etq" title="Compound level: the lower one governs the indicated part">compound</span>');
    if ((d.pendientes || []).length) alertas.push(`<span class="etq warn">${d.pendientes.length} pend.</span>`);
    if ((d.hallazgos || []).length) alertas.push(`<span class="etq warn">${d.hallazgos.length} AH</span>`);
    const reservas = (d.refs_filas || []).filter((r) => r.en_fuente && idx.fila[r.id] && idx.fila[r.id].clase_estado !== 'VT').length;
    if (reservas) alertas.push(`<span class="etq warn" title="Rows cited in the source that are not full VT">${reservas} non-VT row(s)</span>`);
    const txt = limpio(d.situacion || d.decision);
    const rev = M.revision.de(d.id);
    const num = numerar && d.orden_matriz ? `<span class="orden" title="Posición en la matriz de ruta ${esc(d.orden_matriz.tabla)}; not an approved sequence">${d.orden_matriz.n}</span>` : '';
    if ((d.filas_inferidas || []).length) alertas.push(`<span class="etq inferido" title="Candidate rows inferred by statute and article">${d.filas_inferidas.length} inferred row(s)</span>`);
    return `<button type="button" class="tarjeta nv-${d.nivel_visual}${ok ? '' : ' atenuado'}" data-ir="${esc(d.id)}">` +
      `<span class="cab">${num}<span class="id"><b>${esc(d.id)}</b></span>${rev ? `<span class="punto-rev-html ${rev.estado}" title="Review: ${esc(M.ETQ_REV[rev.estado] || '')}"></span>` : ''}${sellosDecision(d).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join('')}` +
      `<span class="muted" style="font-size:11px;margin-left:auto">${esc(actorDe(d))}</span></span>` +
      `<span class="txt">${esc(txt)}</span>` +
      (pz || alertas.length ? `<span class="pie">${pz}${alertas.join('')}</span>` : '') + '</button>';
  }

  function conexiones(mod, ds) {
    const fuera = {}, rutas = new Set(), deps = new Set();
    ds.forEach((d) => {
      (d.refs_decisiones || []).forEach((r) => { const o = idx.decision[r.id]; if (o && o.modulo !== mod) (fuera[o.modulo] = fuera[o.modulo] || new Set()).add(d.id + '→' + r.id); });
      (d.refs_rutas || []).forEach((r) => rutas.add(r));
      (d.dependencias || []).forEach((x) => deps.add(x));
    });
    // Referencias entrantes desde otros módulos
    D.decisiones.forEach((o) => { if (o.modulo === mod) return; (o.refs_decisiones || []).forEach((r) => { const t = idx.decision[r.id]; if (t && t.modulo === mod) (fuera[o.modulo] = fuera[o.modulo] || new Set()).add(o.id + '→' + r.id); }); });
    return { fuera, rutas: [...rutas], deps: [...deps] };
  }

  M.modulos = function (cont, ctx, modId, filtro) {
    cont.innerHTML = '';
    const vista = document.createElement('div'); vista.className = 'mod-vista'; cont.appendChild(vista);
    const lista = document.createElement('nav'); lista.className = 'mod-lista'; lista.setAttribute('aria-label', 'Modules');
    lista.innerHTML = D.modulos_ruta.map((m) => `<button type="button" data-mod="${m.id}" aria-pressed="${m.id === modId}"><span><span class="id">${m.id}</span> <b>${esc(m.nombre)}</b></span><small>${decisionesDe(m.id).length} entradas</small></button>`).join('');
    lista.addEventListener('click', (e) => { const b = e.target.closest('[data-mod]'); if (b) ctx.irModulo(b.dataset.mod); });
    vista.appendChild(lista);
    const principal = document.createElement('div'); principal.className = 'mod-principal'; vista.appendChild(principal);
    const mod = idx.modruta[modId];
    if (!mod) { principal.innerHTML = '<div class="vacio">Select a module.</div>'; return; }
    const ds = decisionesDe(modId), c = distribucion(ds), cx = conexiones(modId, ds);

    const cab = document.createElement('header'); cab.className = 'mod-cab';
    cab.innerHTML =
      `<div class="fila"><span class="id">${esc(mod.id)}</span>${mod.codigo_es_del_prototipo ? '<span class="etq inferido">prototype grouping</span>' : ''}<span>Closed: ${esc(mod.cierre)}</span><span>Covers: ${M.enlazar(mod.cubre_v021)}</span></div>` +
      `<h2>${esc(mod.nombre)}</h2>` +
      (mod.nota ? `<div class="fila">${esc(mod.nota)}</div>` : '') +
      `<div class="fila"><span class="distrib">${ORDEN_NIVEL.map((k) => (c[k] ? `<span style="width:${(100 * c[k]) / ds.length}%;background:var(--lv-${{ A_juridica: 'a', A_diseno: 'ad', B: 'b', C: 'c', D: 'd', sin_nivel: 'd' }[k]})"></span>` : '')).join('')}</span>` +
      `<span>${ds.length} entries: ${ORDEN_NIVEL.filter((k) => c[k]).map((k) => `${NOMBRE_NIVEL[k]} ${c[k]}`).join(' · ')}</span></div>` +
      `<div class="conexiones"><span class="muted">Documented connections:</span>` +
      Object.entries(cx.fuera).map(([m, s]) => `<button type="button" data-mod="${m}" title="${esc([...s].join(', '))}">${m} · ${s.size} ref.</button>`).join('') +
      cx.rutas.map((r) => `<button type="button" data-ir="${r}">${r}</button>`).join('') +
      cx.deps.map((x) => `<button type="button" data-ir="${x}">${x}</button>`).join('') +
      (Object.keys(cx.fuera).length + cx.rutas.length + cx.deps.length ? '' : '<span class="muted">no explicit reference to other modules</span>') + '</div>' +
      `<div class="fila"><label>Lanes <select id="carriles"><option value="">No lanes (columns by stage)</option><option value="literal">Literal actor from the source</option><option value="procesal">Procedural actor (proposal)</option><option value="perspectiva">Perspective (proposal)</option></select></label>` +
      `<label title="Only R1 to R3 have a route matrix"><input type="checkbox" id="numerar" ${numerar ? 'checked' : ''}> Number by route matrix</label>` +
      `<label><input type="checkbox" id="soloPlazos" ${soloPlazos ? 'checked' : ''}> Highlight decisions with a deadline</label>` +
      `<button type="button" class="btn" data-acc="plazos">⏱ Deadlines of ${esc(mod.id)}</button>` +
      '<button type="button" class="btn" data-acc="plegar">Collapse all</button><button type="button" class="btn" data-acc="desplegar">Expand all</button>' +
      '<button type="button" class="btn" data-acc="menos" aria-label="Zoom out">−</button><button type="button" class="btn" data-acc="mas" aria-label="Zoom in">+</button></div>';
    principal.appendChild(cab);
    cab.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mod]'); if (b) return ctx.irModulo(b.dataset.mod);
      const a = e.target.closest('[data-ir]'); if (a) { e.preventDefault(); return ctx.abrir(a.dataset.ir); }
      const acc = e.target.closest('[data-acc]'); if (!acc) return;
      if (acc.dataset.acc === 'plazos') { M.filtrarPlazosPorModulo(modId); return ctx.ir('plazos'); }
      const etapas = etapasDe(modId);
      if (acc.dataset.acc === 'plegar') etapas.forEach((s) => plegadas.add(s.id));
      if (acc.dataset.acc === 'desplegar') etapas.forEach((s) => plegadas.delete(s.id));
      if (acc.dataset.acc === 'mas') escala = Math.min(1.6, escala + 0.1);
      if (acc.dataset.acc === 'menos') escala = Math.max(0.5, escala - 0.1);
      dibujar();
    });
    const selC = cab.querySelector('#carriles'); selC.value = modoCarriles;
    selC.addEventListener('change', (e) => { modoCarriles = e.target.value; dibujar(); });
    cab.querySelector('#numerar').addEventListener('change', (e) => { numerar = e.target.checked; dibujar(); });
    cab.querySelector('#soloPlazos').addEventListener('change', (e) => { soloPlazos = e.target.checked; dibujar(); });

    const wrap = document.createElement('div'); wrap.className = 'tablero-wrap'; principal.appendChild(wrap);
    function dibujar() {
      const etapas = etapasDe(modId);
      if (!modoCarriles) {
        wrap.innerHTML = `<div class="tablero" style="transform:scale(${escala})">` + etapas.map((s) => {
          let dd = ds.filter((d) => d.etapa === s.id);
          if (numerar) dd = dd.slice().sort((a, b) => ((a.orden_matriz && a.orden_matriz.n) || 999) - ((b.orden_matriz && b.orden_matriz.n) || 999));
          const cands = D.rutas_etapas.filter((x) => x.etapa === s.id);
          const met = dd.length && METODO[dd[0].etapa_metodo];
          return `<section class="etapa${plegadas.has(s.id) ? ' plegada' : ''}" aria-label="${esc(s.id)}">` +
            `<button type="button" class="etapa-cab" data-etapa="${esc(s.id)}" aria-expanded="${!plegadas.has(s.id)}"><span><span class="id">${esc(s.id.replace(/^R3\.C:/, 'R3 · '))}</span> <b>${esc(s.nombre)}</b></span><span class="muted">${dd.length}</span></button>` +
            `<div class="etapa-desc">${esc(s.contenido || '')}${s.sin_submodulo ? '<div class="metodo">No R3.x submodule in the source.</div>' : ''}${met ? `<div class="metodo">${esc(met)}</div>` : ''}` +
            (() => { const pe = M.plazosEtapa(s.id), np = dd.filter((d) => (d.plazos || []).some((x) => x.metodo !== 'via_fila_citada')).length;
              const ese = M.esEtapa(s.id), nE = new Set(ese.filter((e) => e.rol.startsWith('entrada')).map((e) => e.doc)).size, nS = new Set(ese.filter((e) => e.rol === 'salida').map((e) => e.doc)).size;
              return ((nE || nS) ? `<div class="es-resumen"><a href="#" data-ir="${esc(s.id)}">Inputs ${nE} · Outputs ${nS}</a></div>` : '') + (pe.length ? `<div class="plazos-etapa"><b>Stage deadlines</b> (${esc(pe[0].origen.tabla)}): ${pe.map((p) => `<a href="#" data-ir="${p.id}">${M.plazoChip(p)}</a>`).join(' ')}</div>` : '') +
                (np ? `<div class="muted" style="font-size:11.5px">⏱ ${np} decision(s) with their own deadline</div>` : ''); })() +
            (cands.length ? `<div class="cands">Candidate routes <span class="etq inferido">proposal</span> ${cands.map((x) => `<a href="#" data-ir="${x.id}" class="id" title="${x.n_evidencias} evidencia(s)">${esc(x.ruta)}</a>`).join(' ')}</div>` : '') +
            `<div><a href="#" data-ir="${esc(s.id)}">Stage card</a></div></div>` +
            `<div class="tarjetas">${dd.length ? dd.map((d) => tarjeta(d, filtro)).join('') : '<span class="nodoc">No decisions assigned in the source.</span>'}</div></section>`;
        }).join('') + '</div>';
      } else {
        const SIN = '(not assigned in the proposal)';
        const carrilesDe = (d) => {
          if (modoCarriles === 'procesal') return d.actores_procesales && d.actores_procesales.length ? d.actores_procesales : [SIN];
          if (modoCarriles === 'perspectiva') return d.perspectivas && d.perspectivas.length ? d.perspectivas : [SIN];
          return [actorDe(d)];
        };
        const actores = [...new Set(ds.flatMap(carrilesDe))].sort((a, b) => (a === SIN) - (b === SIN) || a.localeCompare(b, 'es'));
        const visibles = etapas.filter((s) => !plegadas.has(s.id));
        const titulo = { literal: 'Literal actor', procesal: 'Procedural actor (proposal)', perspectiva: 'Perspective (proposal)' }[modoCarriles];
        let h = (modoCarriles !== 'literal' ? '<div class="banda-propuesta" style="margin:12px 16px 0"><b>Proposal pending approval.</b> Lanes per the equivalence table in 07_modelamiento/curaduria/actores_equivalencias.csv. A decision with several actors appears in each lane.</div>' : '') +
          `<div class="carriles" style="grid-template-columns:150px repeat(${visibles.length}, 240px);transform:scale(${escala})"><div class="carril-cab">${titulo}</div>`;
        visibles.forEach((s) => { h += `<div class="celda-cab"><span class="id">${esc(s.id.replace(/^R3\.C:/, 'R3 · '))}</span> ${esc(s.nombre)}</div>`; });
        actores.forEach((a) => {
          h += `<div class="carril-cab">${esc(a)}</div>`;
          visibles.forEach((s) => { h += `<div class="celda">${ds.filter((d) => d.etapa === s.id && carrilesDe(d).includes(a)).map((d) => tarjeta(d, filtro)).join('')}</div>`; });
        });
        wrap.innerHTML = h + '</div>';
      }
      ctx.marcarSeleccion(ctx.seleccion());
    }
    wrap.addEventListener('click', (e) => {
      const et = e.target.closest('[data-etapa]');
      if (et) { const id = et.dataset.etapa; plegadas.has(id) ? plegadas.delete(id) : plegadas.add(id); return dibujar(); }
      const a = e.target.closest('[data-ir]'); if (a) { e.preventDefault(); ctx.abrir(a.dataset.ir); }
    });
    ctx.marcarSeleccion = (id) => {
      const sel = idx.decision[id];
      const rel = new Set(sel ? [...(sel.refs_decisiones || []).map((r) => r.id)] : []);
      if (sel) D.decisiones.forEach((o) => { if ((o.refs_decisiones || []).some((r) => r.id === id)) rel.add(o.id); });
      wrap.querySelectorAll('.tarjeta').forEach((t) => {
        t.classList.toggle('sel', t.dataset.ir === id);
        t.classList.toggle('relacionada', rel.has(t.dataset.ir));
      });
    };
    dibujar();
  };
})();
