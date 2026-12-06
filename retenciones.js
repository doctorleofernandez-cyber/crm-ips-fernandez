/* ════════ RETENCIONES (Colombia) — Contabilidad ════════
   Calcula en cada factura de proveedor:
     • Retención en la fuente (renta): según el concepto, la tarifa y la base mínima en UVT.
       No se practica si el proveedor es AUTORRETENEDOR o si la empresa no es agente de retención.
     • Retención de IVA (ReteIVA): 15 % del IVA facturado, solo si la empresa es agente retenedor de IVA.
     • Retención de ICA (ReteICA): solo si el proveedor opera en Bogotá (ICA de Bogotá), con la tarifa
       por mil de su actividad, y si la empresa es agente retenedor de ICA.
   La ficha del proveedor se llena según su RUT (casilla 53 de responsabilidades):
     05 renta · 13 gran contribuyente · 15 autorretenedor · 48 responsable de IVA · 49 no responsable de IVA.
   Guarda:
     'con_retencion_cfg' = { uvt: { '2026': 52374, … }, conceptos: [...], ips: {...}, lab: {...} }
     'con_terceros'      = { '<nit o nombre>': { tipo, declarante, autorretenedor, responsableIVA, granContribuyente, concepto, tarifaICA } }
     La liquidación de cada factura va en con_auditoria[<clave>].ret
   IMPORTANTE: las tarifas y bases vienen por defecto según el Decreto 572 de 2025 y la UVT 2026;
   el contador debe verificarlas y actualizarlas cada año en "Parámetros de retención". */
(function () {
  var K_CFG = 'con_retencion_cfg', K_TER = 'con_terceros';
  // [id, nombre, tarifa % persona jurídica o declarante, tarifa % no declarante, base mínima en UVT]
  var CONCEPTOS = [
    ['compras', 'Compras generales', 2.5, 3.5, 10],
    ['servicios', 'Servicios generales', 4, 6, 2],
    ['honorarios', 'Honorarios y comisiones', 11, 10, 0],
    ['salud', 'Servicios de salud (IPS)', 2, 2, 2],
    ['arr_inm', 'Arrendamiento de inmuebles', 3.5, 3.5, 10],
    ['arr_mue', 'Arrendamiento de muebles y equipos', 4, 4, 0],
    ['transporte', 'Transporte de carga', 1, 1, 2],
    ['hoteles', 'Hoteles y restaurantes', 3.5, 3.5, 2],
    ['aseo', 'Aseo y vigilancia (sobre AIU)', 2, 2, 2],
    ['temporales', 'Servicios temporales (sobre AIU)', 1, 1, 2],
    ['construccion', 'Contratos de construcción', 2, 2, 10],
    ['software', 'Licencias de software', 3.5, 3.5, 0],
    ['combustibles', 'Combustibles', 0.1, 0.1, 0],
    ['ninguna', 'No aplica retención en la fuente', 0, 0, 0]
  ];
  var EMPRESA_DEF = { agenteRenta: true, agenteIVA: false, granContribuyente: false, agenteICA: true, municipio: 'Bogotá', icaBaseUVT: 0, icaTarifa: 0 };
  var NOMBRES = { ips: 'IPS Fernández O&M', lab: 'Leo Fernández NU SAS' };

  function leer(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function guardar(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(v) { return '$' + Math.round(Number(v) || 0).toLocaleString('es-CO'); }
  function num(id) { var e = $(id); return e ? (Number(String(e.value).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')) || 0) : 0; }

  function cfg() {
    var c = leer(K_CFG, {}) || {};
    c.uvt = c.uvt || { '2026': 52374 };
    if (!Array.isArray(c.conceptos) || !c.conceptos.length) c.conceptos = CONCEPTOS.map(function (x) { return { id: x[0], nombre: x[1], tj: x[2], tn: x[3], base: x[4] }; });
    ['ips', 'lab'].forEach(function (e) { c[e] = Object.assign({}, EMPRESA_DEF, c[e] || {}); });
    return c;
  }
  // UVT del año de la factura (si falta, usa la del último año configurado y avisa)
  function uvtDe(anio) {
    var u = cfg().uvt, k = String(anio);
    if (u[k]) return { valor: Number(u[k]), anio: k, exacta: true };
    var anios = Object.keys(u).sort(), ult = anios[anios.length - 1];
    return { valor: Number(u[ult]) || 52374, anio: ult, exacta: false };
  }
  function claveTercero(f) { return String(f.doc || '').replace(/\D/g, '') || String(f.tercero || '').toLowerCase().trim(); }
  function perfil(f) { return Object.assign({ tipo: 'juridica', declarante: true, autorretenedor: false, responsableIVA: true, granContribuyente: false, concepto: '', tarifaICA: '', bogota: false }, (leer(K_TER, {}) || {})[claveTercero(f)] || {}); }

  /* Cálculo puro: entradas → valores */
  function calcular(d, emp, anio) {
    var c = cfg(), E = c[emp] || EMPRESA_DEF, U = uvtDe(anio), con = c.conceptos.filter(function (x) { return x.id === d.concepto; })[0] || c.conceptos[0];
    var base = Math.max(0, d.base), iva = Math.max(0, d.iva), r = { uvt: U, concepto: con, notas: [] };
    var baseMin = (Number(con.base) || 0) * U.valor;
    r.tarifaRF = (d.tipo === 'juridica' || d.declarante) ? Number(con.tj) : Number(con.tn);
    // Retención en la fuente
    if (!E.agenteRenta) { r.rf = 0; r.notas.push('La empresa no está marcada como agente de retención en la fuente.'); }
    else if (d.autorretenedor) { r.rf = 0; r.notas.push('Proveedor autorretenedor: él mismo se practica la retención en la fuente.'); }
    else if (con.id === 'ninguna') r.rf = 0;
    else if (base < baseMin) { r.rf = 0; r.notas.push('No hay retención en la fuente: la base (' + money(base) + ') es menor que la mínima de ' + con.base + ' UVT (' + money(baseMin) + ').'); }
    else r.rf = Math.round(base * r.tarifaRF / 100);
    // ReteIVA
    if (!iva) r.riva = 0;
    else if (!E.agenteIVA) { r.riva = 0; r.notas.push('La empresa no es agente retenedor de IVA: no se retiene IVA.'); }
    else if (d.granContribuyente && !E.granContribuyente) { r.riva = 0; r.notas.push('El proveedor es gran contribuyente y la empresa no: no se le retiene IVA.'); }
    else if (base < baseMin) { r.riva = 0; r.notas.push('No hay ReteIVA: la base es menor que la mínima del concepto.'); }
    else r.riva = Math.round(iva * 0.15);
    // ReteICA
    var icaMin = (Number(E.icaBaseUVT) || 0) * U.valor, tICA = Number(d.tarifaICA) || 0;
    if (!d.bogota) r.rica = 0;
    else if (!E.agenteICA) { r.rica = 0; r.notas.push('La empresa no está marcada como agente retenedor de ICA.'); }
    else if (!tICA) { r.rica = 0; r.notas.push('Falta la tarifa de ICA (por mil) según la actividad del proveedor.'); }
    else if (base < icaMin) { r.rica = 0; r.notas.push('No hay ReteICA: la base es menor que la mínima del municipio (' + money(icaMin) + ').'); }
    else r.rica = Math.round(base * tICA / 1000);
    r.total = r.rf + r.riva + r.rica;
    r.neto = Math.round(d.valor - r.total);
    if (!U.exacta) r.notas.unshift('⚠️ Falta la UVT de ' + anio + ': se usó la de ' + U.anio + '. Actualícela en Parámetros de retención.');
    if (Math.abs(base + iva - d.valor) > 1) r.notas.unshift('⚠️ Base + IVA (' + money(base + iva) + ') no es igual al valor de la factura (' + money(d.valor) + ').');
    return r;
  }

  /* ── Formulario dentro de la revisión de la factura ── */
  var actual = null;   // { f, bloq }
  function montar(cont, f, guardada, bloq) {
    actual = { f: f, bloq: bloq };
    if (f.tipo !== 'prov') { cont.innerHTML = '<div class="ret-nota">Las retenciones se liquidan en las facturas de proveedores (compras y servicios). En las facturas de venta, la retención la practica el cliente.</div>'; return; }
    var p = perfil(f), g = guardada || {}, c = cfg(), dis = bloq ? ' disabled' : '';
    var v = function (k, d) { return g[k] != null ? g[k] : d; };
    var concepto = v('concepto', p.concepto || 'compras');
    var sel = function (id, val, ops) { return '<select id="' + id + '"' + dis + ' onchange="Retenciones.recalcular()">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var si = [['1', 'Sí'], ['0', 'No']];
    cont.innerHTML =
      '<div class="ret-grid">' +
      '<div><label>Valor antes de IVA (base)</label><input id="retBase" inputmode="numeric"' + dis + ' value="' + Math.round(v('base', f.valor)) + '" oninput="Retenciones.recalcular()"></div>' +
      '<div><label>IVA de la factura</label><input id="retIva" inputmode="numeric"' + dis + ' value="' + Math.round(v('iva', 0)) + '" oninput="Retenciones.recalcular()"></div>' +
      '<div class="ret-full">' + (bloq ? '' : '<button type="button" class="ret-mini" onclick="Retenciones.conIva(19)">El valor incluye IVA 19 %</button> <button type="button" class="ret-mini" onclick="Retenciones.conIva(5)">Incluye IVA 5 %</button> <button type="button" class="ret-mini" onclick="Retenciones.conIva(0)">Sin IVA</button>') + '</div>' +
      '<div class="ret-full"><label>Concepto de retención en la fuente</label>' + sel('retConcepto', concepto, c.conceptos.map(function (x) { return [x.id, x.nombre + (x.id === 'ninguna' ? '' : ' · ' + x.tj + ' %' + (x.tn !== x.tj ? ' (no declarante ' + x.tn + ' %)' : '') + ' · base ' + x.base + ' UVT')]; })) + '</div>' +
      '<div class="ret-full ret-sub">Ficha del proveedor <b>según su RUT</b> (casilla 53 de responsabilidades) · se recuerda para sus próximas facturas</div>' +
      '<div><label>Tipo de proveedor</label>' + sel('retTipo', v('tipo', p.tipo), [['juridica', 'Persona jurídica (empresa)'], ['natural', 'Persona natural']]) + '</div>' +
      '<div><label>¿Declara renta? (resp. 05)</label>' + sel('retDecl', v('declarante', p.declarante) ? '1' : '0', si) + '</div>' +
      '<div><label>¿Autorretenedor? (resp. 15)</label>' + sel('retAuto', v('autorretenedor', p.autorretenedor) ? '1' : '0', si) + '</div>' +
      '<div><label>¿Responsable de IVA? (resp. 48)</label>' + sel('retRespIva', v('responsableIVA', p.responsableIVA) ? '1' : '0', si) + '</div>' +
      '<div><label>¿Gran contribuyente? (resp. 13)</label>' + sel('retGC', v('granContribuyente', p.granContribuyente) ? '1' : '0', si) + '</div>' +
      '<div><label>¿Opera en Bogotá? (ICA)</label>' + sel('retBog', v('bogota', p.bogota) ? '1' : '0', si) + '</div>' +
      '<div><label>Tarifa ICA Bogotá (por mil)</label><input id="retICA" inputmode="decimal"' + dis + ' placeholder="Ej: 9.66" value="' + esc(v('tarifaICA', p.tarifaICA !== '' ? p.tarifaICA : (c[f.emp].icaTarifa || ''))) + '" oninput="Retenciones.recalcular()"></div>' +
      '</div>' +
      '<div id="retResultado" class="ret-res"></div>' +
      '<div class="ret-pie">' + esc(NOMBRES[f.emp]) + ': agente de retención en la fuente <b>' + (c[f.emp].agenteRenta ? 'sí' : 'no') + '</b> · agente retenedor de IVA <b>' + (c[f.emp].agenteIVA ? 'sí' : 'no') + '</b> · agente retenedor de ICA <b>' + (c[f.emp].agenteICA ? 'sí (solo proveedores que operan en Bogotá)' : 'no') + '</b>' +
      (bloq ? '' : ' · <a href="#" onclick="Retenciones.abrirParametros(\'' + f.emp + '\');return false">⚙ Parámetros de retención</a>') + '</div>';
    recalcular();
  }
  function datos() {
    var f = actual.f;
    return { valor: Number(f.valor) || 0, base: num('retBase'), iva: num('retIva'), concepto: $('retConcepto').value, tipo: $('retTipo').value,
      declarante: $('retDecl').value === '1', autorretenedor: $('retAuto').value === '1', responsableIVA: $('retRespIva').value === '1',
      granContribuyente: $('retGC').value === '1', bogota: $('retBog').value === '1', tarifaICA: Number(String($('retICA').value).replace(',', '.')) || 0 };
  }
  function recalcular() {
    if (!actual || actual.f.tipo !== 'prov' || !$('retBase')) return;
    var d = datos(), r = calcular(d, actual.f.emp, String(actual.f.fecha || '').slice(0, 4));
    if (!d.responsableIVA && d.iva) r.notas.unshift('⚠️ El proveedor no es responsable de IVA pero la factura trae IVA: revíselo.');
    $('retResultado').innerHTML =
      '<div class="ret-fila"><span>Retención en la fuente' + (r.rf ? ' (' + r.tarifaRF + ' %)' : '') + '</span><b>' + money(r.rf) + '</b></div>' +
      '<div class="ret-fila"><span>Retención de IVA' + (r.riva ? ' (15 % del IVA)' : '') + '</span><b>' + money(r.riva) + '</b></div>' +
      '<div class="ret-fila"><span>Retención de ICA' + (r.rica ? ' (' + d.tarifaICA + ' por mil)' : '') + '</span><b>' + money(r.rica) + '</b></div>' +
      '<div class="ret-fila ret-tot"><span>Total retenido</span><b>' + money(r.total) + '</b></div>' +
      '<div class="ret-fila ret-neto"><span>Valor a pagar al proveedor</span><b>' + money(r.neto) + '</b></div>' +
      (r.notas.length ? '<div class="ret-notas">' + r.notas.map(function (n) { return '<div>' + esc(n) + '</div>'; }).join('') + '</div>' : '') +
      '<div class="ret-uvt">UVT ' + r.uvt.anio + ': ' + money(r.uvt.valor) + '</div>';
  }
  function conIva(p) {
    var v = Number(actual.f.valor) || 0, b = p ? Math.round(v / (1 + p / 100)) : v;
    $('retBase').value = b; $('retIva').value = v - b; recalcular();
  }
  // Lo que se guarda con la revisión (y la ficha del proveedor)
  function resultado() {
    if (!actual || actual.f.tipo !== 'prov' || !$('retBase')) return null;
    var d = datos(), r = calcular(d, actual.f.emp, String(actual.f.fecha || '').slice(0, 4));
    var T = leer(K_TER, {}) || {}, k = claveTercero(actual.f);
    if (k) { T[k] = { nombre: actual.f.tercero, tipo: d.tipo, declarante: d.declarante, autorretenedor: d.autorretenedor, responsableIVA: d.responsableIVA, granContribuyente: d.granContribuyente, bogota: d.bogota, concepto: d.concepto, tarifaICA: d.tarifaICA || '' }; guardar(K_TER, T); }
    return { base: d.base, iva: d.iva, concepto: d.concepto, conceptoNombre: r.concepto.nombre, tarifaRF: r.rf ? r.tarifaRF : 0, rf: r.rf, riva: r.riva, rica: r.rica, tarifaICA: d.tarifaICA,
      total: r.total, neto: r.neto, uvt: r.uvt.valor, tipo: d.tipo, declarante: d.declarante, autorretenedor: d.autorretenedor, responsableIVA: d.responsableIVA, granContribuyente: d.granContribuyente, bogota: d.bogota };
  }

  /* ── Parámetros (UVT, empresa y tabla de conceptos) ── */
  function abrirParametros(emp) {
    var c = cfg(), E = c[emp], ov = $('ovRetCfg');
    if (!ov) { ov = document.createElement('div'); ov.id = 'ovRetCfg'; ov.className = 'overlay'; ov.style.zIndex = 3000; ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); }; document.body.appendChild(ov); }
    var si = function (id, val) { return '<select id="' + id + '"><option value="1"' + (val ? ' selected' : '') + '>Sí</option><option value="0"' + (!val ? ' selected' : '') + '>No</option></select>'; };
    var anios = Object.keys(c.uvt).sort(), prox = String(Math.max(new Date().getFullYear() + 1, Number(anios[anios.length - 1]) + 1));
    ov.innerHTML = '<div class="modal" style="max-width:720px">' +
      '<button class="modal-close" onclick="document.getElementById(\'ovRetCfg\').classList.remove(\'open\')">✕</button>' +
      '<div class="modal-title">Parámetros de <span>retención</span></div>' +
      '<div class="ret-nota">Valores por defecto según el Decreto 572 de 2025 y la UVT 2026. <b>Su contador debe verificarlos</b> y actualizar la UVT cada año (la DIAN la publica en diciembre).</div>' +
      '<div class="m-sec">UVT por año</div><div class="ret-grid" id="cfgUvt">' +
      anios.concat(c.uvt[prox] ? [] : [prox]).map(function (a) { return '<div><label>UVT ' + a + '</label><input data-uvt="' + a + '" inputmode="numeric" value="' + (c.uvt[a] || '') + '" placeholder="Valor DIAN"></div>'; }).join('') + '</div>' +
      '<div class="m-sec">' + esc(NOMBRES[emp]) + '</div><div class="ret-grid">' +
      '<div><label>¿Agente de retención en la fuente?</label>' + si('cfgRenta', E.agenteRenta) + '</div>' +
      '<div><label>¿Agente retenedor de IVA?</label>' + si('cfgIva', E.agenteIVA) + '</div>' +
      '<div><label>¿Es gran contribuyente?</label>' + si('cfgGC', E.granContribuyente) + '</div>' +
      '<div><label>¿Agente retenedor de ICA?</label>' + si('cfgIca', E.agenteICA) + '</div>' +

      '<div><label>Base mínima ICA Bogotá (UVT)</label><input id="cfgIcaBase" inputmode="decimal" value="' + (E.icaBaseUVT || 0) + '"></div>' +
      '<div><label>Tarifa ICA por defecto (por mil)</label><input id="cfgIcaTar" inputmode="decimal" value="' + (E.icaTarifa || '') + '" placeholder="Ej: 9.66"></div>' +
      '</div>' +
      '<div class="m-sec">Conceptos de retención en la fuente</div>' +
      '<div class="ret-tabla"><div class="ret-th"><span>Concepto</span><span>% jurídica / declarante</span><span>% no declarante</span><span>Base (UVT)</span></div>' +
      c.conceptos.map(function (x, i) { return '<div class="ret-tr" data-i="' + i + '"><span>' + esc(x.nombre) + '</span><input data-k="tj" value="' + x.tj + '"><input data-k="tn" value="' + x.tn + '"><input data-k="base" value="' + x.base + '"></div>'; }).join('') + '</div>' +
      '<div class="modal-footer"><button type="button" class="btn-cancel" onclick="Retenciones.restaurar(\'' + emp + '\')">Restaurar tabla por defecto</button><button type="button" class="btn-guardar" onclick="Retenciones.guardarParametros(\'' + emp + '\')">Guardar parámetros</button></div></div>';
    ov.classList.add('open');
  }
  function guardarParametros(emp) {
    var c = cfg(), n = function (v) { return Number(String(v).replace(',', '.')) || 0; };
    document.querySelectorAll('#cfgUvt input').forEach(function (i) { var v = n(i.value.replace(/\./g, '')); if (v) c.uvt[i.dataset.uvt] = v; else delete c.uvt[i.dataset.uvt]; });
    c[emp] = { agenteRenta: $('cfgRenta').value === '1', agenteIVA: $('cfgIva').value === '1', granContribuyente: $('cfgGC').value === '1', agenteICA: $('cfgIca').value === '1',
      municipio: 'Bogotá', icaBaseUVT: n($('cfgIcaBase').value), icaTarifa: n($('cfgIcaTar').value) };
    document.querySelectorAll('#ovRetCfg .ret-tr').forEach(function (r) { var x = c.conceptos[r.dataset.i]; r.querySelectorAll('input').forEach(function (i) { x[i.dataset.k] = n(i.value); }); });
    guardar(K_CFG, c);
    $('ovRetCfg').classList.remove('open');
    if (actual && $('retBase')) { var g = resultado(); montar($('revRet'), actual.f, g, actual.bloq); }
    if (window.aviso) window.aviso('Parámetros de retención guardados');
  }
  function restaurar(emp) {
    if (!confirm('¿Volver la tabla de conceptos a los valores por defecto?')) return;
    var c = cfg(); delete c.conceptos; var l = leer(K_CFG, {}) || {}; delete l.conceptos; guardar(K_CFG, l); abrirParametros(emp);
  }

  /* ── Resumen del período para declarar (Formulario 350 y retención de ICA) ── */
  function resumen(facturas, auditorias) {
    var porCon = {}, tot = { rf: 0, riva: 0, rica: 0, base: 0, n: 0 }, filas = [];
    facturas.forEach(function (f) {
      var a = auditorias[f.key], r = a && a.ret; if (!r) return;
      tot.n++; tot.rf += r.rf || 0; tot.riva += r.riva || 0; tot.rica += r.rica || 0;
      if (r.rf) { var k = r.conceptoNombre || r.concepto; porCon[k] = porCon[k] || { base: 0, rf: 0, n: 0 }; porCon[k].base += r.base || 0; porCon[k].rf += r.rf; porCon[k].n++; }
      filas.push({ f: f, r: r });
    });
    return { porConcepto: porCon, total: tot, filas: filas };
  }

  window.Retenciones = { montar: montar, recalcular: recalcular, conIva: conIva, resultado: resultado, abrirParametros: abrirParametros,
    guardarParametros: guardarParametros, restaurar: restaurar, resumen: resumen, cfg: cfg, calcular: calcular, money: money };
})();
