/* ════════ SESIÓN ════════
   Cierra la sesión: borra la marca y vuelve al login. */
window.cerrarSesion = function () {
  if (window.Nube) { window.Nube.salir(true); return; }   // cierra también el acceso real (Supabase)
  localStorage.removeItem('crm_sesion');
  sessionStorage.removeItem('crm_sesion');
  localStorage.removeItem('crm_rol');
  sessionStorage.removeItem('crm_rol');
  localStorage.removeItem('crm_usuario');
  sessionStorage.removeItem('crm_usuario');
  (window.top || window).location.href = 'index.html';
};

/* ════════ CLAVE DE INGRESO ════════
   Cada usuario puede tener una clave (se configura en Ajustes → Usuarios).
   Se guarda cifrada con un resumen (no el texto). Seguridad "blanda" mientras
   llega el login real con Supabase. */
window.hashClave = function (uid, clave) {
  var str = 'ips-fdz|' + uid + '|' + clave, h1 = 0x811c9dc5, h2 = 0x01000193;
  for (var i = 0; i < str.length; i++) {
    h1 ^= str.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ str.charCodeAt(i), 0x5bd1e995) >>> 0;
  }
  return ('0000000' + h1.toString(16)).slice(-8) + ('0000000' + h2.toString(16)).slice(-8);
};

/* ════════ PERMISOS ════════
   Cada usuario tiene sus permisos individuales (configurables en Ajustes).
   Como respaldo, si no hay usuario, se usan los permisos por rol.
   (Seguridad "blanda": organiza el acceso; el blindaje real llega con Supabase.) */
/* ════════ DOS ESPACIOS INDEPENDIENTES ════════
   'ips' (IPS Fernández O&M: Facturación, Metas, Marketing) y 'lab' (Leo Fernández
   NU SAS: Laboratorio). Cada espacio tiene sus Ajustes, su administrador, sus
   usuarios y sus roles. El dueño (Dr. Leo) administra los dos. */
var MODULOS_ESPACIO = {
  ips: ['metas', 'audclin', 'gerclin', 'ajustes_ips'],
  lab: ['laboratorio', 'ajustes_lab'],
  gh:  ['talento', 'ajustes_gh'],
  mkt: ['mkt', 'ajustes_mkt'],
  fac: ['fac', 'ajustes_fac'],
  con: ['con', 'ajustes_con']
};
var TODOS_MODULOS = MODULOS_ESPACIO.ips.concat(MODULOS_ESPACIO.lab, MODULOS_ESPACIO.gh, MODULOS_ESPACIO.mkt, MODULOS_ESPACIO.fac, MODULOS_ESPACIO.con);
/* Nivel de cada rol por módulo: 'editar' (puede modificar) o 'ver' (solo lectura).
   Lo que no aparece = sin acceso. Ajustes → Usuarios permite cambiarlo por persona. */
var NIVELES_ROL = {
  // IPS
  admin:         { metas:'editar', audclin:'editar', gerclin:'editar', ajustes_ips:'editar' },
  auditor_clin:  { audclin:'editar' },
  asistente:     { metas:'ver' },
  // Profesionales de la salud de la clínica (Odontología y Medicina; los médicos quedan listos para el futuro)
  odontologo_ips: { metas:'ver' },
  odontologo_esp: { metas:'ver' },
  higienista: {},   // solo «Aseo de unidades y cubículos» (pedido del Dr. Leo, 9 dic 2026); además Permisos y Directrices, que son personales
  aux_odonto: { metas:'ver' },
  medico_general: { metas:'ver' },
  medico_esp: { metas:'ver' },
  enfermero: { metas:'ver' },
  aux_enfermeria: { metas:'ver' },
  otro_salud: { metas:'ver' },
  recepcionista: { metas:'ver' },
  servicios_generales: {},   // aseo y mandados: entra a «Aseo y servicios generales» (aseo.html), que es de todo el equipo
  // Laboratorio
  admin_lab:     { laboratorio:'editar', ajustes_lab:'editar' },
  disenador:     { laboratorio:'editar' },
  tecnico:       { laboratorio:'editar' },
  ceramista:     { laboratorio:'editar' },
  odontologo:    { laboratorio:'ver' },
  // Gestión Humana
  admin_gh:      { talento:'editar', ajustes_gh:'editar' },
  auxiliar_gh:   { talento:'editar' },
  consulta_gh:   { talento:'ver' },
  // Marketing (las dos empresas)
  admin_mkt:     { mkt:'editar', ajustes_mkt:'editar' },
  auxiliar_mkt:  { mkt:'editar' },
  trafficker_mkt: { mkt:'editar' },
  consulta_mkt:  { mkt:'ver' },
  // Facturación (las dos empresas)
  admin_fac:     { fac:'editar', ajustes_fac:'editar' },
  auxiliar_fac:  { fac:'editar' },
  asistente_adm_fac: { fac:'editar' },
  asistente_adm: { fac:'editar' },   // Asistente administrativa (las dos empresas); sus módulos se amplían en Ajustes → Roles y permisos
  consulta_fac:  { fac:'ver' },
  // Contabilidad (audita las facturas de las dos empresas)
  admin_con:     { con:'editar', ajustes_con:'editar' },
  auxiliar_con:  { con:'editar' },
  consulta_con:  { con:'ver' }
};
/* Gerente general: entra a todas las empresas y módulos para revisar, analizar, corregir e informar */
NIVELES_ROL.gerente = {};
TODOS_MODULOS.forEach(function (k) { NIVELES_ROL.gerente[k] = 'editar'; });   // acceso total a todas las empresas y módulos (7 dic 2026)
/* CEO de las Empresas Fernández: por encima del gerente general; todos los permisos y modificaciones (como el administrador principal) */
NIVELES_ROL.ceo = {};
TODOS_MODULOS.forEach(function (k) { NIVELES_ROL.ceo[k] = 'editar'; });
function esSuperior(u) { return !!(u && (u.owner || u.rol === 'ceo')); }
var ESPACIO_ROL = { ceo:'ambos', gerente:'ambos', admin_lab:'lab', disenador:'lab', tecnico:'lab', ceramista:'lab', odontologo:'lab', admin_gh:'gh', auxiliar_gh:'gh', consulta_gh:'gh', admin_mkt:'mkt', auxiliar_mkt:'mkt', trafficker_mkt:'mkt', consulta_mkt:'mkt', admin_fac:'fac', auxiliar_fac:'fac', consulta_fac:'fac', asistente_adm_fac:'fac', asistente_adm:'fac', admin_con:'con', auxiliar_con:'con', consulta_con:'con' };
function espacioDeRol(rol) { return ESPACIO_ROL[rol] || 'ips'; }
var NIVELES_DUENO = {};
TODOS_MODULOS.forEach(function (k) { NIVELES_DUENO[k] = 'editar'; });
var PERMISOS = {};
Object.keys(NIVELES_ROL).forEach(function (r) { PERMISOS[r] = Object.keys(NIVELES_ROL[r]); });

/* Migración: deja a cada usuario en su espacio, convierte el viejo permiso
   'ajustes' en 'ajustes_ips' y agrega las claves de módulos nuevos según su rol. */
(function migrarPermisos() {
  try {
    var users = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
    if (!Array.isArray(users) || !users.length) return;
    var cambio = false;
    users.forEach(function (u) {
      if (!u.permisos) return; // si no tiene, Ajustes lo crea completo
      // Marketing pasó a ser un módulo aparte: el antiguo rol "Marketing" de la IPS es ahora el encargado de marketing
      if (u.rol === 'marketing' && !u.owner) { u.rol = 'admin_mkt'; u.espacio = 'mkt'; u.permisos = {}; u.niveles = {}; cambio = true; }
      // Facturación pasó a ser un módulo aparte: la auxiliar administrativa (facturación) va allí
      if (u.rol === 'auxiliar' && !u.owner) { u.rol = 'auxiliar_fac'; u.espacio = 'fac'; u.permisos = {}; u.niveles = {}; cambio = true; }
      ['contenido', 'mkt_lab', 'facturacion'].forEach(function (k) { if (u.permisos && k in u.permisos) { delete u.permisos[k]; if (u.niveles) delete u.niveles[k]; cambio = true; } });
      if (!u.espacio) { u.espacio = u.owner ? 'ambos' : espacioDeRol(u.rol); cambio = true; }
      ['permisos', 'niveles'].forEach(function (c) {
        if (u[c] && 'ajustes' in u[c]) { if (!('ajustes_ips' in u[c])) u[c].ajustes_ips = u[c].ajustes; delete u[c].ajustes; cambio = true; }
      });
      if (u.owner) {
        TODOS_MODULOS.forEach(function (k) { if (!u.permisos[k] || !u.niveles || u.niveles[k] !== 'editar') { u.permisos[k] = true; u.niveles = u.niveles || {}; u.niveles[k] = 'editar'; cambio = true; } });
        return;
      }
      var mios = MODULOS_ESPACIO[u.espacio] || MODULOS_ESPACIO.ips, nr = NIVELES_ROL[u.rol] || {};
      // Fuera de su espacio: sin acceso
      TODOS_MODULOS.forEach(function (k) {
        if (mios.indexOf(k) === -1 && (u.permisos[k] || (u.niveles && u.niveles[k]))) { u.permisos[k] = false; if (u.niveles) delete u.niveles[k]; cambio = true; }
      });
      // Módulos nuevos de su espacio: según su rol
      mios.forEach(function (k) {
        if (!(k in u.permisos)) { u.permisos[k] = !!nr[k]; cambio = true; }
      });
      var alguno = mios.some(function (k) { return u.permisos[k]; });
      if (!alguno && Object.keys(nr).length) { Object.keys(nr).forEach(function (k) { u.permisos[k] = true; }); cambio = true; }
      if (!u.niveles) { u.niveles = {}; cambio = true; }
      mios.forEach(function (k) { if (u.permisos[k] && !u.niveles[k]) { u.niveles[k] = nr[k] || 'ver'; cambio = true; } });
    });
    if (cambio) localStorage.setItem('usuarios_sistema', JSON.stringify(users));
  } catch (e) {}
})();
/* ════════ ACCESO EN LA NUBE (lo que de verdad protege los datos) ════════
   Con los permisos de cada usuario se calcula qué módulos de la nube puede VER y
   cuáles puede CAMBIAR. Solo el dueño lo envía a la nube (tabla permitidos); las
   reglas de la base (supabase/separar-datos.sql) hacen que se cumpla. */
var ESPACIO_MODULO = { metas: 'ips', audclin: 'ips', gerclin: 'ips', ajustes_ips: 'ips', laboratorio: 'lab', ajustes_lab: 'lab', talento: 'gh', ajustes_gh: 'gh',
  mkt: 'mkt', ajustes_mkt: 'mkt', fac: 'fac', ajustes_fac: 'fac', con: 'con', ajustes_con: 'con' };
var ADMIN_DE = { admin: 'ips', admin_lab: 'lab', admin_gh: 'gh', admin_mkt: 'mkt', admin_fac: 'fac', admin_con: 'con' };
function nivelDeUsuario(u, k) {
  if (u.owner || u.rol === 'ceo') return 'editar';
  if (u.rol === 'gerente') return NIVELES_ROL.gerente[k] || '';
  if (u.rol === 'higienista') return '';
  var nr = NIVELES_ROL[u.rol] || {};
  if (!(u.permisos ? u.permisos[k] : nr[k])) return '';
  if (ADMIN_DE[u.rol] && ADMIN_DE[u.rol] === ESPACIO_MODULO[k]) return 'editar';
  return (u.niveles && u.niveles[k]) || nr[k] || 'ver';
}
window.accesoDeUsuario = function (u) {
  var leer = [], editar = [];
  function poner(l, x) { if (l.indexOf(x) === -1) l.push(x); }
  TODOS_MODULOS.forEach(function (k) {
    var n = nivelDeUsuario(u, k), esp = ESPACIO_MODULO[k];
    if (!n || !esp) return;
    if (n === 'editar') { poner(editar, esp); if (k.indexOf('ajustes_') === 0) poner(editar, 'ajustes'); }
    else poner(leer, esp);
  });
  leer = leer.filter(function (x) { return editar.indexOf(x) === -1; });
  return { leer: leer.sort(), editar: editar.sort() };
};
/* El dueño mantiene al día el acceso de cada usuario en la nube (solo si algo cambió). */
window.sincronizarAccesos = function (forzar) {
  if (!window.Nube || !Nube.permitir || !window.esDuenoActual || !window.esDuenoActual()) return;
  var s = Nube.sesion && Nube.sesion(); if (!s || !s.access_token) return;
  var users; try { users = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]'); } catch (e) { return; }
  if (!Array.isArray(users)) return;
  var lista = users.filter(function (u) { return !u.owner && u.email && /@/.test(u.email); })
    .map(function (u) { return { email: u.email.toLowerCase().trim(), nombre: u.nombre || '', acceso: window.accesoDeUsuario(u) }; });
  // Un correo con varios usuarios (raro): se suman sus accesos
  var porCorreo = {};
  lista.forEach(function (x) {
    var y = porCorreo[x.email];
    if (!y) { porCorreo[x.email] = x; return; }
    y.acceso.editar = y.acceso.editar.concat(x.acceso.editar.filter(function (m) { return y.acceso.editar.indexOf(m) === -1; })).sort();
    y.acceso.leer = y.acceso.leer.concat(x.acceso.leer.filter(function (m) { return y.acceso.leer.indexOf(m) === -1; }))
      .filter(function (m) { return y.acceso.editar.indexOf(m) === -1; }).sort();
  });
  var correos = Object.keys(porCorreo).sort();
  var firma = JSON.stringify(correos.map(function (c) { return [c, porCorreo[c].acceso]; }));
  if (!forzar && localStorage.getItem('nube_acceso_firma') === firma) return;
  var faltan = correos.length, fallo = false;
  if (!faltan) { localStorage.setItem('nube_acceso_firma', firma); return; }
  correos.forEach(function (c) {
    Nube.permitir(c, porCorreo[c].nombre, function (err, info) {
      if (err || (info && info.sinAcceso)) fallo = true;   // sin las reglas nuevas en la base: se reintenta después
      if (--faltan === 0 && !fallo) localStorage.setItem('nube_acceso_firma', firma);
    }, porCorreo[c].acceso);
  });
};
/* El administrador principal mantiene en la nube la lista de CEO (tabla "directores", supabase/ceo.sql) */
window.sincronizarCEO = function () {
  if (!window.esAdminPrincipal || !window.esAdminPrincipal() || !window.Nube || !Nube.renovarSiHaceFalta) return;
  var users; try { users = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]'); } catch (e) { return; }
  var ceos = (users || []).filter(function (u) { return u.rol === 'ceo' && u.email && /@/.test(u.email); }).map(function (u) { return { email: u.email.toLowerCase().trim(), nombre: u.nombre || '' }; });
  var firma = JSON.stringify(ceos); if (localStorage.getItem('nube_ceo_firma') === firma) return;
  Nube.renovarSiHaceFalta(function () {
    var s = Nube.sesion(); if (!s || !s.access_token) return;
    var URLD = 'https://wqgzgauhwlneozeoiflt.supabase.co/rest/v1/directores', H = { apikey: 'sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu', Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' };
    fetch(URLD + '?select=email', { headers: H }).then(function (r) { return r.ok ? r.json() : null; }).then(function (act) {
      if (!act) return;
      var quitar = act.map(function (x) { return x.email; }).filter(function (e) { return !ceos.some(function (c) { return c.email === e; }); });
      var ps = quitar.map(function (e) { return fetch(URLD + '?email=eq.' + encodeURIComponent(e), { method: 'DELETE', headers: H }); });
      if (ceos.length) ps.push(fetch(URLD + '?on_conflict=email', { method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates,return=minimal' }, H), body: JSON.stringify(ceos) }));
      return Promise.all(ps).then(function (rs) { if (rs.every(function (r) { return r.ok; })) localStorage.setItem('nube_ceo_firma', firma); });
    }).catch(function () {});
  });
};
window.addEventListener('load', function () { setTimeout(function () { window.sincronizarAccesos(false); window.sincronizarCEO(); }, 2500); });

/* Lista de módulos permitidos para el usuario que inició sesión.
   Usa los permisos individuales del usuario; si no, cae al rol. */
function permisosActuales() {
  var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario');
  if (uid) {
    try {
      var users = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
      for (var i = 0; i < users.length; i++) {
        if (users[i].id === uid && users[i].rol === 'ceo') return TODOS_MODULOS.concat(['gerencia', 'ceo']);
        if (users[i].id === uid && users[i].rol === 'gerente') return TODOS_MODULOS.concat(['gerencia']);
        if (users[i].id === uid && users[i].rol === 'higienista') return [];   // solo Aseo de unidades y cubículos
        if (users[i].id === uid && users[i].permisos) {
          return Object.keys(users[i].permisos).filter(function (k) { return users[i].permisos[k]; });
        }
      }
    } catch (e) {}
  }
  // Sin usuarios guardados todavía (primer uso): es el dueño, ve todo
  try { var lista = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]'); if (!Array.isArray(lista) || !lista.length) return TODOS_MODULOS.slice(); } catch (e) {}
  return PERMISOS[rolActual()] || PERMISOS.admin;
}
var PAGINA_MODULO = {
  'facturacion.html':'fac', 'reportes-facturacion.html':'fac', 'facturacion-lab.html':'fac',
  'contabilidad.html':'con',
  'metas.html':'metas', 'taller-metas.html':'metas', 'auditoria-clinica.html':'audclin', 'gerencia.html':'gerencia', 'ceo.html':'ceo',
  'marketing.html':'mkt',
  'laboratorio.html':'laboratorio', 'inventario-lab.html':'laboratorio', 'equipos-lab.html':'laboratorio',
  'ajustes.html':'ajustes_ips'
};
/* Ajustes es una sola página para los dos espacios: ajustes.html (IPS) o ajustes.html?esp=lab */
function moduloDePagina(pagina, query) {
  var lab = /(^|[?&])esp=lab/.test(query || ''), gh = /(^|[?&])esp=gh/.test(query || ''), mk = /(^|[?&])esp=mkt/.test(query || '');
  var fc = /(^|[?&])esp=fac/.test(query || ''), cn = /(^|[?&])esp=con/.test(query || '');
  if (pagina === 'ajustes.html') return cn ? 'ajustes_con' : fc ? 'ajustes_fac' : (mk ? 'ajustes_mkt' : (gh ? 'ajustes_gh' : (lab ? 'ajustes_lab' : 'ajustes_ips')));
  if (pagina === 'auditoria-clinica.html' && /(^|[?&])m=ger/.test(query || '')) return 'gerclin';   // Gerencia clínica
  if (pagina === 'marketing.html') return 'mkt';   // Marketing de las dos empresas
  if (lab && (pagina === 'metas.html' || pagina === 'taller-metas.html')) return 'laboratorio';   // Metas y Recopilación del laboratorio
  if (pagina === 'gestion-humana.html') return 'talento';
   // y, si está activada, además pide su propia clave
  return PAGINA_MODULO[pagina] || null;
}
function rolActual() {
  return localStorage.getItem('crm_rol') || sessionStorage.getItem('crm_rol') || 'admin';
}
function moduloDeHref(href) {
  var partes = (href || '').split('/').pop().split('?');
  return moduloDePagina(partes[0], partes[1] || '');
}
/* ¿El usuario actual puede MODIFICAR este módulo, o solo verlo? */
function usuarioActual() {
  var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario');
  try {
    var users = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
    for (var i = 0; i < users.length; i++) if (users[i].id === uid) return users[i];
  } catch (e) {}
  return null;
}
function nivelDe(modulo) {
  if (!modulo || !puedeAcceder(modulo)) return '';
  var u = usuarioActual();
  if (!u) return 'editar';                              // primer uso, sin usuarios: el dueño
  if (u.owner || u.rol === 'ceo') return 'editar';      // el dueño y el CEO pueden modificar todo
  if (u.rol === 'gerente') return NIVELES_ROL.gerente[modulo] || (modulo === 'gerencia' ? 'editar' : '');
  // El administrador de cada espacio siempre puede modificar su espacio
  if (u.rol === 'admin' && MODULOS_ESPACIO.ips.indexOf(modulo) !== -1) return 'editar';
  if (u.rol === 'admin_lab' && MODULOS_ESPACIO.lab.indexOf(modulo) !== -1) return 'editar';
  if (u.rol === 'admin_gh' && MODULOS_ESPACIO.gh.indexOf(modulo) !== -1) return 'editar';
  if (u.rol === 'admin_mkt' && MODULOS_ESPACIO.mkt.indexOf(modulo) !== -1) return 'editar';
  if (u.rol === 'admin_fac' && MODULOS_ESPACIO.fac.indexOf(modulo) !== -1) return 'editar';
  if (u.rol === 'admin_con' && MODULOS_ESPACIO.con.indexOf(modulo) !== -1) return 'editar';
  if (u.niveles && u.niveles[modulo]) return u.niveles[modulo];
  return (NIVELES_ROL[u.rol] || {})[modulo] || 'ver';
}
window.puedeEditar = function (modulo) { return nivelDe(modulo) === 'editar'; };

/* ════════ MENÚ PRINCIPAL: SOLO EL ADMINISTRADOR PRINCIPAL ════════
   Solo el dueño puede volver al menú principal (inicio) y pasar de un módulo a
   otro. Los demás usuarios entran directo a su módulo y se quedan en él. */
window.esDuenoActual = function () {
  try { var l = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]'); if (!Array.isArray(l) || !l.length) return true; } catch (e) { return true; }
  var u = usuarioActual(); return esSuperior(u);   // el administrador principal o el CEO
};
/* Quién controla los usuarios (crear, cambiar, claves, permisos): el CEO (y el Dr. Leo) y el gerente general (7 dic 2026).
   El gerente no puede tocar al Dr. Leo ni al CEO, ni nombrar CEO o gerente general. */
window.puedeAdministrarUsuarios = function () {
  try { var l = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]'); if (!Array.isArray(l) || !l.length) return true; } catch (e) { return true; }
  var u = usuarioActual(); return esSuperior(u) || !!(u && u.rol === 'gerente');
};
window.esAdminPrincipal = function () { var u = usuarioActual(); try { var l = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]'); if (!l.length) return true; } catch (e) {} return !!(u && u.owner); };
/* Página de entrada del módulo de cada usuario (la primera que puede ver) */
window.paginaDeEntrada = function () {
  var yoE = usuarioActual(); if (yoE && yoE.rol === 'higienista') return 'unidades.html';
  var orden = [['metas', 'metas.html'], ['gerclin', 'auditoria-clinica.html?m=ger'], ['audclin', 'auditoria-clinica.html'], ['fac', 'facturacion.html'], ['laboratorio', 'laboratorio.html'], ['mkt', 'marketing.html'], ['talento', 'gestion-humana.html'], ['con', 'contabilidad.html'], ['ajustes_ips', 'ajustes.html'], ['ajustes_lab', 'ajustes.html?esp=lab'], ['ajustes_gh', 'ajustes.html?esp=gh'], ['ajustes_mkt', 'ajustes.html?esp=mkt'], ['ajustes_fac', 'ajustes.html?esp=fac'], ['ajustes_con', 'ajustes.html?esp=con']];
  for (var i = 0; i < orden.length; i++) if (puedeAcceder(orden[i][0])) return orden[i][1];
  return null;
};
/* ¿Ve el menú principal y pasa de una empresa a otra? El dueño y el gerente general */
window.esGerenteActual = function () { var u = usuarioActual(); return !!(u && (u.rol === 'gerente' || u.rol === 'ceo')); };
/* Regla de mando (Dr. Leo, 8 dic 2026): el CEO controla y ve todo; el gerente general administra todo, menos al CEO */
window.dirigeTodo = function () { return window.esDuenoActual() || window.esGerenteActual(); };
window.veMenuPrincipal = function () { return window.esDuenoActual() || window.esGerenteActual(); };
if (!window.veMenuPrincipal()) {
  var cssMenu = document.createElement('style');
  cssMenu.textContent = '.nav-item[href="inicio.html"], .nav-item[href="inicio.html"] + .nav-divider { display: none !important; }';
  document.head.appendChild(cssMenu);
}

/* ════════ CORREOS DEL SISTEMA ════════
   'correos_sistema' = { principal, ips, lab, gh, mkt, fac, con } (se configura en Ajustes).
   Cada módulo usa su correo; si no tiene, usa el principal. */
var ESPACIO_PAGINA = {
  'metas.html':'ips', 'taller-metas.html':'ips', 'auditoria-clinica.html':'ips', 'laboratorio.html':'lab', 'inventario-lab.html':'lab', 'equipos-lab.html':'lab',
  'facturacion.html':'fac', 'facturacion-lab.html':'fac', 'marketing.html':'mkt', 'gestion-humana.html':'gh',
  'contabilidad.html':'con'
};
window.correosSistema = function () {
  try { return JSON.parse(localStorage.getItem('correos_sistema') || '{}') || {}; } catch (e) { return {}; }
};
window.espacioDePagina = function () {
  var pag = location.pathname.split('/').pop() || '';
  if (pag === 'ajustes.html') return ({ lab: 'lab', gh: 'gh', mkt: 'mkt', fac: 'fac', con: 'con' })[new URLSearchParams(location.search).get('esp')] || 'ips';
  if (/metas/.test(pag) && /(^|[?&])esp=lab/.test(location.search)) return 'lab';
  return ESPACIO_PAGINA[pag] || null;
};
window.correoDelModulo = function (esp) {
  var c = window.correosSistema(); esp = esp || window.espacioDePagina();
  return ((esp && c[esp]) || c.principal || '').trim();
};
/* Agrega el correo del módulo a un enlace mailto: en copia (si no va ya) y bajo la firma */
window.conCorreoModulo = function (url) {
  var correo = window.correoDelModulo();
  if (!correo || !/^mailto:/i.test(url)) return url;
  var i = url.indexOf('?'), para = decodeURIComponent(i < 0 ? url.slice(7) : url.slice(7, i));
  var params = new URLSearchParams(i < 0 ? '' : url.slice(i + 1));
  var todos = (para + ',' + (params.get('cc') || '')).toLowerCase().split(/[,;]/).map(function (x) { return x.trim(); });
  if (todos.indexOf(correo.toLowerCase()) === -1) params.set('cc', params.get('cc') ? params.get('cc') + ',' + correo : correo);
  var cuerpo = params.get('body');
  if (cuerpo != null && cuerpo.indexOf(correo) === -1) params.set('body', cuerpo + '\n' + correo);
  var q = []; params.forEach(function (v, k) { q.push(k + '=' + encodeURIComponent(v)); });
  return 'mailto:' + para.split(',').map(function (x) { return encodeURIComponent(x.trim()).replace(/%40/g, '@'); }).join(',') + (q.length ? '?' + q.join('&') : '');
};

function puedeAcceder(modulo) {
  if (!modulo) return true;
  var yo = usuarioActual(); if (yo && (yo.owner || yo.rol === 'ceo' || yo.rol === 'gerente')) return modulo !== 'ceo' || esSuperior(yo);   // el administrador principal y el gerente entran a todo
  return permisosActuales().indexOf(modulo) !== -1;
}

/* Guardia de acceso: si NO estamos en el login y NO hay sesión activa,
   redirige al login. Así el CRM siempre exige iniciar sesión. */
(function () {
  var enLogin = /index\.html$/.test(location.pathname) || /\/$/.test(location.pathname);
  var sesion = localStorage.getItem('crm_sesion') || sessionStorage.getItem('crm_sesion');
  if (!enLogin && !sesion) { (window.top || window).location.replace('index.html'); return; }

  /* Guardia por rol: si la página no está permitida para el rol, al dashboard. */
  if (!enLogin) {
    var pagina = location.pathname.split('/').pop().split('?')[0] || 'index.html';
    var modulo = moduloDePagina(pagina, location.search.slice(1));
    if (modulo && !puedeAcceder(modulo)) { (window.top || window).location.replace('inicio.html'); return; }
    if (modulo && !puedeEditar(modulo)) activarSoloLectura();
  }
})();

/* ════════ MODO SOLO LECTURA ════════
   Para quien tiene permiso de "Solo ver" en el módulo: puede mirar todo
   (cambiar de mes, año, vista o filtro) pero no crear, editar ni borrar. */
function activarSoloLectura() {
  // Controles que SÍ se pueden usar en solo lectura (navegar y filtrar)
  var LIBRES = ['vistaSelect','yearSelect','mesSelect','semSelect','filtroCanal','filtroProc','metaPick','searchInput','buscar','filtroCat','filtroEst','vistaSelect','novMes'];
  var ACCION = /editar|eliminar|abrir(Modal|Usuario|Rol|Enviar)|nuev|guardar|toggle|setEstado|setBono|setPremio|setMes|setObjetivo|cargarDemo|limpiar|conectar|exportar|enviar|facturar|imprimir|decidir|registrar/i;
  var css = document.createElement('style');
  css.textContent = [
    'body.solo-lectura .main .btn-primary, body.solo-lectura .main .btn-sec:not(.libre), body.solo-lectura .main .btn-mini,',
    'body.solo-lectura .main .btn-action, body.solo-lectura .main .meta-acciones, body.solo-lectura .main .meta-card.add,',
    'body.solo-lectura .main .btn-save, body.solo-lectura .main .btn-danger, body.solo-lectura .main .btn-invite,',
    'body.solo-lectura .main .btn-sm, body.solo-lectura .main .btn-conectar, body.solo-lectura .main .btn-exportar, body.solo-lectura .main .btn-nueva-factura, body.solo-lectura .main .btn-export { display: none !important; }',
    'body.solo-lectura .main input:not(.libre), body.solo-lectura .main select:not(.libre), body.solo-lectura .main textarea { pointer-events: none; opacity: 0.6; }',
    '.aviso-lectura { display: flex; align-items: center; gap: 10px; background: rgba(111,147,189,0.10); border: 1px solid rgba(111,147,189,0.35); color: #2f5a85; font-size: 13px; padding: 10px 14px; border-radius: 10px; margin-bottom: 18px; }'
  ].join('\n');
  document.head.appendChild(css);
  function aviso() { if (window.Animo && Animo.sonido) Animo.sonido.borrar(); avisoFlotante('👁 Solo puede ver este módulo. Pida al administrador permiso para modificarlo.'); }
  function preparar() {
    document.body.classList.add('solo-lectura');
    LIBRES.forEach(function (id) { var el = document.getElementById(id); if (el) el.classList.add('libre'); });
    // Oculta los botones de acción fijos de la página (Nueva factura, Nuevo trabajo…)
    document.querySelectorAll('.main button[onclick]').forEach(function (b) { if (ACCION.test(b.getAttribute('onclick'))) b.style.display = 'none'; });
    var main = document.querySelector('.main');
    if (main && !main.querySelector('.aviso-lectura')) {
      var d = document.createElement('div');
      d.className = 'aviso-lectura';
      d.innerHTML = '👁 <span><b>Modo solo lectura.</b> Puede ver la información, pero no modificarla.</span>';
      main.insertBefore(d, main.firstChild);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', preparar); else preparar();
  // Bloquea cualquier acción que modifique (clics en editar, casillas, filas editables…)
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.main')) return;
    var el = e.target.closest('[onclick], label');
    if (!el) return;
    var accion = el.tagName === 'LABEL' ? el.querySelector('input:not(.libre)') : ACCION.test(el.getAttribute('onclick') || '');
    if (accion) { e.preventDefault(); e.stopPropagation(); aviso(); }
  }, true);
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t.closest && t.closest('.main') && /INPUT|SELECT|TEXTAREA/.test(t.tagName) && !t.classList.contains('libre')) { t.blur(); aviso(); }
  });
}
function avisoFlotante(msg) {
  var t = document.getElementById('avisoFlotante');
  if (!t) {
    t = document.createElement('div'); t.id = 'avisoFlotante';
    t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#2b2a26;color:#fff;font-size:13px;padding:11px 18px;border-radius:10px;z-index:10000;box-shadow:0 8px 24px rgba(0,0,0,0.25);max-width:90vw;text-align:center;transition:opacity .3s;pointer-events:none';
    document.body.appendChild(t);
  }
  t.textContent = msg; t.style.opacity = '1';
  clearTimeout(t._t); t._t = setTimeout(function () { t.style.opacity = '0'; }, 2600);
}

/* Oculta del menú las secciones que el rol no puede ver. */
(function () {
  document.querySelectorAll('.nav-item[href]').forEach(function (a) {
    var m = moduloDeHref(a.getAttribute('href'));
    if (m && !puedeAcceder(m)) a.style.display = 'none';
  });
  // Oculta los títulos de sección que quedaron sin items visibles
  document.querySelectorAll('.nav-section').forEach(function (sec) {
    var el = sec.nextElementSibling, visibles = 0;
    while (el && !el.classList.contains('nav-section')) {
      if (el.classList.contains('nav-item') && el.style.display !== 'none') visibles++;
      el = el.nextElementSibling;
    }
    if (visibles === 0) sec.style.display = 'none';
  });
})();

(function () {

  /* ── ACORDEÓN DE SECCIONES ── */
  document.querySelectorAll('.nav-section').forEach(function (section) {
    var items = [];
    var el = section.nextElementSibling;
    while (el && !el.classList.contains('nav-section') && !el.classList.contains('nav-divider')) {
      if (el.classList.contains('nav-item')) items.push(el);
      el = el.nextElementSibling;
    }
    if (items.length === 0) return;

    var chevron = document.createElement('span');
    chevron.className = 'section-chevron';
    chevron.textContent = '▾';
    section.appendChild(chevron);

    var key = 'sec_' + section.textContent.trim().replace(/[^a-zA-Z0-9]/g, '_');
    var closed = localStorage.getItem(key) === 'closed';

    function applySection(c) {
      closed = c;
      section.classList.toggle('closed', c);
      items.forEach(function (i) { i.classList.toggle('section-hidden', c); });
      localStorage.setItem(key, c ? 'closed' : 'open');
    }
    applySection(closed);

    section.addEventListener('click', function () { applySection(!closed); });
  });


  /* ── HOVER EXPAND + BOTÓN PIN ── */
  var sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  var btn  = document.getElementById('sidebar-toggle');
  var main = document.querySelector('.main');

  var ultimoExp = true;
  function setMargin(expanded) {
    ultimoExp = expanded;
    if (!main) return;
    // En celular (o si la página oculta el menú) el menú no ocupa espacio: el contenido usa todo el ancho y queda centrado
    if (getComputedStyle(sidebar).display === 'none' || window.matchMedia('(max-width: 760px)').matches) { main.style.marginLeft = ''; return; }
    main.style.marginLeft = expanded ? '220px' : '68px';
  }
  window.addEventListener('resize', function () { setMargin(ultimoExp); });

  if (!btn) {
    // Páginas sin botón de anclar (menús cortos, p. ej. Facturación):
    // el menú se deja SIEMPRE abierto. Sin colapso ni expandir-con-hover,
    // para no confundir. No se toca la preferencia guardada del CRM.
    sidebar.classList.remove('collapsed');
    setMargin(true);
  } else {
    // Estado inicial: colapsado por defecto (recordando la preferencia)
    var pinned = localStorage.getItem('sidebarPinned') === 'true';

    var applyPin = function (p) {
      pinned = p;
      if (p) {
        sidebar.classList.remove('collapsed');
        setMargin(true);
        btn.title = 'Colapsar menú';
      } else {
        sidebar.classList.add('collapsed');
        setMargin(false);
        btn.title = 'Anclar menú abierto';
      }
      localStorage.setItem('sidebarPinned', p);
    };

    // Aplicar sin animación al cargar
    sidebar.style.transition = 'none';
    applyPin(pinned);
    requestAnimationFrame(function () { sidebar.style.transition = ''; });

    // Botón pin: alterna entre anclado y colapsado
    btn.addEventListener('click', function () { applyPin(!pinned); });

    // Hover: expandir el margen del main cuando el sidebar se agranda
    sidebar.addEventListener('mouseenter', function () {
      if (!pinned) setMargin(true);
    });
    sidebar.addEventListener('mouseleave', function () {
      if (!pinned) setMargin(false);
    });
  }


  /* ── MENÚ MÓVIL (OFF-CANVAS) ── */
  // En pantallas pequeñas el menú está fuera de pantalla; un botón
  // hamburguesa lo despliega encima del contenido, con una capa oscura detrás.

  // Botón hamburguesa
  var hamburger = document.createElement('button');
  hamburger.type = 'button';
  hamburger.className = 'mobile-menu-btn';
  hamburger.setAttribute('aria-label', 'Abrir menú');
  hamburger.innerHTML = '☰';
  // iOS Safari a veces ignora clicks en botones creados por JS si no tienen
  // un handler inline. onclick="void(0)" garantiza que el toque dispare el click.
  hamburger.setAttribute('onclick', 'void(0)');

  // Capa oscura (overlay)
  var overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';

  document.body.appendChild(hamburger);
  document.body.appendChild(overlay);

  function openMobileMenu() {
    sidebar.classList.add('mobile-open');
    overlay.classList.add('show');
    hamburger.classList.add('is-open');
    hamburger.innerHTML = '✕';
    hamburger.setAttribute('aria-label', 'Cerrar menú');
  }

  function closeMobileMenu() {
    sidebar.classList.remove('mobile-open');
    overlay.classList.remove('show');
    hamburger.classList.remove('is-open');
    hamburger.innerHTML = '☰';
    hamburger.setAttribute('aria-label', 'Abrir menú');
  }

  var ultimoCambioMenu = 0;
  function toggleMobileMenu(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    // Un mismo toque puede llegar dos veces (touchend y click): sin esto, el menú se cerraba y se volvía a abrir
    if (Date.now() - ultimoCambioMenu < 450) return;
    ultimoCambioMenu = Date.now();
    if (sidebar.classList.contains('mobile-open')) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  // Click normal (escritorio + iOS)
  hamburger.addEventListener('click', toggleMobileMenu);
  overlay.addEventListener('click', closeMobileMenu);

  // Refuerzo solo en el botón hamburguesa y la capa oscura: en iOS Safari
  // el touchend dispara el toggle antes que el click sintético. Anotamos
  // los listeners en los elementos concretos (no en document) para no
  // interferir con los toques sobre los enlaces del menú.
  hamburger.addEventListener('touchend', function (e) {
    e.preventDefault();
    toggleMobileMenu();
  }, { passive: false });

  overlay.addEventListener('touchend', function (e) {
    e.preventDefault();
    closeMobileMenu();
  }, { passive: false });

  // Al tocar un enlace del menú en móvil: navegar de forma fiable en iOS.
  // En iPhone el click sintético sobre un <a> dentro de un sidebar con
  // transform/animación no siempre se dispara, así que respondemos al
  // touchend (que sí llega) y forzamos la navegación con window.location.
  //
  // IMPORTANTE: distinguimos "tap" de "scroll" midiendo cuánto se movió
  // el dedo. Si el usuario desliza para hacer scroll en el menú, al
  // levantar el dedo NO debe navegar — antes ese era el bug que abría
  // cualquier item cuando se intentaba desplazar el menú.
  var TAP_MAX_MOVE = 10; // px de tolerancia

  sidebar.querySelectorAll('.nav-item').forEach(function (item) {
    var startX = 0, startY = 0, moved = false, yaNavegando = false;

    item.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches[0]) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      moved = false;
    }, { passive: true });

    item.addEventListener('touchmove', function (e) {
      if (!e.touches || !e.touches[0]) return;
      var dx = Math.abs(e.touches[0].clientX - startX);
      var dy = Math.abs(e.touches[0].clientY - startY);
      if (dx > TAP_MAX_MOVE || dy > TAP_MAX_MOVE) moved = true;
    }, { passive: true });

    function navegar(e) {
      if (yaNavegando) return;
      if (!sidebar.classList.contains('mobile-open')) return;
      var href = item.getAttribute('href');
      if (!href || href === '#' || href.charAt(0) === '#') {
        closeMobileMenu();
        return;
      }
      yaNavegando = true;
      if (e && e.preventDefault) e.preventDefault();
      // Salir del módulo (menú principal) se hace en la ventana principal, fuera del marco
      (/^(index|inicio)\.html/.test(href) ? (window.top || window) : window).location.href = href;
    }

    item.addEventListener('touchend', function (e) {
      if (moved) return;          // fue un scroll, no un tap → ignorar
      navegar(e);
    }, { passive: false });

    item.addEventListener('click', navegar);
  });

  // Botón "Cerrar sesión": en iOS Safari el onclick inline a veces no
  // dispara dentro del menú con animación. Le añadimos un touchend que
  // hace exactamente lo mismo, distinguiendo tap de scroll.
  var logoutBtn = sidebar.querySelector('.logout-btn');
  if (logoutBtn) {
    var logoutStartX = 0, logoutStartY = 0, logoutMoved = false;

    logoutBtn.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches[0]) return;
      logoutStartX = e.touches[0].clientX;
      logoutStartY = e.touches[0].clientY;
      logoutMoved = false;
    }, { passive: true });

    logoutBtn.addEventListener('touchmove', function (e) {
      if (!e.touches || !e.touches[0]) return;
      var dx = Math.abs(e.touches[0].clientX - logoutStartX);
      var dy = Math.abs(e.touches[0].clientY - logoutStartY);
      if (dx > 10 || dy > 10) logoutMoved = true;
    }, { passive: true });

    logoutBtn.addEventListener('touchend', function (e) {
      if (logoutMoved) return;
      e.preventDefault();
      window.cerrarSesion();
    }, { passive: false });
  }

  // Si se agranda la ventana a escritorio, cerrar el menú móvil
  window.addEventListener('resize', function () {
    if (window.innerWidth > 760) closeMobileMenu();
  });

})();

/* ════════ ANTI-CACHÉ: registrar el service worker ════════
   Hace que el CRM siempre cargue la última versión cuando hay internet.
   (Solo funciona en https / el sitio público; en archivos locales se ignora.) */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}


/* ════════ ALARMAS DEL CALENDARIO TRIBUTARIO ════════
   Para quien puede ver Contabilidad (el dueño y el equipo contable). Cada empresa tiene sus
   días de aviso (Contabilidad → Impuestos → Alarmas). Se avisa una vez por cada etapa
   (p. ej. 15, 7, 3, 1 días antes y el mismo día) y cada día si la obligación está vencida.
   Lo ya avisado se recuerda solo en este aparato ('nube_alarmas_vistas', no se sube). */
(function () {
  if (typeof puedeAcceder !== 'function' || !puedeAcceder('con')) return;
  // Solo aparece donde corresponde: Contabilidad, el Menú principal y los paneles del CEO y del Gerente general
  // (no en Metas, Marketing, etc.). Fuera de esas páginas no se marca como visto, para que salga al entrar a una de ellas.
  var pag = (location.pathname.split('/').pop() || 'inicio.html').toLowerCase();
  if (['contabilidad.html', 'inicio.html', 'ceo.html', 'gerencia.html', ''].indexOf(pag) === -1) return;
  var EMP = { ips: 'Clínica Fernández', lab: 'Laboratorio Fernández' }, DEF = [15, 7, 3, 1, 0];
  function leerJ(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function revisar() {
    var L = leerJ('con_impuestos', []) || [], A = leerJ('con_alarmas', {}) || {}, vistas = leerJ('nube_alarmas_vistas', {}) || {};
    var hoy = iso(new Date()), h0 = new Date(hoy + 'T00:00:00'), nuevas = [];
    L.forEach(function (o) {
      if (!o || !o.fecha || o.estado === 'pagada') return;
      var dias = (A[o.empresa] && Array.isArray(A[o.empresa].dias) ? A[o.empresa].dias : DEF).slice().sort(function (a, b) { return a - b; });
      var d = Math.round((new Date(o.fecha + 'T00:00:00') - h0) / 86400000), clave = null;
      if (d < 0) { if (o.estado === 'pendiente') clave = o.id + '|vencida|' + hoy; }
      else for (var i = 0; i < dias.length; i++) if (d <= dias[i]) { clave = o.id + '|' + dias[i] + '|' + o.fecha; break; }
      if (clave && !vistas[clave]) { nuevas.push({ o: o, d: d }); vistas[clave] = hoy; }
    });
    // Estados financieros trimestrales que el contador debe entregar
    var EF = leerJ('con_eeff', {}) || {}, LIM = [['-04-30', 0], ['-07-31', 0], ['-10-31', 0], ['-03-31', 1]], y0 = new Date().getFullYear();
    ['ips', 'lab'].forEach(function (e) {
      [y0 - 1, y0].forEach(function (y) {
        [1, 2, 3, 4].forEach(function (q) {
          var r = EF[e + ':' + y + ':' + q] || {}, tipos = (r.archivos || []).map(function (a) { return a.tipo; });
          if (r.revisado || (tipos.indexOf('resultados') !== -1 && tipos.indexOf('balance') !== -1)) return;
          var lim = (y + LIM[q - 1][1]) + LIM[q - 1][0], d = Math.round((new Date(lim + 'T00:00:00') - h0) / 86400000), clave = null;
          if (d < 0 && d >= -90) clave = 'eeff|' + e + y + q + '|' + hoy;            // atrasado: cada día (hasta 3 meses)
          else if (d >= 0 && d <= 7) clave = 'eeff|' + e + y + q + '|' + (d <= 1 ? 1 : 7);
          if (clave && !vistas[clave]) { nuevas.push({ o: { empresa: e, impuesto: 'Estados financieros', periodo: 'Trimestre ' + q + ' de ' + y + ' (entrega del contador)' }, d: d, ef: true }); vistas[clave] = hoy; }
        });
      });
    });
    if (!nuevas.length) return;
    // Limpia lo avisado hace más de 60 días
    var lim = iso(new Date(Date.now() - 60 * 86400000));
    Object.keys(vistas).forEach(function (k) { if (vistas[k] < lim) delete vistas[k]; });
    localStorage.setItem('nube_alarmas_vistas', JSON.stringify(vistas));
    nuevas.sort(function (a, b) { return a.d - b.d; });
    var txt = function (x) { if (x.ef) return x.d < 0 ? 'atrasado ' + (-x.d) + ' día' + (x.d === -1 ? '' : 's') : x.d === 0 ? 'se entrega HOY' : 'se entrega en ' + x.d + ' día' + (x.d === 1 ? '' : 's'); return x.d < 0 ? 'vencida hace ' + (-x.d) + ' día' + (x.d === -1 ? '' : 's') : x.d === 0 ? 'vence HOY' : 'vence en ' + x.d + ' día' + (x.d === 1 ? '' : 's'); };
    mostrar(nuevas, txt);
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        var cuerpo = nuevas.slice(0, 4).map(function (x) { return (EMP[x.o.empresa] || '') + ': ' + x.o.impuesto + ' (' + (x.o.periodo || '') + ') ' + txt(x); }).join('\n');
        new Notification('🔔 Contabilidad: fechas límite', { body: cuerpo + (nuevas.length > 4 ? '\n… y ' + (nuevas.length - 4) + ' más' : ''), tag: 'alarma-tributaria' });
      }
    } catch (e) {}
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mostrar(nuevas, txt) {
    var viejo = document.getElementById('alarmaTrib'); if (viejo) viejo.remove();
    var rojo = nuevas.some(function (x) { return x.d < 0; });
    var c = document.createElement('div'); c.id = 'alarmaTrib';
    var movil = window.matchMedia('(max-width: 760px)').matches;
    c.style.cssText = 'position:fixed;' + (movil ? 'top:auto;bottom:86px;max-height:55vh;overflow-y:auto;' : 'top:18px;') + 'right:18px;z-index:9500;width:340px;max-width:calc(100vw - 36px);background:#fffdf8;border:1px solid ' + (rojo ? 'rgba(192,57,43,0.4)' : 'rgba(212,168,90,0.5)') + ';border-left:5px solid ' + (rojo ? '#c0392b' : '#d4a85a') + ';border-radius:12px;box-shadow:0 14px 38px rgba(0,0,0,0.18);padding:14px 16px;font-family:Inter,sans-serif;color:#2b2a26';
    var emps = {}; nuevas.forEach(function (x) { emps[x.o.empresa] = 1; });
    var soloEF = nuevas.every(function (x) { return x.ef; });
    var destino = 'contabilidad.html?' + (Object.keys(emps).length === 1 ? 'emp=' + Object.keys(emps)[0] + '&' : '') + 'tab=' + (soloEF ? 'estados' : 'impuestos');
    c.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:14px">🔔 Contabilidad: fechas límite</b>' +
      '<button type="button" class="libre" aria-label="Cerrar" style="border:none;background:none;font-size:16px;cursor:pointer;color:#8a867c">✕</button></div>' +
      nuevas.slice(0, 5).map(function (x) {
        return '<div style="font-size:12.5px;line-height:1.45;padding:6px 0;border-top:1px solid rgba(0,0,0,0.06)"><b>' + esc(x.o.impuesto) + '</b> · ' + esc(x.o.periodo || '') +
          '<div style="font-size:11.5px;color:#8a867c">' + esc(EMP[x.o.empresa] || '') + ' · <span style="font-weight:700;color:' + (x.d < 0 ? '#c0392b' : '#a8741c') + '">' + txt(x) + '</span></div></div>';
      }).join('') + (nuevas.length > 5 ? '<div style="font-size:11.5px;color:#8a867c;padding-top:4px">… y ' + (nuevas.length - 5) + ' más</div>' : '') +
      '<a href="' + destino + '" style="display:block;text-align:center;margin-top:10px;font-size:12.5px;font-weight:600;color:#fff;background:#b49a62;padding:9px;border-radius:8px;text-decoration:none">Ver calendario</a>';
    c.querySelector('button').onclick = function () { c.remove(); };
    document.body.appendChild(c);
    try { if (window.Animo && Animo.clic) Animo.clic(); } catch (e) {}
  }
  // Espera a que la nube traiga lo último; luego revisa cada hora mientras la página esté abierta
  setTimeout(revisar, 5000); setInterval(revisar, 3600000);
})();

/* ════════ PERMISOS E INCAPACIDADES: para TODOS los usuarios ════════
   Cada persona, sin importar su rol, ve en su menú "Permisos e incapacidades" para pedir
   permisos o subir incapacidades (solicitudes.html). Gestión Humana las revisa allí. */
(function () {
  function poner() {
    var nav = document.querySelector('.sidebar .nav');
    if (!nav || nav.querySelector('[data-solicitudes]')) return;
    var q = location.search, esp = /(^|[?&])esp=lab/.test(q) || /laboratorio|inventario-lab|equipos-lab/.test(location.pathname) ? 'lab' : 'ips';
    var d = document.createElement('div'); d.className = 'nav-divider';
    var a = document.createElement('a');
    a.href = 'solicitudes.html?esp=' + esp; a.className = 'nav-item'; a.setAttribute('data-solicitudes', '1');
    a.innerHTML = '<span class="nav-icon">🙋</span> Permisos e incapacidades';
    nav.appendChild(d); nav.appendChild(a);
    // Mis directrices: las que el CEO, el gerente general o el Dr. Leo le dieron a esta persona (con temporizador)
    var dz = document.createElement('a');
    dz.href = 'directrices.html?esp=' + esp; dz.className = 'nav-item'; dz.setAttribute('data-directrices', '1');
    dz.innerHTML = '<span class="nav-icon" data-dz-campana style="color:#b49a62"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" style="vertical-align:-3px"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6v-5a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z"/></svg></span> Directrices y observaciones <span data-dz-insignia style="display:none;margin-left:auto;color:#fff;border-radius:10px;padding:1px 7px;font-size:11px;font-weight:700"></span>';
    nav.appendChild(dz);
    // Mi perfil y clave: renglón del menú lateral (foto y clave de cada usuario)
    var mp = document.createElement('a');
    mp.href = '#'; mp.className = 'nav-item'; mp.setAttribute('data-miperfil', '1');
    mp.innerHTML = '<span class="nav-icon">👤</span> Mi perfil y clave';
    mp.onclick = function (e) { e.preventDefault(); if (window.Perfil) Perfil.abrir(); };
    nav.appendChild(mp);
    var yoH = usuarioActual(); if (yoH && yoH.rol === 'higienista') {   // higienistas: solo Aseo de unidades y cubículos
      var uh = document.createElement('a'); uh.href = 'unidades.html'; uh.className = 'nav-item'; uh.setAttribute('data-unidades', '1');
      uh.innerHTML = '<span class="nav-icon">🦷</span> Aseo de unidades y cubículos'; nav.appendChild(uh);
      var rh = document.createElement('a'); rh.href = 'reglamento.html?esp=' + esp; rh.className = 'nav-item'; rh.setAttribute('data-reglamento', '1');
      rh.innerHTML = '<span class="nav-icon">📘</span> Reglamento interno'; nav.appendChild(rh); return;   // el reglamento lo ve todo el equipo
    }
    // Profesionales y especialistas: cuentas de cobro con la planilla de aportes (todos), directorio y honorarios (dirección)
    var pf = document.createElement('a');
    pf.href = 'profesionales.html?esp=' + esp; pf.className = 'nav-item'; pf.setAttribute('data-profesionales', '1');
    pf.innerHTML = '<span class="nav-icon">👩‍⚕️</span> Profesionales y cuentas de cobro';
    nav.appendChild(pf);
    var pedir = function () { if (window.Directrices && Directrices.insignia) Directrices.insignia(); };
    if (window.Directrices) pedir();
    else { var sc = document.createElement('script'); sc.src = 'directrices.js?v=6'; sc.onload = pedir; document.head.appendChild(sc); }
    // Reglamento interno: lo ve todo el equipo (solo lectura; lo publica Gestión Humana)
    var r = document.createElement('a');
    r.href = 'reglamento.html?esp=' + esp; r.className = 'nav-item'; r.setAttribute('data-reglamento', '1');
    r.innerHTML = '<span class="nav-icon">📘</span> Reglamento interno';
    nav.appendChild(r);
    // En Marketing, Facturación y Contabilidad no van los módulos de aseo (pedido del Dr. Leo, 10 dic 2026)
    var sinAseo = /marketing\.html|facturacion(-lab)?\.html|reportes-facturacion\.html|contabilidad|estados-financieros|retenciones/.test(location.pathname) || (/ajustes\.html/.test(location.pathname) && /(^|[?&])esp=(mkt|fac|con)/.test(q));
    if (sinAseo) { poner2(); return; }
    // Aseo y servicios generales: horario de aseo y reporte diario (lo ve todo el equipo de la empresa)
    var ase = document.createElement('a');
    ase.href = 'aseo.html' + (esp === 'lab' ? '?esp=lab' : ''); ase.className = 'nav-item'; ase.setAttribute('data-aseo', '1');
    ase.innerHTML = '<span class="nav-icon">🧹</span> Aseo y servicios generales';
    nav.appendChild(ase);
    // Aseo de unidades odontológicas y cubículos (solo clínica): auxiliares, higienistas y personal clínico
    if (esp === 'ips') {   // solo la clínica (en el laboratorio no se necesita, 10 dic 2026)
      var uni = document.createElement('a');
      uni.href = 'unidades.html'; uni.className = 'nav-item'; uni.setAttribute('data-unidades', '1');
      uni.innerHTML = '<span class="nav-icon">🦷</span> Aseo de unidades y cubículos';
      nav.appendChild(uni);
    }
    poner2();
    function poner2() {
    // Estándares de la clínica: los consulta todo el equipo de la clínica (solo lectura; los cambia Gerencia clínica)
    if (esp === 'ips' && !/estandares\.html/.test(location.pathname)) {
      var s2 = document.createElement('a');
      s2.href = 'estandares.html'; s2.className = 'nav-item'; s2.setAttribute('data-estandares', '1');
      s2.innerHTML = '<span class="nav-icon">📑</span> Estándares de la clínica';
      nav.appendChild(s2);
    }
    }
  }
  if (document.readyState === 'complete') setTimeout(poner, 300); else window.addEventListener('load', function () { setTimeout(poner, 300); });
  // Algunas páginas vuelven a armar el menú: revisar un par de veces más
  setTimeout(poner, 1500); setTimeout(poner, 4000);
})();


/* ════════ OBSERVACIONES DE GERENCIA dentro de cada módulo ════════
   'ger_observaciones' (las crea el Panel de gerencia). Aquí el equipo del módulo las ve,
   responde qué hizo y las marca en proceso o resueltas. */
(function () {
  var pag = location.pathname.split('/').pop() || '';
  if (pag === 'gerencia.html' || pag === 'inicio.html' || pag === 'index.html' || pag === '') return;
  var MOD_PAG = { 'metas.html': 'ips', 'taller-metas.html': 'ips', 'auditoria-clinica.html': 'ips', 'laboratorio.html': 'lab', 'inventario-lab.html': 'lab', 'equipos-lab.html': 'lab',
    'facturacion.html': 'fac', 'facturacion-lab.html': 'fac', 'reportes-facturacion.html': 'fac', 'contabilidad.html': 'con', 'marketing.html': 'mkt', 'gestion-humana.html': 'gh' };
  var mod = MOD_PAG[pag]; if (!mod) return;
  if (mod === 'ips' && /(^|[?&])esp=lab/.test(location.search) && /metas/.test(pag)) mod = 'lab';
  function leerObs() { try { var l = JSON.parse(localStorage.getItem('ger_observaciones') || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function abiertas() { return leerObs().filter(function (o) { return o && o.modulo === mod && o.estado !== 'resuelta'; }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fecha(f) { return f ? new Date(f + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : '—'; }
  function pintar() {
    var l = abiertas(), b = document.getElementById('gerAviso');
    if (!l.length) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('div'); b.id = 'gerAviso';
      b.style.cssText = 'background:#fff6e0;border:1px solid #ecd59a;color:#7a5a14;border-radius:12px;padding:10px 14px;font:13px Inter,sans-serif;margin:0 0 14px;cursor:pointer;display:flex;gap:8px;align-items:center';
      b.onclick = abrir;
      var main = document.querySelector('.main') || document.body; main.insertBefore(b, main.firstChild);
    }
    var hoy = new Date().toISOString().slice(0, 10), venc = l.filter(function (o) { return o.limite && o.limite < hoy; }).length;
    b.innerHTML = '📌 <span><b>Gerencia dejó ' + l.length + ' observación' + (l.length > 1 ? 'es' : '') + '</b> para este módulo' + (venc ? ' · <b style="color:#a5372b">' + venc + ' vencida' + (venc > 1 ? 's' : '') + '</b>' : '') + '. Toque para verlas y responder.</span>';
  }
  function abrir() {
    var ov = document.getElementById('gerOv');
    if (!ov) { ov = document.createElement('div'); ov.id = 'gerOv'; ov.style.cssText = 'position:fixed;inset:0;background:rgba(40,34,20,.35);z-index:4000;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:30px 14px'; ov.onclick = function (e) { if (e.target === ov) ov.remove(); }; document.body.appendChild(ov); }
    var l = abiertas();
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:640px;width:100%;padding:22px 24px;font-family:Inter,sans-serif;color:#2b2a26;position:relative">' +
      '<button onclick="document.getElementById(\'gerOv\').remove()" style="position:absolute;top:12px;right:14px;border:0;background:none;font-size:18px;cursor:pointer;color:#8a867c">✕</button>' +
      '<div style="font-family:Playfair Display,serif;font-size:20px;margin-bottom:12px">📌 Observaciones de <span style="color:#b49a62">gerencia</span></div>' +
      (l.length ? l.map(function (o) {
        return '<div style="border:1px solid rgba(180,154,98,.25);border-radius:12px;padding:12px 14px;margin-bottom:10px">' +
          '<div style="font-weight:700">' + (o.prioridad === 'alta' ? '🔴 ' : o.prioridad === 'media' ? '🟡 ' : '') + esc(o.titulo) + '</div>' +
          (o.detalle ? '<div style="font-size:13px;color:#6b675e;margin-top:4px;white-space:pre-wrap">' + esc(o.detalle) + '</div>' : '') +
          '<div style="font-size:11.5px;color:#8a867c;margin-top:6px">De ' + esc(o.por || 'Gerencia') + (o.responsable ? ' · responsable: ' + esc(o.responsable) : '') + ' · límite ' + fecha(o.limite) + ' · ' + (o.estado === 'proceso' ? 'en proceso' : 'abierta') + '</div>' +
          '<textarea data-resp="' + o.id + '" placeholder="Qué se hizo para corregirlo" style="width:100%;margin-top:8px;border:1px solid rgba(180,154,98,.35);border-radius:9px;padding:8px 10px;font:13px Inter,sans-serif;min-height:56px">' + esc(o.respuesta || '') + '</textarea>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button onclick="gerResponder(\'' + o.id + '\',\'proceso\')" style="border:1px solid rgba(180,154,98,.4);background:#fff;color:#8a7444;border-radius:8px;padding:6px 12px;font-weight:700;cursor:pointer">En proceso</button>' +
          '<button onclick="gerResponder(\'' + o.id + '\',\'resuelta\')" style="border:0;background:linear-gradient(135deg,#d9b96f,#b49a62);color:#fff;border-radius:8px;padding:6px 12px;font-weight:700;cursor:pointer">✓ Resuelta</button></div></div>';
      }).join('') : '<div style="color:#8a867c">No hay observaciones abiertas.</div>') + '</div>';
  }
  window.gerResponder = function (id, estado) {
    var L = leerObs(), o = L.filter(function (x) { return x.id === id; })[0]; if (!o) return;
    var t = document.querySelector('[data-resp="' + id + '"]'), resp = t ? t.value.trim() : '';
    if (estado === 'resuelta' && !resp) { alert('Escriba qué se hizo para corregirlo.'); if (t) t.focus(); return; }
    var u = usuarioActual(), ahora = new Date().toISOString();
    o.estado = estado; o.respuesta = resp; o.actualizado = ahora;
    (o.historial = o.historial || []).push({ fecha: ahora, por: (u && u.nombre) || 'Equipo', estado: estado, respuesta: resp });
    localStorage.setItem('ger_observaciones', JSON.stringify(L));
    if (window.Nube && Nube.subirYa) Nube.subirYa();
    abrir(); pintar();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(pintar, 400); }); else setTimeout(pintar, 400);
  window.addEventListener('storage', function (e) { if (e.key === 'ger_observaciones') pintar(); });
})();

/* ════════ AJUSTES SIEMPRE DE ÚLTIMO EN EL MENÚ ════════
   En todos los módulos el enlace "Ajustes" va al final de la lista del menú lateral
   (después de Permisos, Directrices, Profesionales, Reglamento, Estándares…). */
(function () {
  function alFinal() {
    var nav = document.querySelector('.sidebar .nav'); if (!nav || nav.hasAttribute('data-menu-completo')) return;   // el menú del CEO ya trae su orden
    var aj = nav.querySelector('a.nav-item[href^="ajustes"]'); if (!aj) return;
    var ult = nav.lastElementChild;
    if (ult === aj) return;
    // Quita el separador que queda sobrando donde estaba Ajustes
    var antes = aj.previousElementSibling, despues = aj.nextElementSibling;
    if (antes && antes.classList.contains('nav-divider') && (!despues || despues.classList.contains('nav-divider'))) antes.remove();
    var sep = nav.querySelector('[data-aj-sep]');
    if (!sep) { sep = document.createElement('div'); sep.className = 'nav-divider'; sep.setAttribute('data-aj-sep', '1'); }
    nav.appendChild(sep); nav.appendChild(aj);
  }
  function revisar() { try { alFinal(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', revisar); else revisar();
  [300, 900, 2000, 4000].forEach(function (t) { setTimeout(revisar, t); });
})();

/* Mi perfil (foto y clave de cada usuario): perfil.js, en todas las pantallas con menú */
(function () {
  if (window.Perfil || document.getElementById('perfilJs')) return;
  var s = document.createElement('script'); s.id = 'perfilJs'; s.src = 'perfil.js?v=5'; s.async = true;
  s.onload = function () { if (typeof window.renderUsuarios === 'function') try { window.renderUsuarios(); } catch (e) {} };
  (document.head || document.documentElement).appendChild(s);
})();

/* ════════ «Volver» regresa al módulo que abrió la página ════════
   Cada pantalla de módulo se recuerda; Permisos, Directrices, Reglamento, Estándares y Profesionales
   vuelven a ella (no al Menú principal). */
(function () {
  var pag = location.pathname.split('/').pop() || '';
  if (pag === 'inicio.html') { try { sessionStorage.removeItem('ultimo_modulo'); } catch (e) {} return; }   // desde el Menú principal, «Volver» regresa a él
  if (/^(index|inicio|modulo|solicitudes|directrices|reglamento|estandares|profesionales)\.html$/.test(pag) || !pag) return;
  try { sessionStorage.setItem('ultimo_modulo', pag + location.search); } catch (e) {}
})();
