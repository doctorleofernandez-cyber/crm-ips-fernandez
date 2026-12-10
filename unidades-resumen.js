/* ════════ ASEO DE UNIDADES Y CUBÍCULOS · PROTOCOLO, CALIFICACIÓN Y AVANCE (clínica y laboratorio) ════════
   Lo usan unidades.html (tarjeta de estrellas arriba a la izquierda) y los paneles del CEO y de la gerente.
   Calificación de 1 a 5 estrellas, como en Marketing:
     · Cada día: mitad el cumplimiento (inicio y cierre reportados en cada unidad + pasos del protocolo marcados)
       y mitad la calificación de la gerente general tras revisar (si aún no calificó, cuenta solo el cumplimiento).
     · Cada persona: promedio de lo completo de sus reportes (pasos marcados) combinado con la nota
       de la gerente de los días en que reportó. Equipo: promedio de los días del mes. */
(function () {
  var MOMENTOS = {
    inicio: { ic: '🌅', n: 'Inicio de jornada', d: 'Antes del primer paciente.' },
    entre: { ic: '🔄', n: 'Entre pacientes', d: 'Después de cada paciente, antes de recibir al siguiente.' },
    cierre: { ic: '🌙', n: 'Cierre de jornada', d: 'Al terminar el último paciente.' },
    profunda: { ic: '🧽', n: 'Desinfección profunda (semanal)', d: 'Una vez por semana, normalmente el sábado al cierre.' }
  };
  var PROTOCOLO = {
    inicio: {
      unidad: ['Purgar mangueras, jeringa triple y piezas de mano (2 minutos)', 'Desinfectar sillón, cabezal, apoyabrazos y pedal', 'Desinfectar lámpara (mango y brazo), bandeja y mesa de instrumental', 'Limpiar escupidera y verificar succión y eyector', 'Poner barreras nuevas (mango de lámpara, jeringa, controles)'],
      cubiculo: ['Revisar que el piso y los mesones estén limpios', 'Verificar insumos: guantes, tapabocas, desinfectante, toallas, jabón', 'Guardianes y canecas con bolsa del color correcto', 'Lavamanos limpio con jabón y toallas']
    },
    entre: {
      unidad: ['Retirar y desechar barreras usadas', 'Desinfectar superficies de contacto (sillón, lámpara, bandeja, controles)', 'Purgar piezas de mano y jeringa triple (20 a 30 segundos)', 'Aspirar agua por la succión y limpiar la escupidera', 'Poner barreras nuevas'],
      cubiculo: ['Llevar el instrumental usado a esterilización', 'Desechar residuos en la caneca del color correcto', 'Limpiar el mesón de trabajo']
    },
    cierre: {
      unidad: ['Aspirar solución desinfectante por la succión y el eyector', 'Lavar y desinfectar la escupidera', 'Limpiar y desinfectar toda la unidad (sillón, lámpara, bandeja, mangueras)', 'Retirar barreras y dejar la unidad seca', 'Apagar la unidad y el compresor (o según indicación)'],
      cubiculo: ['Barrer y trapear el piso con desinfectante', 'Limpiar mesones, gabinetes y lavamanos', 'Vaciar canecas y entregar residuos a la ruta sanitaria', 'Llevar todo el instrumental a esterilización', 'Dejar el cubículo ordenado']
    },
    profunda: {
      unidad: ['Desinfectar las líneas de agua de la unidad', 'Limpiar o cambiar el filtro de succión', 'Limpiar a fondo la base del sillón, el pedal y las mangueras', 'Revisar fugas o daños y reportarlos'],
      cubiculo: ['Lavar paredes, puertas y manijas', 'Limpiar el interior de gabinetes y cajones', 'Lavar canecas', 'Revisar fechas de vencimiento de insumos']
    }
  };
  // Una por empresa: clínica ('unidades_*') y laboratorio ('unidades_lab_*'). unidades.html?esp=lab usa el laboratorio.
  var ESPU = /(^|[?&])esp=lab/.test(location.search) && /unidades\.html/.test(location.pathname) ? 'lab' : 'ips';
  function K(k) { return ESPU === 'lab' ? k.replace(/^unidades_/, 'unidades_lab_') : k; }
  function leer(k, d) { k = K(k); try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function con(esp, fn) { var antes = ESPU; ESPU = esp || ESPU; try { return fn(); } finally { ESPU = antes; } }
  function hoy() { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); }
  var aCinco = function (p) { return Math.max(1, Math.min(5, 1 + 4 * p)); };
  function dia(f) {
    var U = leer('unidades_lista', []).filter(function (u) { return u.activa !== false; });
    var R = leer('unidades_reg', []).filter(function (r) { return r.fecha === f; });
    var q = leer('unidades_calif', []).filter(function (x) { return x.fecha === f; })[0];
    var tiene = function (u, m) { return R.some(function (r) { return r.unidad === u.id && r.momento === m; }); };
    var inicios = U.filter(function (u) { return tiene(u, 'inicio'); }).length, cierres = U.filter(function (u) { return tiene(u, 'cierre'); }).length;
    var comp = R.length ? R.reduce(function (a, r) { return a + (r.total ? r.hechos.length / r.total : 1); }, 0) / R.length : null;
    var nota = null;
    if (R.length || q) {
      var cobertura = U.length ? (inicios + cierres) / (2 * U.length) : 0;
      var cum = R.length ? aCinco(f < hoy() ? (cobertura + comp) / 2 : comp) : null;   // hoy todavía no se exige el cierre
      nota = cum != null && q ? (cum + q.estrellas) / 2 : (q ? q.estrellas : cum);
    }
    var P = {}; R.forEach(function (r) { if (!r.por) return; (P[r.por] = P[r.por] || []).push(r.total ? r.hechos.length / r.total : 1); });
    return { fecha: f, unidades: U.length, inicios: inicios, cierres: cierres, entre: R.filter(function (r) { return r.momento === 'entre'; }).length, reportes: R.length, completitud: comp, calif: q || null, nota: nota, personas: P };
  }
  function mes(ym) {
    ym = ym || hoy().slice(0, 7);
    var dias = [], f = ym + '-01', fin = hoy();
    while (f.slice(0, 7) === ym && f <= fin) { if (f >= '2026-12-01') dias.push(dia(f)); var d = new Date(f + 'T12:00:00'); d.setDate(d.getDate() + 1); f = d.toLocaleDateString('en-CA'); }
    var con = dias.filter(function (x) { return x.nota != null; });
    var equipo = con.length ? con.reduce(function (a, x) { return a + x.nota; }, 0) / con.length : null;
    var P = {};
    dias.forEach(function (x) { Object.keys(x.personas).forEach(function (p) {
      var c = x.personas[p].reduce(function (a, b) { return a + b; }, 0) / x.personas[p].length, n = aCinco(c);
      (P[p] = P[p] || { s: 0, d: 0, rep: 0 }); P[p].s += x.calif ? (n + x.calif.estrellas) / 2 : n; P[p].d++; P[p].rep += x.personas[p].length;
    }); });
    var personas = Object.keys(P).map(function (p) { return { nombre: p, nota: P[p].s / P[p].d, dias: P[p].d, reportes: P[p].rep }; }).sort(function (a, b) { return b.nota - a.nota; });
    var Q = dias.filter(function (x) { return x.calif; });
    var conRep = dias.filter(function (x) { return x.reportes; });
    return { equipo: equipo, personas: personas, gerente: Q.length ? Q.reduce(function (a, x) { return a + x.calif.estrellas; }, 0) / Q.length : null,
      porCalificar: dias.filter(function (x) { return x.reportes && !x.calif && x.fecha < hoy(); }).length,
      sinCierre: dias.filter(function (x) { return x.fecha < hoy() && x.reportes && x.cierres < x.unidades; }).length,
      completitud: conRep.length ? conRep.reduce(function (a, x) { return a + (x.completitud || 0); }, 0) / conRep.length : null, hoy: dia(hoy()) };
  }
  var est = function (n) { var e = Math.round(n); return '★'.repeat(e) + '☆'.repeat(5 - e); };
  var f1 = function (n) { return n.toFixed(1).replace('.', ','); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function tarjeta() {
    var m = mes();
    if (m.equipo == null && !m.personas.length) return '<div style="display:inline-flex;align-items:center;gap:8px;background:#fffaf0;border:1px solid #ead9b0;border-radius:14px;padding:9px 12px;margin-bottom:14px;font-size:12px;color:#8a867c">⭐ La calificación aparece cuando haya reportes o la gerente califique.</div>';
    return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fffaf0;border:1px solid #ead9b0;border-radius:14px;padding:9px 12px;margin-bottom:14px;max-width:100%" title="Cada día: mitad cumplimiento del protocolo (inicio, cierre y pasos marcados), mitad calificación de la gerente general tras revisar.">' +
      '<div style="display:flex;align-items:center;gap:8px;padding-right:10px;border-right:1px solid #ead9b0"><div style="font:700 26px \'Playfair Display\',serif;color:#8a6a2a;line-height:1">' + (m.equipo == null ? '—' : f1(m.equipo)) + '</div><div><div style="color:#d4a62a;font-size:14px;letter-spacing:1px">' + (m.equipo == null ? '☆☆☆☆☆' : est(m.equipo)) + '</div><div style="font-size:11px;color:#8a867c;line-height:1.3">Auxiliares e higienistas · este mes<br>' + (m.completitud == null ? '' : 'protocolo ' + Math.round(m.completitud * 100) + '%') + (m.gerente == null ? ' · sin calificar' : ' · gerente ' + f1(m.gerente) + '★') + '</div></div></div>' +
      m.personas.map(function (p) { return '<span style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #eee3c8;border-radius:20px;padding:4px 10px;font-size:12px;color:#3a362e" title="' + p.reportes + ' reportes en ' + p.dias + ' días">👤 ' + esc(p.nombre) + ' <b style="color:#8a6a2a">' + f1(p.nota) + '</b> <span style="color:#d4a62a;font-size:11px">' + est(p.nota) + '</span></span>'; }).join('') + '</div>';
  }
  function panel(esp) { if (esp && esp !== ESPU) return con(esp, function () { return panel(); }); if (!esp && ESPU === 'ips' && !/unidades\.html/.test(location.pathname)) return panel('ips') + panel('lab');
    var m = mes(), h = m.hoy;
    if (ESPU === 'lab' && !h.unidades && m.equipo == null) return '';   // el laboratorio aún no tiene puestos registrados
    return '<div class="panel"><h3>🦷 Aseo de unidades y cubículos · ' + (ESPU === 'lab' ? 'Laboratorio' : 'Clínica') + '</h3><div class="ph">Reportes del personal' + (ESPU === 'lab' ? ' del laboratorio' : ': auxiliares de odontología e higienistas') + '; la calificación combina el protocolo cumplido y la revisión de la gerente general.</div>' +
      '<div style="background:#fff;border:1px solid rgba(180,154,98,.22);border-radius:14px;padding:12px 14px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="color:#d4a62a;font-size:18px">' + (m.equipo == null ? '☆☆☆☆☆ <span style="font-size:12px;color:#8a867c">sin datos aún</span>' : est(m.equipo) + ' <b style="color:#8a6a2a;font-size:15px">' + f1(m.equipo) + '</b>') + '</div><a href="unidades.html" style="font-size:12px;color:#8a6a2a;font-weight:600">Abrir →</a></div>' +
      '<div style="font-size:12.5px;color:#5a564d;line-height:1.7;margin-top:4px">Hoy: inicio <b>' + h.inicios + '/' + h.unidades + '</b> · entre pacientes <b>' + h.entre + '</b> · cierre <b>' + h.cierres + '/' + h.unidades + '</b>' + (h.completitud != null ? ' · protocolo ' + Math.round(h.completitud * 100) + ' %' : '') + (h.calif ? ' · gerente ' + est(h.calif.estrellas) : '') + '<br>' +
      'Mes: protocolo ' + (m.completitud == null ? '—' : Math.round(m.completitud * 100) + ' %') + ' · gerente ' + (m.gerente == null ? 'sin calificar' : f1(m.gerente) + ' ★') +
      (m.sinCierre ? ' · <b style="color:#a5372b">' + m.sinCierre + ' día(s) con unidades sin cierre</b>' : '') + (m.porCalificar ? ' · <b style="color:#9a6b0c">' + m.porCalificar + ' por calificar</b>' : '') +
      (m.personas.length ? '<br>' + m.personas.map(function (p) { return '👤 ' + esc(p.nombre) + ' ' + f1(p.nota) + '★'; }).join(' · ') : '') + '</div></div></div>';
  }
  // Protocolo vigente: el que ajustó la gerente ('unidades_protocolo') o el de referencia
  function protocolo() {
    var o = leer('unidades_protocolo', null) || {}, r = {};
    Object.keys(momentos()).forEach(function (m) { if (!PROTOCOLO[m]) { r[m] = { unidad: (o[m] && Array.isArray(o[m].unidad)) ? o[m].unidad : [], cubiculo: (o[m] && Array.isArray(o[m].cubiculo)) ? o[m].cubiculo : [] }; return; } r[m] = { unidad: (o[m] && Array.isArray(o[m].unidad)) ? o[m].unidad : PROTOCOLO[m].unidad.slice(), cubiculo: (o[m] && Array.isArray(o[m].cubiculo)) ? o[m].cubiculo : PROTOCOLO[m].cubiculo.slice() }; });
    return r;
  }
  // Protocolos nuevos que crean la gerente o las higienistas: 'unidades_protocolo'._nuevos = [ {id, n, ic, d} ]
  function nuevos() { var o = leer('unidades_protocolo', null) || {}; return Array.isArray(o._nuevos) ? o._nuevos.filter(function (x) { return x && x.id && x.n; }) : []; }
  function momentos() { var r = {}; Object.keys(MOMENTOS).forEach(function (k) { r[k] = MOMENTOS[k]; }); nuevos().forEach(function (x) { r[x.id] = { ic: x.ic || '📋', n: x.n, d: x.d || '', nuevo: true }; }); return r; }
  window.UnidadesResumen = { esp: function () { return ESPU; }, clave: K, con: con, MOMENTOS: MOMENTOS, momentos: momentos, nuevos: nuevos, PROTOCOLO: PROTOCOLO, protocolo: protocolo, dia: dia, mes: mes, tarjeta: tarjeta, panel: panel };
})();
