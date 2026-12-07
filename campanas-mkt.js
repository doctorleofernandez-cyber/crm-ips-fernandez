/* ════════ MARKETING · CAMPAÑAS Y MÉTRICAS (TRAFFICKER) ════════
   El trafficker (rol trafficker_mkt) sube las métricas de cada campaña por canal, sus observaciones
   y las mejoras que propone. El encargado de marketing, el gerente y el CEO lo revisan y marcan las
   mejoras como aplicadas. Cada empresa lo suyo: marketing.html = clínica, ?esp=lab = laboratorio.
     'mkt_campanas' / 'lab_mkt_campanas' = [ {id, mes:'AAAA-MM', canal, campana, objetivo, inversion, alcance,
        impresiones, clics, resultados, tipoResultado, observaciones, mejoras, mejoraEstado:'propuesta'|'aplicada',
        revision, por, creado} ]
   Lo dibuja inversion-mkt.js en la pestaña «📈 Campañas y métricas» (CampanasMkt.pintar). */
(function () {
  var ESPC = new URLSearchParams(location.search).get('esp') === 'lab' ? 'lab' : 'ips';
  var K = ESPC === 'lab' ? 'lab_mkt_campanas' : 'mkt_campanas';
  var CANALES = [
    ['meta', '📱', 'Meta Ads (Facebook e Instagram)'], ['instagram', '📸', 'Instagram (orgánico)'], ['facebook', '👍', 'Facebook (orgánico)'],
    ['google', '🔎', 'Google Ads'], ['tiktok', '🎵', 'TikTok Ads'], ['youtube', '▶️', 'YouTube Ads'], ['linkedin', '💼', 'LinkedIn'],
    ['whatsapp', '💬', 'WhatsApp'], ['correo', '✉️', 'Correo / e-mail'], ['otro', '📌', 'Otro']];
  var RESULTADOS = ['Conversaciones de WhatsApp', 'Leads / formularios', 'Citas agendadas', 'Ventas', 'Visitas a la web', 'Seguidores', 'Reproducciones'];
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var MES_INICIO = '2026-12';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var plata = function (v) { return '$' + Math.round(Number(v) || 0).toLocaleString('es-CO'); };
  var num = function (v) { return Math.round(Number(v) || 0).toLocaleString('es-CO'); };
  var pct = function (v) { return (Math.round(v * 1000) / 10).toLocaleString('es-CO') + ' %'; };
  var hoy = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); };
  var MES = hoy().slice(0, 7) < MES_INICIO ? MES_INICIO : hoy().slice(0, 7), FCANAL = '';
  var nid = function () { return 'cp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  function leer() { try { var d = JSON.parse(localStorage.getItem(K)); return Array.isArray(d) ? d : []; } catch (e) { return []; } }
  function guardar(d) { localStorage.setItem(K, JSON.stringify(d)); if (window.Nube && Nube.subirYa) Nube.subirYa(); }
  function yo() { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'); return (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === uid; })[0] || {}; } catch (e) { return {}; } }
  var puede = function () { return typeof window.puedeEditar !== 'function' || window.puedeEditar('mkt'); };
  // Revisan y marcan mejoras aplicadas: encargado de marketing, gerente general, CEO y el Dr. Leo
  var revisa = function () { var u = yo(); return !!(u.owner || ['ceo', 'gerente', 'admin_mkt'].indexOf(u.rol) >= 0) || !(localStorage.getItem('usuarios_sistema') || '').length; };
  var canal = function (id) { return CANALES.filter(function (c) { return c[0] === id; })[0] || CANALES[CANALES.length - 1]; };
  var mesTxt = function (m) { return MESES[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4); };
  function aviso(t) { if (typeof window.avisoFlotante === 'function') window.avisoFlotante(t); else if (typeof window.toast === 'function') window.toast(t); else alert(t); }
  function calc(x) {
    var inv = Number(x.inversion) || 0, imp = Number(x.impresiones) || 0, cl = Number(x.clics) || 0, r = Number(x.resultados) || 0;
    return { ctr: imp ? cl / imp : null, cpc: cl ? inv / cl : null, cpm: imp ? inv / imp * 1000 : null, cpr: r ? inv / r : null };
  }

  function pintar() {
    var cont = document.getElementById('mkCamp'); if (!cont) return;
    var L = leer().filter(function (x) { return x.mes === MES; }), rw = puede();
    var V = FCANAL ? L.filter(function (x) { return x.canal === FCANAL; }) : L;
    var S = function (A, k) { return A.reduce(function (s, x) { return s + (Number(x[k]) || 0); }, 0); };
    var inv = S(L, 'inversion'), res = S(L, 'resultados'), imp = S(L, 'impresiones'), cl = S(L, 'clics');
    var pend = leer().filter(function (x) { return x.mejoras && x.mejoraEstado !== 'aplicada'; }).length;
    var ops = []; for (var i = -1; i < 18; i++) { var dt = new Date(Number(hoy().slice(0, 4)), Number(hoy().slice(5, 7)) - 1 - i, 1); ops.push(dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0')); }
    ops = ops.filter(function (m) { return m >= MES_INICIO; }); if (ops.indexOf(MES) < 0) ops.unshift(MES);
    var h = '<div class="panel"><div class="panel-head" style="flex-wrap:wrap;gap:10px"><div class="ph-title">📈 Campañas y métricas · ' + (ESPC === 'lab' ? 'Laboratorio Fernández' : 'IPS Fernández O&amp;M') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><select class="sel" onchange="CampanasMkt.mes(this.value)">' + ops.map(function (m) { return '<option value="' + m + '"' + (m === MES ? ' selected' : '') + '>' + mesTxt(m) + '</option>'; }).join('') + '</select>' +
      (rw ? '<button class="btn-primary" onclick="CampanasMkt.form()">＋ Subir métricas de una campaña</button>' : '') + '</div></div>' +
      '<div style="font-size:12.5px;color:#8a867c;margin:-4px 0 12px">El trafficker sube aquí las métricas de cada campaña por canal, sus observaciones y las mejoras que propone. El encargado de marketing, el gerente y el CEO las revisan y marcan las mejoras aplicadas. Todo en pesos colombianos.</div>' +
      '<div class="stats-grid" style="margin-bottom:14px">' +
      '<div class="stat-card"><div class="stat-label">Inversión en pauta · ' + mesTxt(MES).toLowerCase() + '</div><div class="stat-value">' + plata(inv) + '</div><div class="stock-min">' + L.length + ' campaña(s)</div></div>' +
      '<div class="stat-card"><div class="stat-label">Resultados</div><div class="stat-value">' + num(res) + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Costo por resultado</div><div class="stat-value">' + (res ? plata(inv / res) : '—') + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">CTR (clics / impresiones)</div><div class="stat-value">' + (imp ? pct(cl / imp) : '—') + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Mejoras sin aplicar</div><div class="stat-value" style="color:' + (pend ? '#9a6b0c' : '#2f7a2a') + '">' + pend + '</div></div></div>';
    // Resumen por canal
    var porCanal = CANALES.map(function (c) { var A = L.filter(function (x) { return x.canal === c[0]; }); return { c: c, A: A }; }).filter(function (r) { return r.A.length; });
    if (porCanal.length) {
      h += '<div style="font-weight:700;color:#6b5428;font-size:13.5px;margin:6px 0 6px">Resumen por canal</div><div style="overflow-x:auto"><table class="tabla" style="width:100%;border-collapse:collapse;font-size:13px;min-width:640px"><thead><tr style="text-align:left;color:#8a7444"><th>Canal</th><th>Campañas</th><th>Inversión</th><th>Impresiones</th><th>Clics</th><th>CTR</th><th>Resultados</th><th>Costo por resultado</th></tr></thead><tbody>' +
        porCanal.map(function (r) { var i2 = S(r.A, 'inversion'), im = S(r.A, 'impresiones'), c2 = S(r.A, 'clics'), rs = S(r.A, 'resultados');
          return '<tr style="border-top:1px solid #f0e8d6;cursor:pointer" onclick="CampanasMkt.filtro(\'' + r.c[0] + '\')"><td>' + r.c[1] + ' ' + esc(r.c[2]) + '</td><td>' + r.A.length + '</td><td>' + plata(i2) + '</td><td>' + num(im) + '</td><td>' + num(c2) + '</td><td>' + (im ? pct(c2 / im) : '—') + '</td><td>' + num(rs) + '</td><td><b>' + (rs ? plata(i2 / rs) : '—') + '</b></td></tr>'; }).join('') + '</tbody></table></div>';
    }
    // Reportes de campaña
    h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:18px 0 6px"><div style="font-weight:700;color:#6b5428;font-size:13.5px">Campañas, observaciones y mejoras' + (FCANAL ? ' · ' + esc(canal(FCANAL)[2]) + ' <a style="color:#8a6a2a;font-weight:600;cursor:pointer;font-size:12px" onclick="CampanasMkt.filtro(\'\')">(ver todas)</a>' : '') + '</div></div>';
    if (!V.length) h += '<div style="text-align:center;color:#8a867c;padding:26px 10px;font-size:13px">Todavía no hay campañas en ' + mesTxt(MES).toLowerCase() + '.' + (rw ? ' Toque «＋ Subir métricas de una campaña».' : '') + '</div>';
    V.slice().sort(function (a, b) { return String(b.creado).localeCompare(String(a.creado)); }).forEach(function (x) {
      var c = canal(x.canal), k = calc(x), ap = x.mejoraEstado === 'aplicada';
      h += '<div style="border:1px solid #eee3c8;border-radius:14px;padding:12px 14px;margin-bottom:10px;background:#fff">' +
        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><div style="font-weight:700;font-size:14.5px">' + c[1] + ' ' + esc(x.campana) + '</div><div style="font-size:12px;color:#8a867c">' + esc(c[2]) + (x.objetivo ? ' · objetivo: ' + esc(x.objetivo) : '') + ' · subió ' + esc(x.por || '—') + '</div></div>' +
        (rw ? '<button class="btn-sec" style="padding:5px 12px;font-size:12px" onclick="CampanasMkt.form(\'' + x.id + '\')">Editar</button>' : '') + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:#3a362e;margin:8px 0">' +
        '<span>💰 <b>' + plata(x.inversion) + '</b></span><span>👁️ Alcance ' + num(x.alcance) + '</span><span>📊 Impresiones ' + num(x.impresiones) + '</span><span>👆 Clics ' + num(x.clics) + '</span>' +
        '<span>CTR <b>' + (k.ctr == null ? '—' : pct(k.ctr)) + '</b></span><span>CPC ' + (k.cpc == null ? '—' : plata(k.cpc)) + '</span><span>CPM ' + (k.cpm == null ? '—' : plata(k.cpm)) + '</span>' +
        '<span>🎯 ' + num(x.resultados) + ' ' + esc((x.tipoResultado || 'resultados').toLowerCase()) + ' · <b>' + (k.cpr == null ? '—' : plata(k.cpr) + ' c/u') + '</b></span></div>' +
        (x.observaciones ? '<div style="font-size:13px;margin-top:4px"><b>📝 Observaciones:</b> ' + esc(x.observaciones) + '</div>' : '') +
        (x.mejoras ? '<div style="font-size:13px;margin-top:6px;padding:8px 10px;border-radius:10px;background:' + (ap ? '#eef6ea' : '#fff7e3') + '"><b>💡 Mejoras propuestas:</b> ' + esc(x.mejoras) +
          '<div style="margin-top:6px;font-size:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="color:' + (ap ? '#2f7a2a' : '#9a6b0c') + '">' + (ap ? '✔ Aplicada' : '⏳ Sin aplicar') + '</b>' +
          (revisa() ? '<button class="btn-sec" style="padding:3px 10px;font-size:11.5px" onclick="CampanasMkt.aplicar(\'' + x.id + '\')">' + (ap ? 'Marcar sin aplicar' : 'Marcar aplicada') + '</button>' : '') + '</div></div>' : '') +
        (x.revision ? '<div style="font-size:12.5px;margin-top:6px;color:#5a564d">💬 <b>Revisión:</b> ' + esc(x.revision) + '</div>' : '') +
        (revisa() ? '<div style="margin-top:6px"><a style="font-size:12px;color:#8a6a2a;font-weight:600;cursor:pointer" onclick="CampanasMkt.revisar(\'' + x.id + '\')">💬 ' + (x.revision ? 'Cambiar comentario de revisión' : 'Dejar comentario de revisión') + '</a></div>' : '') + '</div>';
    });
    h += '</div>';
    cont.innerHTML = '<style>#mkCamp table th,#mkCamp table td{padding:9px 8px;vertical-align:middle}</style>' + h;
  }

  var ov = null;
  function modal(h) {
    if (!ov) { ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ovCamp'; ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); }; document.body.appendChild(ov); }
    ov.innerHTML = '<div class="modal" style="max-width:640px;max-height:92vh;overflow-y:auto"><button class="modal-close" onclick="document.getElementById(\'ovCamp\').classList.remove(\'open\')">✕</button>' + h + '</div>';
    ov.classList.add('open');
  }
  var g = function (id) { return document.getElementById(id); };
  window.CampanasMkt = {
    pintar: pintar,
    mes: function (m) { MES = m; pintar(); },
    filtro: function (c) { FCANAL = c; pintar(); },
    form: function (id) {
      if (!puede()) { aviso('Solo puede ver la información'); return; }
      var x = id ? leer().filter(function (y) { return y.id === id; })[0] || {} : { mes: MES };
      var inp = function (k, lbl, tipo, ph) { return '<div class="form-group"><label>' + lbl + '</label><input id="cp_' + k + '" type="' + (tipo || 'text') + '"' + (tipo === 'number' ? ' min="0" inputmode="numeric"' : '') + ' value="' + esc(x[k] == null ? '' : x[k]) + '" placeholder="' + (ph || '') + '"></div>'; };
      modal('<div class="modal-title">' + (id ? 'Editar' : 'Subir') + ' <span>métricas de campaña</span></div><input type="hidden" id="cp_id" value="' + (id || '') + '"><div class="form-grid">' +
        '<div class="form-group"><label>Mes</label><input id="cp_mes" type="month" min="' + MES_INICIO + '" value="' + esc(x.mes || MES) + '"></div>' +
        '<div class="form-group"><label>Canal</label><select id="cp_canal">' + CANALES.map(function (c) { return '<option value="' + c[0] + '"' + (x.canal === c[0] ? ' selected' : '') + '>' + c[1] + ' ' + c[2] + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group full"><label>Nombre de la campaña</label><input id="cp_campana" value="' + esc(x.campana || '') + '" placeholder="Ej.: Diseño de sonrisa – mensajes a WhatsApp"></div>' +
        inp('objetivo', 'Objetivo', 'text', 'Ej.: conversaciones, citas, reconocimiento') +
        inp('inversion', 'Inversión (pesos)', 'number', '0') + inp('alcance', 'Alcance (personas)', 'number') + inp('impresiones', 'Impresiones', 'number') + inp('clics', 'Clics', 'number') +
        inp('resultados', 'Resultados', 'number') +
        '<div class="form-group"><label>Tipo de resultado</label><select id="cp_tipoResultado">' + RESULTADOS.map(function (r) { return '<option' + (x.tipoResultado === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group full"><label>Observaciones de la campaña</label><textarea id="cp_observaciones" rows="3" placeholder="Qué funcionó, qué no, qué anuncio rindió mejor, frecuencia, público…">' + esc(x.observaciones || '') + '</textarea></div>' +
        '<div class="form-group full"><label>Mejoras que propone</label><textarea id="cp_mejoras" rows="3" placeholder="Ej.: cambiar el gancho del video, subir presupuesto al conjunto B, excluir público que ya escribió…">' + esc(x.mejoras || '') + '</textarea></div>' +
        '</div><div class="modal-footer" style="display:flex;gap:8px;margin-top:14px">' + (id ? '<button type="button" class="btn-cancel" style="color:#a5372b" onclick="CampanasMkt.borrar(\'' + id + '\')">Eliminar</button>' : '') + '<span style="flex:1"></span><button type="button" class="btn-cancel" onclick="document.getElementById(\'ovCamp\').classList.remove(\'open\')">Cancelar</button><button type="button" class="btn-primary" onclick="CampanasMkt.guardar()">Guardar</button></div>');
    },
    guardar: function () {
      var id = g('cp_id').value, nom = g('cp_campana').value.trim(), mes = g('cp_mes').value || MES;
      if (!nom) { aviso('Escriba el nombre de la campaña'); return; }
      if (mes < MES_INICIO) mes = MES_INICIO;
      var d = leer(), n = function (k) { return Math.max(0, Number(g('cp_' + k).value) || 0); };
      var campos = { mes: mes, canal: g('cp_canal').value, campana: nom, objetivo: g('cp_objetivo').value.trim(), inversion: n('inversion'), alcance: n('alcance'), impresiones: n('impresiones'), clics: n('clics'), resultados: n('resultados'),
        tipoResultado: g('cp_tipoResultado').value, observaciones: g('cp_observaciones').value.trim(), mejoras: g('cp_mejoras').value.trim() };
      if (id) { d = d.map(function (y) { if (y.id !== id) return y; var c = Object.assign({}, y, campos); if (campos.mejoras !== y.mejoras) c.mejoraEstado = 'propuesta'; c.editado = new Date().toISOString(); return c; }); }
      else d.push(Object.assign({ id: nid(), mejoraEstado: 'propuesta', por: yo().nombre || '', creado: new Date().toISOString() }, campos));
      guardar(d); ov.classList.remove('open'); MES = mes; pintar(); aviso('📈 Métricas guardadas');
    },
    borrar: function (id) { if (!confirm('¿Eliminar este reporte de campaña?')) return; guardar(leer().filter(function (y) { return y.id !== id; })); ov.classList.remove('open'); pintar(); },
    aplicar: function (id) { if (!revisa()) return; guardar(leer().map(function (y) { return y.id === id ? Object.assign({}, y, { mejoraEstado: y.mejoraEstado === 'aplicada' ? 'propuesta' : 'aplicada', aplicadaPor: yo().nombre || '' }) : y; })); pintar(); },
    revisar: function (id) {
      if (!revisa()) return; var x = leer().filter(function (y) { return y.id === id; })[0]; if (!x) return;
      var t = prompt('Comentario de revisión para el trafficker:', x.revision || ''); if (t == null) return;
      guardar(leer().map(function (y) { return y.id === id ? Object.assign({}, y, { revision: t.trim(), revisadoPor: yo().nombre || '' }) : y; })); pintar();
    }
  };
  window.addEventListener('storage', function (e) { if (e.key === K) pintar(); });
})();
