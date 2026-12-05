/* ════════ FACTURAS DE VENTA (la misma pestaña para la clínica y el laboratorio) ════════
   Uso: Ventas.montar({ contenedor, emp: 'ips' | 'lab', periodo: () => ({ vista, anio, mes, etiqueta }) })
   Facturas a clientes / pacientes / doctores: líneas libres (y, en el laboratorio, los trabajos
   terminados con sus tarifas), descuento, IVA, pagos y abonos, saldo, vencimiento, correo e impresión.
   Datos:
     clínica      → 'fac_ventas_ips' · datos de la empresa 'fac_empresa_ips'
     laboratorio  → 'lab_facturas'   · datos de la empresa 'lab_empresa' · tarifas 'lab_precios'
                    (los trabajos facturados quedan marcados con facturaId en 'lab_ordenes')
   Contabilidad: lee la revisión ('con_auditoria', '<emp>:<id>') y los meses cerrados ('con_cierres', '<emp>:AAAA-MM'). */
(function () {
  var CFG = {
    ips: { clave: 'fac_ventas_ips', empresa: 'fac_empresa_ips', prefijo: 'FV-', nombre: 'IPS Fernández Odontología y Medicina SAS', marca: 'Clínica Fernández', cliente: 'Paciente o cliente', trabajos: false },
    lab: { clave: 'lab_facturas', empresa: 'lab_empresa', prefijo: 'LAB-', nombre: 'Leo Fernández NU SAS', marca: 'Laboratorio Fernández', cliente: 'Cliente o doctor', trabajos: true }
  };
  var T_KEY = 'lab_precios';
  var TARIFAS_BASE = { carilla_feld: 650000, carilla_disi: 550000, corona_zirc: 480000, corona_disi: 520000, corona_feld: 450000, incrust_imp: 280000 };
  var MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  var EST_LBL = { pendiente: 'Pendiente', parcial: 'Abonada', pagada: 'Pagada', vencida: 'Vencida', anulada: 'Anulada' };
  var EST_CLS = { pendiente: 'pendiente', parcial: 'pendiente', pagada: 'pagado', vencida: 'vencido', anulada: 'anulada' };
  var AVISO_CERRADO = '🔒 El mes está cerrado por Contabilidad. Pida que lo reabran para cambiar esta factura.';

  var emp = 'ips', C = CFG.ips, raiz = null, periodo = null;
  var facturas = [], tarifas = {}, itemsEdit = [], ordenesSel = [], factPago = null, filtro = '';

  function $(id) { return document.getElementById('v_' + id); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(v) { return '$' + Math.round(Number(v) || 0).toLocaleString('es-CO'); }
  function nuevoId(p) { return p + Date.now() + Math.random().toString(36).slice(2, 5); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function isoHoy() { return iso(window.FacHoy ? FacHoy() : new Date()); }
  function fechaTxt(f) { if (!f) return '—'; var d = new Date(f + 'T00:00:00'); return d.getDate() + ' ' + MESES[d.getMonth()].toLowerCase() + ' ' + d.getFullYear(); }
  function masDias(f, n) { var d = new Date(f + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); }
  /* Solo quien puede editar Facturación crea, cambia, cobra o borra (los de "solo ver" solo miran, buscan, imprimen y envían). */
  function edita() { return !window.puedeEditar || window.puedeEditar('fac'); }
  var AVISO_VER = '👁️ Usted tiene acceso de solo ver en Facturación.';
  function aviso(m) { if (typeof avisoFlotante === 'function') avisoFlotante(m); else alert(m); }
  function animo(fn, arg) { try { if (window.Animo && Animo[fn]) Animo[fn](arg); } catch (e) {} }

  /* ── Datos del laboratorio (trabajos y procedimientos) ── */
  function ordenes() { if (!C.trabajos) return []; try { return JSON.parse(localStorage.getItem('lab_ordenes')) || []; } catch (e) { return []; } }
  function guardarOrdenes(o) { if (C.trabajos) localStorage.setItem('lab_ordenes', JSON.stringify(o)); }
  function procs() {
    try { var p = JSON.parse(localStorage.getItem('lab_procs')); if (Array.isArray(p) && p.length) return p; } catch (e) {}
    return [{ id: 'carilla_feld', label: 'Carillas cerámicas en feldespato' }, { id: 'carilla_disi', label: 'Carillas cerámicas en disilicato de litio' },
      { id: 'corona_zirc', label: 'Coronas en circonio' }, { id: 'corona_disi', label: 'Coronas en disilicato de litio' },
      { id: 'corona_feld', label: 'Coronas en feldespato' }, { id: 'incrust_imp', label: 'Incrustaciones impresas' }];
  }
  function procLabel(id) { return (procs().filter(function (p) { return p.id === id; })[0] || { label: 'Procedimiento' }).label; }
  function precioDe(id) { return Number(tarifas[id]) || 0; }
  function valorOrden(o) { return (Number(o.unidades) || 0) * precioDe(o.proc); }

  function cargar() {
    try { facturas = JSON.parse(localStorage.getItem(C.clave)) || []; } catch (e) { facturas = []; }
    if (C.trabajos) {
      try { tarifas = JSON.parse(localStorage.getItem(T_KEY)); } catch (e) { tarifas = null; }
      if (!tarifas) { tarifas = Object.assign({}, TARIFAS_BASE); if (!window.puedeSembrar || puedeSembrar()) localStorage.setItem(T_KEY, JSON.stringify(tarifas)); }
    }
  }
  function guardar() { localStorage.setItem(C.clave, JSON.stringify(facturas)); }

  /* ── Cálculos ── */
  function totales(f) {
    var sub = (f.items || []).reduce(function (a, i) { return a + (Number(i.cant) || 0) * (Number(i.precio) || 0); }, 0);
    var desc = sub * (Number(f.descuento) || 0) / 100, base = sub - desc, iva = base * (Number(f.iva) || 0) / 100;
    return { sub: sub, desc: desc, iva: iva, total: Math.round(base + iva) };
  }
  function pagado(f) { return (f.pagos || []).reduce(function (a, p) { return a + (Number(p.valor) || 0); }, 0); }
  function saldo(f) { return f.estado === 'anulada' ? 0 : Math.max(0, totales(f).total - pagado(f)); }
  function estadoFact(f) {
    if (f.estado === 'anulada') return 'anulada';
    if (saldo(f) <= 0) return 'pagada';
    if (f.vence && f.vence < isoHoy()) return 'vencida';
    return pagado(f) > 0 ? 'parcial' : 'pendiente';
  }
  function conLeer(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function conMesCerrado(fecha) { var c = conLeer('con_cierres')[emp + ':' + String(fecha || '').slice(0, 7)]; return !!(c && c.cerrado); }
  function conChips(f) {
    var a = conLeer('con_auditoria')[emp + ':' + f.id], t = { aprobada: 'Aprobada', observada: 'Observada', rechazada: 'Rechazada' }[a && a.estado];
    return (t ? '<span class="aud-chip aud-' + a.estado + '" title="Revisión de Contabilidad">' + t + '</span> ' : '') + (conMesCerrado(f.fecha) ? '<span class="aud-chip aud-cerrado" title="Mes cerrado por Contabilidad">🔒 Mes cerrado</span>' : '');
  }
  function enPeriodo(fecha) {
    var p = periodo(), d = new Date(fecha + 'T00:00:00');
    return d.getFullYear() === p.anio && (p.vista === 'anual' || d.getMonth() === p.mes);
  }

  /* ── Pantalla ── */
  var CSS = '' +
    '.v-panel{margin-bottom:22px}.v-ph{font-family:"Playfair Display",serif;font-size:16px;font-weight:700;color:#2b2a26;margin:4px 0 10px}' +
    '.v-mini{background:rgba(255,255,255,.85);border:1px solid rgba(0,0,0,.1);border-radius:6px;min-width:30px;height:30px;cursor:pointer;font-size:12px;color:#8a7444;padding:0 6px}.v-mini:hover{background:rgba(180,154,98,.15)}' +
    '.v-sm{font-size:11px;color:#8a867c;margin-top:2px}.v-num{text-align:right;white-space:nowrap}' +
    '.v-item{display:grid;grid-template-columns:minmax(0,1fr) 64px 110px 100px 30px;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.06)}' +
    '.v-item input{width:100%;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:7px;padding:8px;font-size:13px;outline:none;font-family:Inter,sans-serif}' +
    '.v-item .n{text-align:right}.v-ihead{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a7444}' +
    '.v-tot{margin-top:12px;display:grid;grid-template-columns:1fr auto;gap:4px 14px;font-size:13px;text-align:right}.v-tot .t{font-weight:800;font-size:16px;color:#2b2a26}' +
    '.v-trab{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.06);font-size:13px}' +
    '.v-grupo{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a7444;margin:16px 0 4px}' +
    '.v-tar{display:grid;grid-template-columns:minmax(0,1fr) 140px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.06);font-size:13px}' +
    '.v-tar input{width:100%;text-align:right;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:7px;padding:8px 10px;font-size:13px;outline:none}' +
    '.v-btn-sec{font-size:12.5px;font-weight:600;background:#fff;border:1px solid rgba(0,0,0,.12);color:#6b675e;padding:9px 14px;border-radius:8px;cursor:pointer}' +
    '.badge.anulada{background:rgba(0,0,0,.06);color:#8a867c}' +
    '@media(max-width:760px){.v-item{grid-template-columns:minmax(0,1fr) 52px 90px 30px}.v-item .sub{display:none}}';

  function html() {
    return '' +
      '<div class="stats-grid">' +
        '<div class="stat-card total"><div class="stat-label">Facturado</div><div class="stat-value" id="v_kFact">$0</div><div class="stat-count" id="v_kFactCnt"></div></div>' +
        '<div class="stat-card pagado"><div class="stat-label">Cobrado</div><div class="stat-value" id="v_kCob">$0</div><div class="stat-count">pagos recibidos en el período</div></div>' +
        '<div class="stat-card pendiente"><div class="stat-label">Por cobrar</div><div class="stat-value" id="v_kPend">$0</div><div class="stat-count" id="v_kPendCnt"></div></div>' +
        '<div class="stat-card vencido"><div class="stat-label">Vencido</div><div class="stat-value" id="v_kVenc">$0</div><div class="stat-count" id="v_kVencCnt"></div></div>' +
      '</div>' +
      (C.trabajos ? '<div class="v-panel"><div class="v-ph">🦷 Trabajos terminados sin facturar</div>' +
        '<div class="table-wrap"><div class="table-scroll"><table><thead><tr><th>Fecha</th><th>Cliente o doctor</th><th>Trabajo</th><th class="v-num">Unid.</th><th class="v-num">Valor</th><th></th></tr></thead><tbody id="v_sinFact"></tbody></table></div></div></div>' : '') +
      '<div class="toolbar">' +
        '<div class="search-wrap"><span style="color:#444;font-size:13px">🔍</span><input type="text" id="v_buscar" class="libre" placeholder="Buscar por número, ' + C.cliente.toLowerCase() + '…" /></div>' +
        '<div class="filter-chips" id="v_chips">' +
          '<button class="chip active libre" data-estado="">Todas</button>' +
          '<button class="chip pagado libre" data-estado="pagada">Pagadas</button>' +
          '<button class="chip pendiente libre" data-estado="porcobrar">Por cobrar</button>' +
          '<button class="chip vencido libre" data-estado="vencida">Vencidas</button>' +
        '</div>' +
        '<button class="v-btn-sec libre" data-empresa="1" title="Datos de la empresa que salen en las facturas de venta">🏢 Empresa</button>' +
        (C.trabajos ? '<button class="v-btn-sec libre" data-tarifas="1" title="Precio por unidad de cada procedimiento del laboratorio">💲 Tarifas</button>' : '') +
      '</div>' +
      '<div class="table-wrap"><div class="table-scroll"><table><thead><tr><th>N° Factura</th><th>' + C.cliente + '</th><th>Fecha</th><th>Vence</th><th>Total</th><th>Saldo</th><th>Estado</th><th></th></tr></thead><tbody id="v_body"></tbody></table></div>' +
        '<div id="v_vacio" class="table-empty" style="display:none"><div class="table-empty-icon">💰</div><div class="table-empty-text">No hay facturas de venta en este período</div></div>' +
        '<div class="pagination"><span class="page-info" id="v_info">0 facturas</span></div></div>';
  }
  function modales() {
    return '' +
      '<div class="overlay" id="v_ovFact"><div class="modal">' +
        '<button class="modal-close libre" data-cerrar>✕</button>' +
        '<div class="modal-title" id="v_titulo">Nueva factura de <span>venta</span></div>' +
        '<form id="v_form">' +
          '<input type="hidden" id="v_id" />' +
          '<div class="form-grid">' +
            '<div class="form-group"><label for="v_numero">N° Factura</label><input type="text" id="v_numero" required /></div>' +
            '<div class="form-group"><label for="v_fecha">Fecha</label><input type="date" id="v_fecha" required /></div>' +
            '<div class="form-group full"><label for="v_cliente">' + C.cliente + '</label><input type="text" id="v_cliente" list="v_clientes" placeholder="Nombre" required /><datalist id="v_clientes"></datalist></div>' +
            '<div class="form-group"><label for="v_doc">NIT / Documento</label><input type="text" id="v_doc" placeholder="NIT o documento" /></div>' +
            '<div class="form-group"><label for="v_email">Correo</label><input type="email" id="v_email" placeholder="correo@ejemplo.com" /></div>' +
          '</div>' +
          '<div id="v_trabajos"></div>' +
          '<div class="v-grupo">Detalle</div>' +
          '<div class="v-item v-ihead"><span>Descripción</span><span class="n">Cant.</span><span class="n">Valor unit.</span><span class="n sub">Subtotal</span><span></span></div>' +
          '<div id="v_items"></div>' +
          '<button type="button" class="v-btn-sec libre" style="margin-top:8px" id="v_addItem">＋ Agregar línea</button>' +
          '<div class="form-grid" style="margin-top:14px">' +
            '<div class="form-group"><label for="v_desc">Descuento (%)</label><input type="number" id="v_desc" min="0" max="100" step="any" value="0" /></div>' +
            '<div class="form-group"><label for="v_iva">IVA (%)</label><input type="number" id="v_iva" min="0" step="any" value="0" /></div>' +
            '<div class="form-group"><label for="v_vence">Vencimiento</label><input type="date" id="v_vence" /></div>' +
            '<div class="form-group"><label for="v_notas">Notas</label><input type="text" id="v_notas" placeholder="Forma de pago, observaciones…" /></div>' +
          '</div>' +
          '<div class="v-tot" id="v_totales"></div>' +
          '<div class="modal-footer"><button type="button" class="btn-cancel libre" data-cerrar>Cancelar</button><button type="submit" class="btn-guardar libre">Guardar Factura</button></div>' +
        '</form>' +
      '</div></div>' +
      '<div class="overlay" id="v_ovPago"><div class="modal">' +
        '<button class="modal-close libre" data-cerrar>✕</button>' +
        '<div class="modal-title">Registrar <span>pago</span></div>' +
        '<form id="v_pagoForm">' +
          '<div id="v_pInfo" style="font-size:13px;color:#6b675e;margin-bottom:14px;line-height:1.6"></div>' +
          '<div class="form-grid">' +
            '<div class="form-group"><label for="v_pValor">Valor recibido (COP)</label><input type="number" id="v_pValor" min="0" step="any" required /></div>' +
            '<div class="form-group"><label for="v_pFecha">Fecha</label><input type="date" id="v_pFecha" required /></div>' +
            '<div class="form-group full"><label for="v_pMedio">Medio de pago</label><select id="v_pMedio"><option>Transferencia</option><option>Efectivo</option><option>Tarjeta</option><option>Consignación</option><option>Otro</option></select></div>' +
          '</div>' +
          '<div class="modal-footer"><button type="button" class="btn-cancel libre" data-cerrar>Cancelar</button><button type="submit" class="btn-guardar libre">Registrar pago</button></div>' +
        '</form>' +
      '</div></div>' +
      '<div class="overlay" id="v_ovEmp"><div class="modal">' +
        '<button class="modal-close libre" data-cerrar>✕</button>' +
        '<div class="modal-title">Datos de <span>la empresa</span></div>' +
        '<p style="font-size:12.5px;color:#6b675e;margin-bottom:14px;line-height:1.5">Aparecen en las facturas de venta de ' + C.marca + ' (impresas y por correo).</p>' +
        '<div class="form-grid">' +
          '<div class="form-group full"><label for="v_empNombre">Razón social</label><input type="text" id="v_empNombre" placeholder="' + C.nombre + '" /></div>' +
          '<div class="form-group"><label for="v_empNit">NIT</label><input type="text" id="v_empNit" placeholder="900.000.000-0" /></div>' +
          '<div class="form-group"><label for="v_empTel">Teléfono</label><input type="text" id="v_empTel" /></div>' +
          '<div class="form-group"><label for="v_empDir">Dirección</label><input type="text" id="v_empDir" /></div>' +
          '<div class="form-group"><label for="v_empCiudad">Ciudad</label><input type="text" id="v_empCiudad" /></div>' +
          '<div class="form-group full"><label for="v_empCorreo">Correo</label><input type="email" id="v_empCorreo" /></div>' +
          '<div class="form-group full"><label for="v_empBanco">Datos para el pago</label><input type="text" id="v_empBanco" placeholder="Ej: Cuenta de ahorros Bancolombia 000-000000-00" /></div>' +
        '</div>' +
        '<div class="modal-footer"><button type="button" class="btn-cancel libre" data-cerrar>Cancelar</button><button type="button" class="btn-guardar libre" id="v_guardarEmp">Guardar</button></div>' +
      '</div></div>' +
      (C.trabajos ? '<div class="overlay" id="v_ovTar"><div class="modal">' +
        '<button class="modal-close libre" data-cerrar>✕</button>' +
        '<div class="modal-title">Tarifas <span>por procedimiento</span></div>' +
        '<p style="font-size:12.5px;color:#6b675e;margin-bottom:12px;line-height:1.5">Precio por <b>unidad</b> de cada procedimiento del laboratorio. Se usa al facturar los trabajos terminados (después puede cambiar el valor en cada factura).</p>' +
        '<div id="v_tarCont"></div>' +
        '<div class="modal-footer"><button type="button" class="btn-cancel libre" data-cerrar>Cancelar</button><button type="button" class="btn-guardar libre" id="v_guardarTar">Guardar tarifas</button></div>' +
      '</div></div>' : '');
  }

  function render() {
    if (!raiz) return;
    cargar();
    var per = facturas.filter(function (f) { return f.estado !== 'anulada' && enPeriodo(f.fecha); });
    var p = periodo();
    var cobrado = facturas.reduce(function (a, f) { return a + (f.pagos || []).filter(function (x) { return enPeriodo(x.fecha); }).reduce(function (s, x) { return s + (Number(x.valor) || 0); }, 0); }, 0);
    var porCobrar = facturas.filter(function (f) { return saldo(f) > 0; }), venc = facturas.filter(function (f) { return estadoFact(f) === 'vencida'; });
    var n = function (l) { return l.length + ' factura' + (l.length === 1 ? '' : 's'); };
    $('kFact').textContent = money(per.reduce(function (a, f) { return a + totales(f).total; }, 0)); $('kFactCnt').textContent = n(per) + ' · ' + p.etiqueta;
    $('kCob').textContent = money(cobrado);
    $('kPend').textContent = money(porCobrar.reduce(function (a, f) { return a + saldo(f); }, 0)); $('kPendCnt').textContent = n(porCobrar) + ' (todas las fechas)';
    $('kVenc').textContent = money(venc.reduce(function (a, f) { return a + saldo(f); }, 0)); $('kVencCnt').textContent = n(venc);
    raiz.querySelectorAll('[data-empresa],[data-tarifas]').forEach(function (x) { x.style.display = edita() ? '' : 'none'; });
    if (C.trabajos) renderSinFacturar();
    renderFacturas();
  }
  function sinFacturar() { return ordenes().filter(function (o) { return (o.estado === 'terminado' || o.estado === 'entregado') && !o.facturaId; }); }
  function renderSinFacturar() {
    var lista = sinFacturar().sort(function (a, b) { return (a.cliente || '').localeCompare(b.cliente || '') || (a.fecha < b.fecha ? -1 : 1); });
    $('sinFact').innerHTML = lista.length ? lista.map(function (o) {
      return '<tr><td data-label="Fecha">' + fechaTxt(o.fecha) + '</td><td data-label="Cliente" style="font-weight:600">' + (esc(o.cliente) || '<span style="color:#c0392b">Sin cliente</span>') + '</td>' +
        '<td data-label="Trabajo">' + esc(procLabel(o.proc)) + (o.ref ? '<div class="v-sm">' + esc(o.ref) + '</div>' : '') + '</td><td data-label="Unid." class="v-num">' + o.unidades + '</td>' +
        '<td data-label="Valor" class="v-num">' + (precioDe(o.proc) ? money(valorOrden(o)) : '<span class="v-sm">sin tarifa</span>') + '</td>' +
        '<td class="v-num">' + (edita() ? '<button class="v-mini libre" data-facturar="' + esc(o.cliente || '') + '">🧾 Facturar</button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="6" style="text-align:center;color:#8a867c;padding:22px">🎉 No hay trabajos terminados pendientes de facturar.</td></tr>';
  }
  function visibles() {
    var q = ($('buscar').value || '').trim().toLowerCase();
    var l = facturas.filter(function (f) { return enPeriodo(f.fecha); });
    if (q) l = l.filter(function (f) { return [f.numero, f.cliente, f.doc].join(' ').toLowerCase().indexOf(q) !== -1; });
    if (filtro === 'porcobrar') l = l.filter(function (f) { return saldo(f) > 0; });
    if (filtro === 'vencida' || filtro === 'pagada') l = l.filter(function (f) { return estadoFact(f) === filtro; });
    return l.sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (a.numero < b.numero ? 1 : -1); });
  }
  function renderFacturas() {
    var l = visibles();
    $('vacio').style.display = l.length ? 'none' : 'block';
    $('info').textContent = l.length + ' factura' + (l.length === 1 ? '' : 's') + ' · ' + periodo().etiqueta;
    $('body').innerHTML = l.map(function (f) {
      var e = estadoFact(f), s = saldo(f), ch = conChips(f);
      return '<tr data-editar="' + f.id + '">' +
        '<td class="td-num" data-label="N° Factura">' + esc(f.numero) + '</td>' +
        '<td data-label="' + C.cliente + '"><div class="pac-name">' + esc(f.cliente) + '</div><div class="pac-doc">' + (esc(f.doc) || '—') + '</div></td>' +
        '<td data-label="Fecha" style="color:#8a867c;font-size:12px">' + fechaTxt(f.fecha) + '</td>' +
        '<td data-label="Vence" style="color:#8a867c;font-size:12px">' + (f.vence ? fechaTxt(f.vence) : '—') + '</td>' +
        '<td data-label="Total" class="td-valor">' + money(totales(f).total) + '</td>' +
        '<td data-label="Saldo" style="font-weight:700;color:' + (s > 0 ? '#a8741c' : '#3f8a3f') + '">' + money(s) + '</td>' +
        '<td data-label="Estado"><span class="badge ' + EST_CLS[e] + '"><span class="badge-dot"></span>' + EST_LBL[e] + '</span>' + (ch ? '<div>' + ch + '</div>' : '') + '</td>' +
        '<td data-label="Acciones" class="td-actions-cell"><div class="td-actions">' +
          (s > 0 && edita() ? '<button class="btn-action libre" title="Registrar pago" data-pago="' + f.id + '">💰</button>' : '') +
          '<button class="btn-action libre" title="Imprimir / PDF" data-imprimir="' + f.id + '">🖨️</button>' +
          '<button class="btn-action libre" title="Enviar por correo" data-correo="' + f.id + '">✉️</button>' +
          (edita() ? '<button class="btn-action" title="Editar" data-editar="' + f.id + '">✎</button>' +
          '<button class="btn-action danger" title="Eliminar" data-eliminar="' + f.id + '">✕</button>' : '') +
        '</div></td></tr>';
    }).join('');
  }

  /* ── Formulario de factura ── */
  function siguienteNumero() {
    var n = facturas.map(function (f) { return parseInt(String(f.numero).replace(/\D/g, ''), 10) || 0; }).reduce(function (a, b) { return Math.max(a, b); }, 0) + 1;
    return C.prefijo + String(n).padStart(4, '0');
  }
  function clientesConocidos() {
    var m = {};
    ordenes().forEach(function (o) { if (o.cliente) m[o.cliente] = m[o.cliente] || o.clienteEmail || ''; });
    facturas.forEach(function (f) { if (f.cliente) m[f.cliente] = m[f.cliente] || f.email || ''; });
    return m;
  }
  function abrirFactura(cliente) {
    cargar();
    $('form').reset(); $('id').value = '';
    $('titulo').innerHTML = 'Nueva factura de <span>venta</span>';
    $('numero').value = siguienteNumero(); $('fecha').value = isoHoy(); $('vence').value = masDias(isoHoy(), 30);
    var cc = clientesConocidos();
    $('clientes').innerHTML = Object.keys(cc).sort().map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
    itemsEdit = []; ordenesSel = [];
    if (cliente) { $('cliente').value = cliente; $('email').value = cc[cliente] || ''; }
    trabajosDelCliente();
    if (cliente) sinFacturar().filter(function (o) { return (o.cliente || '') === cliente; }).forEach(function (o) { marcarTrabajo(o.id, true); });
    if (!itemsEdit.length) itemsEdit.push({ desc: '', cant: 1, precio: 0 });
    pintarItems();
    $('ovFact').classList.add('open');
  }
  function trabajosDelCliente() {
    var c = $('cliente').value.trim().toLowerCase(), cc = clientesConocidos();
    var nombre = Object.keys(cc).filter(function (k) { return k.toLowerCase() === c; })[0];
    if (nombre && !$('email').value) $('email').value = cc[nombre];
    if (!C.trabajos) { $('trabajos').innerHTML = ''; return; }
    var l = sinFacturar().filter(function (o) { return c && (o.cliente || '').toLowerCase() === c; });
    $('trabajos').innerHTML = l.length ? '<div class="v-grupo">Trabajos terminados sin facturar de este cliente</div>' + l.map(function (o) {
      return '<label class="v-trab"><input type="checkbox" ' + (ordenesSel.indexOf(o.id) !== -1 ? 'checked' : '') + ' data-trab="' + o.id + '" />' +
        '<span style="flex:1">' + esc(procLabel(o.proc)) + ' · ' + o.unidades + ' unid.' + (o.ref ? ' · ' + esc(o.ref) : '') + ' <span class="v-sm">(' + fechaTxt(o.fecha) + ')</span></span>' +
        '<b>' + (precioDe(o.proc) ? money(valorOrden(o)) : 'sin tarifa') + '</b></label>';
    }).join('') : '';
  }
  function marcarTrabajo(id, on) {
    var o = ordenes().filter(function (x) { return x.id === id; })[0]; if (!o) return;
    leerItems();
    itemsEdit = itemsEdit.filter(function (i) { return i.desc || i.precio || i.ordenId; });
    if (on && ordenesSel.indexOf(id) === -1) {
      ordenesSel.push(id);
      itemsEdit.push({ ordenId: id, desc: procLabel(o.proc) + (o.ref ? ' (' + o.ref + ')' : ''), cant: Number(o.unidades) || 1, precio: precioDe(o.proc) });
    } else if (!on) {
      ordenesSel = ordenesSel.filter(function (x) { return x !== id; });
      itemsEdit = itemsEdit.filter(function (i) { return i.ordenId !== id; });
    }
    pintarItems(); trabajosDelCliente();
  }
  function pintarItems() {
    $('items').innerHTML = itemsEdit.map(function (i, k) {
      return '<div class="v-item" data-k="' + k + '">' +
        '<input class="i-desc" value="' + esc(i.desc) + '" placeholder="Descripción" />' +
        '<input class="i-cant n" type="number" min="0" step="any" value="' + i.cant + '" />' +
        '<input class="i-precio n" type="number" min="0" step="any" value="' + i.precio + '" />' +
        '<span class="n sub i-sub" style="font-size:12.5px;font-weight:600">—</span>' +
        '<button type="button" class="v-mini libre" title="Quitar" data-quitar="' + k + '">✕</button></div>';
    }).join('') || '<div class="v-sm" style="padding:8px 0">Agregue una línea con lo que se cobra.</div>';
    calcular();
  }
  function leerItems() {
    document.querySelectorAll('#v_items .v-item').forEach(function (r) {
      var i = itemsEdit[Number(r.dataset.k)]; if (!i) return;
      i.desc = r.querySelector('.i-desc').value; i.cant = Number(r.querySelector('.i-cant').value) || 0; i.precio = Number(r.querySelector('.i-precio').value) || 0;
    });
  }
  function calcular() {
    leerItems();
    document.querySelectorAll('#v_items .v-item').forEach(function (r) { var i = itemsEdit[Number(r.dataset.k)]; if (i) r.querySelector('.i-sub').textContent = money(i.cant * i.precio); });
    var t = totales({ items: itemsEdit, descuento: $('desc').value, iva: $('iva').value });
    $('totales').innerHTML = '<span>Subtotal</span><span>' + money(t.sub) + '</span>' +
      (t.desc ? '<span>Descuento</span><span>−' + money(t.desc) + '</span>' : '') + (t.iva ? '<span>IVA</span><span>' + money(t.iva) + '</span>' : '') +
      '<span class="t">Total</span><span class="t">' + money(t.total) + '</span>';
  }
  function editarFactura(id) {
    var f = facturas.filter(function (x) { return x.id === id; })[0]; if (!f) return;
    if (conMesCerrado(f.fecha)) { aviso(AVISO_CERRADO); return; }
    abrirFactura();
    $('id').value = id; $('titulo').innerHTML = 'Editar factura de <span>venta</span>';
    [['numero', 'numero'], ['fecha', 'fecha'], ['cliente', 'cliente'], ['email', 'email'], ['doc', 'doc'], ['vence', 'vence'], ['desc', 'descuento'], ['iva', 'iva'], ['notas', 'notas']].forEach(function (p) { $(p[0]).value = f[p[1]] == null ? '' : f[p[1]]; });
    itemsEdit = (f.items || []).map(function (i) { return Object.assign({}, i); });
    ordenesSel = itemsEdit.filter(function (i) { return i.ordenId; }).map(function (i) { return i.ordenId; });
    pintarItems(); trabajosDelCliente();
  }
  function guardarFactura(e) {
    e.preventDefault(); if (!edita()) { aviso(AVISO_VER); return; } leerItems();
    var items = itemsEdit.filter(function (i) { return String(i.desc).trim() || i.precio; });
    if (!items.length) { aviso('Agregue al menos una línea a la factura.'); return; }
    var id = $('id').value;
    var datos = { numero: $('numero').value.trim(), fecha: $('fecha').value, cliente: $('cliente').value.trim(), email: $('email').value.trim(), doc: $('doc').value.trim(),
      vence: $('vence').value, descuento: Number($('desc').value) || 0, iva: Number($('iva').value) || 0, notas: $('notas').value.trim(), items: items };
    if (conMesCerrado(datos.fecha)) { aviso(AVISO_CERRADO); return; }
    if (facturas.some(function (f) { return f.numero === datos.numero && f.id !== id; })) { aviso('Ya existe una factura con el número ' + datos.numero + '.'); return; }
    var f = id ? facturas.filter(function (x) { return x.id === id; })[0] : null;
    if (f) Object.assign(f, datos); else { f = Object.assign({ id: nuevoId('f'), estado: 'activa', pagos: [] }, datos); facturas.push(f); }
    if (C.trabajos) {
      var ords = ordenes(), dentro = items.filter(function (i) { return i.ordenId; }).map(function (i) { return i.ordenId; });
      ords.forEach(function (o) { if (dentro.indexOf(o.id) !== -1) o.facturaId = f.id; else if (o.facturaId === f.id) delete o.facturaId; });
      guardarOrdenes(ords);
    }
    guardar(); $('ovFact').classList.remove('open'); render();
    if (id) animo('clic'); else animo('celebrar', { emoji: '🧾', titulo: '¡Factura creada!', sub: f.numero + ' · ' + f.cliente + ' · ' + money(totales(f).total) });
  }
  function eliminarFactura(id) {
    var f = facturas.filter(function (x) { return x.id === id; })[0]; if (!f) return;
    if (conMesCerrado(f.fecha)) { aviso(AVISO_CERRADO); return; }
    if (!confirm('¿Eliminar la factura ' + f.numero + '?' + (C.trabajos ? ' Sus trabajos vuelven a quedar "sin facturar".' : ''))) return;
    if (C.trabajos) { var ords = ordenes(); ords.forEach(function (o) { if (o.facturaId === id) delete o.facturaId; }); guardarOrdenes(ords); }
    facturas = facturas.filter(function (x) { return x.id !== id; }); guardar(); render();
  }

  /* ── Pagos ── */
  function abrirPago(id) {
    factPago = facturas.filter(function (x) { return x.id === id; })[0]; if (!factPago) return;
    $('pagoForm').reset();
    $('pInfo').innerHTML = '<b>' + esc(factPago.numero) + '</b> · ' + esc(factPago.cliente) + '<br>Total ' + money(totales(factPago).total) + ' · pagado ' + money(pagado(factPago)) + ' · <b>saldo ' + money(saldo(factPago)) + '</b>';
    $('pValor').value = saldo(factPago); $('pFecha').value = isoHoy();
    $('ovPago').classList.add('open');
  }
  function guardarPago(e) {
    e.preventDefault(); if (!edita()) { aviso(AVISO_VER); return; }
    var v = Number($('pValor').value) || 0, fp = $('pFecha').value;
    if (v <= 0) { aviso('Escriba el valor recibido.'); return; }
    if (conMesCerrado(fp)) { aviso('🔒 Ese mes está cerrado por Contabilidad. Registre el pago con otra fecha o pida que lo reabran.'); return; }
    if (v > saldo(factPago)) { aviso('El valor (' + money(v) + ') es mayor que el saldo de la factura (' + money(saldo(factPago)) + ').'); return; }
    factPago.pagos = factPago.pagos || [];
    factPago.pagos.push({ fecha: fp, valor: v, medio: $('pMedio').value });
    guardar(); $('ovPago').classList.remove('open'); render();
    if (saldo(factPago) <= 0) animo('celebrar', { emoji: '💰', titulo: '¡Factura pagada!', sub: factPago.numero + ' · ' + factPago.cliente, grande: true });
    else animo('celebrar', { emoji: '💵', titulo: '¡Abono registrado!', sub: money(v) + ' · queda un saldo de ' + money(saldo(factPago)) });
  }

  /* ── Empresa, correo e impresión ── */
  var CAMPOS = { empNombre: 'nombre', empNit: 'nit', empTel: 'telefono', empDir: 'direccion', empCiudad: 'ciudad', empCorreo: 'correo', empBanco: 'banco' };
  function empresa() { var b = { nombre: C.nombre, nit: '', telefono: '', direccion: '', ciudad: '', correo: '', banco: '' }; try { return Object.assign(b, JSON.parse(localStorage.getItem(C.empresa)) || {}); } catch (e) { return b; } }
  function abrirEmpresa() { var c = empresa(); Object.keys(CAMPOS).forEach(function (k) { $(k).value = c[CAMPOS[k]] || ''; }); $('ovEmp').classList.add('open'); }
  function guardarEmpresa() {
    if (!edita()) { aviso(AVISO_VER); return; }
    var c = {}; Object.keys(CAMPOS).forEach(function (k) { c[CAMPOS[k]] = $(k).value.trim(); });
    if (!c.nombre) c.nombre = C.nombre;
    localStorage.setItem(C.empresa, JSON.stringify(c)); $('ovEmp').classList.remove('open'); animo('clic'); aviso('🏢 Datos de la empresa guardados');
  }
  function textoFactura(f) {
    var t = totales(f), c = empresa();
    var s = 'FACTURA ' + f.numero + ' — ' + c.nombre + (c.nit ? ' · NIT ' + c.nit : '') + '\n────────────────────────────\n';
    s += 'Fecha: ' + fechaTxt(f.fecha) + (f.vence ? '   ·   Vence: ' + fechaTxt(f.vence) : '') + '\n';
    s += C.cliente + ': ' + f.cliente + (f.doc ? ' (' + f.doc + ')' : '') + '\n\n';
    s += (f.items || []).map(function (i) { return '• ' + i.desc + ' — ' + i.cant + ' × ' + money(i.precio) + ' = ' + money(i.cant * i.precio); }).join('\n') + '\n\n';
    s += 'Subtotal: ' + money(t.sub) + '\n' + (t.desc ? 'Descuento (' + f.descuento + ' %): −' + money(t.desc) + '\n' : '') + (t.iva ? 'IVA (' + f.iva + ' %): ' + money(t.iva) + '\n' : '');
    s += 'TOTAL: ' + money(t.total) + '\n' + (pagado(f) ? 'Pagado: ' + money(pagado(f)) + '\nSaldo: ' + money(saldo(f)) + '\n' : '');
    if (f.notas) s += '\n' + f.notas + '\n';
    if (c.banco) s += '\nPago: ' + c.banco + '\n';
    return s + '\n— ' + c.nombre + ' · ' + C.marca;
  }
  function enviarFactura(id) {
    var f = facturas.filter(function (x) { return x.id === id; })[0]; if (!f) return;
    animo('celebrar', { emoji: '✉️', titulo: '¡Factura lista para enviar!', sub: f.numero + (f.email ? ' · ' + f.email : ' · agregue el correo del cliente') });
    (window.top || window).location.href = 'mailto:' + (f.email || '') + '?subject=' + encodeURIComponent('Factura ' + f.numero + ' — ' + empresa().nombre) + '&body=' + encodeURIComponent(textoFactura(f));
  }
  function imprimirFactura(id) {
    var f = facturas.filter(function (x) { return x.id === id; })[0]; if (!f) return;
    var t = totales(f), c = empresa();
    var filas = (f.items || []).map(function (i) { return '<tr><td>' + esc(i.desc) + '</td><td style="text-align:right">' + i.cant + '</td><td style="text-align:right">' + money(i.precio) + '</td><td style="text-align:right">' + money(i.cant * i.precio) + '</td></tr>'; }).join('');
    var w = window.open('', '_blank');
    if (!w) { aviso('Permita las ventanas emergentes para imprimir.'); return; }
    w.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Factura ' + esc(f.numero) + '</title>' +
      '<style>body{font-family:Inter,Arial,sans-serif;color:#2b2a26;margin:40px;font-size:13px}h1{font-family:Georgia,serif;margin:0;font-size:24px}.dor{color:#b49a62}' +
      'table{width:100%;border-collapse:collapse;margin-top:18px}th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#8a7444;border-bottom:2px solid #b49a62;padding:8px}' +
      'td{padding:8px;border-bottom:1px solid #eee}.tot{margin-top:14px;margin-left:auto;width:280px}.tot div{display:flex;justify-content:space-between;padding:3px 0}.tot .g{font-size:17px;font-weight:800;border-top:2px solid #2b2a26;margin-top:6px;padding-top:8px}' +
      '.cab{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #ddd;padding-bottom:16px}.muted{color:#8a867c}</style></head><body>' +
      '<div class="cab"><div><img src="assets/logo.png" style="height:56px" onerror="this.style.display=\'none\'"><h1>' + esc(c.nombre) + '</h1><div class="muted">' + C.marca + (c.nit ? ' · NIT ' + esc(c.nit) : '') + (c.telefono ? ' · ' + esc(c.telefono) : '') + '</div>' +
      (c.direccion ? '<div class="muted">' + esc(c.direccion) + (c.ciudad ? ', ' + esc(c.ciudad) : '') + '</div>' : '') + (c.correo ? '<div class="muted">' + esc(c.correo) + '</div>' : '') + '</div>' +
      '<div style="text-align:right"><div class="dor" style="font-weight:700;letter-spacing:2px">FACTURA</div><div style="font-size:20px;font-weight:800">' + esc(f.numero) + '</div><div>Fecha: ' + fechaTxt(f.fecha) + '</div>' + (f.vence ? '<div>Vence: ' + fechaTxt(f.vence) + '</div>' : '') + '</div></div>' +
      '<p><b>' + C.cliente + ':</b> ' + esc(f.cliente) + (f.doc ? ' · ' + esc(f.doc) : '') + (f.email ? '<br><span class="muted">' + esc(f.email) + '</span>' : '') + '</p>' +
      '<table><thead><tr><th>Descripción</th><th style="text-align:right">Cant.</th><th style="text-align:right">Valor unit.</th><th style="text-align:right">Subtotal</th></tr></thead><tbody>' + filas + '</tbody></table>' +
      '<div class="tot"><div><span>Subtotal</span><span>' + money(t.sub) + '</span></div>' + (t.desc ? '<div><span>Descuento (' + f.descuento + ' %)</span><span>−' + money(t.desc) + '</span></div>' : '') + (t.iva ? '<div><span>IVA (' + f.iva + ' %)</span><span>' + money(t.iva) + '</span></div>' : '') +
      '<div class="g"><span>Total</span><span>' + money(t.total) + '</span></div>' + (pagado(f) ? '<div><span>Pagado</span><span>' + money(pagado(f)) + '</span></div><div><b>Saldo</b><b>' + money(saldo(f)) + '</b></div>' : '') + '</div>' +
      (f.notas ? '<p class="muted" style="margin-top:24px">' + esc(f.notas) + '</p>' : '') + (c.banco ? '<p style="margin-top:12px"><b>Pago:</b> ' + esc(c.banco) + '</p>' : '') +
      '<script>setTimeout(function(){window.print()},400)<\/script></body></html>');
    w.document.close();
  }

  /* ── Tarifas (solo laboratorio) ── */
  function abrirTarifas() {
    if (!C.trabajos) return;
    $('tarCont').innerHTML = procs().filter(function (p) { return p.activo !== false; }).map(function (p) {
      return '<div class="v-tar"><span>' + esc(p.icon || '🦷') + ' ' + esc(p.label) + '</span><input type="number" min="0" step="any" data-id="' + p.id + '" value="' + precioDe(p.id) + '" /></div>';
    }).join('');
    $('ovTar').classList.add('open');
  }
  function guardarTarifas() {
    if (!edita()) { aviso(AVISO_VER); return; }
    document.querySelectorAll('#v_tarCont input[data-id]').forEach(function (i) { tarifas[i.dataset.id] = Number(i.value) || 0; });
    localStorage.setItem(T_KEY, JSON.stringify(tarifas)); $('ovTar').classList.remove('open'); render(); animo('clic'); aviso('💲 Tarifas guardadas');
  }

  /* ── Excel: lo que se ve + trabajos sin facturar (laboratorio) ── */
  function hojas() {
    var NOM = { pendiente: 'Pendiente', parcial: 'Abonada', pagada: 'Pagada', vencida: 'Vencida', anulada: 'Anulada' };
    var h = [{ nombre: 'Facturas de venta', columnas: ['Número', 'Fecha', 'Vence', C.cliente, 'Documento', 'Subtotal', 'Descuento', 'IVA', 'Total', 'Pagado', 'Saldo', 'Estado'],
      filas: visibles().map(function (f) { var t = totales(f); return [f.numero, f.fecha, f.vence || '', f.cliente, f.doc || '', Math.round(t.sub), Math.round(t.desc), Math.round(t.iva), t.total, Math.round(pagado(f)), Math.round(saldo(f)), NOM[estadoFact(f)] || '']; }),
      moneda: [5, 6, 7, 8, 9, 10] }];
    if (C.trabajos) h.push({ nombre: 'Trabajos sin facturar', columnas: ['Fecha', 'Cliente o doctor', 'Trabajo', 'Referencia', 'Unidades', 'Valor'],
      filas: sinFacturar().map(function (o) { return [o.fecha, o.cliente || 'Sin cliente', procLabel(o.proc), o.ref || '', Number(o.unidades) || 0, precioDe(o.proc) ? valorOrden(o) : 'Sin tarifa']; }), moneda: [5] });
    return h;
  }

  window.Ventas = {
    montar: function (op) {
      emp = op.emp === 'lab' ? 'lab' : 'ips'; C = CFG[emp]; raiz = op.contenedor; periodo = op.periodo;
      if (!document.getElementById('v_css')) { var st = document.createElement('style'); st.id = 'v_css'; st.textContent = CSS; document.head.appendChild(st); }
      cargar();
      raiz.innerHTML = html();
      var m = document.createElement('div'); m.innerHTML = modales(); while (m.firstChild) document.body.appendChild(m.firstChild);
      $('buscar').addEventListener('input', renderFacturas);
      $('chips').addEventListener('click', function (e) {
        var b = e.target.closest('.chip'); if (!b) return;
        document.querySelectorAll('#v_chips .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
        filtro = b.dataset.estado; renderFacturas();
      });
      raiz.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pago],[data-imprimir],[data-correo],[data-editar],[data-eliminar],[data-facturar],[data-empresa],[data-tarifas]'); if (!b) return;
        e.stopPropagation();
        if (!edita() && !b.dataset.imprimir && !b.dataset.correo) { if (b.tagName !== 'TR') aviso(AVISO_VER); return; }
        if (b.dataset.empresa) { abrirEmpresa(); return; }
        if (b.dataset.tarifas) { abrirTarifas(); return; }
        if (b.dataset.pago) abrirPago(b.dataset.pago);
        else if (b.dataset.imprimir) imprimirFactura(b.dataset.imprimir);
        else if (b.dataset.correo) enviarFactura(b.dataset.correo);
        else if (b.dataset.eliminar) eliminarFactura(b.dataset.eliminar);
        else if (b.dataset.facturar != null) abrirFactura(b.dataset.facturar);
        else if (b.dataset.editar) editarFactura(b.dataset.editar);
      });
      document.querySelectorAll('#v_ovFact, #v_ovPago, #v_ovEmp, #v_ovTar').forEach(function (ov) {
        ov.addEventListener('click', function (e) { if (e.target === ov || (e.target.closest('[data-cerrar]') && ov.contains(e.target))) ov.classList.remove('open'); });
      });
      $('form').addEventListener('submit', guardarFactura);
      $('pagoForm').addEventListener('submit', guardarPago);
      $('guardarEmp').onclick = guardarEmpresa;
      if (C.trabajos) $('guardarTar').onclick = guardarTarifas;
      $('addItem').onclick = function () { leerItems(); itemsEdit.push({ desc: '', cant: 1, precio: 0 }); pintarItems(); var f = document.querySelectorAll('#v_items .i-desc'); f[f.length - 1].focus(); };
      $('items').addEventListener('input', calcular);
      $('items').addEventListener('click', function (e) {
        var b = e.target.closest('[data-quitar]'); if (!b) return;
        leerItems(); var k = Number(b.dataset.quitar), i = itemsEdit[k];
        if (i && i.ordenId) ordenesSel = ordenesSel.filter(function (x) { return x !== i.ordenId; });
        itemsEdit.splice(k, 1); pintarItems(); trabajosDelCliente();
      });
      $('desc').addEventListener('input', calcular); $('iva').addEventListener('input', calcular);
      $('cliente').addEventListener('input', trabajosDelCliente);
      $('trabajos').addEventListener('change', function (e) { if (e.target.dataset.trab) marcarTrabajo(e.target.dataset.trab, e.target.checked); });
      render();
    },
    render: render,
    nueva: function () { if (!edita()) { aviso(AVISO_VER); return; } abrirFactura(); },
    empresa: abrirEmpresa,
    tarifas: abrirTarifas,
    hojas: hojas,
    tieneTarifas: function () { return C.trabajos; }
  };
})();
