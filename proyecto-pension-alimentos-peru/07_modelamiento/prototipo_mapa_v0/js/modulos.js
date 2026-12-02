/* Vista por módulos: etapas (submódulos) plegables con sus decisiones; modo de carriles por actor. */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, limpio, sellosDecision, decisionesDe, etapasDe, distribucion, ORDEN_NIVEL, NOMBRE_NIVEL, actorDe } = M;
  const plegadas = new Set();
  let modoCarriles = false, escala = 1;

  const METODO = {
    explicito: null,
    seccion_fase2_a_submodulo: 'Etapa asignada por la sección de la Fase 2 en que se registró la decisión (campo «sub»).',
    rango_tabla_T297: 'Etapa asignada por el rango de decisiones de la tabla de R7 (C3 §7).',
    prefijo_id_y_seccion_fase1: 'Agrupación del prototipo por prefijo (CO, TI, FI, OP) y sección de la Fase 1.',
    literal_sin_submodulo_R3x: 'La fuente no asigna submódulo R3.x: se agrupa por el valor literal del campo «sub».',
    idem_resuelto_a_fila_anterior: '«Ídem» en la fuente, resuelto a la fila anterior.',
    'division_de_R4-06':'Decisión creada al dividir R4-06 (CV-287); se ubica en la etapa de R4-06.',
  };
  M.METODO_ETAPA = METODO;

  function tarjeta(d, f) {
    const ok = f.pasa(d);
    const pz = d.matriz_ruta && d.matriz_ruta.plazo && d.matriz_ruta.plazo !== '—' ? `<span class="etq" title="Plazo según la matriz de ruta">plazo: ${esc(d.matriz_ruta.plazo)}</span>` : '';
    const alertas = [];
    if (d.provisional) alertas.push(`<span class="etq warn" title="Nivel provisional">provisional · antes ${esc(d.nivel_anterior)}</span>`);
    if (d.nivel_compuesto) alertas.push('<span class="etq" title="Nivel compuesto: el menor gobierna el extremo señalado">compuesto</span>');
    if ((d.pendientes || []).length) alertas.push(`<span class="etq warn">${d.pendientes.length} pend.</span>`);
    if ((d.hallazgos || []).length) alertas.push(`<span class="etq warn">${d.hallazgos.length} AH</span>`);
    const reservas = (d.refs_filas || []).filter((r) => r.en_fuente && idx.fila[r.id] && idx.fila[r.id].clase_estado !== 'VT').length;
    if (reservas) alertas.push(`<span class="etq warn" title="Filas citadas en la fuente que no son VT plenas">${reservas} fila(s) no VT</span>`);
    const txt = limpio(d.situacion || d.decision);
    return `<button type="button" class="tarjeta nv-${d.nivel_visual}${ok ? '' : ' atenuado'}" data-ir="${esc(d.id)}">` +
      `<span class="cab"><span class="id"><b>${esc(d.id)}</b></span>${sellosDecision(d).map((s) => `<span class="sello ${s.clase}">${s.txt}</span>`).join('')}` +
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
    const lista = document.createElement('nav'); lista.className = 'mod-lista'; lista.setAttribute('aria-label', 'Módulos');
    lista.innerHTML = D.modulos_ruta.map((m) => `<button type="button" data-mod="${m.id}" aria-pressed="${m.id === modId}"><span><span class="id">${m.id}</span> <b>${esc(m.nombre)}</b></span><small>${decisionesDe(m.id).length} entradas</small></button>`).join('');
    lista.addEventListener('click', (e) => { const b = e.target.closest('[data-mod]'); if (b) ctx.irModulo(b.dataset.mod); });
    vista.appendChild(lista);
    const principal = document.createElement('div'); principal.className = 'mod-principal'; vista.appendChild(principal);
    const mod = idx.modruta[modId];
    if (!mod) { principal.innerHTML = '<div class="vacio">Seleccione un módulo.</div>'; return; }
    const ds = decisionesDe(modId), c = distribucion(ds), cx = conexiones(modId, ds);

    const cab = document.createElement('header'); cab.className = 'mod-cab';
    cab.innerHTML =
      `<div class="fila"><span class="id">${esc(mod.id)}</span>${mod.codigo_es_del_prototipo ? '<span class="etq inferido">agrupación del prototipo</span>' : ''}<span>Cierre: ${esc(mod.cierre)}</span><span>Cubre: ${M.enlazar(mod.cubre_v021)}</span></div>` +
      `<h2>${esc(mod.nombre)}</h2>` +
      (mod.nota ? `<div class="fila">${esc(mod.nota)}</div>` : '') +
      `<div class="fila"><span class="distrib">${ORDEN_NIVEL.map((k) => (c[k] ? `<span style="width:${(100 * c[k]) / ds.length}%;background:var(--lv-${{ A_juridica: 'a', A_diseno: 'ad', B: 'b', C: 'c', D: 'd', sin_nivel: 'd' }[k]})"></span>` : '')).join('')}</span>` +
      `<span>${ds.length} entradas: ${ORDEN_NIVEL.filter((k) => c[k]).map((k) => `${NOMBRE_NIVEL[k]} ${c[k]}`).join(' · ')}</span></div>` +
      `<div class="conexiones"><span class="muted">Conexiones documentadas:</span>` +
      Object.entries(cx.fuera).map(([m, s]) => `<button type="button" data-mod="${m}" title="${esc([...s].join(', '))}">${m} · ${s.size} ref.</button>`).join('') +
      cx.rutas.map((r) => `<button type="button" data-ir="${r}">${r}</button>`).join('') +
      cx.deps.map((x) => `<button type="button" data-ir="${x}">${x}</button>`).join('') +
      (Object.keys(cx.fuera).length + cx.rutas.length + cx.deps.length ? '' : '<span class="muted">ninguna referencia explícita a otros módulos</span>') + '</div>' +
      `<div class="fila"><label><input type="checkbox" id="carriles" ${modoCarriles ? 'checked' : ''}> Carriles por actor o perspectiva</label>` +
      '<button type="button" class="btn" data-acc="plegar">Plegar todo</button><button type="button" class="btn" data-acc="desplegar">Desplegar todo</button>' +
      '<button type="button" class="btn" data-acc="menos" aria-label="Reducir">−</button><button type="button" class="btn" data-acc="mas" aria-label="Ampliar">+</button></div>';
    principal.appendChild(cab);
    cab.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mod]'); if (b) return ctx.irModulo(b.dataset.mod);
      const a = e.target.closest('[data-ir]'); if (a) { e.preventDefault(); return ctx.abrir(a.dataset.ir); }
      const acc = e.target.closest('[data-acc]'); if (!acc) return;
      const etapas = etapasDe(modId);
      if (acc.dataset.acc === 'plegar') etapas.forEach((s) => plegadas.add(s.id));
      if (acc.dataset.acc === 'desplegar') etapas.forEach((s) => plegadas.delete(s.id));
      if (acc.dataset.acc === 'mas') escala = Math.min(1.6, escala + 0.1);
      if (acc.dataset.acc === 'menos') escala = Math.max(0.5, escala - 0.1);
      dibujar();
    });
    cab.querySelector('#carriles').addEventListener('change', (e) => { modoCarriles = e.target.checked; dibujar(); });

    const wrap = document.createElement('div'); wrap.className = 'tablero-wrap'; principal.appendChild(wrap);
    function dibujar() {
      const etapas = etapasDe(modId);
      if (!modoCarriles) {
        wrap.innerHTML = `<div class="tablero" style="transform:scale(${escala})">` + etapas.map((s) => {
          const dd = ds.filter((d) => d.etapa === s.id);
          const met = dd.length && METODO[dd[0].etapa_metodo];
          return `<section class="etapa${plegadas.has(s.id) ? ' plegada' : ''}" aria-label="${esc(s.id)}">` +
            `<button type="button" class="etapa-cab" data-etapa="${esc(s.id)}" aria-expanded="${!plegadas.has(s.id)}"><span><span class="id">${esc(s.id.replace(/^R3\.C:/, 'R3 · '))}</span> <b>${esc(s.nombre)}</b></span><span class="muted">${dd.length}</span></button>` +
            `<div class="etapa-desc">${esc(s.contenido || '')}${s.sin_submodulo ? '<div class="metodo">Sin submódulo R3.x en la fuente.</div>' : ''}${met ? `<div class="metodo">${esc(met)}</div>` : ''}` +
            `<div><a href="#" data-ir="${esc(s.id)}">Ficha de la etapa</a></div></div>` +
            `<div class="tarjetas">${dd.length ? dd.map((d) => tarjeta(d, filtro)).join('') : '<span class="nodoc">Sin decisiones asignadas en la fuente.</span>'}</div></section>`;
        }).join('') + '</div>';
      } else {
        const actores = [...new Set(ds.map(actorDe))].sort((a, b) => a.localeCompare(b, 'es'));
        const visibles = etapas.filter((s) => !plegadas.has(s.id));
        let h = `<div class="carriles" style="grid-template-columns:150px repeat(${visibles.length}, 240px);transform:scale(${escala})"><div class="carril-cab">Actor / perspectiva</div>`;
        visibles.forEach((s) => { h += `<div class="celda-cab"><span class="id">${esc(s.id.replace(/^R3\.C:/, 'R3 · '))}</span> ${esc(s.nombre)}</div>`; });
        actores.forEach((a) => {
          h += `<div class="carril-cab">${esc(a)}</div>`;
          visibles.forEach((s) => { h += `<div class="celda">${ds.filter((d) => d.etapa === s.id && actorDe(d) === a).map((d) => tarjeta(d, filtro)).join('')}</div>`; });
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
