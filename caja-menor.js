/* ════════ CAJA MENOR (la misma para la clínica y el laboratorio) ════════
   Uso:  CajaMenor.montar({ contenedor, clave: 'fac_caja_ips' | 'fac_caja_lab', carpeta: 'caja-ips' | 'caja-lab', empresa: 'la clínica' })
   Cómo funciona (como en la vida real):
     • El gerente o administrador (o el dueño) ENTREGA dinero a la caja (cada semana, cada mes o cuando se acaba).
     • El empleado registra cada GASTO con su recibo.
     • Disponible = lo entregado − lo gastado. Al CERRAR EL PERÍODO (cuadre) lo que sobró pasa al siguiente.
   Dato (en la nube por nube.js; módulo Facturación, lo ve también Contabilidad):
     { responsable, modo: 'semanal'|'mensual'|'agotar', minimo,
       entregas: [{ id, fecha, valor, recibe, nota, por, creado, arrastre? }],
       gastos:   [{ id, fecha, numero, beneficiario, doc, concepto, categoria, valor, soporte:{ruta,nombre}, por, creado }],
       periodos: [{ id, desde, hasta, entregas, gastos, entregado, gastado, sobrante, por, fecha }] }
   Entregar dinero, la configuración y el cierre: el dueño o el gerente/administrador de la empresa (esGerente).
   Registrar gastos: quien puede editar Facturación. Soportes en la nube: fac/<carpeta>/... */
(function () {
  var CATS = ['Papelería y oficina', 'Aseo y cafetería', 'Transporte y mensajería', 'Insumos menores', 'Mantenimiento y reparaciones', 'Atención a pacientes', 'Otros'];
  var MODOS = { semanal: 'Cada semana', mensual: 'Cada mes', agotar: 'Cuando se acaba el dinero' };
  var cfg = null, raiz = null;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pesos(v) { var n = Math.round(Number(v) || 0); return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('es-CO'); }
  function fecha(f) { if (!f) return '—'; var d = new Date(String(f).slice(0, 10) + 'T00:00:00'); return isNaN(d) ? '—' : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function hoyISO() { var d = window.FacHoy ? FacHoy() : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }   // misma fecha de referencia que Facturación
  function dias(desde) { return Math.floor((new Date(hoyISO() + 'T00:00:00') - new Date(String(desde).slice(0, 10) + 'T00:00:00')) / 86400000); }
  function quien() { try { var u = typeof usuarioActual === 'function' ? usuarioActual() : null; if (u && u.nombre) return u.nombre; } catch (e) {} return 'Usuario'; }
  function aviso(m) { if (typeof avisoFlotante === 'function') avisoFlotante(m); else alert(m); }
  function puedeEditar() { return typeof window.puedeEditar === 'function' ? window.puedeEditar('fac') : true; }
  function esDueno() { return !!(window.esDuenoActual && window.esDuenoActual()); }
  /* ¿Puede entregar dinero, configurar y cerrar períodos? El dueño, el administrador/gerente de esa empresa
     (rol 'admin' en la clínica, 'admin_lab' en el laboratorio) o quien tenga la casilla de caja menor en Ajustes → Usuarios. */
  function esGerente() {
    if (esDueno() || (window.dirigeTodo && window.dirigeTodo())) return true;   // CEO y gerente general: las dos empresas
    var u = typeof usuarioActual === 'function' ? usuarioActual() : null; if (!u) return false;
    var emp = /_lab$/.test(cfg.clave) ? 'lab' : 'ips', rolAdm = emp === 'lab' ? 'admin_lab' : 'admin', mail = String(u.email || '').toLowerCase(), lista = [];
    try { lista = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]'); } catch (e) {}
    return lista.some(function (x) {
      if (!(x.id === u.id || (mail && String(x.email || '').toLowerCase() === mail))) return false;
      return x.owner || x.rol === rolAdm || (Array.isArray(x.entregaCaja) && x.entregaCaja.indexOf(emp) !== -1);
    });
  }
  function nube() { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); }
  function $(id) { return document.getElementById('cm_' + id); }
  function nuevoId(p) { return p + Date.now() + Math.random().toString(36).slice(2, 6); }
  function suma(l) { return l.reduce(function (a, x) { return a + (Number(x.valor) || 0); }, 0); }

  function leer() {
    var c;
    try { c = JSON.parse(localStorage.getItem(cfg.clave) || 'null') || {}; } catch (e) { c = {}; }
    c = Object.assign({ responsable: '', modo: 'semanal', minimo: 0, entregas: [], gastos: [], periodos: [] }, c);
    // Versión anterior (un "fondo" fijo): se convierte en la primera entrega
    if (!c.entregas.length && Number(c.fondo) > 0 && !c.periodos.length) {
      var f0 = c.gastos.map(function (g) { return g.fecha; }).sort()[0] || hoyISO();
      c.entregas.push({ id: nuevoId('ce'), fecha: f0, valor: Number(c.fondo), recibe: c.responsable || '', nota: 'Fondo inicial', por: 'Sistema', creado: new Date().toISOString() });
    }
    delete c.fondo; delete c.alerta;
    return c;
  }
  function guardar(c) { localStorage.setItem(cfg.clave, JSON.stringify(c)); }
  function cuentas(c) { var e = suma(c.entregas), g = suma(c.gastos); return { entregado: e, gastado: g, disponible: e - g }; }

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
    '.cm-btn.prin{background:#b49a62;color:#fff;border-color:transparent}.cm-btn.verde{background:#4f9d4f;color:#fff;border-color:transparent}.cm-btn:hover{filter:brightness(.97)}' +
    '.cm-tabla{width:100%;border-collapse:collapse;background:rgba(255,255,255,.7);border:1px solid rgba(0,0,0,.07);border-radius:12px;overflow:hidden;font-size:13px}' +
    '.cm-tabla th{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a867c;text-align:left;padding:12px 14px;border-bottom:1px solid rgba(0,0,0,.07)}' +
    '.cm-tabla td{padding:11px 14px;border-bottom:1px solid rgba(0,0,0,.05);color:#2b2a26;vertical-align:middle}' +
    '.cm-tabla .num{text-align:right;white-space:nowrap}.cm-tabla .peq{font-size:11px;color:#96928a}' +
    '.cm-mini{border:1px solid rgba(0,0,0,.1);background:#fff;border-radius:6px;width:30px;height:30px;cursor:pointer;color:#8a7444;font-size:12px}' +
    '.cm-vacio{text-align:center;color:#96928a;padding:22px;font-size:13px}' +
    '.cm-cat{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}.cm-cat span{font-size:11.5px;background:rgba(180,154,98,.1);color:#6b5a2e;padding:5px 10px;border-radius:14px}' +
    '.cm-h4{font-family:"Playfair Display",serif;font-size:16px;margin:22px 0 8px;color:#2b2a26}' +
    '.cm-ov{display:none;position:fixed;inset:0;background:rgba(40,30,12,.45);z-index:300;align-items:center;justify-content:center;padding:16px}.cm-ov.open{display:flex}' +
    '.cm-modal{background:#fdfcfa;border:1px solid rgba(180,154,98,.35);border-radius:14px;width:100%;max-width:560px;padding:28px;position:relative;box-shadow:0 24px 60px rgba(70,60,40,.22);max-height:92vh;overflow-y:auto}' +
    '.cm-modal h3{font-family:"Playfair Display",serif;font-size:18px;margin-bottom:18px;color:#2b2a26}.cm-modal h3 span{color:#8a7444}' +
    '.cm-x{position:absolute;top:14px;right:14px;background:none;border:none;font-size:18px;color:#8a867c;cursor:pointer}' +
    '.cm-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.cm-f{display:flex;flex-direction:column;gap:6px;min-width:0}.cm-f.full{grid-column:span 2}' +
    '.cm-f label{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a7444}' +
    '.cm-f input,.cm-f select{background:rgba(255,255,255,.8);border:1px solid rgba(0,0,0,.1);border-radius:8px;padding:10px 12px;font-size:13px;font-family:Inter,sans-serif;color:#2b2a26;outline:none;width:100%}' +
    '.cm-pie{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}' +
    '.cm-nota{font-size:11.5px;color:#8a867c;margin-top:8px;line-height:1.5}' +
    '@media(max-width:760px){.cm-grid{grid-template-columns:1fr}.cm-f.full{grid-column:span 1}.cm-tabla thead{display:none}.cm-tabla tr{display:block;border-bottom:1px solid rgba(0,0,0,.08);padding:8px 0}.cm-tabla td{display:flex;justify-content:space-between;gap:10px;border:none;padding:5px 12px}.cm-tabla td::before{content:attr(data-l);font-size:10px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#8a867c}.cm-bar .cm-btn{flex:1}}' +
    'html[data-theme="oscuro"] .cm-kpi,html[data-theme="oscuro"] .cm-tabla,html[data-theme="oscuro"] .cm-modal{background:var(--o-sup-2,#23211d)!important;color:var(--o-texto,#eee6d6)}' +
    'html[data-theme="oscuro"] .cm-kpi .v,html[data-theme="oscuro"] .cm-tabla td,html[data-theme="oscuro"] .cm-modal h3,html[data-theme="oscuro"] .cm-h4{color:var(--o-texto,#eee6d6)}';

  function html() {
    return '' +
      '<div class="cm-top">' +
        '<div class="cm-kpi"><div class="l">Dinero entregado</div><div class="v" id="cm_entregado">$0</div><div class="s" id="cm_entS"></div></div>' +
        '<div class="cm-kpi"><div class="l">Gastado</div><div class="v" id="cm_gastado">$0</div><div class="s" id="cm_cnt"></div></div>' +
        '<div class="cm-kpi"><div class="l">Disponible en caja</div><div class="v" id="cm_saldo">$0</div><div class="cm-barra"><div id="cm_barra"></div></div><div class="s" id="cm_resp"></div></div>' +
      '</div>' +
      '<div id="cm_aviso"></div>' +
      '<div class="cm-bar">' +
        '<button class="cm-btn verde libre" id="cm_btnEntrega">＋ Entregar dinero</button>' +
        '<button class="cm-btn prin libre" id="cm_btnGasto">＋ Registrar gasto</button>' +
        '<span style="flex:1"></span>' +
        '<button class="cm-btn libre" id="cm_btnConfig">⚙ Responsable y entregas</button>' +
        '<button class="cm-btn libre" id="cm_btnCierre">🔒 Cerrar período (cuadre)</button>' +
      '</div>' +
      '<div class="cm-h4">💵 Entregas de dinero</div>' +
      '<div style="overflow-x:auto"><table class="cm-tabla"><thead><tr><th>Fecha</th><th>Quién recibió</th><th>Nota</th><th class="num">Valor</th><th>Entregó</th><th></th></tr></thead><tbody id="cm_entregas"></tbody></table></div>' +
      '<div class="cm-h4">🧾 Gastos</div>' +
      '<div class="cm-bar" style="margin-bottom:10px"><input class="cm-buscar libre" id="cm_buscar" placeholder="🔍 Buscar por beneficiario, concepto o N° de recibo…" /></div>' +
      '<div style="overflow-x:auto"><table class="cm-tabla"><thead><tr><th>Fecha</th><th>N° recibo</th><th>Beneficiario</th><th>Concepto</th><th>Categoría</th><th class="num">Valor</th><th>Soporte</th><th>Registró</th><th></th></tr></thead><tbody id="cm_body"></tbody></table></div>' +
      '<div class="cm-cat" id="cm_cat"></div>' +
      '<div class="cm-h4">📁 Períodos cerrados</div>' +
      '<div style="overflow-x:auto"><table class="cm-tabla"><thead><tr><th>Período</th><th class="num">Entregado</th><th class="num">Gastado</th><th class="num">Sobrante</th><th>Cerró</th><th></th></tr></thead><tbody id="cm_hist"></tbody></table></div>';
  }
  function modales() {
    var cats = CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('');
    var modos = Object.keys(MODOS).map(function (k) { return '<option value="' + k + '">' + MODOS[k] + '</option>'; }).join('');
    return '' +
      '<div class="cm-ov" id="cm_ovGasto"><div class="cm-modal"><button class="cm-x libre" data-cerrar>✕</button>' +
        '<h3 id="cm_titGasto">Registrar gasto de <span>caja menor</span></h3><input type="hidden" id="cm_id" />' +
        '<div class="cm-grid">' +
          '<div class="cm-f"><label for="cm_fecha">Fecha</label><input type="date" id="cm_fecha" /></div>' +
          '<div class="cm-f"><label for="cm_num">N° de recibo o factura</label><input id="cm_num" placeholder="Opcional" /></div>' +
          '<div class="cm-f"><label for="cm_ben">Beneficiario (a quién se pagó)</label><input id="cm_ben" placeholder="Ej: Papelería El Punto" /></div>' +
          '<div class="cm-f"><label for="cm_doc">NIT o cédula</label><input id="cm_doc" placeholder="Opcional" /></div>' +
          '<div class="cm-f full"><label for="cm_con">Concepto</label><input id="cm_con" placeholder="Ej: Resma de papel y lapiceros" /></div>' +
          '<div class="cm-f"><label for="cm_catSel">Categoría</label><select id="cm_catSel">' + cats + '</select></div>' +
          '<div class="cm-f"><label for="cm_valor">Valor</label><input type="number" id="cm_valor" min="0" step="100" placeholder="$" /></div>' +
          '<div class="cm-f full"><label for="cm_sop">Soporte (foto o PDF del recibo · opcional)</label><input type="file" id="cm_sop" accept="image/*,.pdf" /><div class="cm-nota" id="cm_sopActual"></div></div>' +
        '</div>' +
        '<div class="cm-nota" id="cm_dispGasto"></div>' +
        '<div class="cm-pie"><button class="cm-btn libre" data-cerrar>Cancelar</button><button class="cm-btn prin libre" id="cm_guardar">Guardar gasto</button></div>' +
      '</div></div>' +
      '<div class="cm-ov" id="cm_ovEntrega"><div class="cm-modal" style="max-width:460px"><button class="cm-x libre" data-cerrar>✕</button>' +
        '<h3 id="cm_titEntrega">Entregar dinero a la <span>caja menor</span></h3><input type="hidden" id="cm_eId" />' +
        '<div class="cm-grid">' +
          '<div class="cm-f"><label for="cm_eFecha">Fecha</label><input type="date" id="cm_eFecha" /></div>' +
          '<div class="cm-f"><label for="cm_eValor">Valor entregado</label><input type="number" id="cm_eValor" min="0" step="1000" placeholder="Ej: 200000" /></div>' +
          '<div class="cm-f full"><label for="cm_eRecibe">Quién recibe el dinero</label><input id="cm_eRecibe" placeholder="Ej: María Gómez (recepción)" /></div>' +
          '<div class="cm-f full"><label for="cm_eNota">Nota</label><input id="cm_eNota" placeholder="Ej: Presupuesto de la semana · efectivo" /></div>' +
        '</div>' +
        '<div class="cm-nota" id="cm_eInfo"></div>' +
        '<div class="cm-pie"><button class="cm-btn libre" data-cerrar>Cancelar</button><button class="cm-btn verde libre" id="cm_guardarEntrega">Guardar entrega</button></div>' +
      '</div></div>' +
      '<div class="cm-ov" id="cm_ovConfig"><div class="cm-modal" style="max-width:460px"><button class="cm-x libre" data-cerrar>✕</button>' +
        '<h3>Responsable y <span>entregas</span></h3>' +
        '<div class="cm-grid">' +
          '<div class="cm-f full"><label for="cm_respIn">Responsable de la caja</label><input id="cm_respIn" placeholder="Ej: María Gómez (recepción)" /></div>' +
          '<div class="cm-f full"><label for="cm_modo">¿Cada cuánto entrega el dinero?</label><select id="cm_modo">' + modos + '</select></div>' +
          '<div class="cm-f full"><label for="cm_minimo">Avisar cuando quede menos de ($)</label><input type="number" id="cm_minimo" min="0" step="1000" placeholder="Ej: 30000 (en 0 no avisa)" /></div>' +
        '</div>' +
        '<p class="cm-nota">🔒 Solo el gerente o administrador de la empresa (y el Dr. Leo) entrega dinero, cambia esto y cierra los períodos. Se asigna en Ajustes → Usuarios.</p>' +
        '<div class="cm-pie"><button class="cm-btn libre" data-cerrar>Cancelar</button><button class="cm-btn prin libre" id="cm_guardarConfig">Guardar</button></div>' +
      '</div></div>';
  }

  function render() {
    if (!raiz) return;
    var c = leer(), k = cuentas(c), dueno = esGerente(), edita = puedeEditar();
    var pct = k.entregado ? Math.max(0, Math.min(100, k.disponible / k.entregado * 100)) : 0;
    var ult = c.entregas.slice().sort(function (a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); })[0];
    $('entregado').textContent = pesos(k.entregado);
    $('entS').textContent = c.entregas.length ? c.entregas.length + ' entrega' + (c.entregas.length === 1 ? '' : 's') + ' · última el ' + fecha(ult.fecha) : 'Todavía no se ha entregado dinero';
    $('gastado').textContent = pesos(k.gastado);
    $('cnt').textContent = c.gastos.length + ' gasto' + (c.gastos.length === 1 ? '' : 's');
    var s = $('saldo'); s.textContent = pesos(k.disponible);
    var bajo = c.minimo > 0 && k.disponible <= c.minimo;
    s.style.color = k.disponible < 0 ? '#c0392b' : (bajo || (k.entregado && pct <= 15)) ? '#a8741c' : '#3f8a3f';
    var b = $('barra'); b.style.width = pct + '%'; b.style.background = k.disponible <= 0 ? '#c0392b' : (bajo || pct <= 15) ? '#d4a85a' : '#4f9d4f';
    $('resp').textContent = (c.responsable ? 'Responsable: ' + c.responsable + ' · ' : '') + 'Entregas: ' + (MODOS[c.modo] || MODOS.semanal).toLowerCase();
    var av = '';
    if (!c.entregas.length) av = '<div class="cm-aviso">' + (dueno ? 'Para empezar, toque <b>＋ Entregar dinero</b> y anote cuánto le dio al empleado para la caja menor.' : 'El gerente o administrador todavía no ha entregado dinero a esta caja menor.') + '</div>';
    else if (k.disponible < 0) av = '<div class="cm-aviso rojo">⚠️ Se gastó ' + pesos(-k.disponible) + ' más de lo entregado. ' + (dueno ? 'Revise los gastos o registre una nueva entrega.' : 'Avísele al gerente o administrador.') + '</div>';
    else if (k.disponible === 0 || bajo) av = '<div class="cm-aviso' + (k.disponible === 0 ? ' rojo' : '') + '">🔔 ' + (k.disponible === 0 ? 'Se acabó el dinero de la caja menor.' : 'Queda poco en la caja menor (' + pesos(k.disponible) + ').') + ' ' + (dueno ? 'Toque <b>＋ Entregar dinero</b> cuando le dé más.' : 'Avísele al gerente o administrador.') + '</div>';
    else if (ult && ((c.modo === 'semanal' && dias(ult.fecha) >= 7) || (c.modo === 'mensual' && dias(ult.fecha) >= 30))) av = '<div class="cm-aviso">📅 Ya pasó ' + (c.modo === 'semanal' ? 'una semana' : 'un mes') + ' desde la última entrega (' + fecha(ult.fecha) + ').</div>';
    $('aviso').innerHTML = av;
    $('btnEntrega').style.display = dueno ? '' : 'none';
    $('btnConfig').style.display = dueno ? '' : 'none';
    $('btnCierre').style.display = dueno ? '' : 'none';
    $('btnGasto').style.display = edita ? '' : 'none';
    var ents = c.entregas.slice().sort(function (a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });
    $('entregas').innerHTML = ents.length ? ents.map(function (x) {
      return '<tr><td data-l="Fecha">' + fecha(x.fecha) + '</td><td data-l="Recibió">' + (esc(x.recibe) || '—') + '</td><td data-l="Nota" class="peq">' + (esc(x.nota) || '') + '</td>' +
        '<td data-l="Valor" class="num" style="color:#3f8a3f"><b>+' + pesos(x.valor) + '</b></td><td data-l="Entregó" class="peq">' + esc(x.por) + '</td>' +
        '<td style="white-space:nowrap">' + (dueno && !x.arrastre ? '<button class="cm-mini libre" title="Editar" data-eeditar="' + x.id + '">✎</button> <button class="cm-mini libre" title="Borrar" data-eborrar="' + x.id + '">🗑</button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="6" class="cm-vacio">Todavía no hay entregas de dinero en este período.</td></tr>';
    var q = ($('buscar').value || '').toLowerCase();
    var lista = c.gastos.filter(function (x) { return !q || [x.beneficiario, x.concepto, x.numero, x.categoria].join(' ').toLowerCase().indexOf(q) !== -1; })
      .sort(function (a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });
    $('body').innerHTML = lista.length ? lista.map(function (x) {
      return '<tr><td data-l="Fecha">' + fecha(x.fecha) + '</td><td data-l="N° recibo" class="peq">' + (esc(x.numero) || '—') + '</td>' +
        '<td data-l="Beneficiario"><div>' + (esc(x.beneficiario) || '—') + '</div><div class="peq">' + esc(x.doc) + '</div></td>' +
        '<td data-l="Concepto">' + esc(x.concepto) + '</td><td data-l="Categoría">' + esc(x.categoria) + '</td>' +
        '<td data-l="Valor" class="num"><b>' + pesos(x.valor) + '</b></td>' +
        '<td data-l="Soporte">' + (x.soporte ? '<button class="cm-mini libre" title="Ver la factura y las firmas" data-ver="' + x.id + '">📎' + (x.firmas ? ' ✍️' + Object.keys(x.firmas).length : '') + '</button>'
          : (edita ? '<button class="cm-mini libre" title="Adjuntar la factura y las firmas" data-ver="' + x.id + '" style="width:auto;padding:0 8px;font-size:11.5px;color:#b07a1f">＋ Adjuntar</button>' : '<span style="color:#b07a1f;font-size:11.5px">Sin soporte</span>')) + '</td>' +
        '<td data-l="Registró" class="peq">' + esc(x.por) + '</td>' +
        '<td style="white-space:nowrap">' + (edita ? '<button class="cm-mini libre" title="Editar" data-editar="' + x.id + '">✎</button> <button class="cm-mini libre" title="Borrar" data-borrar="' + x.id + '">🗑</button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="9" class="cm-vacio">💵 No hay gastos de caja menor en este período.</td></tr>';
    var cats = {}; c.gastos.forEach(function (x) { var kk = x.categoria || 'Otros'; cats[kk] = (cats[kk] || 0) + (Number(x.valor) || 0); });
    $('cat').innerHTML = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; }).map(function (kk) { return '<span>' + esc(kk) + ': <b>' + pesos(cats[kk]) + '</b></span>'; }).join('');
    $('hist').innerHTML = c.periodos.length ? c.periodos.slice().reverse().map(function (p) {
      return '<tr><td data-l="Período">' + fecha(p.desde) + ' – ' + fecha(p.hasta) + '</td><td data-l="Entregado" class="num">' + pesos(p.entregado) + '</td><td data-l="Gastado" class="num">' + pesos(p.gastado != null ? p.gastado : p.total) + '</td>' +
        '<td data-l="Sobrante" class="num"><b>' + pesos(p.sobrante) + '</b></td><td data-l="Cerró" class="peq">' + esc(p.por) + ' · ' + fecha(p.fecha) + '</td>' +
        '<td><button class="cm-mini libre" title="Descargar el detalle" data-bajar="' + p.id + '">⬇</button></td></tr>';
    }).join('') : '<tr><td colspan="6" class="cm-vacio">Todavía no se ha cerrado ningún período.</td></tr>';
  }

  function abrir(id) { $(id).classList.add('open'); }

  /* ── Entregas de dinero (solo el gerente o administrador) ── */
  function abrirEntrega(id) {
    if (!esGerente()) { aviso('🔒 Solo el gerente o administrador registra las entregas de dinero'); return; }
    var c = leer(), x = id ? c.entregas.filter(function (e) { return e.id === id; })[0] : null;
    $('eId').value = x ? x.id : '';
    $('titEntrega').innerHTML = (x ? 'Editar entrega de' : 'Entregar dinero a la') + ' <span>caja menor</span>';
    $('eFecha').value = x ? x.fecha : hoyISO(); $('eValor').value = x ? x.valor : '';
    $('eRecibe').value = x ? x.recibe || '' : c.responsable || '';
    $('eNota').value = x ? x.nota || '' : (c.modo === 'semanal' ? 'Presupuesto de la semana' : c.modo === 'mensual' ? 'Presupuesto del mes' : '');
    $('eInfo').innerHTML = 'Hoy hay <b>' + pesos(cuentas(c).disponible) + '</b> disponibles en la caja. Lo que entregue se suma.';
    abrir('ovEntrega'); setTimeout(function () { $('eValor').focus(); }, 60);
  }
  /* Respeta el cierre de mes de Contabilidad (mismo dato que Facturación: con_cierres 'ips:AAAA-MM' / 'lab:AAAA-MM') */
  function mesCerrado(f) {
    var emp = /_lab$/.test(cfg.clave) ? 'lab' : 'ips', c = {};
    try { c = JSON.parse(localStorage.getItem('con_cierres')) || {}; } catch (e) {}
    var x = c[emp + ':' + String(f || '').slice(0, 7)]; return !!(x && x.cerrado);
  }
  var AVISO_CERRADO = '🔒 Ese mes está cerrado por Contabilidad. Use otra fecha o pida que lo reabran.';
  function guardarEntrega() {
    if (!esGerente()) return;
    var v = Number($('eValor').value);
    if (!$('eFecha').value) { aviso('Escriba la fecha'); return; }
    if (!(v > 0)) { aviso('Escriba el valor entregado'); return; }
    var c = leer(), id = $('eId').value, x = id ? c.entregas.filter(function (e) { return e.id === id; })[0] : null;
    if (mesCerrado($('eFecha').value) || (x && mesCerrado(x.fecha))) { aviso(AVISO_CERRADO); return; }
    if (!x) { x = { id: nuevoId('ce'), por: quien(), creado: new Date().toISOString() }; c.entregas.push(x); }
    Object.assign(x, { fecha: $('eFecha').value, valor: v, recibe: $('eRecibe').value.trim(), nota: $('eNota').value.trim() });
    if (x.recibe && !c.responsable) c.responsable = x.recibe;
    guardar(c); $('ovEntrega').classList.remove('open'); render();
    aviso(id ? 'Entrega actualizada' : '💵 Entrega de ' + pesos(v) + ' registrada');
    try { if (!id && window.Animo && Animo.clic) Animo.clic(); } catch (e) {}
  }
  function borrarEntrega(id) {
    if (!esGerente()) return;
    var c = leer(), x = c.entregas.filter(function (e) { return e.id === id; })[0]; if (!x) return;
    if (mesCerrado(x.fecha)) { aviso(AVISO_CERRADO); return; }
    if (!confirm('¿Borrar la entrega de ' + pesos(x.valor) + ' del ' + fecha(x.fecha) + '?')) return;
    c.entregas = c.entregas.filter(function (e) { return e.id !== id; }); guardar(c); render();
  }

  /* ── Configuración ── */
  function abrirConfig() {
    if (!esGerente()) return;
    var c = leer(); $('respIn').value = c.responsable || ''; $('modo').value = c.modo || 'semanal'; $('minimo').value = c.minimo || ''; abrir('ovConfig');
  }
  function guardarConfig() {
    if (!esGerente()) return;
    var c = leer(); c.responsable = $('respIn').value.trim(); c.modo = $('modo').value; c.minimo = Number($('minimo').value) || 0;
    guardar(c); $('ovConfig').classList.remove('open'); render(); aviso('Caja menor actualizada');
  }

  /* ── Gastos ── */
  function abrirGasto(id) {
    if (!puedeEditar()) return;
    var c = leer(), x = id ? c.gastos.filter(function (g) { return g.id === id; })[0] : null;
    $('id').value = x ? x.id : '';
    $('titGasto').innerHTML = (x ? 'Editar' : 'Registrar') + ' gasto de <span>caja menor</span>';
    $('fecha').value = x ? x.fecha : hoyISO(); $('num').value = x ? x.numero || '' : ''; $('ben').value = x ? x.beneficiario || '' : '';
    $('doc').value = x ? x.doc || '' : ''; $('con').value = x ? x.concepto || '' : ''; $('catSel').value = x ? x.categoria || 'Otros' : CATS[0];
    $('valor').value = x ? x.valor : ''; $('sop').value = ''; $('sopActual').textContent = x && x.soporte ? 'Soporte actual: ' + x.soporte.nombre + ' (si escoge otro, lo reemplaza)' : '';
    $('dispGasto').innerHTML = 'Disponible en la caja: <b>' + pesos(cuentas(c).disponible) + '</b>';
    abrir('ovGasto'); setTimeout(function () { $('ben').focus(); }, 60);
  }
  /* Guarda un gasto (lo usan el formulario propio y el de "Nueva factura → Caja menor") */
  function agregarGasto(datos, archivo, id, alTerminar) {
    if (!puedeEditar()) { aviso('👁️ Usted tiene acceso de solo ver en Facturación.'); return false; }
    if (!datos.fecha) { aviso('Escriba la fecha'); return false; }
    var previo = id ? leer().gastos.filter(function (x) { return x.id === id; })[0] : null;
    if (mesCerrado(datos.fecha) || (previo && mesCerrado(previo.fecha))) { aviso(AVISO_CERRADO); return false; }
    if (!datos.beneficiario && !datos.concepto) { aviso('Escriba a quién se pagó o el concepto'); return false; }
    if (!(Number(datos.valor) > 0)) { aviso('Escriba el valor del gasto'); return false; }
    if (archivo && archivo.size > 10 * 1024 * 1024) { aviso('El soporte pesa más de 10 MB'); return false; }
    datos.valor = Number(datos.valor);
    var gid = id || nuevoId('cj');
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
    if (mesCerrado(g.fecha)) { aviso(AVISO_CERRADO); return; }
    if (!confirm('¿Borrar el gasto "' + (g.concepto || g.beneficiario) + '" por ' + pesos(g.valor) + '?')) return;
    if (window.Nube && Nube.archivos) [g.soporte].concat(Object.keys(g.firmas || {}).map(function (k) { return g.firmas[k]; })).forEach(function (a) { if (a && a.ruta) Nube.archivos.borrar(a.ruta).catch(function () {}); });
    c.gastos = c.gastos.filter(function (x) { return x.id !== id; }); guardar(c); render();
  }
  function verSoporte(id) {
    var c = leer(), todos = c.gastos.slice(); c.periodos.forEach(function (p) { todos = todos.concat(p.gastos || []); });
    var g = todos.filter(function (x) { return x.id === id; })[0]; if (!g) return;
    var abierto = c.gastos.some(function (x) { return x.id === id; });   // los de períodos cerrados solo se ven
    if (window.Adjuntos) {
      Adjuntos.visor({ titulo: 'Caja menor · ' + (g.concepto || g.beneficiario || 'gasto'), archivo: g.soporte, firmas: g.firmas, carpeta: cfg.carpeta, id: g.id,
        editar: abierto && puedeEditar() && !mesCerrado(g.fecha),
        alGuardar: function (archivo, firmas) { var c2 = leer(), x = c2.gastos.filter(function (y) { return y.id === id; })[0]; if (!x) return; if (archivo) x.soporte = archivo; if (firmas) x.firmas = firmas; else delete x.firmas; guardar(c2); render(); } });
      return;
    }
    if (!g.soporte) return;
    if (!(window.Nube && Nube.archivos)) { aviso('Sin conexión con la nube'); return; }
    Nube.archivos.abrir(g.soporte.ruta, g.soporte.nombre).catch(function () { aviso('No se pudo abrir el soporte'); });
  }

  /* ── Cierre del período (cuadre): lo que sobró pasa al período siguiente ── */
  function cerrarPeriodo() {
    if (!esGerente()) { aviso('🔒 Solo el gerente o administrador cierra los períodos'); return; }
    var c = leer(), k = cuentas(c);
    if (!c.gastos.length && !c.entregas.length) { aviso('No hay movimientos en este período'); return; }
    var sinSop = c.gastos.filter(function (g) { return !g.soporte; }).length;
    if (!confirm('Cerrar el período de caja menor de ' + cfg.empresa + ' (cuadre):\n\n• Entregado: ' + pesos(k.entregado) + '\n• Gastado: ' + pesos(k.gastado) + ' en ' + c.gastos.length + ' gastos' + (sinSop ? ' (⚠️ ' + sinSop + ' sin soporte)' : '') + '\n• Sobrante: ' + pesos(k.disponible) + '\n\nEl sobrante queda como saldo inicial del período nuevo. Se descarga el detalle en Excel. ¿Continuar?')) return;
    var fs = c.entregas.concat(c.gastos).map(function (x) { return x.fecha; }).filter(Boolean).sort();
    var p = { id: nuevoId('cp'), desde: fs[0] || hoyISO(), hasta: fs[fs.length - 1] || hoyISO(), entregas: c.entregas, gastos: c.gastos, entregado: k.entregado, gastado: k.gastado, sobrante: k.disponible, por: quien(), fecha: new Date().toISOString() };
    c.periodos.push(p); c.gastos = [];
    c.entregas = k.disponible !== 0 ? [{ id: nuevoId('ce'), fecha: hoyISO(), valor: k.disponible, recibe: c.responsable || '', nota: 'Saldo que venía del período anterior', por: 'Sistema', arrastre: true, creado: new Date().toISOString() }] : [];
    guardar(c); render(); bajarPeriodo(p.id);
    try { if (window.Animo && Animo.celebrar) Animo.celebrar({ emoji: '💵', titulo: 'Período cerrado', sub: 'Sobrante ' + pesos(k.disponible) + ' pasa al período nuevo' }); } catch (e) {}
  }
  function bajarPeriodo(pid) {
    var p = leer().periodos.filter(function (x) { return x.id === pid; })[0]; if (!p) return;
    var titulo = 'Caja menor ' + cfg.empresa + ' ' + p.desde + ' a ' + p.hasta;
    var hEnt = { nombre: 'Entregas', columnas: ['Fecha', 'Quién recibió', 'Nota', 'Valor', 'Entregó'],
      filas: (p.entregas || []).map(function (e) { return [e.fecha, e.recibe || '', e.nota || '', Number(e.valor) || 0, e.por || '']; }).concat([['', '', 'TOTAL ENTREGADO', p.entregado || 0, '']]), moneda: [3] };
    var hGas = { nombre: 'Gastos', columnas: ['Fecha', 'N° recibo', 'Beneficiario', 'NIT/CC', 'Concepto', 'Categoría', 'Valor', 'Soporte', 'Registró'],
      filas: (p.gastos || []).map(function (g) { return [g.fecha, g.numero || '', g.beneficiario || '', g.doc || '', g.concepto || '', g.categoria || '', Number(g.valor) || 0, g.soporte ? 'Sí' : 'No', g.por || '']; })
        .concat([['', '', '', '', '', 'TOTAL GASTADO', p.gastado != null ? p.gastado : (p.total || 0), '', ''], ['', '', '', '', '', 'SOBRANTE', p.sobrante || 0, '', '']]), moneda: [6] };
    if (window.Descargas && Descargas.excel) { Descargas.excel(titulo, [hEnt, hGas]); return; }
    var csv = [hGas.columnas].concat(hGas.filas).map(function (r) { return r.map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(';'); }).join('\n');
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
      $('btnEntrega').onclick = function () { abrirEntrega(); }; $('btnGasto').onclick = function () { abrirGasto(); };
      $('btnConfig').onclick = abrirConfig; $('btnCierre').onclick = cerrarPeriodo;
      $('guardar').onclick = guardarGasto; $('guardarEntrega').onclick = guardarEntrega; $('guardarConfig').onclick = guardarConfig;
      document.querySelectorAll('.cm-ov').forEach(function (ov) { ov.addEventListener('click', function (e) { if (e.target === ov || e.target.hasAttribute('data-cerrar')) ov.classList.remove('open'); }); });
      raiz.addEventListener('click', function (e) {
        var t = e.target.closest('button'); if (!t) return;
        if (t.dataset.ver) verSoporte(t.dataset.ver);
        else if (t.dataset.editar) abrirGasto(t.dataset.editar);
        else if (t.dataset.borrar) borrarGasto(t.dataset.borrar);
        else if (t.dataset.eeditar) abrirEntrega(t.dataset.eeditar);
        else if (t.dataset.eborrar) borrarEntrega(t.dataset.eborrar);
        else if (t.dataset.bajar) bajarPeriodo(t.dataset.bajar);
      });
      render();
      window.addEventListener('load', render);   // ya se sabe quién es el dueño (sidebar.js carga después)
    },
    render: render,
    disponible: function () { return cuentas(leer()).disponible; },
    agregarGasto: agregarGasto,
    abrirGasto: function () { abrirGasto(); },
    CATEGORIAS: CATS
  };
})();
