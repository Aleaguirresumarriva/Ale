/* Vista panorámica: rutas (v0.2 → v0.2.1), módulos y dependencias entre dominios (C6). */
(function () {
  'use strict';
  const M = window.MAPA;
  const { D, idx, esc, claseEstado } = M;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 178, H = 58, GX = 74, GY = 14, TOP = 96;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  /** Parte un texto en líneas de hasta n caracteres. */
  function lineas(t, n, max) {
    const out = []; let cur = '';
    String(t).split(/\s+/).forEach((w) => {
      if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w;
    });
    if (cur.trim()) out.push(cur.trim());
    if (out.length > max) { out.length = max; out[max - 1] = out[max - 1].replace(/.{0,2}$/, '…'); }
    return out;
  }

  /* ---------- zoom y desplazamiento ---------- */
  function hacerNavegable(wrap, svg, g, inicial) {
    const st = { k: 1, x: 0, y: 0 };
    const aplicar = () => g.setAttribute('transform', `translate(${st.x},${st.y}) scale(${st.k})`);
    // Deja libres la franja superior (subvistas) y la inferior (nota).
    function ajustar() {
      const bb = g.getBBox(); const r = svg.getBoundingClientRect();
      if (!bb.width || !r.width) return;
      st.k = Math.min((r.width - 60) / bb.width, (r.height - 150) / bb.height, 1.4);
      st.x = (r.width - bb.width * st.k) / 2 - bb.x * st.k;
      st.y = 56 - bb.y * st.k;
      aplicar();
    }
    // Vista inicial legible: escala por la altura y empieza por la izquierda.
    function porAltura() {
      const bb = g.getBBox(); const r = svg.getBoundingClientRect();
      if (!bb.width || !r.width) return;
      st.k = Math.min(1, Math.max(0.55, (r.height - 150) / bb.height));
      st.x = 24 - bb.x * st.k; st.y = 56 - bb.y * st.k; aplicar();
    }
    function zoom(f, cx, cy) {
      const r = svg.getBoundingClientRect();
      cx = cx == null ? r.width / 2 : cx; cy = cy == null ? r.height / 2 : cy;
      const k2 = Math.max(0.15, Math.min(4, st.k * f));
      st.x = cx - (cx - st.x) * (k2 / st.k); st.y = cy - (cy - st.y) * (k2 / st.k); st.k = k2; aplicar();
    }
    svg.addEventListener('wheel', (e) => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    let arr = null;
    svg.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; arr = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y, mov: false }; });
    window.addEventListener('pointermove', (e) => {
      if (!arr) return;
      const dx = e.clientX - arr.x, dy = e.clientY - arr.y;
      if (!arr.mov && Math.hypot(dx, dy) < 4) return;
      arr.mov = true; wrap.classList.add('arrastrando'); st.x = arr.sx + dx; st.y = arr.sy + dy; aplicar();
    });
    window.addEventListener('pointerup', () => { if (arr && arr.mov) { svg.addEventListener('click', (ev) => ev.stopPropagation(), { capture: true, once: true }); } arr = null; wrap.classList.remove('arrastrando'); });
    const z = document.createElement('div'); z.className = 'zoom';
    z.innerHTML = '<button type="button" title="Acercar" aria-label="Acercar">+</button><button type="button" title="Alejar" aria-label="Alejar">−</button><button type="button" title="Ajustar a la pantalla" aria-label="Ajustar a la pantalla">⤢</button>';
    const [bmas, bmenos, bfit] = z.querySelectorAll('button');
    bmas.onclick = () => zoom(1.2); bmenos.onclick = () => zoom(1 / 1.2); bfit.onclick = ajustar;
    wrap.appendChild(z);
    requestAnimationFrame(inicial === 'altura' ? porAltura : ajustar);
    return { ajustar };
  }

  function marcadores(svg) {
    const defs = el('defs', {}, svg);
    ['VT', 'CC', 'PEND', 'NC'].forEach((c) => {
      const m = el('marker', { id: 'fl-' + c, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', style: `fill: var(--edge-${c.toLowerCase()})` }, m);
    });
  }

  /* ---------- subvista: rutas ---------- */
  function vistaRutas(cont, ctx) {
    const wrap = document.createElement('div'); wrap.className = 'svgwrap'; cont.appendChild(wrap);
    const svg = el('svg', { role: 'img', 'aria-label': 'Mapa de rutas del catálogo v0.2 con sus relaciones' }, wrap);
    marcadores(svg);
    const g = el('g', {}, svg);
    const rutas = D.rutas.filter((r) => !r.es_evento).sort((a, b) => a.orden_catalogo - b.orden_catalogo);
    const fams = [...new Set(rutas.map((r) => r.familia))];
    const pos = {};
    const NOM_FAM = { INI: 'Entrada', FIL: 'Filiación', AUT: 'Autocomposición', JUD: 'Judicial', CAU: 'Cautelar', VIO: 'Violencia', IMP: 'Impugnación', EJE: 'Ejecución', PEN: 'Penal', MOD: 'Modificación', ESP: 'Internacional', FIN: 'Cierre' };
    let maxY = 0;
    fams.forEach((f, i) => {
      const x = i * (W + GX);
      const miembros = rutas.filter((r) => r.familia === f);
      const alto = miembros.length * (H + GY) + 30;
      el('rect', { class: 'col-fondo', x: x - 10, y: TOP - 34, width: W + 20, height: alto + 10, rx: 8 }, g);
      const t = el('text', { class: 'col-titulo', x: x, y: TOP - 14 }, g); t.textContent = `R-${f} · ${NOM_FAM[f] || f}`;
      miembros.forEach((r, j) => { pos[r.id] = { x, y: TOP + j * (H + GY), col: i }; });
      maxY = Math.max(maxY, TOP + alto);
    });
    // Eventos de la fuente: sobre la columna de la ruta a la que llevan.
    const colDe = (fam) => fams.indexOf(fam);
    pos['EV-TITULO'] = { x: colDe('MOD') * (W + GX), y: 0, col: colDe('MOD') - 0.5, evento: true };
    pos['EV-PAGO'] = { x: colDe('FIN') * (W + GX), y: 0, col: colDe('FIN') - 0.5, evento: true };

    const gA = el('g', {}, g), gN = el('g', {}, g);
    const nodos = {};
    let foco = null;
    wrap.classList.add('etiquetas-ocultas');
    const botonFoco = document.createElement('button'); botonFoco.type = 'button'; botonFoco.className = 'btn foco-salir'; botonFoco.textContent = 'Salir del modo foco'; botonFoco.hidden = true;
    botonFoco.onclick = () => { foco = null; resaltar(null); botonFoco.hidden = true; };
    const botonEtq = document.createElement('button'); botonEtq.type = 'button'; botonEtq.className = 'btn foco-etq'; botonEtq.textContent = 'Mostrar todas las etiquetas';
    botonEtq.onclick = () => { const o = wrap.classList.toggle('etiquetas-ocultas'); botonEtq.textContent = o ? 'Mostrar todas las etiquetas' : 'Ocultar etiquetas'; };
    wrap.append(botonFoco, botonEtq);
    D.rutas.forEach((r) => {
      const p = pos[r.id]; if (!p) return;
      const n = el('g', { class: 'nodo' + (r.es_evento ? ' evento' : ''), transform: `translate(${p.x},${p.y})`, tabindex: '0', role: 'button', 'aria-label': `${r.id} ${r.nombre}` }, gN);
      el('rect', { class: 'caja', width: W, height: r.es_evento ? 40 : H, rx: r.es_evento ? 18 : 6 }, n);
      const c = el('text', { class: 'cod', x: 9, y: 15 }, n); c.textContent = r.es_evento ? 'evento de la fuente' : r.id;
      lineas(r.nombre, 27, 2).forEach((l, k) => { const t = el('text', { class: 'nom', x: 9, y: 30 + k * 14 }, n); t.textContent = l; });
      if (!r.es_evento) { const cl = el('text', { class: 'cla', x: W - 8, y: 15, 'text-anchor': 'end' }, n); cl.textContent = lineas(r.clase, 22, 1)[0]; }
      n.addEventListener('click', () => { foco = r.id; resaltar(r.id); botonFoco.hidden = false; ctx.abrir(r.id); });
      n.addEventListener('keydown', (e) => { if (e.key === 'Enter') { foco = r.id; resaltar(r.id); botonFoco.hidden = false; ctx.abrir(r.id); } });
      n.addEventListener('mouseenter', () => resaltar(r.id)); n.addEventListener('mouseleave', () => resaltar(foco));
      const marca = M.revision.de(r.id); if (marca) el('circle', { class: 'punto-rev ' + marca.estado, cx: W - 6, cy: -2, r: 5 }, n);
      nodos[r.id] = n;
    });

    const alto = (id) => (pos[id].evento ? 40 : H);
    const aristas = [];
    D.relaciones.forEach((rel) => {
      const grupos = (lado) => {
        const m = {};
        rel.aristas.forEach((a) => { const id = a[lado]; const f = idx.ruta[id].familia; (m[f] = m[f] || new Set()).add(id); });
        return Object.values(m).map((s) => [...s]);
      };
      const cls = claseEstado(rel.estado_v021);
      grupos('de').forEach((gs) => grupos('a').forEach((gd) => {
        const cs = pos[gs[0]].col, cd = pos[gd[0]].col;
        const dir = cd > cs ? 1 : cd < cs ? -1 : 0;
        const ancla = (ids, lado) => { // lado: 'der' | 'izq'
          const ys = ids.map((i) => pos[i].y + alto(i) / 2);
          const x = pos[ids[0]].x + (lado === 'der' ? W : 0);
          return { x, y: (Math.min(...ys) + Math.max(...ys)) / 2, ys, multi: ids.length > 1, lado };
        };
        const a = ancla(gs, dir >= 0 && dir !== 0 ? 'der' : 'izq');
        const b = ancla(gd, dir > 0 ? 'izq' : dir < 0 ? 'der' : 'izq');
        const ga = el('g', { class: `arista ${cls}`, 'data-rel': rel.id }, gA);
        [a, b].forEach((q) => {
          if (!q.multi) return;
          const bx = q.x + (q.lado === 'der' ? 10 : -10);
          el('path', { class: 'corchete', d: `M${bx},${Math.min(...q.ys)} L${bx},${Math.max(...q.ys)} ` + q.ys.map((y) => `M${q.x},${y} L${bx},${y}`).join(' ') }, ga);
          q.x = bx;
        });
        let d, mx, my;
        if (dir > 0) {
          const dx = Math.max(40, (b.x - a.x) / 2);
          d = `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
          mx = (a.x + b.x) / 2; my = (a.y + b.y) / 2;
        } else if (dir < 0) {
          const low = maxY + 30 + (aristas.length % 4) * 16;
          d = `M${a.x},${a.y} C${a.x - 60},${low} ${b.x + 60},${low} ${b.x},${b.y}`;
          mx = (a.x + b.x) / 2; my = low - 18;
        } else {
          d = `M${a.x},${a.y} C${a.x - 70},${a.y} ${b.x - 70},${b.y} ${b.x},${b.y}`;
          mx = a.x - 56; my = (a.y + b.y) / 2;
        }
        el('path', { class: 'toque', d }, ga);
        el('path', { class: 'linea', d, 'marker-end': `url(#fl-${cls})` }, ga);
        const t = el('text', { x: mx, y: my, 'text-anchor': 'middle' }, ga); t.textContent = rel.tipo;
        ga.addEventListener('click', (e) => { e.stopPropagation(); ctx.abrir(rel.id); });
        aristas.push({ g: ga, ids: new Set([...gs, ...gd]), rel: rel.id });
      }));
    });

    function resaltar(id) {
      if (!id) { aristas.forEach((a) => { a.g.classList.remove('atenuado'); a.g.classList.remove('activa'); }); Object.values(nodos).forEach((n) => n.classList.remove('atenuado')); return; }
      const vec = new Set([id]);
      aristas.forEach((a) => { const on = a.ids.has(id); a.g.classList.toggle('atenuado', !on); a.g.classList.toggle('activa', on); if (on) a.ids.forEach((x) => vec.add(x)); });
      Object.entries(nodos).forEach(([k, n]) => n.classList.toggle('atenuado', !vec.has(k)));
    }
    ctx.marcarSeleccion = (id) => {
      Object.entries(nodos).forEach(([k, n]) => n.classList.toggle('sel', k === id));
      aristas.forEach((a) => a.g.classList.toggle('sel', a.rel === id));
    };
    hacerNavegable(wrap, svg, g, 'altura');
    nota(cont, 'Pulse una ruta para entrar en modo foco: solo quedan su vecindario y las etiquetas de sus relaciones. Columnas: familias de código en el orden del catálogo de rutas (v0.2, T288). La posición no indica secuencia obligatoria. ' +
      'Las flechas son las 21 relaciones documentadas (v0.2 §5.2, con su estado en la v0.2.1 según C6 §3). Un corchete agrupa los extremos que la fuente enuncia juntos («R-MOD-01 a 06»). Las flechas que vuelven atrás pasan por debajo.');
  }

  /* ---------- subvista: dependencias entre dominios (C6) ---------- */
  function vistaDominios(cont, ctx) {
    const wrap = document.createElement('div'); wrap.className = 'svgwrap'; cont.appendChild(wrap);
    const svg = el('svg', { role: 'img', 'aria-label': 'Dependencias entre dominios X-001 a X-032' }, wrap);
    marcadores(svg);
    const g = el('g', {}, svg);
    const doms = D.meta.dominios_c6, R = 330, cx = 0, cy = 0, pos = {};
    doms.forEach((d, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / doms.length; pos[d] = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; });
    const gA = el('g', {}, g), gN = el('g', {}, g);
    const pares = {};
    const aristas = [];
    D.dependencias.filter((x) => pos[x.origen_dominio] && pos[x.destino_dominio]).forEach((x) => {
      const a = pos[x.origen_dominio], b = pos[x.destino_dominio];
      const k = x.origen_dominio + '>' + x.destino_dominio; pares[k] = (pares[k] || 0) + 1;
      const off = (pares[k] - 1) * 40;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const qx = mx * (0.55) + (-(b.y - a.y)) * 0.08 + off * 0.3, qy = my * (0.55) + (b.x - a.x) * 0.08 + off * 0.3;
      const ang = Math.atan2(b.y - qy, b.x - qx), r = 50;
      const ex = b.x - r * Math.cos(ang), ey = b.y - r * Math.sin(ang);
      const ang0 = Math.atan2(qy - a.y, qx - a.x), sx = a.x + r * Math.cos(ang0), sy = a.y + r * Math.sin(ang0);
      const cls = claseEstado(x.estado + ' ' + x.revision);
      const ga = el('g', { class: `arista ${cls}` }, gA);
      const d = `M${sx},${sy} Q${qx},${qy} ${ex},${ey}`;
      el('path', { class: 'toque', d }, ga);
      el('path', { class: 'linea', d, 'marker-end': `url(#fl-${cls})` }, ga);
      const t = el('text', { x: 0.25 * sx + 0.5 * qx + 0.25 * ex, y: 0.25 * sy + 0.5 * qy + 0.25 * ey, 'text-anchor': 'middle' }, ga);
      t.textContent = x.id;
      ga.addEventListener('click', (e) => { e.stopPropagation(); ctx.abrir(x.id); });
      aristas.push({ g: ga, o: x.origen_dominio, d: x.destino_dominio, id: x.id });
    });
    const nodos = {};
    doms.forEach((d) => {
      const n = el('g', { class: 'dominio nodo', transform: `translate(${pos[d].x},${pos[d].y})` }, gN);
      el('circle', { r: 50 }, n);
      lineas(d, 13, 3).forEach((l, k, arr) => { const t = el('text', { y: (k - (arr.length - 1) / 2) * 14 + 4, 'text-anchor': 'middle' }, n); t.textContent = l; });
      n.addEventListener('mouseenter', () => { aristas.forEach((a) => a.g.classList.toggle('atenuado', a.o !== d && a.d !== d)); });
      n.addEventListener('mouseleave', () => aristas.forEach((a) => a.g.classList.remove('atenuado')));
      nodos[d] = n;
    });
    ctx.marcarSeleccion = (id) => aristas.forEach((a) => a.g.classList.toggle('sel', a.id === id));
    hacerNavegable(wrap, svg, g);
    nota(cont, 'Dominios y dependencias X-001 a X-032 de la matriz C6 (§1 y §2). Pase el cursor por un dominio para aislar sus dependencias; pulse una flecha para ver su ficha. ' +
      'Las dependencias de R7 (X-033 a X-039) no tienen dominio de origen y destino en la fuente: están en las fichas de las decisiones R7.');
  }

  /* ---------- subvista: módulos ---------- */
  function vistaModulos(cont, ctx) {
    const { distribucion, decisionesDe, ORDEN_NIVEL, NOMBRE_NIVEL } = window.MAPA;
    const box = document.createElement('div'); box.className = 'estructura'; cont.appendChild(box);
    let h = '<p class="seccion-t">Módulos de ruta (Fase 2) y cuestiones de la Fase 1</p><div class="rmods">';
    D.modulos_ruta.forEach((m) => {
      const ds = decisionesDe(m.id), c = distribucion(ds);
      h += `<button type="button" class="rmod" data-mod="${m.id}"><span class="id">${esc(m.id)}${m.codigo_es_del_prototipo ? ' <span class="etq inferido">agrupación del prototipo</span>' : ''}</span><b>${esc(m.nombre)}</b>` +
        `<span class="distrib" title="Decisiones por nivel">${ORDEN_NIVEL.map((k) => (c[k] ? `<span style="width:${(100 * c[k]) / ds.length}%;background:var(--lv-${{ A_juridica: 'a', A_diseno: 'ad', B: 'b', C: 'c', D: 'd', sin_nivel: 'd' }[k]})" title="${NOMBRE_NIVEL[k]}: ${c[k]}"></span>` : '')).join('')}</span>` +
        `<small class="muted">${ds.length} entradas · ${ORDEN_NIVEL.filter((k) => c[k]).map((k) => `${NOMBRE_NIVEL[k]} ${c[k]}`).join(' · ')}</small></button>`;
    });
    h += '</div><p class="seccion-t">Módulos estructurales de la v0.2.1 (M00 a M28, inventario maestro C3 §1)</p><div class="bloques">';
    const bloques = [...new Set(D.modulos_estructurales.map((m) => m.bloque))];
    bloques.forEach((b) => {
      h += `<div class="bloque"><h3>${esc(b)}</h3>`;
      D.modulos_estructurales.filter((m) => m.bloque === b).forEach((m) => {
        h += `<button type="button" class="modcard" data-ir="${m.id}"><span><span class="id">${m.id}</span> <b>${esc(m.nombre)}</b></span>` +
          `<span class="conexiones">${m.cubierto_por.length ? m.cubierto_por.map((r) => `<span class="etq">${r}</span>`).join('') : '<span class="etq warn">sin módulo de ruta que lo declare</span>'}</span></button>`;
      });
      h += '</div>';
    });
    box.innerHTML = h + '</div>';
    box.addEventListener('click', (e) => {
      const r = e.target.closest('[data-mod]'); if (r) return ctx.irModulo(r.dataset.mod);
      const m = e.target.closest('[data-ir]'); if (m) ctx.abrir(m.dataset.ir);
    });
    ctx.marcarSeleccion = () => {};
    const n = document.createElement('p'); n.className = 'muted'; n.style.cssText = 'font-size:12px;margin:16px 0 0;max-width:70ch';
    n.textContent = 'La cobertura M → R sale de la columna «Módulos de la v0.2.1 que cubre» (C3 §2.1) y de la tabla de R7 (C3 §7). La barra de color cuenta las entradas por nivel actual; los niveles compuestos se cuentan por su nivel más cauteloso.';
    box.appendChild(n);
  }

  function nota(cont, txt) {
    const n = document.createElement('div'); n.className = 'nota-vista';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nota-boton'; b.textContent = 'Ocultar nota';
    const p = document.createElement('p'); p.textContent = txt;
    b.onclick = () => { p.hidden = !p.hidden; b.textContent = p.hidden ? 'Cómo leer esta vista' : 'Ocultar nota'; };
    n.append(p, b); cont.appendChild(n);
  }

  window.MAPA.hacerNavegable = hacerNavegable;
  window.MAPA.panorama = function (cont, ctx, sub) {
    cont.innerHTML = '';
    const sv = document.createElement('div'); sv.className = 'subvistas';
    [['rutas', 'Rutas y relaciones'], ['modulos', 'Módulos'], ['dominios', 'Dependencias entre dominios']].forEach(([k, t]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(k === sub));
      b.onclick = () => ctx.ir('panorama-' + k); sv.appendChild(b);
    });
    ({ rutas: vistaRutas, modulos: vistaModulos, dominios: vistaDominios }[sub] || vistaRutas)(cont, ctx);
    cont.appendChild(sv);
  };
})();
