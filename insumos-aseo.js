/* ════════ INSUMOS Y COMPRAS (Aseo y servicios generales · Aseo de unidades) ════════
   Quien hace el aseo sugiere comprar lo que falta o se está acabando (jabón, guantes,
   desinfectante, toallas…). La gerente general (o el CEO / Dr. Leo) aprueba, rechaza
   o marca como comprado. Claves: aseo_compras_ips, aseo_compras_lab, unidades_compras.
   Uso: InsumosAseo.vista({ clave, lugar, puedeAprobar, nombre, toast, guardar, leer, repintar })
        InsumosAseo.pendientes(clave) → cuántas sugerencias esperan respuesta */
(function () {
  var ESTADOS = {
    pendiente: ['⏳ Por revisar', '#9a6b0c', '#fff1d6'],
    aprobada: ['👍 Aprobada · por comprar', '#2f5fa5', '#e7eefb'],
    comprada: ['📦 Ingresó', '#2f6b2a', '#e9f6e8'],
    rechazada: ['✕ No se compra', '#8e2b20', '#fdecea']
  };
  var URG = { normal: 'Se está acabando', urgente: 'Urgente', agotado: 'Ya se acabó' };
  var SUGERIDOS = ['Jabón de manos', 'Desinfectante', 'Hipoclorito', 'Alcohol', 'Toallas de papel', 'Papel higiénico', 'Bolsas de basura', 'Bolsas rojas (biosanitarios)', 'Guantes', 'Tapabocas', 'Limpiavidrios', 'Ambientador', 'Traperos / escobas', 'Paños de limpieza', 'Detergente', 'Gel antibacterial', 'Toallas desinfectantes', 'Barreras plásticas (film)'];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hoy = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); };
  var hora = function () { return new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit' }); };
  var fCorta = function (f) { return new Date(f + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }); };
  var O = null;
  function lista() { var l = O.leer(O.clave, []); return Array.isArray(l) ? l : []; }
  function pendientes(clave) { try { var l = JSON.parse(localStorage.getItem(clave)) || []; return l.filter(function (x) { return x && x.estado === 'pendiente'; }).length; } catch (e) { return 0; } }

  function vista(opts) {
    O = opts;
    var L = lista().slice().sort(function (a, b) { var r = { pendiente: 0, aprobada: 1, comprada: 2, rechazada: 3 }; return (r[a.estado] - r[b.estado]) || String(b.creado).localeCompare(String(a.creado)); });
    var abiertas = L.filter(function (x) { return x.estado === 'pendiente' || x.estado === 'aprobada'; });
    var cerradas = L.filter(function (x) { return x.estado === 'comprada' || x.estado === 'rechazada'; })
      .sort(function (a, b) { return String(b.fechaIngreso || b.fecha).localeCompare(String(a.fechaIngreso || a.fecha)); }).slice(0, 40);
    var fila = function (x) {
      var e = ESTADOS[x.estado] || ESTADOS.pendiente;
      var acc = '';
      if (O.puedeAprobar && x.estado === 'pendiente') acc = '<button class="btn peq" onclick="InsumosAseo.cambiar(\'' + x.id + '\',\'aprobada\')">👍 Aprobar</button> <button class="btn sec peq" onclick="InsumosAseo.cambiar(\'' + x.id + '\',\'rechazada\')">No comprar</button>';
      else if (x.estado === 'aprobada') acc = '<button class="btn peq" onclick="InsumosAseo.formIngreso(\'' + x.id + '\')">📦 Registrar ingreso</button>';
      return '<div class="fila"><div class="n"><b>' + esc(x.item) + (x.cantidad ? ' · ' + esc(x.cantidad) : '') + '</b>' +
        (x.urgencia && x.urgencia !== 'normal' ? ' <span class="etq" style="background:#fdecea;color:#8e2b20">' + esc(URG[x.urgencia]) + '</span>' : '') +
        '<div>' + esc(x.por || '') + ' · ' + fCorta(x.fecha) + (x.nota ? ' · ' + esc(x.nota) : '') + '</div>' +
        (x.fechaIngreso ? '<div style="color:#2f6b2a">📦 Ingresó el ' + fCorta(x.fechaIngreso) + (x.cantIngreso ? ' · ' + esc(x.cantIngreso) : '') + (x.recibio ? ' · recibió ' + esc(x.recibio) : '') + '</div>' : '') +
        (x.respuesta ? '<div style="color:#6b5428">💬 ' + esc(x.respuesta) + (x.decidio ? ' — ' + esc(x.decidio) : '') + '</div>' : '') + '</div>' +
        '<span class="etq" style="background:' + e[2] + ';color:' + e[1] + '">' + e[0] + '</span>' + (acc ? '<div>' + acc + '</div>' : '') + '</div>';
    };
    document.getElementById('vista').innerHTML =
      '<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><h3>🛒 Insumos y compras · ' + esc(O.lugar) + '</h3>' +
      '<div class="ph">¿Se acabó o se está acabando algún insumo de aseo? Sugiera la compra aquí. ' + (O.puedeAprobar ? 'Usted la aprueba o la rechaza; cuando llegue, se registra la fecha de ingreso.' : 'La gerente general la revisa y le responde.') + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="InsumosAseo.form()">＋ Sugerir una compra</button><button class="btn sec" onclick="InsumosAseo.formIngreso()">📦 Registrar ingreso de suministros</button></div></div>' +
      (abiertas.length ? abiertas.map(fila).join('') : '<div class="vacio">No hay compras pendientes. 👍</div>') + '</div>' +
      (cerradas.length ? '<div class="card"><h3>📦 Ingresos de suministros e historial</h3><div class="ph">Lo que llegó (con su fecha de ingreso) y las compras que no se aprobaron.</div>' + cerradas.map(fila).join('') + '</div>' : '');
  }

  function form() {
    var m = document.getElementById('modal');
    m.innerHTML = '<h3>🛒 Sugerir una compra</h3><div class="ph">' + esc(O.lugar) + '</div>' +
      '<label>¿Qué insumo hace falta?</label><input id="insItem" list="insLista" placeholder="Ej.: Jabón de manos"><datalist id="insLista">' + SUGERIDOS.map(function (s) { return '<option value="' + esc(s) + '">'; }).join('') + '</datalist>' +
      '<label>Cantidad sugerida</label><input id="insCant" placeholder="Ej.: 2 galones, 1 caja, 3 paquetes">' +
      '<label>¿Qué tan urgente es?</label><select id="insUrg"><option value="normal">Se está acabando</option><option value="urgente">Urgente (esta semana)</option><option value="agotado">Ya se acabó</option></select>' +
      '<label>Nota (opcional)</label><textarea id="insNota" placeholder="Ej.: Para los baños; la marca anterior rinde más."></textarea>' +
      '<div style="margin-top:14px;display:flex;gap:8px;justify-content:flex-end"><button class="btn sec" onclick="cerrar()">Cancelar</button><button class="btn" onclick="InsumosAseo.guardarNueva()">Enviar sugerencia</button></div>';
    document.getElementById('ov').classList.add('open');
    setTimeout(function () { var i = document.getElementById('insItem'); if (i) i.focus(); }, 50);
  }
  function guardarNueva() {
    var item = document.getElementById('insItem').value.trim();
    if (!item) { O.toast('Escriba qué insumo hace falta'); return; }
    var L = lista();
    L.push({ id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), fecha: hoy(), hora: hora(), creado: new Date().toISOString(),
      item: item, cantidad: document.getElementById('insCant').value.trim(), urgencia: document.getElementById('insUrg').value,
      nota: document.getElementById('insNota').value.trim(), por: O.nombre || '', estado: 'pendiente' });
    O.guardar(O.clave, L);
    document.getElementById('ov').classList.remove('open');
    O.toast('🛒 Sugerencia enviada a la gerente'); O.repintar();
  }
  function cambiar(id, estado) {
    var resp = '';
    if (estado === 'rechazada') { resp = prompt('¿Por qué no se compra? (opcional)', '') ; if (resp === null) return; }
    var L = lista(), x = L.filter(function (z) { return z.id === id; })[0]; if (!x) return;
    x.estado = estado; x.decidio = O.nombre || ''; x.decidido = new Date().toISOString();
    if (resp) x.respuesta = resp.trim();
    O.guardar(O.clave, L);
    O.toast(estado === 'aprobada' ? '👍 Compra aprobada' : estado === 'comprada' ? '✅ Marcada como comprada' : 'Listo: no se compra'); O.repintar();
  }
  /* Ingreso de suministros: lo que llegó (de una compra aprobada o suelto), con su fecha de ingreso */
  function formIngreso(id) {
    var x = id ? lista().filter(function (z) { return z.id === id; })[0] : null;
    var m = document.getElementById('modal');
    m.innerHTML = '<h3>📦 Registrar ingreso de suministros</h3><div class="ph">' + esc(O.lugar) + (x ? ' · compra aprobada: <b>' + esc(x.item) + '</b>' : ' · traperos, escobas, líquidos para pisos, jabón, guantes…') + '</div>' +
      (x ? '' : '<label>¿Qué suministro ingresó?</label><input id="ingItem" list="insLista2" placeholder="Ej.: Líquido para limpiar pisos"><datalist id="insLista2">' + SUGERIDOS.concat(['Líquido para pisos', 'Escobas', 'Traperos', 'Recogedor', 'Baldes', 'Cepillos']).map(function (s) { return '<option value="' + esc(s) + '">'; }).join('') + '</datalist>') +
      '<div class="grid"><div><label>Fecha de ingreso</label><input id="ingFecha" type="date" value="' + hoy() + '" max="' + hoy() + '"></div>' +
      '<div><label>Cantidad que llegó</label><input id="ingCant" value="' + esc(x ? x.cantidad || '' : '') + '" placeholder="Ej.: 2 galones, 3 traperos"></div></div>' +
      '<label>Nota (opcional)</label><input id="ingNota" placeholder="Ej.: Proveedor, marca o dónde se guardó">' +
      '<div style="margin-top:14px;display:flex;gap:8px;justify-content:flex-end"><button class="btn sec" onclick="cerrar()">Cancelar</button><button class="btn" onclick="InsumosAseo.guardarIngreso(\'' + (id || '') + '\')">Guardar ingreso</button></div>';
    document.getElementById('ov').classList.add('open');
  }
  function guardarIngreso(id) {
    var f = document.getElementById('ingFecha').value;
    if (!f) { O.toast('Escriba la fecha de ingreso'); return; }
    var L = lista(), x = id ? L.filter(function (z) { return z.id === id; })[0] : null;
    if (!x) {
      var item = (document.getElementById('ingItem') || {}).value; item = String(item || '').trim();
      if (!item) { O.toast('Escriba qué suministro ingresó'); return; }
      x = { id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), fecha: f, creado: new Date().toISOString(), item: item, urgencia: 'normal', por: O.nombre || '', origen: 'ingreso' };
      L.push(x);
    }
    x.estado = 'comprada'; x.fechaIngreso = f; x.cantIngreso = document.getElementById('ingCant').value.trim(); x.recibio = O.nombre || '';
    var nota = document.getElementById('ingNota').value.trim(); if (nota) x.notaIngreso = nota, x.nota = x.nota ? x.nota + ' · ' + nota : nota;
    O.guardar(O.clave, L);
    document.getElementById('ov').classList.remove('open');
    O.toast('📦 Ingreso registrado'); O.repintar();
  }
  window.InsumosAseo = { vista: vista, form: form, guardarNueva: guardarNueva, cambiar: cambiar, pendientes: pendientes, formIngreso: formIngreso, guardarIngreso: guardarIngreso };
})();
