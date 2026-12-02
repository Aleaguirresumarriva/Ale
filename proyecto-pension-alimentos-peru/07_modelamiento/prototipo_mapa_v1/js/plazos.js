/* Vista de plazos: catálogo extraído de la fuente, agrupado por módulo y etapa. No estima duraciones reales. */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, enlazar, limpio } = M;
  const ORIGENES = [
    ['ruta', 'Matriz de ruta (columna «Plazo»)', (p) => /matriz de ruta/.test(p.naturaleza)],
    ['tabla', 'Tablas específicas (apelación, protección, denuncia, proceso inmediato)', (p) => p.metodo === 'explicito' && !/matriz de ruta/.test(p.naturaleza)],
    ['decision', 'Texto de una decisión del agente', (p) => /texto de la decisión/.test(p.naturaleza)],
    ['norma', 'Extracto de una disposición de la matriz', (p) => /extracto de la disposición/.test(p.naturaleza)],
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
    const pasa = (x) => (!estado.modulo || x.ms.includes(estado.modulo) || (estado.modulo === '(sin módulo)' && !x.ms.length)) &&
      (!estado.origen || x.o === estado.origen) && (!estado.computo || x.p.computo === estado.computo) &&
      (!estado.caracter || (x.p.caracter || []).includes(estado.caracter)) &&
      (!estado.q || (x.p.literal + ' ' + x.p.acto + ' ' + x.p.base).toLowerCase().includes(estado.q.toLowerCase()));
    const vis = todos.filter(pasa);
    const grupos = {};
    vis.forEach((x) => {
      const ms = x.ms.length ? x.ms : ['(sin módulo)'];
      ms.forEach((m) => { const k = m + ' · ' + (x.p.etapa ? x.p.etapa.replace(/^R3\.C:/, 'R3 · ') : (x.p.modulo ? 'sin etapa explícita' : (x.ms.length ? 'en filas que citan sus decisiones' : 'disposiciones que ninguna decisión cita por ID'))); (grupos[k] = grupos[k] || []).push(x); });
    });
    const orden = Object.keys(grupos).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    const opciones = (arr, val) => arr.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const mods = [...new Set(todos.flatMap((x) => (x.ms.length ? x.ms : ['(sin módulo)'])))].sort();
    const comps = [...new Set(D.plazos.map((p) => p.computo))];
    const cars = [...new Set(D.plazos.flatMap((p) => p.caracter || []))];
    cont.innerHTML = `<div class="pagina">
      <div class="banda-plazos"><b>Plazos legales según la fuente.</b> No describen la duración real de los procesos (la fuente lo advierte en §24.4 y §26). El agente no estima plazos de un caso (RU-02, OP-5), y la duración real (M27.2) sigue pendiente. El cómputo en días hábiles o calendario solo se indica cuando la fuente lo dice; no se infiere.</div>
      <div class="filtros-plazos">
        <label>Módulo <select id="pz-mod"><option value="">Todos</option>${opciones(mods.map((m) => [m, m]), estado.modulo)}</select></label>
        <label>Origen <select id="pz-ori"><option value="">Todos</option>${opciones(ORIGENES.map((o) => [o[0], o[1]]), estado.origen)}</select></label>
        <label>Cómputo <select id="pz-com"><option value="">Todos</option>${opciones(comps.map((c) => [c, c]), estado.computo)}</select></label>
        <label>Carácter <select id="pz-car"><option value="">Todos</option>${opciones(cars.map((c) => [c, c]), estado.caracter)}</select></label>
        <label>Texto <input id="pz-q" type="search" value="${esc(estado.q)}" placeholder="apelación, REDAM, 24 horas…"></label>
        <span class="muted">${vis.length} de ${D.plazos.length} plazos · ${Object.values(D.meta.plazos_excluidos || {}).filter((v) => typeof v === 'number').reduce((a, b) => a + b, 0)} menciones excluidas por no ser plazos (edad, pena, horario, sanción)</span>
      </div>
      ${orden.map((k) => `<section class="grupo-plazos"><h3>${esc(k)} <span class="muted">${grupos[k].length}</span></h3><div style="overflow-x:auto"><table class="tabla"><thead><tr><th>ID</th><th>Plazo (literal)</th><th>Acto o contexto</th><th>Actor</th><th>Consecuencia</th><th>Base</th><th>Cómputo</th><th>Carácter</th><th>Vínculos</th></tr></thead><tbody>` +
        grupos[k].map(({ p }) => `<tr data-ir="${p.id}"><td class="id">${p.id}</td><td>${M.plazoChip(p)}</td><td>${enlazar(limpio(p.acto))}</td><td>${esc(p.actor || '—')}</td><td>${enlazar(limpio(p.consecuencia || '—'))}</td><td>${enlazar(p.base || '—')}</td>` +
          `<td>${p.computo.startsWith('no') ? '<span class="muted">no especificado</span>' : esc(p.computo)}</td><td>${(p.caracter || []).map((c) => `<span class="etq">${esc(c)}</span>`).join(' ') || '—'}</td>` +
          `<td>${[...p.decisiones, ...p.filas].map((i) => `<a href="#" data-ir="${i}" class="id">${i}</a>`).join(' ') || '—'}${p.metodo !== 'explicito' ? ' <span class="etq inferido">extraído del texto</span>' : ''}</td></tr>`).join('') + '</tbody></table></div></section>').join('') || '<div class="vacio">Ningún plazo coincide con los filtros.</div>'}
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
