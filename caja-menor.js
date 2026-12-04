/* ════════ CAJA MENOR (compartida: Facturación de la clínica y del laboratorio) ════════
   Uso:  CajaMenor.montar({ contenedor: elemento, clave: 'fac_caja_ips', carpeta: 'caja-ips', empresa: 'la clínica' })
   Dato (se comparte en la nube por nube.js; módulo Facturación, lo ve también Contabilidad):
     { fondo, responsable, alerta, gastos: [{ id, fecha, numero, beneficiario, doc, concepto, categoria, valor, soporte:{ruta,nombre}, por, creado }],
       periodos: [{ id, desde, hasta, gastos:[...], total, por, fecha }] }
   El fondo y el reembolso (cerrar período) los maneja solo el administrador principal.
   Los gastos los registra quien puede editar Facturación. Soportes en la nube: fac/<carpeta>/... */
(function () {
  var CATS = ['Papelería y oficina', 'Aseo y cafetería', 'Transporte y mensajería', 'Insumos menores', 'Mantenimiento y reparaciones', 'Atención a pacientes', 'Otros'];
  var cfg = null, raiz = null;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pesos(v) { return '$' + Math.round(Number(v) || 0).toLocaleString('es-CO'); }
  function fecha(f) { if (!f) return '—'; var d = new Date(String(f).slice(0, 10) + 'T00:00:00'); return isNaN(d) ? '—' : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function hoyISO() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function quien() { try { var u = typeof usuarioActual === 'function' ? usuarioActual() : null; if (u && u.nombre) return u.nombre; } catch (e) {} return 'Usuario'; }
  function aviso(m) { if (typeof avisoFlotante === 'function') avisoFlotante(m); else if (typeof showToast === 'function') showToast(m); else alert(m); }
  function puedeEditar() { return typeof window.puedeEditar === 'function' ? window.puedeEditar('fac') : true; }
  function esDueno() { return !!(window.esDuenoActual && window.esDuenoActual()); }
  function nube() { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); }
  function $(id) { return document.getElementById('cm_' + id); }

  function leer() {
    var base = { fondo: 0, responsable: '', alerta: 20, gastos: [], periodos: [] };
    try { return Object.assign(base, JSON.parse(localStorage.getItem(cfg.clave) || 'null') || {}); } catch (e) { return base; }
  }
  function guardar(c) { localStorage.setItem(cfg.clave, JSON.stringify(c)); }
  function gastado(c) { return c.gastos.reduce(function (a, g) { return a + (Number(g.valor) || 0); }, 0); }

  var CSS = '' +
    '.cm-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:16px}' +
    '.cm-kpi{background:rgba(255,255,255,.72);border:1px solid rgba(0,0,0,.07);border-radius:14px;padding:16px 18px;box-shadow:0 4px 18px rgba(70,60,40,.06)}' +
    '.cm-kpi .l{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a867c}' +
    '.cm-kpi .v{font-family:"Playfair Display",serif;font-size:26px;font-weight:700;color:#2b2a26;margin-top:4px}' +
    '.cm-kpi .s{font-size:11.5px;color:#96928a;margin-top:2px}' +
    '.cm-barra{height:8px;border-radius:6px;background:rgba(0,0,0,.07);overflow:hidden;margin-top:10px}.cm-barra>div{height:100%;border-radius:6px;transition:width .4s}' +
    '.cm-aviso{font-size:12.5px;padding:10px 14px;border-radius:10px;margin-bottom:14px;background:rgba(212,168,90,.14);border:1px solid rgba(212,168,90,.38);color:#8a5f12}' +
    '.cm-aviso.rojo{background:rgba(192,57,43,.08);border-color:rgba(192,57,43,.3);color:#a2321f}' +
    '.cm-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}' +
    '.cm-buscar{flex:1;min-width:200px;font-family:Inter,sans-serif;font-size:13px;padding:10px 14px;border-radius:10px;border:1px solid rgba(0,0,0,.1);background:rgba(255,255,255,.75);outline:none}' +
    '.cm-btn{font-size:12.5px;font-weight:600;padding:10px 14px;border-radius:8px;cursor:pointer;border:1px solid rgba(0,0,0,.12);background:#fff;color:#6b675e;font-family:Inter,sans-serif}' +
    '.cm-btn.prin{background:#b49a62;color:#fff;border-color:transparent}.cm-btn:hover{filter:brightness(.97)}' +
    '.cm-tabla{width:100%;border-collapse:collapse;background:rgba(255,255,255,.7);border:1px solid rgba(0,0,0,.07);border-radius:12px;overflow:hidden;font-size:13px}' +
    '.cm-tabla th{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a867c;text-align:left;padding:12px 14px;border-bottom:1px solid rgba(0,0,0,.07)}' +
    '.cm-tabla td{padding:11px 14px;border-bottom:1px solid rgba(0,0,0,.05);color:#2b2a26;vertical-align:middle}' +
    '.cm-tabla .num{text-align:right;white-space:nowrap}.cm-tabla .peq{font-size:11px;color:#96928a}' +
    '.cm-mini{border:1px solid rgba(0,0,0,.1);background:#fff;border-radius:6px;width:30px;height:30px;cursor:pointer;color:#8a7444;font-size:12px}' +
    '.cm-vacio{text-align:center;color:#96928a;padding:22px;font-size:13px}' +
    '.cm-cat{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}.cm-cat span{font-size:11.5px;background:rgba(180,154,98,.1);color:#6b5a2e;padding:5px 10px;border-radius:14px}' +
    '.cm-h4{font-family:"Playfair Display",serif;font-size:16px;margin:20px 0 8px;color:#2b2a26}' +
    '.cm-ov{display:none;position:fixed;inset:0;background:rgba(40,30,12,.45);z-index:300;align-items:center;justify-content:center;padding:16px}.cm-ov.open{display:flex}' +
    '.cm-modal{background:#fdfcfa;border:1px solid rgba(180,154,98,.35);border-radius:14px;width:100%;max-width:560px;padding:28px;position:relative;box-shadow:0 24px 60px rgba(70,60,40,.22);max-height:92vh;overflow-y:auto}' +
    '.cm-modal h3{font-family:"Playfair Display",serif;font-size:18px;margin-bottom:18px;color:#2b2a26}.cm-modal h3 span{color:#8a7444}' +
    '.cm-x{position:absolute;top:14px;right:14px;background:none;border:none;font-size:18px;color:#8a867c;cursor:pointer}' +
    '.cm-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.cm-f{display:flex;flex-direction:column;gap:6px;min-width:0}.cm-f.full{grid-column:span 2}' +
    '.cm-f label{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a7444}' +
    '.cm-f input,.cm-f select{background:rgba(255,255,255,.8);border:1px solid rgba(0,0,0,.1);border-radius:8px;padding:10px 12px;font-size:13px;font-family:Inter,sans-serif;color:#2b2a26;outline:none;width:100%}' +
    '.cm-pie{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}' +
    '.cm-nota{font-size:11.5px;color:#8a867c;margin-top:4px}' +
    '@media(max-width:760px){.cm-grid{grid-template-columns:1fr}.cm-f.full{grid-column:span 1}.cm-tabla thead{display:none}.cm-tabla tr{display:block;border-bottom:1px solid rgba(0,0,0,.08);padding:8px 0}.cm-tabla td{display:flex;justify-content:space-between;gap:10px;border:none;padding:5px 12px}.cm-tabla td::before{content:attr(data-l);font-size:10px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#8a867c}}' +
    'html[data-theme="oscuro"] .cm-kpi,html[data-theme="oscuro"] .cm-tabla,html[data-theme="oscuro"] .cm-modal{background:var(--o-sup-2,#23211d)!important;color:var(--o-texto,#eee6d6)}' +
    'html[data-theme="oscuro"] .cm-kpi .v,html[data-theme="oscuro"] .cm-tabla td,html[data-theme="oscuro"] .cm-modal h3{color:var(--o-texto,#eee6d6)}';

  function html() {
    return '' +
      '<div class="cm-top">' +
        '<div class="cm-kpi"><div class="l">Fondo de caja menor</div><div class="v" id="cm_fondo">$0</div><div class="s" id="cm_resp"></div></div>' +
        '<div class="cm-kpi"><div class="l">Gastado en este período</div><div class="v" id="cm_gastado">$0</div><div class="s" id="cm_cnt"></div></div>' +
        '<div class="cm-kpi"><div class="l">Disponible en caja</div><div class="v" id="cm_saldo">$0</div><div class="cm-barra"><div id="cm_barra"></div></div></div>' +
      '</div>' +
      '<div id="cm_aviso"></div>' +
      '<div class="cm-bar">' +
        '<input class="cm-buscar libre" id="cm_buscar" placeholder="🔍 Buscar por beneficiario, concepto o N° de recibo…" />' +
        '<button class="cm-btn libre" id="cm_btnFondo">⚙ Fondo y responsable</button>' +
        '<button class="cm-btn libre" id="cm_btnReemb">🔄 Cerrar período y reembolsar</button>' +
        '<button class="cm-btn prin libre" id="cm_btnGasto">＋ Registrar gasto</button>' +
      '</div>' +
      '<div style="overflow-x:auto"><table class="cm-tabla"><thead><tr><th>Fecha</th><th>N° recibo</th><th>Beneficiario</th><th>Concepto</th><th>Categoría</th><th class="num">Valor</th><th>Soporte</th><th>Registró</th><th></th></tr></thead><tbody id="cm_body"></tbody></table></div>' +
      '<div class="cm-cat" id="cm_cat"></div>' +
      '<div class="cm-h4">Períodos cerrados (reembolsos)</div>' +
      '<div style="overflow-x:auto"><table class="cm-tabla"><thead><tr><th>Período</th><th>Gastos</th><th class="num">Total reembolsado</th><th>Cerró</th><th></th></tr></thead><tbody id="cm_hist"></tbody></table></div>';
  }
  function modales() {
    var cats = CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('');
    return '' +
      '<div class="cm-ov" id="cm_ovGasto"><div class="cm-modal"><button class="cm-x libre" data-cerrar>✕</button>' +
        '<h3 id="cm_titGasto">Registrar gasto de <span>caja menor</span></h3><input type="hidden" id="cm_id" />' +
        '<div class="cm-grid">' +
          '<div class="cm-f"><label for="cm_fecha">Fecha</label><input type="date" id="cm_fecha" /></div>' +
          '<div class="cm-f"><label for="cm_num">N° de recibo o factura</label><input id="cm_num" placeholder="Opcional" /></div>' +
          '<div class="cm-f"><label for="cm_ben">Beneficiario (a quién se pagó)</label><input id="cm_ben" placeholder="Ej: Papelería El Punto" /></div>' +
          '<div class="cm-f"><label for="cm_doc">NIT o cédula</label><input id="cm_doc" placeholder="Opcional" /></div>' +
          '<div class="cm-f full"><label for="cm_con">Concepto</label><input id="cm_con" placeholder="Ej: Resma de papel y lapiceros" /></div>' +
          '<div class="cm-f"><label for="cm_cat">Categoría</label><select id="cm_catSel">' + cats + '</select></div>' +
          '<div class="cm-f"><label for="cm_valor">Valor</label><input type="number" id="cm_valor" min="0" step="100" placeholder="$" /></div>' +
          '<div class="cm-f full"><label for="cm_sop">Soporte (foto o PDF del recibo · opcional)</label><input type="file" id="cm_sop" accept="image/*,.pdf" /><div class="cm-nota" id="cm_sopActual"></div></div>' +
        '</div>' +
        '<div class="cm-pie"><button class="cm-btn libre" data-cerrar>Cancelar</button><button class="cm-btn prin libre" id="cm_guardar">Guardar gasto</button></div>' +
      '</div></div>' +
      '<div class="cm-ov" id="cm_ovFondo"><div class="cm-modal" style="max-width:440px"><button class="cm-x libre" data-cerrar>✕</button>' +
        '<h3>Fondo de <span>caja menor</span></h3>' +
        '<div class="cm-grid">' +
          '<div class="cm-f full"><label for="cm_monto">Valor del fondo (lo que se entrega a la caja)</label><input type="number" id="cm_monto" min="0" step="1000" placeholder="Ej: 500000" /></div>' +
          '<div class="cm-f full"><label for="cm_respIn">Responsable de la caja</label><input id="cm_respIn" placeholder="Ej: Recepción — María Gómez" /></div>' +
          '<div class="cm-f full"><label for="cm_alerta">Avisar cuando quede menos de</label><select id="cm_alerta"><option value="10">10 % del fondo</option><option value="20">20 % del fondo</option><option value="30">30 % del fondo</option></select></div>' +
        '</div>' +
        '<p class="cm-nota">🔒 Solo el administrador principal define el fondo y hace los reembolsos.</p>' +
        '<div class="cm-pie"><button class="cm-btn libre" data-cerrar>Cancelar</button><button class="cm-btn prin libre" id="cm_guardarFondo">Guardar</button></div>' +
      '</div></div>';
  }

  function render() {
    if (!raiz) return;
    var c = leer(), g = gastado(c), saldo = (Number(c.fondo) || 0) - g;
    var pct = c.fondo ? Math.max(0, Math.min(100, saldo / c.fondo * 100)) : 0, dueno = esDueno(), edita = puedeEditar();
    $('fondo').textContent = pesos(c.fondo);
    $('resp').textContent = c.responsable ? 'Responsable: ' + c.responsable : 'Sin responsable asignado';
    $('gastado').textContent = pesos(g);
    var fechas = c.gastos.map(function (x) { return x.fecha; }).sort();
    $('cnt').textContent = c.gastos.length + ' gasto' + (c.gastos.length === 1 ? '' : 's') + (fechas.length ? ' desde el ' + fecha(fechas[0]) : '');
    var s = $('saldo'); s.textContent = saldo < 0 ? '−' + pesos(-saldo) : pesos(saldo);
    s.style.color = saldo < 0 ? '#c0392b' : pct <= c.alerta ? '#a8741c' : '#3f8a3f';
    var b = $('barra'); b.style.width = pct + '%'; b.style.background = pct <= c.alerta ? (pct <= 5 ? '#c0392b' : '#d4a85a') : '#4f9d4f';
    $('aviso').innerHTML = !c.fondo ? '<div class="cm-aviso">' + (dueno ? 'Primero defina el <b>valor del fondo</b> y el <b>responsable</b> en “⚙ Fondo y responsable”.' : 'El administrador principal todavía no ha definido el fondo de la caja menor.') + '</div>'
      : saldo < 0 ? '<div class="cm-aviso rojo">⚠️ Se gastó más de lo que tiene la caja (' + pesos(-saldo) + ' de más). Revise los gastos o pida el reembolso.</div>'
      : pct <= c.alerta ? '<div class="cm-aviso">🔔 Queda poco en la caja (' + Math.round(pct) + ' %). ' + (dueno ? 'Es momento de <b>cerrar el período y reembolsar</b>.' : 'Avísele al administrador principal para el reembolso.') + '</div>' : '';
    $('btnFondo').style.display = dueno ? '' : 'none';
    $('btnReemb').style.display = dueno ? '' : 'none';
    $('btnGasto').style.display = edita ? '' : 'none';
    var q = ($('buscar').value || '').toLowerCase();
    var lista = c.gastos.filter(function (x) { return !q || [x.beneficiario, x.concepto, x.numero, x.categoria].join(' ').toLowerCase().indexOf(q) !== -1; })
      .sort(function (a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });
    $('body').innerHTML = lista.length ? lista.map(function (x) {
      return '<tr><td data-l="Fecha">' + fecha(x.fecha) + '</td><td data-l="N° recibo" class="peq">' + (esc(x.numero) || '—') + '</td>' +
        '<td data-l="Beneficiario"><div>' + (esc(x.beneficiario) || '—') + '</div><div class="peq">' + esc(x.doc) + '</div></td>' +
        '<td data-l="Concepto">' + esc(x.concepto) + '</td><td data-l="Categoría">' + esc(x.categoria) + '</td>' +
        '<td data-l="Valor" class="num"><b>' + pesos(x.valor) + '</b></td>' +
        '<td data-l="Soporte">' + (x.soporte ? '<button class="cm-mini libre" title="Ver soporte" data-ver="' + x.id + '">📎</button>' : '<span style="color:#b07a1f;font-size:11.5px">Sin soporte</span>') + '</td>' +
        '<td data-l="Registró" class="peq">' + esc(x.por) + '</td>' +
        '<td style="white-space:nowrap">' + (edita ? '<button class="cm-mini libre" title="Editar" data-editar="' + x.id + '">✎</button> <button class="cm-mini libre" title="Borrar" data-borrar="' + x.id + '">🗑</button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="9" class="cm-vacio">💵 No hay gastos de caja menor en este período.</td></tr>';
    var cats = {}; c.gastos.forEach(function (x) { var k = x.categoria || 'Otros'; cats[k] = (cats[k] || 0) + (Number(x.valor) || 0); });
    $('cat').innerHTML = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; }).map(function (k) { return '<span>' + esc(k) + ': <b>' + pesos(cats[k]) + '</b></span>'; }).join('');
    $('hist').innerHTML = c.periodos.length ? c.periodos.slice().reverse().map(function (p) {
      return '<tr><td data-l="Período">' + fecha(p.desde) + ' – ' + fecha(p.hasta) + '</td><td data-l="Gastos">' + p.gastos.length + '</td><td data-l="Total" class="num"><b>' + pesos(p.total) + '</b></td>' +
        '<td data-l="Cerró" class="peq">' + esc(p.por) + ' · ' + fecha(p.fecha) + '</td><td><button class="cm-mini libre" title="Descargar el detalle" data-bajar="' + p.id + '">⬇</button></td></tr>';
    }).join('') : '<tr><td colspan="5" class="cm-vacio">Todavía no se ha cerrado ningún período.</td></tr>';
  }

  function abrir(id) { document.getElementById('cm_' + id).classList.add('open'); }
  function cerrar(el) { var ov = el.closest('.cm-ov'); if (ov) ov.classList.remove('open'); }

  function abrirFondo() {
    if (!esDueno()) { aviso('🔒 Solo el administrador principal define el fondo de la caja menor'); return; }
    var c = leer(); $('monto').value = c.fondo || ''; $('respIn').value = c.responsable || ''; $('alerta').value = String(c.alerta || 20); abrir('ovFondo');
  }
  function guardarFondo() {
    if (!esDueno()) return;
    var c = leer(); c.fondo = Number($('monto').value) || 0; c.responsable = $('respIn').value.trim(); c.alerta = Number($('alerta').value) || 20;
    guardar(c); $('ovFondo').classList.remove('open'); render(); aviso('Fondo de caja menor guardado');
  }
  function abrirGasto(id) {
    if (!puedeEditar()) return;
    var x = id ? leer().gastos.filter(function (g) { return g.id === id; })[0] : null;
    $('id').value = x ? x.id : '';
    $('titGasto').innerHTML = (x ? 'Editar' : 'Registrar') + ' gasto de <span>caja menor</span>';
    $('fecha').value = x ? x.fecha : hoyISO(); $('num').value = x ? x.numero || '' : ''; $('ben').value = x ? x.beneficiario || '' : '';
    $('doc').value = x ? x.doc || '' : ''; $('con').value = x ? x.concepto || '' : ''; $('catSel').value = x ? x.categoria || 'Otros' : CATS[0];
    $('valor').value = x ? x.valor : ''; $('sop').value = ''; $('sopActual').textContent = x && x.soporte ? 'Soporte actual: ' + x.soporte.nombre + ' (si escoge otro, lo reemplaza)' : '';
    abrir('ovGasto'); setTimeout(function () { $('ben').focus(); }, 60);
  }
  /* Guarda un gasto (lo usan el formulario propio y el de “Nueva factura → Caja menor”) */
  function agregarGasto(datos, archivo, id, alTerminar) {
    if (!datos.fecha) { aviso('Escriba la fecha'); return false; }
    if (!datos.beneficiario && !datos.concepto) { aviso('Escriba a quién se pagó o el concepto'); return false; }
    if (!(Number(datos.valor) > 0)) { aviso('Escriba el valor del gasto'); return false; }
    if (archivo && archivo.size > 10 * 1024 * 1024) { aviso('El soporte pesa más de 10 MB'); return false; }
    datos.valor = Number(datos.valor);
    var gid = id || ('cj' + Date.now() + Math.random().toString(36).slice(2, 6));
    var fin = function (soporte) {
      var c = leer(), g = c.gastos.filter(function (x) { return x.id === gid; })[0];
      if (!g) { g = { id: gid, por: quien(), creado: new Date().toISOString() }; c.gastos.push(g); }
      Object.assign(g, datos);
      if (soporte) { if (g.soporte && g.soporte.ruta && window.Nube && Nube.archivos) Nube.archivos.borrar(g.soporte.ruta).catch(function () {}); g.soporte = soporte; }
      guardar(c); render(); aviso(id ? 'Gasto actualizado' : '✅ Gasto registrado en caja menor');
      try { if (window.Animo && Animo.clic) Animo.clic(); } catch (e) {}
      if (alTerminar) alTerminar();
    };
    if (!archivo) { fin(null); return true; }
    if (!nube()) { aviso('Sin conexión con la nube: se guarda el gasto sin soporte'); fin(null); return true; }
    var ruta = Nube.archivos.ruta('fac', cfg.carpeta, gid + '-' + archivo.name);
    Nube.archivos.subir(ruta, archivo).then(function () { fin({ ruta: ruta, nombre: archivo.name }); }, function () { aviso('No se pudo subir el soporte; se guarda el gasto sin él'); fin(null); });
    return true;
  }
  function guardarGasto() {
    var datos = { fecha: $('fecha').value, numero: $('num').value.trim(), beneficiario: $('ben').value.trim(), doc: $('doc').value.trim(), concepto: $('con').value.trim(), categoria: $('catSel').value, valor: $('valor').value };
    var b = $('guardar'), archivo = $('sop').files[0];
    b.disabled = true; b.textContent = archivo ? 'Subiendo soporte…' : 'Guardando…';
    var ok = agregarGasto(datos, archivo, $('id').value, function () { $('ovGasto').classList.remove('open'); b.disabled = false; b.textContent = 'Guardar gasto'; });
    if (!ok) { b.disabled = false; b.textContent = 'Guardar gasto'; }
  }
  function borrarGasto(id) {
    if (!puedeEditar()) return;
    var c = leer(), g = c.gastos.filter(function (x) { return x.id === id; })[0]; if (!g) return;
    if (!confirm('¿Borrar el gasto “' + (g.concepto || g.beneficiario) + '” por ' + pesos(g.valor) + '?')) return;
    if (g.soporte && g.soporte.ruta && window.Nube && Nube.archivos) Nube.archivos.borrar(g.soporte.ruta).catch(function () {});
    c.gastos = c.gastos.filter(function (x) { return x.id !== id; }); guardar(c); render();
  }
  function verSoporte(id) {
    var c = leer(), todos = c.gastos.slice(); c.periodos.forEach(function (p) { todos = todos.concat(p.gastos); });
    var g = todos.filter(function (x) { return x.id === id; })[0]; if (!g || !g.soporte) return;
    if (!(window.Nube && Nube.archivos)) { aviso('Sin conexión con la nube'); return; }
    Nube.archivos.abrir(g.soporte.ruta, g.soporte.nombre).catch(function () { aviso('No se pudo abrir el soporte'); });
  }
  function reembolsar() {
    if (!esDueno()) { aviso('🔒 Solo el administrador principal hace los reembolsos'); return; }
    var c = leer(); if (!c.gastos.length) { aviso('No hay gastos en este período para reembolsar'); return; }
    var total = gastado(c), sinSop = c.gastos.filter(function (g) { return !g.soporte; }).length;
    if (!confirm('Cerrar el período de caja menor de ' + cfg.empresa + ':\n\n• ' + c.gastos.length + ' gastos por ' + pesos(total) + '\n' + (sinSop ? '• ⚠️ ' + sinSop + ' sin soporte\n' : '') + '\nSe reembolsan ' + pesos(total) + ' para que la caja vuelva a quedar en ' + pesos(c.fondo) + '. ¿Continuar?')) return;
    var f = c.gastos.map(function (g) { return g.fecha; }).sort();
    var p = { id: 'cp' + Date.now(), desde: f[0], hasta: f[f.length - 1], gastos: c.gastos, total: total, por: quien(), fecha: new Date().toISOString() };
    c.periodos.push(p); c.gastos = []; guardar(c); render(); bajarPeriodo(p.id);
    try { if (window.Animo && Animo.celebrar) Animo.celebrar({ emoji: '💵', titulo: 'Período cerrado', sub: 'Reembolso de ' + pesos(total) }); } catch (e) {}
  }
  function bajarPeriodo(pid) {
    var p = leer().periodos.filter(function (x) { return x.id === pid; })[0]; if (!p) return;
    var cols = ['Fecha', 'N° recibo', 'Beneficiario', 'NIT/CC', 'Concepto', 'Categoría', 'Valor', 'Soporte', 'Registró'];
    var filas = p.gastos.map(function (g) { return [g.fecha, g.numero || '', g.beneficiario || '', g.doc || '', g.concepto || '', g.categoria || '', Number(g.valor) || 0, g.soporte ? 'Sí' : 'No', g.por || '']; })
      .concat([['', '', '', '', '', 'TOTAL', p.total, '', '']]);
    var titulo = 'Caja menor ' + cfg.empresa + ' ' + p.desde + ' a ' + p.hasta;
    if (window.Descargas && Descargas.excel) { Descargas.excel(titulo, [{ nombre: 'Caja menor', columnas: cols, filas: filas, moneda: [6] }]); return; }
    var csv = [cols].concat(filas).map(function (r) { return r.map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(';'); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = titulo + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }

  window.CajaMenor = {
    montar: function (opciones) {
      cfg = opciones; raiz = opciones.contenedor;
      if (!document.getElementById('cm_css')) { var st = document.createElement('style'); st.id = 'cm_css'; st.textContent = CSS; document.head.appendChild(st); }
      raiz.innerHTML = html();
      var m = document.createElement('div'); m.innerHTML = modales(); while (m.firstChild) document.body.appendChild(m.firstChild);
      $('buscar').addEventListener('input', render);
      $('btnFondo').onclick = abrirFondo; $('btnReemb').onclick = reembolsar; $('btnGasto').onclick = function () { abrirGasto(); };
      $('guardar').onclick = guardarGasto; $('guardarFondo').onclick = guardarFondo;
      document.querySelectorAll('.cm-ov').forEach(function (ov) { ov.addEventListener('click', function (e) { if (e.target === ov || e.target.hasAttribute('data-cerrar')) cerrar(e.target); }); });
      raiz.addEventListener('click', function (e) {
        var t = e.target.closest('button'); if (!t) return;
        if (t.dataset.ver) verSoporte(t.dataset.ver);
        else if (t.dataset.editar) abrirGasto(t.dataset.editar);
        else if (t.dataset.borrar) borrarGasto(t.dataset.borrar);
        else if (t.dataset.bajar) bajarPeriodo(t.dataset.bajar);
      });
      render();
      window.addEventListener('load', render);   // ya se sabe quién es el dueño (sidebar.js carga después)
    },
    render: render,
    saldo: function () { var c = leer(); return { fondo: Number(c.fondo) || 0, disponible: (Number(c.fondo) || 0) - gastado(c) }; },
    agregarGasto: agregarGasto,
    abrirGasto: function () { abrirGasto(); },
    CATEGORIAS: CATS
  };
})();
