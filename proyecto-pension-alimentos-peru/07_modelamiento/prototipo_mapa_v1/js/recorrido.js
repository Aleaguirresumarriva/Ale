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

  /* ---------- recorrido ---------- */
  M.recorrido = function (cont, ctx) {
    cont.innerHTML = '';
    const R = D.recorrido;
    const wrap = document.createElement('div'); wrap.className = 'svgwrap'; cont.appendChild(wrap);
    const svg = el('svg', { role: 'img', 'aria-label': 'Recorrido de un caso de alimentos' }, wrap);
    const defs = el('defs', {}, svg);
    ['VT', 'CC'].forEach((c) => { const m = el('marker', { id: 'rc-' + c, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs); el('path', { d: 'M0,0 L10,5 L0,10 z', style: `fill: var(--edge-${c.toLowerCase()})` }, m); });
    const g = el('g', {}, svg);
    const CW = 250, RH = 150, W = 200, H = 96;
    const pos = {};
    // Bandas: fila 0 interrupción, filas 1–2 recorrido, fila 3 transversales.
    const maxCol = Math.max(...R.nodos.map((n) => n.col));
    [['Interrupción (paso 0)', 0, 1], ['Recorrido principal', 1, 2], ['Paralelas y transversales', 3, 1]].forEach(([t, f, n]) => {
      el('rect', { class: 'banda', x: -30, y: f * RH - 22, width: (maxCol + 1) * CW + 20, height: n * RH - 8, rx: 10 }, g);
      const tx = el('text', { class: 'col-titulo', x: -18, y: f * RH - 6 }, g); tx.textContent = t;
    });
    R.nodos.forEach((n) => { pos[n.id] = { x: n.col * CW, y: n.fila * RH + 6 }; });
    const gA = el('g', {}, g), gN = el('g', {}, g);
    const aristas = [];
    R.aristas.forEach((a) => {
      const p = pos[a.de], q = pos[a.a];
      const cls = /CC|Retroalimentación/.test(a.etiqueta + a.tipo) ? 'CC' : 'VT';
      let d, lx, ly;
      if (q.x > p.x) {
        const sx = p.x + W, sy = p.y + H / 2, tx = q.x, ty = q.y + H / 2, dx = (tx - sx) / 2;
        d = `M${sx},${sy} C${sx + dx},${sy} ${tx - dx},${ty} ${tx},${ty}`; lx = (sx + tx) / 2; ly = (sy + ty) / 2 - 6;
      } else if (q.x < p.x) {
        const sx = p.x, sy = p.y + H - 10, tx = q.x + W, ty = q.y + H - 10, low = Math.max(p.y, q.y) + H + 34;
        d = `M${sx},${sy} C${sx - 40},${low} ${tx + 40},${low} ${tx},${ty}`; lx = (sx + tx) / 2; ly = low - 8;
      } else if (Math.abs(q.y - p.y) > RH + 10) {
        // Misma columna y no contiguas: se rodea por la izquierda para no cruzar el nodo intermedio.
        const sx = p.x, sy = p.y + H / 2, tx = q.x, ty = q.y + H / 2, bx = p.x - 46;
        d = `M${sx},${sy} C${bx},${sy} ${bx},${ty} ${tx},${ty}`; lx = bx - 4; ly = (sy + ty) / 2;
      } else {
        const up = q.y < p.y; const sx = p.x + W / 2, sy = up ? p.y : p.y + H, tx = q.x + W / 2, ty = up ? q.y + H : q.y;
        d = `M${sx},${sy} L${tx},${ty}`; lx = sx + 6; ly = (sy + ty) / 2;
      }
      const ga = el('g', { class: `arista ${cls}` }, gA);
      el('path', { class: 'toque', d }, ga);
      el('path', { class: 'linea' + (a.tipo === 'Interrupción' || a.tipo === 'Paralela' ? ' discontinua' : ''), d, 'marker-end': `url(#rc-${cls})` }, ga);
      const t = el('text', { x: lx, y: ly, 'text-anchor': q.x === p.x ? (Math.abs(q.y - p.y) > RH + 10 ? 'end' : 'start') : 'middle' }, ga); t.textContent = a.etiqueta;
      ga.addEventListener('click', (e) => { e.stopPropagation(); ctx.abrir(a.id); });
      aristas.push({ g: ga, de: a.de, a: a.a, id: a.id });
    });
    const nodos = {};
    R.nodos.forEach((n) => {
      const p = pos[n.id];
      const ng = el('g', { class: `nodo rc-${n.tipo}`, transform: `translate(${p.x},${p.y})`, tabindex: '0', role: 'button', 'aria-label': n.titulo }, gN);
      if (n.tipo === 'pregunta') el('path', { class: 'caja', d: `M${W / 2},0 L${W},${H / 2} L${W / 2},${H} L0,${H / 2} z` }, ng);
      else el('rect', { class: 'caja', width: W, height: H, rx: n.tipo === 'evento' ? 30 : 8 }, ng);
      const tl = lineas(n.titulo, n.tipo === 'pregunta' ? 20 : 26, 3);
      tl.forEach((l, k) => { const t = el('text', { class: 'nom', x: W / 2, y: H / 2 - (tl.length - 1) * 8 + k * 16 + 4, 'text-anchor': 'middle' }, ng); t.textContent = l; });
      const c = el('text', { class: 'cod', x: n.tipo === 'pregunta' ? W / 2 : 8, y: n.tipo === 'pregunta' ? H + 14 : 13, 'text-anchor': n.tipo === 'pregunta' ? 'middle' : 'start' }, ng); c.textContent = n.id;
      const modsN = n.enlaces.filter((e) => idx.modruta[e]);
      const nPz = D.plazos.filter((pz) => modsN.includes(pz.modulo)).length;
      if (nPz) { const tb = el('text', { class: 'cod', x: n.tipo === 'pregunta' ? W / 2 : W - 8, y: n.tipo === 'pregunta' ? -6 : H - 8, 'text-anchor': n.tipo === 'pregunta' ? 'middle' : 'end' }, ng); tb.textContent = '⏱ ' + nPz + ' plazos'; }
      const marca = M.revision.de(n.id); if (marca) el('circle', { class: 'punto-rev ' + marca.estado, cx: W - 8, cy: 8, r: 5 }, ng);
      ng.addEventListener('click', () => ctx.abrir(n.id));
      ng.addEventListener('keydown', (e) => { if (e.key === 'Enter') ctx.abrir(n.id); });
      ng.addEventListener('mouseenter', () => { aristas.forEach((a) => a.g.classList.toggle('atenuado', a.de !== n.id && a.a !== n.id)); });
      ng.addEventListener('mouseleave', () => aristas.forEach((a) => a.g.classList.remove('atenuado')));
      nodos[n.id] = ng;
    });
    ctx.marcarSeleccion = (id) => { Object.entries(nodos).forEach(([k, n]) => n.classList.toggle('sel', k === id)); aristas.forEach((a) => a.g.classList.toggle('sel', a.id === id)); };
    M.hacerNavegable(wrap, svg, g, 'altura');
    const nota = document.createElement('div'); nota.className = 'nota-vista';
    nota.innerHTML = `<div class="cuerpo-nota">${banda(esc(R.nota))}<p>Pulse un paso para ver su fundamento y abrir el módulo, la ruta o el árbol que lo desarrolla. Arrastre para recorrer el mapa.</p></div><button type="button" class="nota-boton">Ocultar nota</button>`;
    const bn = nota.querySelector('.nota-boton'), cn = nota.querySelector('.cuerpo-nota');
    bn.onclick = () => { cn.hidden = !cn.hidden; bn.textContent = cn.hidden ? 'Propuesta pendiente de aprobación · ver nota' : 'Ocultar nota'; };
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
