/* v1: vista de recorrido del caso (propuesta curada), árboles de decisión documentados y registros. */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, enlazar, limpio } = M;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  function lineas(t, n, max) {
    const out = []; let cur = '';
    String(t).split(/\s+/).forEach((w) => { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; });
    if (cur.trim()) out.push(cur.trim());
    if (out.length > max) { out.length = max; out[max - 1] = out[max - 1].replace(/.{0,2}$/, '…'); }
    return out;
  }
  const banda = (txt) => `<div class="banda-propuesta" role="note"><b>Propuesta pendiente de aprobación.</b> ${txt}</div>`;

  /* ---------- motor de diagramas de flujo (compartido por Recorrido y Caso) ---------- */
  const TAM = { proceso: [170, 64], subproceso: [176, 68], decision: [156, 92], terminador: [160, 50], evento: [164, 58], nota: [170, 70], alternativa: [150, 58] };
  /** Dibuja un nodo de flujo con la forma estándar de su tipo. */
  function nodoFlujo(g, n, x, y, ctx, opciones) {
    const [w, h] = TAM[n.tipo] || TAM.proceso;
    const clases = ['nodo', 'fl-' + n.tipo]; if (n.fuera_poc) clases.push('fuera-poc'); if (n.revision_humana) clases.push('humano');
    const ng = el('g', { class: clases.join(' '), transform: `translate(${x - w / 2},${y - h / 2})`, tabindex: '0', role: 'button', 'aria-label': n.titulo }, g);
    if (n.tipo === 'decision') el('path', { class: 'caja', d: `M${w / 2},0 L${w},${h / 2} L${w / 2},${h} L0,${h / 2} z` }, ng);
    else if (n.tipo === 'terminador') el('rect', { class: 'caja', width: w, height: h, rx: h / 2 }, ng);
    else {
      el('rect', { class: 'caja', width: w, height: h, rx: n.tipo === 'evento' ? 14 : 4 }, ng);
      if (n.tipo === 'subproceso') { el('line', { class: 'barra-sub', x1: 9, y1: 0, x2: 9, y2: h }, ng); el('line', { class: 'barra-sub', x1: w - 9, y1: 0, x2: w - 9, y2: h }, ng); }
    }
    const ancho = n.tipo === 'decision' ? 19 : n.tipo === 'subproceso' ? 24 : 26;
    const ls = lineas(n.titulo, ancho, n.tipo === 'decision' ? 3 : 3);
    ls.forEach((l, k) => { const t = el('text', { class: 'nom', x: w / 2, y: h / 2 - (ls.length - 1) * 7.5 + k * 15 + 4, 'text-anchor': 'middle' }, ng); t.textContent = l; });
    const c = el('text', { class: 'cod', x: n.tipo === 'decision' ? w / 2 : 6, y: n.tipo === 'decision' ? -5 : -5, 'text-anchor': n.tipo === 'decision' ? 'middle' : 'start' }, ng); c.textContent = n.id + (n.fuera_poc ? ' · fuera del POC' : '');
    if (n.revision_humana) { const hb = el('g', { class: 'insignia-humana', transform: `translate(${w - 12},${n.tipo === 'decision' ? h / 2 - 22 : -8})` }, ng); el('circle', { r: 9 }, hb); const ht = el('text', { y: 4, 'text-anchor': 'middle' }, hb); ht.textContent = 'H'; const tt = el('title', {}, hb); tt.textContent = 'Revisión humana: ' + n.revision_humana; }
    if (opciones && opciones.extra) opciones.extra(ng, w, h);
    const marca = M.revision.de(n.id); if (marca) el('circle', { class: 'punto-rev ' + marca.estado, cx: 6, cy: h - 6, r: 5 }, ng);
    ng.addEventListener('click', () => ctx.abrir(n.id));
    ng.addEventListener('keydown', (e) => { if (e.key === 'Enter') ctx.abrir(n.id); });
    return { g: ng, w, h };
  }
  /** Puerto de un nodo (centro cx, cy; tamaño w, h) en el lado r, l, t, b. */
  function puerto(p, lado) { return { r: [p.x + p.w / 2, p.y], l: [p.x - p.w / 2, p.y], t: [p.x, p.y - p.h / 2], b: [p.x, p.y + p.h / 2] }[lado]; }
  /** Une puntos con tramos ortogonales: horizontal y luego vertical, salvo que el destino entre por arriba o abajo. */
  function ortogonal(pts, entradaVertical) {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      if (x0 === x1 || y0 === y1) d += ` L${x1},${y1}`;
      else if (i === pts.length - 1 && entradaVertical) d += ` L${x1},${y0} L${x1},${y1}`;
      else if (i === 1 && !entradaVertical) d += ` L${x1},${y0} L${x1},${y1}`;
      else d += ` L${x0},${y1} L${x1},${y1}`;
    }
    return d;
  }
  function flecha(gA, d, clase, etiqueta, lx, ly, id, ctx) {
    const ga = el('g', { class: 'arista flujo ' + clase }, gA);
    el('path', { class: 'toque', d }, ga);
    el('path', { class: 'linea', d, 'marker-end': 'url(#fl-flujo)' }, ga);
    if (etiqueta) { const t = el('text', { x: lx, y: ly, 'text-anchor': 'start', class: /^(Sí|No)\b/.test(etiqueta) ? 'etq-sino' : '' }, ga); t.textContent = etiqueta; }
    if (id) ga.addEventListener('click', (e) => { e.stopPropagation(); ctx.abrir(id); });
    return ga;
  }
  function defsFlujo(svg) {
    const defs = el('defs', {}, svg);
    const m = el('marker', { id: 'fl-flujo', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '8', markerHeight: '8', orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', style: 'fill: var(--edge-vt)' }, m);
  }

  /* ---------- recorrido: diagrama de flujo ---------- */
  let soloPOC = false;
  M.recorrido = function (cont, ctx) {
    cont.innerHTML = '';
    const R = D.recorrido, CW = R.rejilla.ancho_col, RH = R.rejilla.alto_fila;
    const wrap = document.createElement('div'); wrap.className = 'svgwrap'; cont.appendChild(wrap);
    const svg = el('svg', { role: 'img', 'aria-label': 'Diagrama de flujo del recorrido de un caso de alimentos' }, wrap);
    defsFlujo(svg);
    const g = el('g', {}, svg), gA = el('g', {}, g), gN = el('g', {}, g);
    const visibles = R.nodos.filter((n) => !(soloPOC && n.fuera_poc));
    const ids = new Set(visibles.map((n) => n.id));
    const pos = {};
    visibles.forEach((n) => { const [w, h] = TAM[n.tipo] || TAM.proceso; pos[n.id] = { x: n.col * CW, y: n.fila * RH, w, h }; });
    const grid = (pt) => [pt[0] * CW, pt[1] * RH];
    const aristas = [];
    R.aristas.forEach((a) => {
      if (!ids.has(a.de) || !ids.has(a.a)) return;
      const p0 = puerto(pos[a.de], a.salida), p1 = puerto(pos[a.a], a.entrada);
      const pts = [p0, ...(a.via || []).map(grid), p1];
      const d = ortogonal(pts, a.entrada === 't' || a.entrada === 'b');
      const lx = p0[0] + (a.salida === 'l' ? -40 : 6), ly = p0[1] + (a.salida === 'b' ? 16 : a.salida === 't' ? -8 : -6);
      const cls = /Bucle|Retorno/.test(a.tipo) ? 'bucle' : 'VT';
      aristas.push({ g: flecha(gA, d, cls, a.etiqueta, lx, ly, a.id, ctx), de: a.de, a: a.a, id: a.id });
    });
    const nodos = {};
    visibles.forEach((n) => {
      const p = pos[n.id];
      const modsN = n.enlaces.filter((e) => idx.modruta[e]);
      const nPz = D.plazos.filter((pz) => modsN.includes(pz.modulo)).length;
      const r = nodoFlujo(gN, n, p.x, p.y, ctx, { extra: (ng, w, h) => { if (nPz) { const tb = el('text', { class: 'cod', x: w / 2, y: h + 13, 'text-anchor': 'middle' }, ng); tb.textContent = '⏱ ' + nPz + ' plazos'; } } });
      r.g.addEventListener('mouseenter', () => aristas.forEach((a) => a.g.classList.toggle('atenuado', a.de !== n.id && a.a !== n.id)));
      r.g.addEventListener('mouseleave', () => aristas.forEach((a) => a.g.classList.remove('atenuado')));
      nodos[n.id] = r.g;
    });
    ctx.marcarSeleccion = (id) => { Object.entries(nodos).forEach(([k, n]) => n.classList.toggle('sel', k === id)); aristas.forEach((a) => a.g.classList.toggle('sel', a.id === id)); };
    M.hacerNavegable(wrap, svg, g);
    const bar = document.createElement('div'); bar.className = 'subvistas';
    bar.innerHTML = `<label class="btn"><input type="checkbox" id="solo-poc" ${soloPOC ? 'checked' : ''}> Vista POC: ocultar violencia, filiación, internacional y supuestos especiales</label>`;
    bar.querySelector('#solo-poc').onchange = (e) => { soloPOC = e.target.checked; M.recorrido(cont, ctx); };
    cont.appendChild(bar);
    const nota = document.createElement('div'); nota.className = 'nota-vista';
    nota.innerHTML = `<div class="cuerpo-nota">${banda(esc(R.nota))}<p><b>Símbolos:</b> rectángulo = proceso · rectángulo con barras = subproceso (abre su módulo) · rombo = decisión (Sí/No) · óvalo = inicio o fin · <span class="insignia-txt">H</span> = requiere revisión humana · gris rayado = fuera del POC. ${esc(R.poc)}</p></div><button type="button" class="nota-boton">Ocultar nota</button>`;
    const bn = nota.querySelector('.nota-boton'), cn = nota.querySelector('.cuerpo-nota');
    bn.onclick = () => { cn.hidden = !cn.hidden; bn.textContent = cn.hidden ? 'Cómo leer este diagrama' : 'Ocultar nota'; };
    cont.appendChild(nota);
  };

  /* ---------- caso hipotético: carriles por actor y fases ---------- */
  M.caso = function (cont, ctx) {
    cont.innerHTML = '';
    const C = D.caso, CW = 168, LH = 118, LX = 190, TOPC = 70;
    const wrap = document.createElement('div'); wrap.className = 'svgwrap'; cont.appendChild(wrap);
    const svg = el('svg', { role: 'img', 'aria-label': C.titulo }, wrap);
    defsFlujo(svg);
    const g = el('g', {}, svg);
    const maxCol = Math.max(...C.pasos.map((p) => p.col));
    const anchoTotal = LX + (maxCol + 1) * CW;
    const carrilY = {}; C.carriles.forEach((c, i) => { carrilY[c.id] = TOPC + i * LH + LH / 2; });
    // Carriles
    C.carriles.forEach((c, i) => {
      el('rect', { class: 'carril-fondo' + (i % 2 ? ' par' : '') + (c.id === 'LX' ? ' alt' : ''), x: 0, y: TOPC + i * LH, width: anchoTotal, height: LH }, g);
      const t = el('text', { class: 'carril-nombre', x: 10, y: TOPC + i * LH + 20 }, g);
      lineas(c.nombre, 22, 3).forEach((l, k) => { const ts = el('tspan', { x: 10, dy: k ? 15 : 0 }, t); ts.textContent = l; });
    });
    // Fases
    C.fases.forEach((f, i) => {
      const x0 = LX + f.desde * CW, x1 = LX + (f.hasta + 1) * CW;
      el('rect', { class: 'fase-cab' + (i % 2 ? ' par' : ''), x: x0, y: 0, width: x1 - x0, height: TOPC - 8, rx: 6 }, g);
      const t = el('text', { class: 'fase-nombre', x: (x0 + x1) / 2, y: 24, 'text-anchor': 'middle' }, g);
      lineas(f.id + ' · ' + f.nombre, Math.max(12, Math.floor((x1 - x0) / 7.5)), 2).forEach((l, k) => { const ts = el('tspan', { x: (x0 + x1) / 2, dy: k ? 15 : 0 }, t); ts.textContent = l; });
      el('line', { class: 'fase-linea', x1: x0, y1: TOPC, x2: x0, y2: TOPC + C.carriles.length * LH }, g);
    });
    const gA = el('g', {}, g), gN = el('g', {}, g);
    const pos = {};
    C.pasos.forEach((p) => { const [w, h] = TAM[p.tipo] || TAM.proceso; pos[p.id] = { x: LX + p.col * CW + CW / 2, y: carrilY[p.carril], w: Math.min(w, CW - 12), h }; });
    // Flechas: lado según la posición relativa; los retornos pasan por debajo de todos los carriles.
    const fondo = TOPC + (C.carriles.length - 1) * LH - 6;
    C.flujo.forEach(([a, b, etq], k) => {
      const p = pos[a], q = pos[b]; let d, lx, ly;
      const alt = /^CSX/.test(b);
      if (q.x < p.x) {
        const yb = fondo - 14, s = puerto(p, 'b'), t = puerto(q, 'b');
        d = `M${s[0]},${s[1]} L${s[0]},${yb} L${t[0]},${yb} L${t[0]},${t[1]}`; lx = t[0] + 8; ly = yb - 6;
      } else if (q.x === p.x) {
        const s = puerto(p, q.y > p.y ? 'b' : 't'), t = puerto(q, q.y > p.y ? 't' : 'b');
        d = `M${s[0]},${s[1]} L${t[0]},${t[1]}`; lx = s[0] + 6; ly = s[1] + (q.y > p.y ? 16 : -8);
      } else {
        const s = puerto(p, 'r'), t = puerto(q, 'l'), xm = (s[0] + t[0]) / 2;
        d = `M${s[0]},${s[1]} L${xm},${s[1]} L${xm},${t[1]} L${t[0]},${t[1]}`; lx = s[0] + 4; ly = s[1] - 6;
      }
      flecha(gA, d, alt ? 'alternativa' : (q.x < p.x ? 'bucle' : 'VT'), etq, lx, ly, null, ctx);
    });
    C.pasos.forEach((p) => {
      const ps = pos[p.id];
      const n = { ...p }; if (p.tipo === 'alternativa') n.tipo = 'alternativa';
      nodoFlujo(gN, n, ps.x, ps.y, ctx, { extra: (ng, w, h) => {
        const chips = [], v = p.validacion;
        const nPz = p.plazos.length + (v ? v.plazos.length : 0), nDoc = v ? v.entradas.length + v.salidas.length : p.entradas.length + p.salidas.length;
        if (nPz) chips.push('⏱ ' + nPz);
        if (nDoc) chips.push('doc ' + nDoc);
        if (v) { const vb = el('text', { class: 'val-nodo' + (v.pendiente ? ' con-pend' : ''), x: 44, y: -5, 'text-anchor': 'start' }, ng); vb.textContent = v.pendiente ? '✓ validado · pendiente' : '✓ validado'; }
        if (chips.length) { const t = el('text', { class: 'cod', x: w / 2, y: h + 13, 'text-anchor': 'middle' }, ng); t.textContent = chips.join('  '); }
      } });
    });
    ctx.marcarSeleccion = () => {};
    M.hacerNavegable(wrap, svg, g, 'altura');
    const nota = document.createElement('div'); nota.className = 'nota-vista';
    nota.innerHTML = `<div class="cuerpo-nota">${banda(esc(C.estado + '. ' + C.hechos))}<p><b>Supuestos:</b> ${C.supuestos.map(esc).join(' · ')}</p><p>Cada carril es un actor y cada bloque de columnas es una fase. Pulse un paso para ver sus plazos, documentos de entrada y salida, decisiones del agente y fundamento. <span class="insignia-txt">H</span> = requiere revisión humana. «✓ validado» = entradas y salidas validadas por el equipo legal (D104). ⏱ = plazos · «doc» = documentos de entrada o salida. Las flechas que vuelven atrás pasan por abajo.</p></div><button type="button" class="nota-boton">Ocultar nota</button>`;
    const bn = nota.querySelector('.nota-boton'), cn = nota.querySelector('.cuerpo-nota');
    bn.onclick = () => { cn.hidden = !cn.hidden; bn.textContent = cn.hidden ? 'Ver los hechos del caso' : 'Ocultar nota'; };
    cont.appendChild(nota);
  };

  /* ---------- árboles ---------- */
  M.arboles = function (cont, ctx, aid) {
    const a = idx.arbol[aid] || D.arboles[0];
    cont.innerHTML = `<div class="pagina"><div class="pestanas">${D.arboles.map((x) => `<button type="button" data-arbol="${x.id}" aria-pressed="${x.id === a.id}">${esc(x.titulo)}</button>`).join('')}</div>` +
      `<p class="muted">Tabla ${esc(a.tabla)} del DOCX: ${esc(a.origen.seccion)}. Se reproduce sin cambios; los ID son enlaces. El código ${esc(a.id)} es del prototipo.</p>` +
      `<ol class="arbol">${a.pasos.map((p) => `<li class="paso${/^Siempre/.test(p.paso) ? ' siempre' : ''}"><div class="pregunta"><span class="etq">${esc(p.paso || '·')}</span> ${enlazar(p.pregunta || '')}</div>` +
        `<ul class="ramas">${p.ramas.map((r) => `<li><span class="si">${enlazar(r.si || '—')}</span><span class="flecha" aria-hidden="true">→</span><span class="destino">${enlazar(r.destino)}</span></li>`).join('')}</ul></li>`).join('')}</ol></div>`;
    cont.querySelector('.pestanas').addEventListener('click', (e) => { const b = e.target.closest('[data-arbol]'); if (b) ctx.ir('arboles-' + b.dataset.arbol); });
    ctx.marcarSeleccion = () => {};
  };

  /* ---------- registros ---------- */
  const REG = {
    D: { t: 'Decisiones de la usuaria (D1–D103)', datos: () => D.decisiones_usuaria, cols: [['Pregunta', (x) => x.pregunta || x.contenido], ['Resolución', (x) => x.resolucion || x.resultado]] },
    CV: { t: 'Registro de cambios (CV-001–CV-308)', datos: () => D.cambios, cols: [['Cambio', (x) => x.campos['Cambio'] || x.campos['Qué cambia'] || x.campos['Qué se corrige'] || Object.values(x.campos).join(' · ')], ['Aprobado en', (x) => x.aprobado_en.join(', ')]] },
    DG: { t: 'Diagnóstico C7 (DG)', datos: () => D.diagnostico, cols: [['Hallazgo', (x) => Object.values(x.apariciones[0].campos)[0]], ['Tratamiento', (x) => x.apariciones.map((a) => a.campos['Tratamiento'] || a.campos['Tratamiento propuesto'] || '').filter(Boolean).join(' / ')]] },
    B: { t: 'Preguntas bloqueantes (B01–B17)', datos: () => D.bloqueantes, cols: [['Estado al cierre de la fase 0', (x) => x.estado_fase0], ['Avance posterior', (x) => x.avance]] },
    K: { t: 'Criterios de cierre (K1–K9)', datos: () => D.criterios, cols: [['Criterio', (x) => x.criterio], ['Estado final (D101)', (x) => x.estado_final_D101]] },
    RU: { t: 'Reglas unificadas (RU)', datos: () => D.reglas_unificadas, cols: [['Regla', (x) => x.regla], ['Nivel', (x) => x.nivel]] },
    DER: { t: 'Derivación por dominio', datos: () => D.derivacion, cols: [['Dominio', (x) => x.dominio], ['Ruta de derivación', (x) => x.ruta_derivacion]] },
    RE: { t: 'Rutas ↔ etapas (propuesta)', datos: () => D.rutas_etapas, cols: [['Ruta', (x) => x.ruta + ' · ' + idx.ruta[x.ruta].nombre], ['Etapa', (x) => x.etapa], ['Evidencias', (x) => String(x.n_evidencias)]] },
    REV: { t: 'Mis marcas de revisión', datos: () => Object.entries(M.revision.todas()).map(([id, v]) => ({ id, ...v })), cols: [['Estado', (x) => M.ETQ_REV[x.estado] || '—'], ['Nota', (x) => x.nota], ['Fecha', (x) => x.fecha]] },
  };
  M.registros = function (cont, ctx, clave) {
    const k = REG[clave] ? clave : 'D', r = REG[k], filas = r.datos();
    cont.innerHTML = `<div class="pagina"><div class="pestanas">${Object.entries(REG).map(([c, v]) => `<button type="button" data-reg="${c}" aria-pressed="${c === k}">${esc(v.t)}</button>`).join('')}</div>` +
      (k === 'RE' ? banda('Cada fila sale de una cadena documental: una decisión de la etapa cita una fila de la matriz cuyo campo «módulo / ruta» nombra la ruta, o la etapa y la fila comparten un submódulo de la v0.2. Apruebe, corrija o descarte cada fila con el modo revisión.') : '') +
      (k === 'REV' ? `<div class="acciones-rev"><button type="button" class="btn" data-acc="copiar">Copiar marcas (JSON)</button><button type="button" class="btn" data-acc="descargar">Descargar JSON</button>` +
        `<label class="btn">Importar JSON<input type="file" id="imp-rev" accept="application/json" hidden></label><span class="muted" id="msg-rev">Las marcas se guardan solo en este navegador. Expórtelas para compartirlas.</span></div>` : '') +
      `<p class="muted">${filas.length} registros. Pulse una fila para abrir la ficha.</p><div style="overflow-x:auto"><table class="tabla"><thead><tr><th>ID</th>${r.cols.map((c) => `<th>${esc(c[0])}</th>`).join('')}</tr></thead><tbody>` +
      filas.map((x) => `<tr data-ir="${esc(x.id)}"><td class="id">${esc(x.id)}</td>${r.cols.map((c) => `<td>${enlazar(limpio(c[1](x) || ''))}</td>`).join('')}</tr>`).join('') + '</tbody></table></div></div>';
    cont.querySelector('.pestanas').addEventListener('click', (e) => { const b = e.target.closest('[data-reg]'); if (b) ctx.ir('registros-' + b.dataset.reg); });
    cont.querySelector('tbody').addEventListener('click', (e) => { if (e.target.closest('a')) return; const tr = e.target.closest('[data-ir]'); if (tr) ctx.abrir(tr.dataset.ir); });
    if (k === 'REV') {
      const msg = cont.querySelector('#msg-rev');
      cont.querySelector('[data-acc="copiar"]').onclick = () => {
        const t = M.revision.exportar();
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { msg.textContent = 'Marcas copiadas al portapapeles.'; })
          .catch(() => { const ta = document.createElement('textarea'); ta.value = t; ta.rows = 8; ta.style.width = '100%'; msg.replaceWith(ta); ta.select(); });
      };
      cont.querySelector('[data-acc="descargar"]').onclick = () => {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([M.revision.exportar()], { type: 'application/json' }));
        a.download = 'revision_mapa_alimentos.json'; document.body.appendChild(a); a.click(); a.remove();
        msg.textContent = 'Si la descarga no empieza (por ejemplo, en la página publicada), use «Copiar marcas».';
      };
      cont.querySelector('#imp-rev').onchange = (e) => {
        const f = e.target.files[0]; if (!f) return;
        f.text().then((t) => { const o = JSON.parse(t); M.revision.importar(o.marcas || o); ctx.ir('registros-REV'); }).catch(() => { msg.textContent = 'El archivo no es un JSON de marcas válido.'; });
      };
    }
    ctx.marcarSeleccion = () => {};
  };
})();
