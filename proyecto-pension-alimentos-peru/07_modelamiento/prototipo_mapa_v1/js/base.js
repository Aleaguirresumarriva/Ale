/* Capa de acceso a los datos. La interfaz nunca modifica window.MAPA_DATOS. */
(function () {
  'use strict';
  const D = window.MAPA_DATOS;
  if (!D) { document.body.textContent = 'No se encontró datos/datos.js. Ejecute herramientas/construir_datos.py.'; return; }

  const por = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const idx = {
    decision: por(D.decisiones), ruta: por(D.rutas), relacion: por(D.relaciones), dependencia: por(D.dependencias),
    fila: por(D.matriz), pendiente: por(D.pendientes), hallazgo: por(D.hallazgos), modulo: por(D.modulos_estructurales),
    modruta: por(D.modulos_ruta), etapa: por(D.submodulos), restriccion: por(D.restricciones),
    cambio: por(D.cambios), dusuaria: por(D.decisiones_usuaria), dg: por(D.diagnostico), propuesta: por(D.propuestas_c7),
    bloqueante: por(D.bloqueantes), criterio: por(D.criterios), regla: por(D.reglas_unificadas), derivacion: por(D.derivacion),
    arbol: por(D.arboles), rutaetapa: por(D.rutas_etapas), plazo: por(D.plazos), documento: por(D.documentos), titulo: por(D.titulos), recnodo: por(D.recorrido.nodos), recarista: por(D.recorrido.aristas), casopaso: por(D.caso.pasos),
  };
  const TIPOS = Object.keys(idx);
  const ORDEN_NIVEL = ['A_juridica', 'A_diseno', 'B', 'C', 'D', 'sin_nivel'];
  const ETQ_NIVEL = { A_juridica: 'A', A_diseno: 'A-d', B: 'B', C: 'C', D: 'D', sin_nivel: '—' };
  const NOMBRE_NIVEL = { A_juridica: 'A jurídica', A_diseno: 'A-diseño', B: 'B', C: 'C', D: 'D', sin_nivel: 'Sin nivel' };

  /** Tipo de entidad a partir del ID. */
  function tipoDe(id) {
    for (const t of TIPOS) {
      if (idx[t][id]) return t;
    }
    return null;
  }
  function obtener(id) { const t = tipoDe(id); return t ? { tipo: t, reg: idx[t][id] } : null; }

  /** Sellos de nivel para una decisión: cada nivel presente, en el orden de la fuente. */
  function sellosDecision(d) {
    const ls = d.niveles_presentes || [];
    if (!ls.length) return [{ clase: 'sin_nivel', txt: '—' }];
    return ls.map((l) => {
      if (l === 'A') return { clase: d.tipo_A === 'A-diseño' ? 'A_diseno' : 'A_juridica', txt: d.tipo_A === 'A-diseño' ? 'A-d' : 'A' };
      return { clase: l, txt: l };
    });
  }

  /** Clase visual de una arista o dependencia según su estado textual (solo lectura del texto). */
  function claseEstado(txt) {
    const t = txt || '';
    if (/\bCC\b|Abierto|Tensión|discutid/i.test(t)) return 'CC';
    if (/\bPEND\b|\bVE\b|\bEXT\b|pendiente/i.test(t)) return 'PEND';
    if (/^\s*VT|Coherente/.test(t)) return 'VT';
    return 'NC';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  /** Quita el marcado ** de negrita del Markdown de la exportación (MIG-005). */
  function limpio(s) { return String(s == null ? '' : s).replace(/\*\*/g, ''); }

  /** Texto con IDs convertidos en enlaces navegables (solo si el ID existe). */
  const RE_ID = /\b(R[1-7]-\d{2}(?:\.\d)?|CO-\d[AB]?|TI-\d[AB]?|FI-\d|OP-\d|[A-GI]-\d{3}|P-\d{3}|AH-\d{3}|X-\d{3}|R-[A-Z]{3}-\d{2}|M\d{2}|D\d{1,3}|CV-\d{3}|DG-\d{3}|PR-\d|B\d{2}|K\d|RU-\d{2}|ARB-R\d|PUE-R4|RE-\d{3}|DER-\d{2}|RC-\d{2}|FLX?-\d{2}|CSX?-\d{2}|PZ-\d{3}|SEC-R4|DOC-[A-Z0-9]+|T(?:0[1-9]|1[0-4]))\b/g;
  function enlazar(s) {
    return esc(limpio(s)).replace(RE_ID, (m) => (tipoDe(m) ? `<a href="#" class="id" data-ir="${m}">${m}</a>` : m));
  }

  function decisionesDe(modulo) { return D.decisiones.filter((d) => d.modulo === modulo); }
  function etapasDe(modulo) {
    const declaradas = D.submodulos.filter((s) => s.modulo === modulo);
    const usadas = [...new Set(decisionesDe(modulo).map((d) => d.etapa))];
    const extra = usadas.filter((u) => !declaradas.some((s) => s.id === u)).map((u) => ({
      id: u, modulo, nombre: u.replace(/^R3\.C:/, ''), contenido: '', sin_submodulo: true,
      origen: { archivo: 'ZIP datos/decisiones.csv (F-008)', seccion: 'Fase 2 §17 (R3, bloque C): valor literal del campo «sub»' },
    }));
    return [...declaradas, ...extra];
  }
  function distribucion(lista) {
    const c = Object.fromEntries(ORDEN_NIVEL.map((k) => [k, 0]));
    lista.forEach((d) => { c[d.nivel_visual] = (c[d.nivel_visual] || 0) + 1; });
    return c;
  }
  const ACTORES = [...new Set(D.decisiones.map((d) => (d.actor && d.actor !== '—' ? d.actor : '(no indicado)')))].sort((a, b) => a.localeCompare(b, 'es'));
  const actorDe = (d) => (d.actor && d.actor !== '—' ? d.actor : '(no indicado)');

  /* ---------- marcas de revisión (solo en este navegador; se exportan como JSON) ---------- */
  const CLAVE_REV = 'mapa-alimentos-revision-v1';
  function leerRev() { try { return JSON.parse(localStorage.getItem(CLAVE_REV) || '{}'); } catch (e) { return {}; } }
  let REV = leerRev();
  const revision = {
    todas: () => REV,
    de: (id) => REV[id] || null,
    poner(id, estado, nota) {
      if (!estado && !nota) delete REV[id]; else REV[id] = { estado, nota: nota || '', fecha: new Date().toISOString().slice(0, 16).replace('T', ' ') };
      try { localStorage.setItem(CLAVE_REV, JSON.stringify(REV)); } catch (e) { /* sin almacenamiento: se conserva en memoria */ }
    },
    importar(obj) { Object.assign(REV, obj || {}); try { localStorage.setItem(CLAVE_REV, JSON.stringify(REV)); } catch (e) {} },
    exportar: () => JSON.stringify({ proyecto: 'Mapa AS-IS alimentos (Perú)', version_base: D.meta.version_fuente, exportado: new Date().toISOString(), marcas: REV }, null, 1),
  };
  const ETQ_REV = { correcto: 'Correcto', dudoso: 'Dudoso', error: 'Error' };

  /** Plazos de una decisión: propios (explícitos o del texto) y de las filas que cita (marcados). */
  function plazosDe(d) { return (d.plazos || []).map((x) => ({ ...x, reg: idx.plazo[x.id] })).filter((x) => x.reg); }
  function plazosEtapa(etapaId) { return D.plazos.filter((p) => p.etapa === etapaId && !p.decisiones.length); }

  /** Registros de entradas y salidas de un destino (decisión, ruta, etapa o módulo). */
  const ES_POR = {};
  D.entradas_salidas.forEach((e) => { (ES_POR[e.tipo_destino + ':' + e.destino] = ES_POR[e.tipo_destino + ':' + e.destino] || []).push(e); });
  function esDe(tipo, id) { return ES_POR[tipo + ':' + id] || []; }
  /** Entradas y salidas agregadas de una etapa: las de sus decisiones y las registradas en la etapa. */
  function esEtapa(etapaId) {
    const ds = D.decisiones.filter((d) => d.etapa === etapaId).map((d) => d.id);
    return D.entradas_salidas.filter((e) => (e.tipo_destino === 'decision' && ds.includes(e.destino)) || (e.tipo_destino === 'etapa' && e.destino === etapaId));
  }

  window.MAPA = { esDe, esEtapa, plazosDe, plazosEtapa, TIPOS, revision, ETQ_REV, FILAS_ORIG: window.MAPA_FILAS_ORIG || {}, D, idx, tipoDe, obtener, sellosDecision, claseEstado, esc, limpio, enlazar, decisionesDe, etapasDe, distribucion,
    ORDEN_NIVEL, ETQ_NIVEL, NOMBRE_NIVEL, ACTORES, actorDe };
})();
