/* ════════ ASEO · CALIFICACIÓN Y AVANCE ════════
   Lo usan aseo.html (tarjeta de estrellas arriba a la izquierda) y los paneles del CEO y del
   gerente general (ceo.html, gerencia.html: cómo van los avances del aseo en las dos empresas).
   Calificación de 1 a 5 estrellas, como en Marketing:
     · Cada día: mitad el cumplimiento de las tareas del horario (hechas / programadas) y mitad la
       calificación del gerente general tras revisar (si aún no calificó, cuenta solo el cumplimiento).
       Si el reporte del día no se cerró, ese día pierde medio punto.
     · Equipo: promedio de los días del mes. Cada persona: promedio de los días en que trabajó. */
(function () {
  var DIAS_N = [7, 1, 2, 3, 4, 5, 6];
  function leer(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function hoy() { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); }
  function diaSemana(f) { return DIAS_N[new Date(f + 'T12:00:00').getDay()]; }
  function toca(t, f) {
    if (t.activa === false) return false;
    if (t.frecuencia === 'semana') return (t.dias || []).indexOf(diaSemana(f)) >= 0;
    if (t.frecuencia === 'mes') return Number(t.diaMes) === Number(f.slice(8, 10));
    if (t.frecuencia === 'fecha') return t.fecha === f;
    return !(t.dias && t.dias.length) || t.dias.indexOf(diaSemana(f)) >= 0;
  }
  function turnos(t) { var h = (t.horas || []).filter(Boolean); return h.length ? h : ['']; }
  var aCinco = function (p) { return Math.max(1, Math.min(5, 1 + 4 * p)); };

  function dia(esp, f) {
    var T = leer('aseo_tareas_' + esp, []), R = leer('aseo_registro_' + esp, []).filter(function (r) { return r.fecha === f; });
    var prog = 0, hechas = 0;
    T.filter(function (t) { return toca(t, f); }).forEach(function (t) {
      turnos(t).forEach(function (h) { prog++; if (R.some(function (r) { return r.tipo === 'tarea' && r.tareaId === t.id && (r.turno || '') === (h || ''); })) hechas++; });
    });
    var c = leer('aseo_cierre_' + esp, []).filter(function (x) { return x.fecha === f; })[0];
    var q = leer('aseo_calif_' + esp, []).filter(function (x) { return x.fecha === f; })[0];
    var activo = prog > 0 || R.length > 0 || !!c || !!q;
    var nota = null;
    if (activo && (prog || q)) {
      var cum = prog ? aCinco(hechas / prog) : null;
      nota = cum != null && q ? (cum + q.estrellas) / 2 : (q ? q.estrellas : cum);
      if (!c && f < hoy()) nota = Math.max(1, nota - 0.5);
    }
    var personas = {}; R.forEach(function (r) { if (r.por) personas[r.por] = true; }); if (c && c.por) personas[c.por] = true;
    return { fecha: f, prog: prog, hechas: hechas, cerrado: !!c, calif: q || null, nota: nota, personas: Object.keys(personas), mandados: R.filter(function (r) { return r.tipo === 'mandado'; }).length };
  }
  function mes(esp, ym) {
    ym = ym || hoy().slice(0, 7);
    var dias = [], f = ym + '-01', fin = hoy();
    while (f.slice(0, 7) === ym && f <= fin) { if (f >= '2026-12-01') dias.push(dia(esp, f)); var d = new Date(f + 'T12:00:00'); d.setDate(d.getDate() + 1); f = d.toLocaleDateString('en-CA'); }
    var conNota = dias.filter(function (x) { return x.nota != null; });
    var equipo = conNota.length ? conNota.reduce(function (a, x) { return a + x.nota; }, 0) / conNota.length : null;
    var P = {};
    conNota.forEach(function (x) { x.personas.forEach(function (p) { (P[p] = P[p] || []).push(x.nota); }); });
    var personas = Object.keys(P).map(function (p) { return { nombre: p, nota: P[p].reduce(function (a, b) { return a + b; }, 0) / P[p].length, dias: P[p].length }; }).sort(function (a, b) { return b.nota - a.nota; });
    var prog = dias.reduce(function (a, x) { return a + x.prog; }, 0), hechas = dias.reduce(function (a, x) { return a + x.hechas; }, 0);
    var Q = dias.filter(function (x) { return x.calif; });
    return { equipo: equipo, personas: personas, cumplimiento: prog ? hechas / prog : null, sinCerrar: dias.filter(function (x) { return !x.cerrado && x.fecha < hoy() && (x.prog || x.mandados); }).length,
      porCalificar: dias.filter(function (x) { return x.cerrado && !x.calif; }).length, gerente: Q.length ? Q.reduce(function (a, x) { return a + x.calif.estrellas; }, 0) / Q.length : null, hoy: dia(esp, hoy()) };
  }
  var est = function (n) { var e = Math.round(n); return '★'.repeat(e) + '☆'.repeat(5 - e); };
  var f1 = function (n) { return n.toFixed(1).replace('.', ','); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* Tarjeta de estrellas (arriba a la izquierda en aseo.html) */
  function tarjeta(esp) {
    var m = mes(esp);
    if (m.equipo == null && !m.personas.length) return '<div style="display:inline-flex;align-items:center;gap:8px;background:#fffaf0;border:1px solid #ead9b0;border-radius:14px;padding:9px 12px;margin-bottom:14px;font-size:12px;color:#8a867c">⭐ La calificación aparece cuando haya tareas hechas o el gerente califique.</div>';
    return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fffaf0;border:1px solid #ead9b0;border-radius:14px;padding:9px 12px;margin-bottom:14px;max-width:100%" title="Cada día: mitad cumplimiento de tareas, mitad calificación del gerente general tras revisar. Sin cerrar el reporte, el día pierde medio punto.">' +
      '<div style="display:flex;align-items:center;gap:8px;padding-right:10px;border-right:1px solid #ead9b0"><div style="font:700 26px \'Playfair Display\',serif;color:#8a6a2a;line-height:1">' + (m.equipo == null ? '—' : f1(m.equipo)) + '</div><div><div style="color:#d4a62a;font-size:14px;letter-spacing:1px">' + (m.equipo == null ? '☆☆☆☆☆' : est(m.equipo)) + '</div><div style="font-size:11px;color:#8a867c;line-height:1.3">Servicios generales · este mes<br>' + (m.cumplimiento == null ? '' : 'tareas ' + Math.round(m.cumplimiento * 100) + '%') + (m.gerente == null ? ' · sin calificar' : ' · gerente ' + f1(m.gerente) + '★') + '</div></div></div>' +
      m.personas.map(function (p) { return '<span style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #eee3c8;border-radius:20px;padding:4px 10px;font-size:12px;color:#3a362e" title="' + p.dias + ' días">👤 ' + esc(p.nombre) + ' <b style="color:#8a6a2a">' + f1(p.nota) + '</b> <span style="color:#d4a62a;font-size:11px">' + est(p.nota) + '</span></span>'; }).join('') + '</div>';
  }

  /* Panel del CEO y del gerente general: cómo van los avances del aseo en las dos empresas */
  function panel() {
    var fila = function (esp, nom, url) {
      var m = mes(esp), h = m.hoy;
      return '<div style="flex:1;min-width:260px;background:#fff;border:1px solid rgba(180,154,98,.22);border-radius:14px;padding:12px 14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:14.5px">' + nom + '</b><a href="' + url + '" style="font-size:12px;color:#8a6a2a;font-weight:600">Abrir →</a></div>' +
        '<div style="color:#d4a62a;font-size:18px;margin-top:4px">' + (m.equipo == null ? '☆☆☆☆☆ <span style="font-size:12px;color:#8a867c">sin datos aún</span>' : est(m.equipo) + ' <b style="color:#8a6a2a;font-size:15px">' + f1(m.equipo) + '</b>') + '</div>' +
        '<div style="font-size:12.5px;color:#5a564d;line-height:1.7;margin-top:4px">' +
        'Hoy: <b>' + h.hechas + ' de ' + h.prog + '</b> tareas' + (h.prog ? ' (' + Math.round(h.hechas / h.prog * 100) + ' %)' : '') + ' · ' + (h.cerrado ? '✔ reporte cerrado' : 'reporte abierto') + (h.calif ? ' · gerente ' + est(h.calif.estrellas) : '') + '<br>' +
        'Mes: tareas ' + (m.cumplimiento == null ? '—' : Math.round(m.cumplimiento * 100) + ' %') + ' · gerente ' + (m.gerente == null ? 'sin calificar' : f1(m.gerente) + ' ★') +
        (m.sinCerrar ? ' · <b style="color:#a5372b">' + m.sinCerrar + ' día(s) sin reporte</b>' : '') + (m.porCalificar ? ' · <b style="color:#9a6b0c">' + m.porCalificar + ' por calificar</b>' : '') + '</div></div>';
    };
    return '<div class="panel"><h3>🧹 Aseo y servicios generales</h3><div class="ph">Avance del día y del mes en cada empresa; la calificación combina las tareas cumplidas y la revisión del gerente general.</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' + fila('ips', '🏥 Clínica', 'aseo.html') + fila('lab', '🦷 Laboratorio', 'aseo.html?esp=lab') + '</div></div>';
  }
  window.AseoResumen = { dia: dia, mes: mes, tarjeta: tarjeta, panel: panel };
})();
