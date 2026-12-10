/* ════════ MARKETING · INVERSIÓN POR CANAL ════════
   Cuánto dinero se invierte en marketing por canal, en cada empresa (marketing.html = clínica,
   marketing.html?esp=lab = laboratorio), con su factura. Cada inversión aparece en Contabilidad como
   factura de proveedor para revisarla (contabilidad.html → proveedoresDe).
     'mkt_inversion' / 'lab_mkt_inversion' = { lista: [ {id, fecha, canal, concepto, proveedor, nit, numero, valor,
        estado: 'pendiente'|'pagado', vence, archivo: {ruta, nombre}, por, creado, corregida} ], presupuesto: { canal: valorMensual } }
   Archivos en la nube: mkt/inversion-<empresa>/... (supabase/inversion-mkt.sql). */
(function () {
  var ESPI = new URLSearchParams(location.search).get('esp') === 'lab' ? 'lab' : 'ips';
  var K = ESPI === 'lab' ? 'lab_mkt_inversion' : 'mkt_inversion';
  var CANALES_INV = [
    ['meta', '📱', 'Meta Ads (Facebook e Instagram)'], ['google', '🔎', 'Google Ads'], ['tiktok', '🎵', 'TikTok Ads'], ['youtube', '▶️', 'YouTube'],
    ['influencer', '🌟', 'Influenciadores'], ['agencia', '🧑‍💻', 'Agencia / community manager'], ['foto', '📸', 'Fotografía y video'],
    ['web', '🌐', 'Página web y SEO'], ['impresos', '🖨️', 'Impresos y publicidad física'], ['eventos', '🎓', 'Eventos, congresos y patrocinios'],
    ['medios', '📻', 'Radio, TV y prensa'], ['otro', '📌', 'Otro']];
  var COLOR = '#b08a3e';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var plata = function (v) { return '$' + Math.round(Number(v) || 0).toLocaleString('es-CO'); };
  var hoy = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); };
  var fTxt = function (f) { return f ? new Date(String(f).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; };
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var nid = function () { return 'mi' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  function leer() { try { var d = JSON.parse(localStorage.getItem(K)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function guardar(d) { localStorage.setItem(K, JSON.stringify(d)); if (window.Nube && Nube.subirYa) Nube.subirYa(); }
  function auditoria() { try { return JSON.parse(localStorage.getItem('con_auditoria')) || {}; } catch (e) { return {}; } }
  var puede = function () { return typeof window.puedeEditar !== 'function' || window.puedeEditar('mkt'); };
  var nube = function () { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); };
  var quien = function () { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'); var u = (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === uid; })[0]; return u ? u.nombre : ''; } catch (e) { return ''; } };
  var canal = function (id) { return CANALES_INV.filter(function (c) { return c[0] === id; })[0] || CANALES_INV[CANALES_INV.length - 1]; };
  function aviso(t) { if (typeof window.avisoFlotante === 'function') window.avisoFlotante(t); else if (typeof window.toast === 'function') window.toast(t); else alert(t); }
  var MES_INICIO = '2026-12';   // el sistema arranca en diciembre de 2026 (mes de prueba): no se ofrecen meses anteriores
  var MES = hoy().slice(0, 7) < MES_INICIO ? MES_INICIO : hoy().slice(0, 7);

  /* Estado contable de una inversión (lo que decidió Contabilidad) */
  function estadoCon(x) {
    var a = auditoria()[ESPI + ':mk_' + x.id] || {}, e = a.estado;
    if ((e === 'observada' || e === 'rechazada') && x.corregida && x.corregida > a.fecha) return ['🔄 Corregida, en revisión', '#3a6aa8', a];
    return ({ aprobada: ['✔ Aprobada', '#2f7a2a', a], observada: ['◐ Observada', '#9a6b0c', a], rechazada: ['✕ Devuelta', '#a5372b', a] })[e] || ['⏳ Por revisar', '#8a867c', a];
  }

  function pintar() {
    var cont = document.getElementById('mkInv'); if (!cont) return;
    var d = leer(), L = (d.lista || []), rw = puede();
    var delMes = L.filter(function (x) { return String(x.fecha).slice(0, 7) === MES; }), delAnio = L.filter(function (x) { return String(x.fecha).slice(0, 4) === MES.slice(0, 4); });
    var tot = delMes.reduce(function (s, x) { return s + (Number(x.valor) || 0); }, 0), totA = delAnio.reduce(function (s, x) { return s + (Number(x.valor) || 0); }, 0);
    var sinFac = delMes.filter(function (x) { return !x.archivo; }).length, pres = d.presupuesto || {};
    var presTot = Object.keys(pres).reduce(function (s, k) { return s + (Number(pres[k]) || 0); }, 0);
    var porCanal = CANALES_INV.map(function (c) { var v = delMes.filter(function (x) { return x.canal === c[0]; }).reduce(function (s, x) { return s + (Number(x.valor) || 0); }, 0); return { c: c, v: v, p: Number(pres[c[0]]) || 0 }; }).filter(function (r) { return r.v || r.p; }).sort(function (a, b) { return b.v - a.v; });
    var max = Math.max(1, Math.max.apply(null, porCanal.map(function (r) { return Math.max(r.v, r.p); }).concat([1])));
    var ops = []; for (var i = -1; i < 18; i++) { var dt = new Date(Number(hoy().slice(0, 4)), Number(hoy().slice(5, 7)) - 1 - i, 1); ops.push(dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0')); }
    ops = ops.filter(function (m) { return m >= MES_INICIO; }); if (ops.indexOf(MES) < 0) ops.unshift(MES);
    var mesTxt = function (m) { return MESES[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4); };
    var h = '<div class="panel"><div class="panel-head" style="flex-wrap:wrap;gap:10px"><div class="ph-title">💸 Inversión en marketing por canal · ' + (ESPI === 'lab' ? 'Laboratorio Fernández' : 'IPS Fernández O&amp;M') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><select class="sel" onchange="InversionMkt.mes(this.value)">' + ops.map(function (m) { return '<option value="' + m + '"' + (m === MES ? ' selected' : '') + '>' + mesTxt(m) + '</option>'; }).join('') + '</select>' +
      (rw ? '<button class="btn-sec" onclick="InversionMkt.presupuesto()">🎯 Presupuesto por canal</button><button class="btn-primary" onclick="InversionMkt.form()">＋ Registrar inversión</button>' : '') + '</div></div>' +
      '<div style="font-size:12.5px;color:#8a867c;margin:-4px 0 12px">Registre cada pago de publicidad con su factura. Contabilidad la ve en su bandeja como factura de proveedor, la revisa y aquí aparece si la aprobó o la devolvió.</div>' +
      '<div class="stats-grid" style="margin-bottom:14px">' +
      '<div class="stat-card"><div class="stat-label">Invertido en ' + mesTxt(MES).toLowerCase() + '</div><div class="stat-value">' + plata(tot) + '</div>' + (presTot ? '<div class="stock-min">de ' + plata(presTot) + ' presupuestado (' + Math.round(tot / presTot * 100) + ' %)</div>' : '') + '</div>' +
      '<div class="stat-card"><div class="stat-label">Invertido en ' + MES.slice(0, 4) + '</div><div class="stat-value">' + plata(totA) + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Pagos del mes</div><div class="stat-value">' + delMes.length + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Sin factura adjunta</div><div class="stat-value ' + (sinFac ? 'warn' : 'ok') + '">' + sinFac + '</div></div></div>';
    h += '<div style="font-weight:700;color:#6b5428;font-size:13.5px;margin:6px 0 8px">Por canal</div>' + (porCanal.length ? porCanal.map(function (r) {
      return '<div style="display:grid;grid-template-columns:minmax(150px,240px) 1fr auto;gap:12px;align-items:center;padding:7px 0;border-bottom:1px solid rgba(180,154,98,.12)" title="' + esc(r.c[2]) + ': ' + plata(r.v) + (r.p ? ' de ' + plata(r.p) + ' presupuestado' : '') + '">' +
        '<span style="font-size:13px">' + r.c[1] + ' ' + esc(r.c[2]) + '</span>' +
        '<span style="position:relative;height:14px;background:#f4eee0;border-radius:4px;overflow:hidden">' + (r.p ? '<i style="position:absolute;left:' + (r.p / max * 100) + '%;top:0;bottom:0;width:2px;background:#6b5428"></i>' : '') + '<b style="display:block;height:100%;width:' + (r.v / max * 100) + '%;background:' + COLOR + ';border-radius:0 4px 4px 0"></b></span>' +
        '<span style="font-size:13px;font-weight:700;text-align:right;white-space:nowrap">' + plata(r.v) + (r.p ? ' <small style="color:#8a867c;font-weight:500">/ ' + plata(r.p) + '</small>' : '') + (tot ? ' <small style="color:#8a867c;font-weight:500">· ' + Math.round(r.v / tot * 100) + ' %</small>' : '') + '</span></div>';
    }).join('') + (presTot ? '<div style="font-size:11.5px;color:#8a867c;margin-top:6px">La rayita oscura marca el presupuesto del mes de cada canal.</div>' : '') : '<div style="color:#8a867c;font-size:13px;padding:10px 0">Sin inversiones registradas en este mes.</div>');
    h += '<div style="font-weight:700;color:#6b5428;font-size:13.5px;margin:18px 0 6px">Pagos y facturas</div><div style="overflow-x:auto"><table class="tabla" style="width:100%;border-collapse:collapse;font-size:13px;min-width:640px"><thead><tr style="text-align:left;color:#9a8a68;font-size:11px;text-transform:uppercase"><th style="padding:8px">Fecha</th><th>Canal</th><th>Proveedor · concepto</th><th style="text-align:right">Valor</th><th>Factura</th><th>Contabilidad</th><th></th></tr></thead><tbody>' +
      (delMes.length ? delMes.slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }).map(function (x) { var c = canal(x.canal), ec = estadoCon(x);
        return '<tr style="border-top:1px solid rgba(180,154,98,.14)"><td style="padding:9px 8px;white-space:nowrap">' + fTxt(x.fecha) + '</td><td>' + c[1] + ' ' + esc(c[2]) + '</td><td><b>' + esc(x.proveedor || '—') + '</b><div style="font-size:11.5px;color:#8a867c">' + esc(x.concepto || '') + (x.numero ? ' · Fact. ' + esc(x.numero) : '') + '</div></td><td style="text-align:right;font-weight:700;white-space:nowrap">' + plata(x.valor) + '</td>' +
          '<td>' + (x.archivo ? '<a href="#" onclick="InversionMkt.abrir(\'' + x.id + '\');return false">📄 Ver</a>' : '<span style="color:#9a6b0c">Falta</span>') + '</td>' +
          '<td><span style="color:' + ec[1] + ';font-weight:600;font-size:12px">' + ec[0] + '</span>' + (ec[2].comentario && /Observada|Devuelta/.test(ec[0]) ? '<div style="font-size:11px;color:#8a867c">' + esc(ec[2].comentario) + '</div>' : '') + '</td>' +
          '<td style="white-space:nowrap">' + (rw ? '<button class="btn-mini" title="Editar" onclick="InversionMkt.form(\'' + x.id + '\')">✎</button>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="7" style="padding:14px;color:#8a867c;text-align:center">Sin pagos en este mes.</td></tr>') + '</tbody></table></div></div>';
    cont.innerHTML = '<style>#mkInv table th,#mkInv table td{padding:9px 8px;vertical-align:middle}#mkInv table td:nth-child(5){padding-left:14px}</style>' + h;
  }

  var ov = null;
  function modal(h) {
    if (!ov) { ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ovInv'; ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); }; document.body.appendChild(ov); }
    ov.innerHTML = '<div class="modal" style="max-width:600px;max-height:92vh;overflow-y:auto"><button class="modal-close" onclick="document.getElementById(\'ovInv\').classList.remove(\'open\')">✕</button>' + h + '</div>';
    ov.classList.add('open');
  }
  var campo = function (lbl, html, full) { return '<div class="form-group' + (full ? ' full' : '') + '"><label>' + lbl + '</label>' + html + '</div>'; };

  window.InversionMkt = {
    pintar: pintar,
    mes: function (m) { MES = m; pintar(); },
    abrir: function (id) {
      var x = (leer().lista || []).filter(function (y) { return y.id === id; })[0]; if (!x || !x.archivo) return;
      if (!nube()) { aviso('Para abrir la factura se necesita conexión a internet.'); return; }
      Nube.archivos.abrir(x.archivo.ruta, x.archivo.nombre).catch(function () { aviso('No se pudo abrir la factura.'); });
    },
    form: function (id) {
      var x = (leer().lista || []).filter(function (y) { return y.id === id; })[0] || {};
      modal('<div class="modal-title">' + (id ? 'Editar' : 'Registrar') + ' <span>inversión</span></div><input type="hidden" id="ivId" value="' + (id || '') + '"><div class="form-grid">' +
        campo('Fecha del pago', '<input type="date" id="ivFecha" value="' + (x.fecha || hoy()) + '">') +
        campo('Canal', '<select id="ivCanal">' + CANALES_INV.map(function (c) { return '<option value="' + c[0] + '"' + (x.canal === c[0] ? ' selected' : '') + '>' + c[1] + ' ' + c[2] + '</option>'; }).join('') + '</select>') +
        campo('Concepto', '<input id="ivConc" value="' + esc(x.concepto || '') + '" placeholder="Ej: Campaña diseño de sonrisa · marzo">', true) +
        campo('Proveedor', '<input id="ivProv" value="' + esc(x.proveedor || '') + '" placeholder="Ej: Meta Platforms Ireland">') +
        campo('NIT / documento', '<input id="ivNit" value="' + esc(x.nit || '') + '">') +
        campo('Número de factura', '<input id="ivNum" value="' + esc(x.numero || '') + '">') +
        campo('Valor total (con IVA)', '<input type="number" min="0" id="ivValor" value="' + (x.valor || '') + '">') +
        campo('Estado del pago', '<select id="ivEst"><option value="pagado"' + (x.estado !== 'pendiente' ? ' selected' : '') + '>Pagado</option><option value="pendiente"' + (x.estado === 'pendiente' ? ' selected' : '') + '>Pendiente de pago</option></select>') +
        campo('Vence (si está pendiente)', '<input type="date" id="ivVence" value="' + (x.vence || '') + '">') +
        campo('Factura (PDF, foto o Word) ' + (x.archivo ? '· vacío conserva: ' + esc(x.archivo.nombre) : ''), '<input type="file" id="ivArch" accept=".pdf,image/*,.doc,.docx">', true) +
        '</div><div class="modal-footer" style="display:flex;gap:8px;margin-top:14px">' + (id ? '<button type="button" class="btn-cancel" style="color:#a5372b" onclick="InversionMkt.borrar(\'' + id + '\')">Eliminar</button>' : '') + '<span style="flex:1"></span><button type="button" class="btn-cancel" onclick="document.getElementById(\'ovInv\').classList.remove(\'open\')">Cancelar</button><button type="button" class="btn-guardar" id="ivGuardar" onclick="InversionMkt.guardar()">Guardar</button></div>');
    },
    guardar: function () {
      var g = function (i) { return document.getElementById(i).value.trim(); };
      var id = g('ivId'), valor = Number(g('ivValor')) || 0, f = document.getElementById('ivArch').files[0];
      if (!valor) { aviso('Escriba el valor invertido.'); return; }
      if (!g('ivProv')) { aviso('Escriba el proveedor (a quién se le pagó).'); return; }
      if (f && f.size > 10 * 1048576) { aviso('La factura pesa más de 10 MB.'); return; }
      if (f && !nube()) { aviso('Para subir la factura se necesita conexión a internet.'); return; }
      var b = document.getElementById('ivGuardar'); b.disabled = true; b.textContent = 'Guardando…';
      var ruta = f ? Nube.archivos.ruta('mkt', 'inversion-' + ESPI, nid() + '-' + f.name) : null;
      (f ? Nube.archivos.subir(ruta, f) : Promise.resolve()).then(function () {
        var d = leer(); d.lista = d.lista || [];
        var x = d.lista.filter(function (y) { return y.id === id; })[0];
        if (!x) { x = { id: nid(), creado: new Date().toISOString(), por: quien() }; d.lista.push(x); }
        else { var a = auditoria()[ESPI + ':mk_' + x.id]; if (a && (a.estado === 'observada' || a.estado === 'rechazada')) x.corregida = new Date().toISOString(); }
        if (f) x.archivo = { ruta: ruta, nombre: f.name };
        x.fecha = g('ivFecha') || hoy(); x.canal = g('ivCanal'); x.concepto = g('ivConc'); x.proveedor = g('ivProv'); x.nit = g('ivNit'); x.numero = g('ivNum'); x.valor = valor; x.estado = g('ivEst'); x.vence = g('ivVence');
        guardar(d); ov.classList.remove('open'); MES = x.fecha.slice(0, 7); pintar(); aviso('💸 Inversión registrada · ya aparece en Contabilidad');
      }, function () { b.disabled = false; b.textContent = 'Guardar'; aviso('No se pudo subir la factura. Revise la conexión.'); });
    },
    borrar: function (id) { if (!confirm('¿Eliminar este registro de inversión? También desaparece de Contabilidad.')) return; var d = leer(); d.lista = (d.lista || []).filter(function (y) { return y.id !== id; }); guardar(d); ov.classList.remove('open'); pintar(); },
    presupuesto: function () {
      var p = leer().presupuesto || {};
      modal('<div class="modal-title">Presupuesto <span>mensual por canal</span></div><div style="font-size:12.5px;color:#8a867c;margin-bottom:10px">Cuánto planea invertir cada mes en cada canal. Se compara con lo invertido.</div><div class="form-grid">' +
        CANALES_INV.map(function (c) { return campo(c[1] + ' ' + c[2], '<input type="number" min="0" data-pres="' + c[0] + '" value="' + (p[c[0]] || '') + '">'); }).join('') +
        '</div><div class="modal-footer" style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end"><button type="button" class="btn-cancel" onclick="document.getElementById(\'ovInv\').classList.remove(\'open\')">Cancelar</button><button type="button" class="btn-guardar" onclick="InversionMkt.guardarPres()">Guardar</button></div>');
    },
    guardarPres: function () { var d = leer(), p = {}; document.querySelectorAll('[data-pres]').forEach(function (i) { var v = Number(i.value) || 0; if (v) p[i.dataset.pres] = v; }); d.presupuesto = p; guardar(d); ov.classList.remove('open'); pintar(); aviso('Presupuesto guardado'); }
  };

  /* Pestañas del módulo: Contenido (lo que ya existía) e Inversión por canal */
  function montar() {
    var main = document.querySelector('.main'), top = main && main.querySelector('.topbar'); if (!top || document.getElementById('mkTabs')) return;
    var tabs = document.createElement('div'); tabs.id = 'mkTabs';
    tabs.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 18px';
    var est = 'border:1px solid rgba(180,154,98,0.35);background:#fff;color:#6b5a2e;border-radius:22px;padding:9px 16px;font:600 13px Inter,sans-serif;cursor:pointer';
    tabs.innerHTML = '<button data-mk="contenido" style="' + est + '">📋 Contenido y publicaciones</button><button data-mk="inversion" style="' + est + '">💸 Inversión por canal · ' + (ESPI === 'lab' ? 'Laboratorio' : 'Clínica') + '</button><button data-mk="campanas" style="' + est + '">📈 Campañas y métricas</button><button data-mk="correcciones" style="' + est + '">✏️ Correcciones</button>';
    top.parentNode.insertBefore(tabs, top.nextSibling);
    var inv = document.createElement('div'); inv.id = 'mkInv'; inv.style.display = 'none'; main.appendChild(inv);
    var camp = document.createElement('div'); camp.id = 'mkCamp'; camp.style.display = 'none'; main.appendChild(camp);
    var corr = document.createElement('div'); corr.id = 'mkCorr'; corr.style.display = 'none'; main.appendChild(corr);   // correcciones con PDF (correcciones-mkt.js)
    // campañas y métricas del trafficker (campanas-mkt.js)
    var resto = function () { return Array.prototype.filter.call(main.children, function (el) { return el !== top && el !== tabs && el !== inv && el !== camp && el !== corr && el.tagName !== 'SCRIPT'; }); };
    var acciones = top.querySelector('.topbar-actions');
    window.InversionMkt.ver = function (v) {
      tabs.querySelectorAll('button').forEach(function (b) { var on = b.dataset.mk === v; b.style.background = on ? 'linear-gradient(135deg,#d9b96f,#b49a62)' : '#fff'; b.style.color = on ? '#fff' : '#6b5a2e'; b.style.borderColor = on ? 'transparent' : 'rgba(180,154,98,0.35)'; });
      var esInv = v !== 'contenido';
      resto().forEach(function (el) { if (el.id === 'labProy') { if (esInv) { el.dataset.mkOculto = el.style.display; el.style.display = 'none'; } else if (el.dataset.mkOculto != null) { el.style.display = el.dataset.mkOculto; delete el.dataset.mkOculto; } return; } el.style.display = esInv ? 'none' : ''; });
      if (acciones) acciones.style.display = esInv ? 'none' : '';
      inv.style.display = v === 'inversion' ? '' : 'none';
      camp.style.display = v === 'campanas' ? '' : 'none';
      corr.style.display = v === 'correcciones' ? '' : 'none';
      if (v === 'correcciones' && window.CorreccionesMkt) CorreccionesMkt.pintar();
      if (window.CorreccionesMkt) CorreccionesMkt.marcar();
      if (v === 'inversion') pintar();
      if (v === 'campanas' && window.CampanasMkt) CampanasMkt.pintar();
    };
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button[data-mk]'); if (b) window.InversionMkt.ver(b.dataset.mk); });
    var rolYo = (function () { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'); return ((JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === uid; })[0] || {}).rol; } catch (e) { return ''; } })();
    window.InversionMkt.ver(location.hash === '#inversion' ? 'inversion' : location.hash === '#correcciones' ? 'correcciones' : (location.hash === '#campanas' || rolYo === 'trafficker_mkt') ? 'campanas' : 'contenido');   // el trafficker entra directo a sus campañas
    // Enlace en el menú lateral (el menú se vuelve a armar al cargar: se revisa un par de veces)
    enlace(); setTimeout(enlace, 800); setTimeout(enlace, 2500);
  }
  function enlace() {
    var nav = document.querySelector('.sidebar .nav');
    if (nav && !nav.querySelector('[data-inv]')) {
      var a = document.createElement('a'); a.href = '#inversion'; a.className = 'nav-item'; a.setAttribute('data-inv', '1');
      a.innerHTML = '<span class="nav-icon">💸</span> Inversión por canal · ' + (ESPI === 'lab' ? 'Laboratorio' : 'Clínica');
      a.style.paddingLeft = '30px'; a.style.fontSize = '13px';
      a.onclick = function (e) { e.preventDefault(); window.InversionMkt.ver('inversion'); window.scrollTo(0, 0); };
      // Justo debajo de la empresa abierta, para que se vea que es de esa empresa (no de la otra)
      var activa = nav.querySelector('a.nav-item.active');
      if (activa) nav.insertBefore(a, activa.nextSibling);
      else { var ref = nav.querySelector('.nav-divider:last-of-type'); nav.insertBefore(a, ref || null); }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  window.addEventListener('storage', function (e) { if (e.key === K || e.key === 'con_auditoria') pintar(); });
})();
