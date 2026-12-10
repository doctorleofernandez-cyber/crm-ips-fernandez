/* ════════ MARKETING · CORRECCIONES ════════
   El Dr. Leo (o el CEO / gerente general) sube un PDF con las indicaciones de lo que hay que corregir.
   El encargado de marketing lo abre, corrige y responde con lo que hizo (y, si quiere, la pieza corregida
   o un enlace). Quien envió la aprueba o la devuelve con otra observación.
   Cada empresa lo suyo: marketing.html = clínica, ?esp=lab = laboratorio.
     'mkt_correcciones' / 'lab_mkt_correcciones' = [ {id, titulo, nota, limite:'AAAA-MM-DD', archivo:{ruta,nombre},
        estado:'pendiente'|'corregida'|'aprobada'|'devuelta', respuesta, entrega:{ruta,nombre}, enlace,
        envia, creado, corrigio, fechaCorr, historial:[{fecha, quien, texto}] } ]
   Archivos en la nube: mkt/correcciones-<empresa>/... (mismas reglas que el resto de Marketing).
   Lo dibuja en la pestaña «✏️ Correcciones» (inversion-mkt.js arma las pestañas). */
(function () {
  var ESPR = new URLSearchParams(location.search).get('esp') === 'lab' ? 'lab' : 'ips';
  var K = ESPR === 'lab' ? 'lab_mkt_correcciones' : 'mkt_correcciones';
  var MAX_MB = 25;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hoy = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); };
  var fTxt = function (f) { return f ? new Date(String(f).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; };
  var nid = function () { return 'co' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  function leer() { try { var d = JSON.parse(localStorage.getItem(K)); return Array.isArray(d) ? d : []; } catch (e) { return []; } }
  function guardar(d) { localStorage.setItem(K, JSON.stringify(d)); if (window.Nube && Nube.subirYa) Nube.subirYa(); marcarPestana(); }
  function yo() { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'); return (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === uid; })[0] || {}; } catch (e) { return {}; } }
  var puede = function () { return typeof window.puedeEditar !== 'function' || window.puedeEditar('mkt'); };
  // Envían correcciones, aprueban y devuelven: el Dr. Leo, el CEO y el gerente general
  var envia = function () { var u = yo(); return !!(u.owner || ['ceo', 'gerente'].indexOf(u.rol) >= 0) || !(localStorage.getItem('usuarios_sistema') || '').length; };
  var nube = function () { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); };
  function aviso(t) { if (typeof window.avisoFlotante === 'function') window.avisoFlotante(t); else if (typeof window.toast === 'function') window.toast(t); else alert(t); }
  var EST = {
    pendiente: ['⏳ Por corregir', '#9a6b0c', '#fff7e3'],
    devuelta:  ['↩ Devuelta: corregir de nuevo', '#a5372b', '#fdeeee'],
    corregida: ['🔄 Corregida, falta revisar', '#3a6aa8', '#eef3fb'],
    aprobada:  ['✔ Aprobada', '#2f7a2a', '#eef6ea']
  };
  var abierta = function (x) { return x.estado === 'pendiente' || x.estado === 'devuelta'; };
  /* Temporizador (igual al de las directrices). Una fecha sin hora vence al final de ese día. */
  function limiteMs(l) { l = String(l || ''); if (!l) return NaN; return new Date(/^\d{4}-\d{2}-\d{2}$/.test(l) ? l + 'T23:59:59-05:00' : l).getTime(); }
  var vencida = function (x) { return abierta(x) && !!x.limite && limiteMs(x.limite) < Date.now(); };
  function lapso(a) { var dd = Math.floor(a / 864e5), hh = Math.floor(a % 864e5 / 36e5), mm = Math.floor(a % 36e5 / 6e4); return dd ? dd + ' d ' + hh + ' h' : hh ? hh + ' h ' + mm + ' min' : Math.max(1, mm) + ' min'; }
  var RCOL = { ok: ['#e3f3e1', '#2f7a2a'], warn: ['#fff1d6', '#9a6b0c'], bad: ['#f6e1de', '#a5372b'], info: ['#eef3fb', '#3a6aa8'] };
  function reloj(x) {
    if (!abierta(x)) {
      var hecho = x.fechaCorr ? new Date(x.fechaCorr).getTime() : 0, t0 = new Date(x.creado).getTime();
      var tarde = hecho && x.limite && hecho > limiteMs(x.limite);
      return { t: hecho ? '⏱ Corregida en ' + lapso(hecho - t0) + (tarde ? ' (tarde)' : '') : '⏱ —', c: tarde ? 'warn' : x.estado === 'aprobada' ? 'ok' : 'info' };
    }
    if (!x.limite) return { t: '⏱ Sin fecha límite', c: 'warn' };
    var ms = limiteMs(x.limite) - Date.now();
    if (ms < 0) return { t: '⛔ Vencida hace ' + lapso(-ms), c: 'bad' };
    return { t: '⏱ Quedan ' + lapso(ms), c: ms < 864e5 ? 'bad' : ms < 3 * 864e5 ? 'warn' : 'ok' };
  }
  function relojHtml(x) { var r = reloj(x), c = RCOL[r.c]; return '<span data-co-reloj="' + x.id + '" style="font-weight:700;font-size:12.5px;border-radius:10px;padding:4px 10px;white-space:nowrap;background:' + c[0] + ';color:' + c[1] + '">' + r.t + '</span>'; }
  var loc = function (d) { var z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 16); };
  function rapidos() {
    return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + [['2 horas', 2 / 24], ['Hoy 6 p. m.', 'hoy'], ['1 día', 1], ['3 días', 3], ['1 semana', 7]].map(function (b) {
      return '<button type="button" class="btn-sec" style="padding:4px 10px;font-size:12px" onclick="CorreccionesMkt.rapido(\'' + b[1] + '\')">' + b[0] + '</button>'; }).join('') + '</div>';
  }

  /* Número rojo en la pestaña: lo que le toca a cada quien */
  function porHacer() {
    var L = leer();
    return envia() ? L.filter(function (x) { return x.estado === 'corregida'; }).length : L.filter(abierta).length;
  }
  function marcarPestana() {
    var b = document.querySelector('#mkTabs button[data-mk="correcciones"]'); if (!b) return;
    var n = porHacer();
    b.innerHTML = '✏️ Correcciones' + (n ? ' <span style="display:inline-block;min-width:18px;padding:0 5px;border-radius:9px;background:#c0392b;color:#fff;font-size:11px;line-height:18px;text-align:center;margin-left:4px">' + n + '</span>' : '');
  }

  function abrirArchivo(a) {
    if (!a || !a.ruta) return;
    if (!nube()) { aviso('Para abrir el archivo debe haber entrado con su cuenta y tener internet.'); return; }
    Nube.archivos.abrir(a.ruta, a.nombre).catch(function () { aviso('No se pudo abrir el archivo. Revise la conexión a internet.'); });
  }
  function subirArchivo(f, carpeta) {
    if (!f) return Promise.resolve(null);
    if (f.size > MAX_MB * 1048576) return Promise.reject(new Error('El archivo pesa más de ' + MAX_MB + ' MB. Suba una versión más liviana.'));
    if (!nube()) return Promise.reject(new Error('Para subir archivos debe haber entrado con su cuenta y tener internet.'));
    var ruta = Nube.archivos.ruta('mkt', 'correcciones-' + ESPR, carpeta, Date.now() + '-' + f.name);
    return Nube.archivos.subir(ruta, f).then(function () { return { ruta: ruta, nombre: f.name }; });
  }

  function pintar() {
    var cont = document.getElementById('mkCorr'); if (!cont) return;
    var L = leer().slice().sort(function (a, b) {
      var orden = { devuelta: 0, pendiente: 1, corregida: 2, aprobada: 3 };
      return (orden[a.estado] - orden[b.estado]) || String(b.creado).localeCompare(String(a.creado));
    });
    var ab = L.filter(abierta).length, rev = L.filter(function (x) { return x.estado === 'corregida'; }).length, ok = L.filter(function (x) { return x.estado === 'aprobada'; }).length, ven = L.filter(vencida).length;
    var h = '<div class="panel"><div class="panel-head" style="flex-wrap:wrap;gap:10px"><div class="ph-title">✏️ Correcciones · ' + (ESPR === 'lab' ? 'Laboratorio Fernández' : 'IPS Fernández O&amp;M') + '</div>' +
      (envia() && puede() ? '<button class="btn-primary" onclick="CorreccionesMkt.nueva()">＋ Enviar corrección (PDF)</button>' : '') + '</div>' +
      '<div style="font-size:12.5px;color:#8a867c;margin:-4px 0 12px">' + (envia()
        ? 'Suba el PDF con lo que hay que corregir. El encargado de marketing lo abre, corrige y le responde aquí. Usted la aprueba o la devuelve.'
        : 'Aquí llegan los PDF con lo que hay que corregir. Ábralo, haga los cambios y toque «Ya corregí» para contar qué hizo.') + '</div>' +
      '<div class="stats-grid" style="margin-bottom:14px">' +
      '<div class="stat-card"><div class="stat-label">Por corregir</div><div class="stat-value" style="color:' + (ab ? '#9a6b0c' : '#2f7a2a') + '">' + ab + '</div>' + (ven ? '<div class="stock-min" style="color:#a5372b">' + ven + ' vencida(s)</div>' : '') + '</div>' +
      '<div class="stat-card"><div class="stat-label">Corregidas, falta revisar</div><div class="stat-value" style="color:#3a6aa8">' + rev + '</div></div>' +
      '<div class="stat-card"><div class="stat-label">Aprobadas</div><div class="stat-value ok">' + ok + '</div></div></div>';
    if (!L.length) h += '<div style="text-align:center;color:#8a867c;padding:26px 10px;font-size:13px">Todavía no hay correcciones.' + (envia() && puede() ? ' Toque «＋ Enviar corrección (PDF)».' : '') + '</div>';
    L.forEach(function (x) {
      var e = EST[x.estado] || EST.pendiente, v = vencida(x);
      h += '<div style="border:1px solid ' + (v ? '#e5b4ad' : '#eee3c8') + ';border-radius:14px;padding:12px 14px;margin-bottom:10px;background:#fff">' +
        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><div style="font-weight:700;font-size:14.5px">' + esc(x.titulo) + '</div>' +
        '<div style="font-size:12px;color:#8a867c">Envió ' + esc(x.envia || '—') + ' · ' + fTxt(x.creado) + (x.limite ? ' · límite ' + new Date(limiteMs(x.limite)).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '') + '</div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + relojHtml(x) + '<span style="font-size:12px;font-weight:700;color:' + e[1] + ';background:' + e[2] + ';padding:4px 10px;border-radius:12px;white-space:nowrap">' + e[0] + '</span></div></div>' +
        (x.archivo ? '<button class="btn-sec" style="margin-top:8px;padding:6px 12px;font-size:12.5px" onclick="CorreccionesMkt.abrir(\'' + x.id + '\',\'archivo\')">📄 Abrir PDF de indicaciones</button>' : '') +
        (x.nota ? '<div style="font-size:13px;margin-top:8px"><b>📝 Nota:</b> ' + esc(x.nota) + '</div>' : '') +
        (x.historial && x.historial.length ? '<div style="margin-top:8px;border-left:3px solid #eee3c8;padding-left:10px">' + x.historial.map(function (m) { return '<div style="font-size:12.5px;margin:4px 0"><b>' + esc(m.quien || '—') + '</b> <span style="color:#8a867c">· ' + fTxt(m.fecha) + '</span><br>' + esc(m.texto) + '</div>'; }).join('') + '</div>' : '') +
        (x.entrega || x.enlace ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">' +
          (x.entrega ? '<button class="btn-sec" style="padding:6px 12px;font-size:12.5px" onclick="CorreccionesMkt.abrir(\'' + x.id + '\',\'entrega\')">📎 Ver lo corregido</button>' : '') +
          (x.enlace ? '<a class="btn-sec" style="padding:6px 12px;font-size:12.5px;text-decoration:none" href="' + esc(x.enlace) + '" target="_blank" rel="noopener">🔗 Abrir enlace</a>' : '') + '</div>' : '') +
        '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
          (puede() && abierta(x) ? '<button class="btn-primary" style="padding:7px 14px" onclick="CorreccionesMkt.corregir(\'' + x.id + '\')">✔ Ya corregí</button>' : '') +
          (envia() && puede() && x.estado === 'corregida' ? '<button class="btn-primary" style="padding:7px 14px" onclick="CorreccionesMkt.aprobar(\'' + x.id + '\')">✔ Aprobar</button><button class="btn-sec" style="padding:7px 14px" onclick="CorreccionesMkt.devolver(\'' + x.id + '\')">↩ Devolver con observación</button>' : '') +
          (envia() && puede() && x.estado !== 'aprobada' ? '<button class="btn-sec" style="padding:7px 14px" onclick="CorreccionesMkt.plazo(\'' + x.id + '\')">⏱ ' + (x.limite ? 'Cambiar plazo' : 'Poner plazo') + '</button>' : '') +
          (envia() && puede() ? '<button class="btn-sec" style="padding:7px 14px;color:#a5372b" onclick="CorreccionesMkt.borrar(\'' + x.id + '\')">Eliminar</button>' : '') +
        '</div></div>';
    });
    h += '</div>';
    cont.innerHTML = h;
    marcarPestana();
  }

  var ov = null;
  function modal(h) {
    if (!ov) { ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ovCorr'; ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); }; document.body.appendChild(ov); }
    ov.innerHTML = '<div class="modal" style="max-width:560px"><button class="modal-close" onclick="document.getElementById(\'ovCorr\').classList.remove(\'open\')">✕</button>' + h + '</div>';
    ov.classList.add('open');
  }
  var g = function (id) { return document.getElementById(id); };
  var pie = function (accion, txt) { return '<div class="modal-footer"><button type="button" class="btn-cancel" onclick="document.getElementById(\'ovCorr\').classList.remove(\'open\')">Cancelar</button><button type="button" class="btn-guardar" id="co_btn" onclick="' + accion + '">' + txt + '</button></div>'; };
  function ocupado(b, si) { var x = g('co_btn'); if (x) { x.disabled = si; x.textContent = si ? 'Subiendo…' : b; } }
  function mover(id, cambio) { guardar(leer().map(function (y) { return y.id === id ? Object.assign({}, y, cambio(y)) : y; })); pintar(); }

  window.CorreccionesMkt = {
    pintar: pintar,
    marcar: marcarPestana,
    rapido: function (v) {
      var d = new Date();
      if (v === 'hoy') { d.setHours(18, 0, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1); }
      else d = new Date(Date.now() + Number(v) * 864e5);
      var i = g('co_limite'); if (i) i.value = loc(d);
    },
    plazo: function (id) {
      if (!envia()) return;
      var x = leer().filter(function (y) { return y.id === id; })[0]; if (!x) return;
      var ini = x.limite && !isNaN(limiteMs(x.limite)) ? new Date(limiteMs(x.limite)) : new Date(Date.now() + 864e5);
      modal('<div class="modal-title">⏱ Plazo <span>para corregir</span></div><div class="form-group"><label>Fecha y hora límite</label><input id="co_limite" type="datetime-local" value="' + loc(ini) + '">' + rapidos() + '</div>' + pie('CorreccionesMkt.guardarPlazo(\'' + id + '\')', 'Guardar plazo'));
    },
    guardarPlazo: function (id) {
      var v = g('co_limite').value; if (!v) { aviso('Elija la fecha y hora'); return; }
      mover(id, function () { return { limite: new Date(v).toISOString() }; }); ov.classList.remove('open'); aviso('⏱ Plazo actualizado');
    },
    abrir: function (id, campo) { var x = leer().filter(function (y) { return y.id === id; })[0]; if (x) abrirArchivo(x[campo]); },
    nueva: function () {
      if (!envia() || !puede()) return;
      modal('<div class="modal-title">Enviar <span>corrección</span></div><div class="form-grid">' +
        '<div class="form-group full"><label>¿Qué hay que corregir?</label><input id="co_titulo" placeholder="Ej.: Reel de carillas, textos y logo"></div>' +
        '<div class="form-group full"><label>PDF con las indicaciones</label><input id="co_pdf" type="file" accept=".pdf,image/*"><div class="enlace-ayuda">PDF o foto, hasta ' + MAX_MB + ' MB.</div></div>' +
        '<div class="form-group full"><label>Nota (opcional)</label><textarea id="co_nota" rows="3" placeholder="Algo más que deba saber"></textarea></div>' +
        '<div class="form-group full"><label>Fecha y hora límite para corregir (temporizador)</label><input id="co_limite" type="datetime-local" value="' + loc(new Date(Date.now() + 864e5)) + '">' + rapidos() + '</div>' +
        '</div>' + pie('CorreccionesMkt.enviar()', 'Enviar'));
    },
    enviar: function () {
      var t = g('co_titulo').value.trim(), f = g('co_pdf').files[0];
      if (!t) { aviso('Escriba qué hay que corregir'); return; }
      if (!f) { aviso('Elija el PDF con las indicaciones'); return; }
      var id = nid(); ocupado('Enviar', true);
      subirArchivo(f, id).then(function (a) {
        var d = leer(); d.push({ id: id, titulo: t, nota: g('co_nota').value.trim(), limite: g('co_limite').value ? new Date(g('co_limite').value).toISOString() : '', archivo: a, estado: 'pendiente', envia: yo().nombre || 'Dr. Leo', creado: new Date().toISOString(), historial: [] });
        guardar(d); ov.classList.remove('open'); pintar(); aviso('✏️ Corrección enviada a Marketing');
      }, function (e) { ocupado('Enviar', false); aviso(e.message); });
    },
    corregir: function (id) {
      if (!puede()) return;
      modal('<div class="modal-title">Ya <span>corregí</span></div><div class="form-grid">' +
        '<div class="form-group full"><label>¿Qué corrigió?</label><textarea id="co_resp" rows="4" placeholder="Ej.: cambié el texto del inicio, puse el logo nuevo y quité la música"></textarea></div>' +
        '<div class="form-group full"><label>Pieza corregida (opcional)</label><input id="co_ent" type="file" accept=".pdf,image/*,video/*"><div class="enlace-ayuda">Imagen, video o PDF, hasta ' + MAX_MB + ' MB.</div></div>' +
        '<div class="form-group full"><label>…o enlace (opcional)</label><input id="co_enl" inputmode="url" placeholder="https://drive.google.com/…"></div>' +
        '</div>' + pie('CorreccionesMkt.entregar(\'' + id + '\')', 'Enviar a revisión'));
    },
    entregar: function (id) {
      var r = g('co_resp').value.trim(), f = g('co_ent').files[0], enl = g('co_enl').value.trim();
      if (!r) { aviso('Cuente brevemente qué corrigió'); return; }
      if (enl && !/^https?:\/\//i.test(enl)) enl = 'https://' + enl;
      ocupado('Enviar a revisión', true);
      subirArchivo(f, id).then(function (a) {
        var quien = yo().nombre || 'Marketing';
        mover(id, function (y) {
          if (a && y.entrega && y.entrega.ruta && nube()) Nube.archivos.borrar(y.entrega.ruta).catch(function () {});
          return { estado: 'corregida', respuesta: r, entrega: a || y.entrega || null, enlace: enl || y.enlace || '', corrigio: quien, fechaCorr: new Date().toISOString(),
            historial: (y.historial || []).concat([{ fecha: new Date().toISOString(), quien: quien, texto: '✔ Corregí: ' + r }]) };
        });
        ov.classList.remove('open'); aviso('Listo · quedó para revisión');
      }, function (e) { ocupado('Enviar a revisión', false); aviso(e.message); });
    },
    aprobar: function (id) {
      if (!envia()) return;
      mover(id, function (y) { return { estado: 'aprobada', historial: (y.historial || []).concat([{ fecha: new Date().toISOString(), quien: yo().nombre || 'Dr. Leo', texto: '✔ Aprobada' }]) }; });
      aviso('✔ Corrección aprobada');
    },
    devolver: function (id) {
      if (!envia()) return;
      modal('<div class="modal-title">Devolver <span>con observación</span></div><div class="form-group"><label>¿Qué falta?</label><textarea id="co_obs" rows="4" placeholder="Ej.: el logo sigue pequeño"></textarea></div>' + pie('CorreccionesMkt.confirmarDevolver(\'' + id + '\')', 'Devolver'));
    },
    confirmarDevolver: function (id) {
      var o = g('co_obs').value.trim(); if (!o) { aviso('Escriba qué falta'); return; }
      mover(id, function (y) { return { estado: 'devuelta', historial: (y.historial || []).concat([{ fecha: new Date().toISOString(), quien: yo().nombre || 'Dr. Leo', texto: '↩ Devuelta: ' + o }]) }; });
      ov.classList.remove('open'); aviso('↩ Devuelta a Marketing');
    },
    borrar: function (id) {
      if (!envia() || !confirm('¿Eliminar esta corrección y sus archivos?')) return;
      var x = leer().filter(function (y) { return y.id === id; })[0];
      if (x && nube()) [x.archivo, x.entrega].forEach(function (a) { if (a && a.ruta) Nube.archivos.borrar(a.ruta).catch(function () {}); });
      guardar(leer().filter(function (y) { return y.id !== id; })); pintar();
    }
  };
  // Los relojes avanzan solos
  setInterval(function () {
    var els = document.querySelectorAll('[data-co-reloj]'); if (!els.length) return;
    var L = leer();
    els.forEach(function (el) { var x = L.filter(function (y) { return y.id === el.dataset.coReloj; })[0]; if (!x) return; var r = reloj(x), c = RCOL[r.c]; el.textContent = r.t; el.style.background = c[0]; el.style.color = c[1]; });
  }, 30000);
  window.addEventListener('storage', function (e) { if (e.key === K) { pintar(); marcarPestana(); } });
})();
