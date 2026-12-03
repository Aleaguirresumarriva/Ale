/* Vista de plazos: catálogo extraído de la fuente, agrupado por módulo y etapa. No estima duraciones reales. */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, enlazar, limpio } = M;
  const ORIGENES = [
    ['ruta', 'Route matrix («Deadline» column)', (p) => /matriz de ruta/.test(p.naturaleza)],
    ['tabla', 'Specific tables (appeal, protection, complaint, immediate proceeding)', (p) => p.metodo === 'explicito' && !/matriz de ruta/.test(p.naturaleza)],
    ['decision', 'Text of an agent decision', (p) => /texto de la decisión/.test(p.naturaleza)],
    ['norma', 'Extract of a matrix provision', (p) => /extracto de la disposición/.test(p.naturaleza)],
  ];
  const origenDe = (p) => (ORIGENES.find((o) => o[2](p)) || ORIGENES[3])[0];
  const estado = { modulo: '', origen: '', computo: '', caracter: '', q: '' };

  /** Módulos a los que llega un plazo: el suyo o los de las decisiones que citan su fila (vía fila citada). */
  function modulosDe(p) {
    if (p.modulo) return [p.modulo];
    const ms = new Set();
    D.decisiones.forEach((d) => (d.plazos || []).forEach((x) => { if (x.id === p.id) ms.add(d.modulo); }));
    return [...ms];
  }
  M.plazoChip = (p, extra) => `<span class="etq plazo${p.cualitativo ? ' cualitativo' : ''}" title="${esc(p.naturaleza)}">⏱ ${esc(p.literal.length > 60 ? p.literal.slice(0, 58) + '…' : p.literal)}</span>${extra || ''}`;

  M.vistaPlazos = function (cont, ctx) {
    const todos = D.plazos.map((p) => ({ p, o: origenDe(p), ms: modulosDe(p) }));
    const pasa = (x) => (!estado.modulo || x.ms.includes(estado.modulo) || (estado.modulo === '(no module)' && !x.ms.length)) &&
      (!estado.origen || x.o === estado.origen) && (!estado.computo || x.p.computo === estado.computo) &&
      (!estado.caracter || (x.p.caracter || []).includes(estado.caracter)) &&
      (!estado.q || (x.p.literal + ' ' + x.p.acto + ' ' + x.p.base).toLowerCase().includes(estado.q.toLowerCase()));
    const vis = todos.filter(pasa);
    const grupos = {};
    vis.forEach((x) => {
      const ms = x.ms.length ? x.ms : ['(no module)'];
      ms.forEach((m) => { const k = m + ' · ' + (x.p.etapa ? x.p.etapa.replace(/^R3\.C:/, 'R3 · ') : (x.p.modulo ? 'no explicit stage' : (x.ms.length ? 'in rows cited by its decisions' : 'provisions no decision cites by ID'))); (grupos[k] = grupos[k] || []).push(x); });
    });
    const orden = Object.keys(grupos).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    const opciones = (arr, val) => arr.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const mods = [...new Set(todos.flatMap((x) => (x.ms.length ? x.ms : ['(no module)'])))].sort();
    const comps = [...new Set(D.plazos.map((p) => p.computo))];
    const cars = [...new Set(D.plazos.flatMap((p) => p.caracter || []))];
    cont.innerHTML = `<div class="pagina">
      <div class="banda-plazos"><b>Legal deadlines per the source.</b> They do not describe actual case duration (the source warns in §24.4 and §26). The agent does not estimate case durations (RU-02, OP-5), and actual duration (M27.2) is still pending. Business vs. calendar days is shown only when the source says so; it is not inferred.</div>
      <div class="filtros-plazos">
        <label>Module <select id="pz-mod"><option value="">All</option>${opciones(mods.map((m) => [m, m]), estado.modulo)}</select></label>
        <label>Origin <select id="pz-ori"><option value="">All</option>${opciones(ORIGENES.map((o) => [o[0], o[1]]), estado.origen)}</select></label>
        <label>Counting <select id="pz-com"><option value="">All</option>${opciones(comps.map((c) => [c, c]), estado.computo)}</select></label>
        <label>Character <select id="pz-car"><option value="">All</option>${opciones(cars.map((c) => [c, c]), estado.caracter)}</select></label>
        <label>Text <input id="pz-q" type="search" value="${esc(estado.q)}" placeholder="appeal, REDAM, 24 horas…"></label>
        <span class="muted">${vis.length} of ${D.plazos.length} deadlines · ${Object.values(D.meta.plazos_excluidos || {}).filter((v) => typeof v === 'number').reduce((a, b) => a + b, 0)} mentions excluded as non-deadlines (age, penalty, hours, sanction)</span>
      </div>
      ${orden.map((k) => `<section class="grupo-plazos"><h3>${esc(k)} <span class="muted">${grupos[k].length}</span></h3><div style="overflow-x:auto"><table class="tabla"><thead><tr><th>ID</th><th>Deadline (literal)</th><th>Act or context</th><th>Actor</th><th>Consequence</th><th>Basis</th><th>Counting</th><th>Character</th><th>Links</th></tr></thead><tbody>` +
        grupos[k].map(({ p }) => `<tr data-ir="${p.id}"><td class="id">${p.id}</td><td>${M.plazoChip(p)}</td><td>${enlazar(limpio(p.acto))}</td><td>${esc(p.actor || '—')}</td><td>${enlazar(limpio(p.consecuencia || '—'))}</td><td>${enlazar(p.base || '—')}</td>` +
          `<td>${p.computo.startsWith('no') ? '<span class="muted">not specified</span>' : esc(p.computo)}</td><td>${(p.caracter || []).map((c) => `<span class="etq">${esc(c)}</span>`).join(' ') || '—'}</td>` +
          `<td>${[...p.decisiones, ...p.filas].map((i) => `<a href="#" data-ir="${i}" class="id">${i}</a>`).join(' ') || '—'}${p.metodo !== 'explicito' ? ' <span class="etq inferido">extracted from text</span>' : ''}</td></tr>`).join('') + '</tbody></table></div></section>').join('') || '<div class="vacio">No deadline matches the filters.</div>'}
    </div>`;
    const re = () => M.vistaPlazos(cont, ctx);
    cont.querySelector('#pz-mod').onchange = (e) => { estado.modulo = e.target.value; re(); };
    cont.querySelector('#pz-ori').onchange = (e) => { estado.origen = e.target.value; re(); };
    cont.querySelector('#pz-com').onchange = (e) => { estado.computo = e.target.value; re(); };
    cont.querySelector('#pz-car').onchange = (e) => { estado.caracter = e.target.value; re(); };
    const q = cont.querySelector('#pz-q'); q.oninput = () => { estado.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { re(); const n = cont.querySelector('#pz-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    cont.querySelectorAll('tbody').forEach((tb) => tb.addEventListener('click', (e) => { if (e.target.closest('a')) return; const tr = e.target.closest('[data-ir]'); if (tr) ctx.abrir(tr.dataset.ir); }));
    ctx.marcarSeleccion = () => {};
  };
  M.filtrarPlazosPorModulo = (m) => { estado.modulo = m; estado.origen = ''; estado.computo = ''; estado.caracter = ''; estado.q = ''; };
})();
