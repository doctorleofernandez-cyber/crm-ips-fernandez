/* ════════ MOTOR DE INDICADORES DE LAS EMPRESAS ════════
   Copia de los cálculos del panel del Gerente general (gerencia.html), para usarlos en el panel del CEO.
   Solo lee los datos de cada módulo. window.TableroEmpresas = { indicadores(mes 'AAAA-MM'), alertas(I), cargarSolicitudes(cb) } */
(function () {
const URL_SB = 'https://wqgzgauhwlneozeoiflt.supabase.co', CLAVE_PUBLICA = 'sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu';
const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const arr = k => { const v = leer(k, []); return Array.isArray(v) ? v.filter(Boolean) : []; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = v => '$' + Math.round(Number(v) || 0).toLocaleString('es-CO');
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
const fechaTxt = f => f ? new Date(String(f).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const dias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
const obs = () => arr('ger_observaciones');
const estadoObs = o => o.estado !== 'resuelta' && o.limite && o.limite < hoy() ? 'vencida' : o.estado;
/* ── Indicadores de cada módulo (solo lectura) ── */
function proveedores(e) { return arr(e === 'ips' ? 'facturas_ips' : 'fac_proveedores_lab'); }
function totVenta(f) { const sub = (f.items || []).reduce((s, it) => s + (Number(it.cant) || 0) * (Number(it.valor) || Number(it.precio) || 0), 0), d = sub * (Number(f.descuento) || 0) / 100, b = sub - d; return Math.round(b + b * (Number(f.iva) || 0) / 100); }
function ventas(e) { return arr(e === 'ips' ? 'fac_ventas_ips' : 'lab_facturas').filter(f => f.estado !== 'anulada'); }
function pagado(f) { return (f.pagos || []).reduce((s, p) => s + (Number(p.valor) || 0), 0); }
function indicadores(M) {
  M = M || hoy().slice(0, 7); const _m = M, H = hoy(), I = {};
  const AUD = leer('con_auditoria', {}) || {};
  ['ips', 'lab'].forEach(e => {
    const P = proveedores(e), V = ventas(e);
    const venc = P.filter(f => f.estado !== 'pagado' && (f.estado === 'vencido' || (f.vencimiento && f.vencimiento < H)));
    const pend = P.filter(f => f.estado !== 'pagado');
    const delMes = P.filter(f => String(f.fecha).slice(0, 7) === M);
    const ventasMes = V.filter(f => String(f.fecha).slice(0, 7) === M);
    const cartera = V.reduce((s, f) => s + Math.max(0, totVenta(f) - pagado(f)), 0);
    const carteraVenc = V.filter(f => f.vence && f.vence < H).reduce((s, f) => s + Math.max(0, totVenta(f) - pagado(f)), 0);
    const todas = P.map(f => ({ key: e + ':' + f.id, f })).concat(V.map(f => ({ key: e + ':' + f.id, f })));
    const sinRev = todas.filter(x => !AUD[x.key] || !AUD[x.key].estado).length;
    const obsCon = todas.filter(x => AUD[x.key] && (AUD[x.key].estado === 'observada' || AUD[x.key].estado === 'rechazada')).length;
    const ret = todas.filter(x => AUD[x.key] && AUD[x.key].ret && String(x.f.fecha).slice(0, 7) === M).reduce((s, x) => s + (AUD[x.key].ret.total || 0), 0);
    I[e] = { compras: delMes.reduce((s, f) => s + (Number(f.valor) || 0), 0), nCompras: delMes.length, pend: pend.length, pendValor: pend.reduce((s, f) => s + (Number(f.valor) || 0), 0), venc, ventasMes: ventasMes.reduce((s, f) => s + totVenta(f), 0), nVentas: ventasMes.length, cartera, carteraVenc, sinRev, obsCon, ret };
  });
  // Clínica: ventas registradas en la Recopilación de datos para metas
  const y = Number(M.slice(0, 4)), m = Number(M.slice(5, 7)), tm = leer('taller_metas_' + y, null);
  I.metas = { ventas: tm && tm.tablero && Array.isArray(tm.tablero.ventas) ? Number(tm.tablero.ventas[m - 1]) || 0 : null, anio: tm && tm.tablero && Array.isArray(tm.tablero.ventas) ? tm.tablero.ventas.reduce((s, v) => s + (Number(v) || 0), 0) : null };
  // Auditoría clínica
  const AC = arr('audc_auditorias'), ACC = arr('audc_acciones');
  const acMes = AC.filter(a => String(a.fecha).slice(0, 7) === M), acAnio = AC.filter(a => String(a.fecha).slice(0, 4) === M.slice(0, 4));
  I.audc = { n: acMes.length, prom: acAnio.length ? acAnio.reduce((s, a) => s + a.puntaje, 0) / acAnio.length : null, abiertas: ACC.filter(a => a.estado !== 'cumplida').length, vencidas: ACC.filter(a => a.estado !== 'cumplida' && a.limite && a.limite < H).length, criticos: arr('audc_profesionales').filter(p => { const l = AC.filter(a => a.profId === p.id).sort((a, b) => a.fecha < b.fecha ? 1 : -1).slice(0, 6); return l.length && l.reduce((s, a) => s + a.puntaje, 0) / l.length < 75; }), conCriticos: acMes.filter(a => a.criticos > 0) };
  // Laboratorio
  const O = arr('lab_ordenes');
  const enCurso = O.filter(o => ['recibido', 'diseno', 'fabricacion'].includes(o.estado));
  I.prod = { recibidosMes: O.filter(o => String(o.fecha).slice(0, 7) === M).length, enCurso: enCurso.length, demorados: enCurso.filter(o => o.fecha && dias(o.fecha, H) > 10), sinFacturar: O.filter(o => (o.estado === 'terminado' || o.estado === 'entregado') && !o.facturaId), entregadosMes: O.filter(o => o.estado === 'entregado' && String(o.entregado || o.fecha).slice(0, 7) === M).length };
  // Contabilidad
  const IMP = arr('con_impuestos'), CIE = leer('con_cierres', {}) || {};
  I.con = { impVencidos: IMP.filter(o => o.estado === 'pendiente' && o.fecha && o.fecha < H), impProximos: IMP.filter(o => o.estado !== 'pagada' && o.estado !== 'presentada' && o.fecha && o.fecha >= H && dias(H, o.fecha) <= 15), cierreIps: !!(CIE['ips:' + M] && CIE['ips:' + M].cerrado), cierreLab: !!(CIE['lab:' + M] && CIE['lab:' + M].cerrado) };
  // Marketing
  const mk = e => { const C = arr(e === 'ips' ? 'mkt_contenido' : 'lab_mkt_contenido').filter(c => String(c.fecha).slice(0, 7) === M); const pub = C.filter(c => c.estado === 'publicado'); return { plan: C.length, pub: pub.length, atrasadas: C.filter(c => c.estado !== 'publicado' && c.fecha < H).length, sinEnlace: pub.filter(c => !c.enlace).length }; };
  I.mkt = { ips: mk('ips'), lab: mk('lab') };
  // Gestión Humana
  const E = arr('gh_empleados').filter(e => e.estado !== 'retirado');
  I.gh = { activos: E.length, ips: E.filter(e => (e.espacio || 'ips') === 'ips').length, lab: E.filter(e => e.espacio === 'lab').length, contratos: E.filter(e => e.fin && e.fin >= H && dias(H, e.fin) <= 45), ausentesHoy: arr('gh_ausencias').filter(a => a.desde <= H && a.hasta >= H).length, permisosPend: arr('gh_permisos').filter(p => p.estado === 'pendiente').length, sinCorreo: E.filter(e => !e.correo).length };
  // Observaciones de gerencia
  const OB = obs();
  I.obs = { abiertas: OB.filter(o => o.estado !== 'resuelta').length, vencidas: OB.filter(o => estadoObs(o) === 'vencida').length };
  return I;
}
let solicitudesPend = null;
function cargarSolicitudes(cb) {
  if (!window.Nube || !Nube.renovarSiHaceFalta) return;
  Nube.renovarSiHaceFalta(() => {
    const s = Nube.sesion(); if (!s || !s.access_token) return;
    fetch(URL_SB + '/rest/v1/solicitudes?select=tipo,estado,fisica_entregada,empresa,creado&or=(estado.eq.pendiente,and(tipo.eq.incapacidad,fisica_entregada.eq.false))', { headers: { apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token } })
      .then(r => r.ok ? r.json() : null).then(l => { if (!l) return; solicitudesPend = { vencidas: l.filter(x => x.estado === 'pendiente' && Date.now() - new Date(x.creado) > (x.tipo === 'incapacidad' ? 24 : 48) * 3600000).length, pend: l.filter(x => x.estado === 'pendiente').length, fisica: l.filter(x => x.tipo === 'incapacidad' && !x.fisica_entregada).length }; cb && cb(); }).catch(() => {});
  });
}

/* ── Alertas automáticas ── */
function alertas(I) {
  const A = [], add = (nivel, ic, mod, txt, sub) => A.push({ nivel, ic, mod, txt, sub });
  ['ips', 'lab'].forEach(e => {
    const n = e === 'ips' ? 'la clínica' : 'el laboratorio', x = I[e];
    if (x.venc.length) add('bad', '🧾', 'fac', `<b>${x.venc.length} factura${x.venc.length > 1 ? 's' : ''} de proveedor vencida${x.venc.length > 1 ? 's' : ''}</b> en ${n} por ${money(x.venc.reduce((s, f) => s + (Number(f.valor) || 0), 0))}`, 'Riesgo de intereses y de perder crédito con proveedores.');
    if (x.carteraVenc > 0) add('bad', '💰', 'fac', `<b>Cartera vencida de ${money(x.carteraVenc)}</b> en ${n}`, 'Facturas de venta con fecha de pago cumplida y saldo pendiente.');
    if (x.sinRev) add('warn', '📒', 'con', `<b>${x.sinRev} factura${x.sinRev > 1 ? 's' : ''} de ${n} sin revisar</b> por Contabilidad`, 'La auditoría contable está atrasada.');
    if (x.obsCon) add('warn', '◐', 'fac', `<b>${x.obsCon} factura${x.obsCon > 1 ? 's' : ''} devuelta${x.obsCon > 1 ? 's' : ''} por Contabilidad</b> en ${n}`, 'Facturación debe corregirlas.');
  });
  I.con.impVencidos.forEach(o => add('bad', '📅', 'con', `<b>Impuesto vencido sin presentar:</b> ${esc(o.impuesto)} · ${esc(o.periodo)} (${o.empresa === 'lab' ? 'Laboratorio' : 'Clínica'})`, 'Venció el ' + fechaTxt(o.fecha) + '. Riesgo de sanción.'));
  I.con.impProximos.forEach(o => add('warn', '📅', 'con', `<b>Impuesto por vencer:</b> ${esc(o.impuesto)} · ${esc(o.periodo)}`, 'Vence el ' + fechaTxt(o.fecha) + '.'));
  if (I.prod.demorados.length) add('warn', '🦷', 'lab', `<b>${I.prod.demorados.length} trabajo${I.prod.demorados.length > 1 ? 's' : ''} del laboratorio con más de 10 días</b> sin terminar`, 'Revise tiempos de entrega con el equipo.');
  if (I.prod.sinFacturar.length) add('bad', '🦷', 'fac', `<b>${I.prod.sinFacturar.length} trabajo${I.prod.sinFacturar.length > 1 ? 's' : ''} terminado${I.prod.sinFacturar.length > 1 ? 's' : ''} sin facturar</b>`, 'Ingresos que no se están cobrando.');
  if (I.audc.vencidas) add('bad', '🩺', 'ips', `<b>${I.audc.vencidas} acción${I.audc.vencidas > 1 ? 'es' : ''} de mejora vencida${I.audc.vencidas > 1 ? 's' : ''}</b> en Auditoría clínica`, 'Planes de mejoramiento sin cumplir a tiempo.');
  if (I.audc.conCriticos.length) add('bad', '🩺', 'ips', `<b>${I.audc.conCriticos.length} historia${I.audc.conCriticos.length > 1 ? 's' : ''} clínica${I.audc.conCriticos.length > 1 ? 's' : ''} con criterios críticos incumplidos</b> este mes (consentimientos o firmas)`, 'Riesgo legal: se debe corregir en la historia dentro de 8 días.');
  I.audc.criticos.forEach(p => add('bad', '🩺', 'ips', `<b>${esc(p.nombre)}</b> tiene calificación crítica (menos de 75 %) en auditoría clínica`, 'Requiere plan de mejoramiento y seguimiento cercano.'));
  ['ips', 'lab'].forEach(e => { const k = I.mkt[e]; if (k.atrasadas) add('warn', '📣', 'mkt', `<b>${k.atrasadas} publicación${k.atrasadas > 1 ? 'es' : ''} atrasada${k.atrasadas > 1 ? 's' : ''}</b> en Marketing de ${e === 'ips' ? 'la clínica' : 'el laboratorio'}`, 'Planeadas para fechas que ya pasaron.'); });
  I.gh.contratos.forEach(e => add(dias(hoy(), e.fin) <= 30 ? 'bad' : 'warn', '📄', 'gh', `<b>Contrato de ${esc(e.nombre)}</b> vence el ${fechaTxt(e.fin)}`, 'Decidir renovación o preaviso (mínimo 30 días antes).'));
  if (window.Habilitacion) { let v = 0, f = 0; Habilitacion.personal().forEach(e => { const r = Habilitacion.resumen(e); if (r) { v += r.vencido; f += r.falta; } }); const rv = Habilitacion.ultimaRevision(); if (Habilitacion.personal().length && (!rv || (Date.now() - new Date(rv.fecha)) / 86400000 > 31)) add('warn', '💼', 'gh', '<b>Habilitación: pendiente su revisión</b> de los soportes del personal de salud' + (rv ? ' (la última fue el ' + fechaTxt(rv.fecha.slice(0, 10)) + ')' : ''), 'Entre a Gestión Humana → 🏥 Habilitación (norma) y registre su revisión.'); if (v || f) add(v ? 'bad' : 'warn', '🏥', 'gh', `<b>Habilitación de la clínica:</b> ${v ? v + ' soporte' + (v > 1 ? 's' : '') + ' vencido' + (v > 1 ? 's' : '') : ''}${v && f ? ' y ' : ''}${f ? f + ' faltante' + (f > 1 ? 's' : '') : ''} del personal de salud`, 'Riesgo en la visita de verificación de la Secretaría de Salud (Res. 3100/2019).'); }
  if (I.gh.permisosPend) add('warn', '🙋', 'gh', `<b>${I.gh.permisosPend} permiso${I.gh.permisosPend > 1 ? 's' : ''} pendiente${I.gh.permisosPend > 1 ? 's' : ''}</b> de aprobar en Gestión Humana`, '');
  if (solicitudesPend && solicitudesPend.pend) add('warn', '🙋', 'gh', `<b>${solicitudesPend.pend} solicitud${solicitudesPend.pend > 1 ? 'es' : ''} del equipo</b> (permisos e incapacidades) esperando respuesta`, '');
  if (solicitudesPend && solicitudesPend.vencidas) add('bad', '⏱', 'gh', `<b>${solicitudesPend.vencidas} solicitud${solicitudesPend.vencidas > 1 ? 'es' : ''} con el plazo de respuesta vencido</b> (incapacidades 24 h · permisos 48 h)`, 'Gestión Humana debe responder en Permisos e incapacidades.');
  if (solicitudesPend && solicitudesPend.fisica) add('warn', '🤒', 'gh', `<b>${solicitudesPend.fisica} incapacidad${solicitudesPend.fisica > 1 ? 'es' : ''} sin entregar en físico</b>`, 'La incapacidad original se debe entregar a Gestión Humana.');
  if (I.obs.vencidas) add('bad', '📌', null, `<b>${I.obs.vencidas} observación${I.obs.vencidas > 1 ? 'es' : ''} de gerencia vencida${I.obs.vencidas > 1 ? 's' : ''}</b> sin resolver`, '');
  return A.sort((a, b) => (a.nivel === 'bad' ? 0 : 1) - (b.nivel === 'bad' ? 0 : 1));
}


window.TableroEmpresas = { indicadores, alertas, cargarSolicitudes, money, totVenta, pagado, ventas, proveedores };
})();
