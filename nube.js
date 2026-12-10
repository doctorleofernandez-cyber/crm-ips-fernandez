/* ════════ NUBE (Supabase) ════════
   Guarda los datos del sistema en un solo lugar compartido (Supabase),
   para que todos los aparatos vean lo mismo y nada se pierda.

   Cómo funciona, sin cambiar las páginas:
   - Al abrir cualquier página, trae de la nube los datos más recientes
     y los deja listos antes de que la página los lea.
   - Cada vez que una página guarda algo, se copia a la nube.
   - Sin internet, la página sigue funcionando con lo último guardado
     y los cambios se suben cuando vuelva la conexión.
   - Debe cargarse PRIMERO en cada página (antes de los demás scripts). */
/* ════════ DIRECCIÓN LIMPIA ════════
   En la barra del navegador se ve empresasfernandez.co/inicio (sin «.html»). Por dentro las páginas
   siguen siendo inicio.html, metas.html…: si alguien entra o recarga con la dirección limpia, se abre
   la página real y luego se vuelve a mostrar limpia. Solo toca la ventana principal (no el marco). */
(function () {
  if (window.top !== window || window.direccionLimpia) return;
  var seg = location.pathname.split('/').pop();
  if (seg && seg.indexOf('.') === -1) { location.replace(seg + '.html' + location.search + location.hash); return; }
  // Nombres claros por módulo y empresa: [nombre, página real, parámetro que la distingue, parámetros que se ocultan].
  // Cada nombre tiene su archivo (p. ej. gerencia-clinica.html) que abre la página real al entrar o recargar.
  var ALIAS = [["gerencia-clinica", "auditoria-clinica", "m=ger", []], ["metas-laboratorio", "metas", "esp=lab", []], ["metas-clinica", "metas", "", ["esp=ips"]], ["recopilacion-laboratorio", "taller-metas", "esp=lab", []], ["recopilacion-clinica", "taller-metas", "", ["esp=ips"]], ["facturacion-laboratorio", "facturacion", "esp=lab", []], ["facturacion-clinica", "facturacion", "", ["esp=ips"]], ["contabilidad-laboratorio", "contabilidad", "emp=lab", []], ["contabilidad-clinica", "contabilidad", "emp=ips", []], ["marketing-laboratorio", "marketing", "esp=lab", []], ["marketing-clinica", "marketing", "", ["esp=ips"]], ["gestion-humana-laboratorio", "gestion-humana", "esp=lab", []], ["gestion-humana-clinica", "gestion-humana", "", ["esp=ips"]], ["permisos-incapacidades-laboratorio", "solicitudes", "esp=lab", []], ["permisos-incapacidades-clinica", "solicitudes", "", ["esp=ips"]], ["profesionales-laboratorio", "profesionales", "esp=lab", []], ["profesionales-clinica", "profesionales", "", ["esp=ips"]], ["reglamento-laboratorio", "reglamento", "esp=lab", []], ["reglamento-clinica", "reglamento", "", ["esp=ips"]], ["directrices-observaciones", "directrices", "", ["esp=ips", "esp=lab"]], ["inventario-laboratorio", "inventario-lab", "", []], ["equipos-laboratorio", "equipos-lab", "", []], ["estandares-clinica", "estandares", "", []], ["aseo-laboratorio", "aseo", "esp=lab", []], ["aseo-clinica", "aseo", "", ["esp=ips"]], ["gerente-general", "gerencia", "", []], ["ajustes-laboratorio", "ajustes", "esp=lab", []], ["ajustes-facturacion", "ajustes", "esp=fac", []], ["ajustes-contabilidad", "ajustes", "esp=con", []], ["ajustes-marketing", "ajustes", "esp=mkt", []], ["ajustes-gestion-humana", "ajustes", "esp=gh", []], ["ajustes-clinica", "ajustes", "", ["esp=ips"]]];
  window.direccionLimpia = function (ruta) {
    var m = String(ruta || '').match(/^([\w\-]+)\.html([^#]*)(#.*)?$/); if (!m) return null;
    var pag = m[1], q = (m[2] || '').replace(/^\?/, ''), h = m[3] || '';
    if (pag === 'index') return './' + (q ? '?' + q : '') + h;
    var params = q ? q.split('&') : [];
    for (var i = 0; i < ALIAS.length; i++) {
      var A = ALIAS[i]; if (A[1] !== pag) continue;
      if (A[2] && params.indexOf(A[2]) === -1) continue;
      if (!A[2] && params.some(function (x) { return /^(esp|emp|m)=/.test(x) && A[3].indexOf(x) === -1; })) continue;   // es otra empresa o vista
      var resto = params.filter(function (x) { return x !== A[2] && A[3].indexOf(x) === -1; });
      return A[0] + (resto.length ? '?' + resto.join('&') : '') + h;
    }
    return pag + (q ? '?' + q : '') + h;
  };
  window.addEventListener('load', function () {
    setTimeout(function () {
      var pag = location.pathname.split('/').pop() || 'index.html';
      if (pag === 'modulo.html') return;            // el marco de módulos la limpia al abrir cada página
      var c = window.direccionLimpia(pag + location.search + location.hash);
      if (c) try { history.replaceState(history.state, '', c); } catch (e) {}
    }, 0);
  });
})();

(function () {
  if (window.Nube) return;

  var URL_SB = 'https://wqgzgauhwlneozeoiflt.supabase.co';
  var CLAVE_PUBLICA = 'sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu';
  var TABLA = URL_SB + '/rest/v1/datos';

  var LS = window.localStorage, SS = window.sessionStorage;
  var setOrig = Storage.prototype.setItem, removeOrig = Storage.prototype.removeItem, getOrig = Storage.prototype.getItem;
  var pagina = (location.pathname.split('/').pop() || 'index.html');
  var enLogin = /^(index\.html)?$/.test(pagina);

  /* Datos propios de cada aparato: no se comparten */
  var LOCALES = /^(crm_sesion|crm_usuario|crm_rol|sb_sesion|nube_.*|tema_ips|letra_ips|sonido_sistema|sidebarPinned|sec_.*|fondo_inicio|fontsize_ips|densidad_ips|amb_modulo|metas_sonido|gh_abierto|ambiente|ambiente_pos:.*)$/;
  function compartida(k) { return typeof k === 'string' && !LOCALES.test(k); }

  function leerJSON(store, k, def) { try { var v = JSON.parse(getOrig.call(store, k)); return v == null ? def : v; } catch (e) { return def; } }
  function escribirJSON(store, k, v) { try { setOrig.call(store, k, JSON.stringify(v)); } catch (e) {} }

  /* ── Sesión (quién entró) ── */
  function sesion() { return leerJSON(LS, 'sb_sesion', null) || leerJSON(SS, 'sb_sesion', null); }
  function guardarSesion(s, mantener) {
    if (mantener === undefined) mantener = !!getOrig.call(LS, 'sb_sesion');
    removeOrig.call(LS, 'sb_sesion'); removeOrig.call(SS, 'sb_sesion');
    escribirJSON(mantener ? LS : SS, 'sb_sesion', s);
  }
  function deRespuesta(r) {
    return { access_token: r.access_token, refresh_token: r.refresh_token,
             expires_at: r.expires_at || (Math.floor(Date.now() / 1000) + (r.expires_in || 3600)),
             email: (r.user && r.user.email || '').toLowerCase() };
  }

  /* Petición a Supabase. sync=true espera la respuesta (solo al abrir la página). */
  function pedir(metodo, url, cuerpo, extra, sync, alTerminar) {
    var x = new XMLHttpRequest();
    x.open(metodo, url, !sync);
    x.setRequestHeader('apikey', CLAVE_PUBLICA);
    var s = sesion();
    x.setRequestHeader('Authorization', 'Bearer ' + (s && s.access_token && !(extra && extra.sinSesion) ? s.access_token : CLAVE_PUBLICA));
    x.setRequestHeader('Content-Type', 'application/json');
    if (extra && extra.prefer) x.setRequestHeader('Prefer', extra.prefer);
    if (!sync) x.timeout = 15000;
    var fin = function () {
      var datos = null; try { datos = JSON.parse(x.responseText); } catch (e) {}
      var r = { ok: x.status >= 200 && x.status < 300, status: x.status, datos: datos };
      if (alTerminar) alTerminar(r);
      return r;
    };
    if (!sync) { x.onload = fin; x.onerror = x.ontimeout = function () { alTerminar && alTerminar({ ok: false, status: 0, datos: null }); }; }
    try { x.send(cuerpo == null ? null : JSON.stringify(cuerpo)); } catch (e) { return { ok: false, status: 0, datos: null }; }
    return sync ? fin() : null;
  }

  function renovar(sync, cb) {
    var s = sesion(); if (!s || !s.refresh_token) { cb && cb(false); return false; }
    var r = pedir('POST', URL_SB + '/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }, { sinSesion: true }, sync, function (r) {
      if (r.ok && r.datos && r.datos.access_token) { guardarSesion(deRespuesta(r.datos)); cb && cb(true); }
      else cb && cb(r.status === 0 ? null : false);   // null = sin internet
    });
    return sync ? (r && r.ok) : undefined;
  }

  /* ── Subir cambios (en grupo, un momento después de guardar) ── */
  var pendientes = leerJSON(LS, 'nube_pendientes', {});   // clave → true (subir) | false (borrar)
  var temporizador = null, subiendo = false;
  function marcar(k, subir) {
    pendientes[k] = subir; escribirJSON(LS, 'nube_pendientes', pendientes);
    clearTimeout(temporizador); temporizador = setTimeout(subir_, 400);
  }
  function subir_(alFinal) {
    if (subiendo || !sesion()) return;
    var claves = Object.keys(pendientes); if (!claves.length) return;
    subiendo = true;
    var lote = pendientes; pendientes = {}; escribirJSON(LS, 'nube_pendientes', {});
    var email = (sesion() || {}).email || '';
    var filas = [], borrar = [];
    claves.forEach(function (k) {
      if (lote[k]) { var v = getOrig.call(LS, k); if (v == null) borrar.push(k); else filas.push({ clave: k, valor: v, actualizado: new Date().toISOString(), actualizado_por: email }); }
      else borrar.push(k);
    });
    var faltan = (filas.length ? 1 : 0) + borrar.length, fallo = false;
    var terminado = function (r) {
      if (!r.ok) fallo = r.status;
      if (--faltan > 0) return;
      subiendo = false;
      if (fallo) {
        // Devolver a la cola para reintentar
        claves.forEach(function (k) { if (!(k in pendientes) && !negadasEnSesion[k]) pendientes[k] = lote[k]; });
        escribirJSON(LS, 'nube_pendientes', pendientes);
        if (fallo === 401) renovar(false, function (ok) { if (ok) subir_(); });
        else setTimeout(subir_, 20000);
      } else {
        var conocidas = leerJSON(LS, 'nube_conocidas', {});
        filas.forEach(function (f) { conocidas[f.clave] = 1; });
        borrar.forEach(function (k) { delete conocidas[k]; });
        escribirJSON(LS, 'nube_conocidas', conocidas);
        if (Object.keys(pendientes).length) subir_();
      }
      alFinal && alFinal(!fallo);
    };
    if (!faltan) { subiendo = false; return; }
    if (filas.length) subirFilas(filas, terminado);
    borrar.forEach(function (k) { pedir('DELETE', TABLA + '?clave=eq.' + encodeURIComponent(k), null, { prefer: 'return=minimal' }, false, terminado); });
  }

  /* Sube un grupo de datos. Si la nube rechaza alguno porque esta persona no tiene
     permiso en ese módulo (403), se reintenta uno por uno y los no permitidos se
     descartan (no se reintentan) y se vuelve a traer de la nube la versión buena. */
  var POST_DATOS = TABLA + '?on_conflict=clave', PREFER_DATOS = { prefer: 'resolution=merge-duplicates,return=minimal' };
  var negadasEnSesion = {};
  function descartar(claves) {
    if (!claves.length) return;
    claves.forEach(function (k) { negadasEnSesion[k] = 1; delete pendientes[k]; });
    escribirJSON(LS, 'nube_pendientes', pendientes);
    setTimeout(function () { traer(false); }, 300);
  }
  function subirFilas(filas, cb) {
    pedir('POST', POST_DATOS, filas, PREFER_DATOS, false, function (r) {
      if (r.status !== 403) { cb(r); return; }
      if (filas.length === 1) { descartar([filas[0].clave]); cb({ ok: true, status: 200 }); return; }
      var faltan = filas.length, malos = [], otro = null;
      filas.forEach(function (f) {
        pedir('POST', POST_DATOS, [f], PREFER_DATOS, false, function (r2) {
          if (r2.status === 403) malos.push(f.clave); else if (!r2.ok) otro = r2;
          if (--faltan === 0) { descartar(malos); cb(otro || { ok: true, status: 200 }); }
        });
      });
    });
  }

  /* Interceptar lo que guardan las páginas */
  Storage.prototype.setItem = function (k, v) {
    var antes = this === LS ? getOrig.call(this, k) : null;
    setOrig.call(this, k, v);
    if (this === LS && compartida(k) && antes !== String(v)) marcar(k, true);
  };
  Storage.prototype.removeItem = function (k) {
    var tenia = this === LS && getOrig.call(this, k) != null;
    removeOrig.call(this, k);
    if (tenia && compartida(k)) marcar(k, false);
  };

  /* ── Traer de la nube lo más reciente ── */
  function aplicar(filas) {
    var conocidas = leerJSON(LS, 'nube_conocidas', {}), enNube = {}, cambio = false;
    filas.forEach(function (f) {
      if (!compartida(f.clave)) return;                         // datos de cada aparato: la nube no los pisa
      enNube[f.clave] = 1;
      if (f.clave in pendientes) return;                       // cambio local aún sin subir: manda el local
      if (getOrig.call(LS, f.clave) !== f.valor) { setOrig.call(LS, f.clave, f.valor); cambio = true; }
    });
    // Lo que había aquí y no está en la nube
    for (var i = LS.length - 1; i >= 0; i--) {
      var k = LS.key(i);
      if (!compartida(k) || enNube[k] || k in pendientes) continue;
      if (conocidas[k]) { removeOrig.call(LS, k); cambio = true; }  // otro aparato lo borró
      else if (!negadasEnSesion[k]) marcarSinDemora(k);           // dato nuevo de este aparato: subirlo (si la nube no lo rechazó ya)
    }
    escribirJSON(LS, 'nube_conocidas', enNube);
    return cambio;
  }
  function marcarSinDemora(k) { pendientes[k] = true; }

  function traer(sync, cb) {
    return pedir('GET', TABLA + '?select=clave,valor', null, null, sync, function (r) {
      if (r.ok && Array.isArray(r.datos)) {
        var cambio = aplicar(r.datos);
        escribirJSON(LS, 'nube_pendientes', pendientes);
        setOrig.call(LS, 'nube_ultima', String(Date.now()));
        cb && cb(true, cambio);
        if (Object.keys(pendientes).length) setTimeout(subir_, 50);
      } else cb && cb(false, false, r.status);
    });
  }

  function salir(aLogin) {
    var s = sesion();
    if (s && s.access_token) pedir('POST', URL_SB + '/auth/v1/logout', {}, null, false, null);
    ['sb_sesion', 'crm_sesion', 'crm_usuario', 'crm_rol'].forEach(function (k) { removeOrig.call(LS, k); removeOrig.call(SS, k); });
    if (aLogin !== false) (window.top || window).location.replace('index.html');
  }

  /* ── Al abrir la página ── */
  var s0 = sesion();
  if (!s0) {
    if (!enLogin) { salir(true); return; }   // sin acceso real: a la entrada
  } else {
    if (s0.expires_at - Date.now() / 1000 < 120) renovar(true);   // si falla por falta de internet, se sigue con lo guardado
    var r0 = traer(true);
    if (r0 && r0.status === 401) {
      if (renovar(true)) traer(true);
      else if (!enLogin) { salir(true); return; }
    }
  }

  /* Al volver a la app después de un rato, refrescar si otro cambió algo */
  var oculto = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { oculto = Date.now(); subir_(); return; }
    if (!sesion() || Date.now() - oculto < 30000) return;
    traer(false, function (ok, cambio) {
      if (!cambio) return;
      var ocupado = document.querySelector('.overlay.open, .umodal-overlay.open, .modal-overlay.open, [class*="overlay"].open') ||
                    (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
      if (!ocupado) location.reload();
    });
  });
  window.addEventListener('pagehide', function () { subir_(); });
  window.addEventListener('online', function () { subir_(); });

  /* Petición de archivos (con renovación de la sesión si venció) */
  function pedirArchivo(metodo, ruta, blob, reintento) {
    var s = sesion(); if (!s || !s.access_token) return Promise.reject(new Error('sin-sesion'));
    var enc = String(ruta).split('/').map(encodeURIComponent).join('/');
    var url = URL_SB + '/storage/v1/object/' + (metodo === 'GET' ? 'authenticated/' : '') + 'archivos/' + enc;
    var h = { apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token };
    if (blob) { h['Content-Type'] = blob.type || 'application/octet-stream'; h['x-upsert'] = 'true'; }
    return fetch(url, { method: metodo, headers: h, body: blob || undefined }).then(function (r) {
      if (r.ok) return r;
      if ((r.status === 401 || r.status === 400) && !reintento) {
        return new Promise(function (ok, mal) {
          renovar(false, function (bien) { if (bien) pedirArchivo(metodo, ruta, blob, true).then(ok, mal); else mal(new Error('sesion')); });
        });
      }
      var e = new Error('archivo-' + r.status); e.status = r.status; throw e;
    });
  }

  /* ── Funciones para la entrada y Ajustes ── */
  /* ¿Se pueden crear datos de ejemplo? Solo si la nube ya respondió alguna vez en este aparato.
     Si no, un aparato nuevo sin internet crearía ejemplos que luego pisarían los datos reales. */
  window.puedeSembrar = function () { return !sesion() || !!getOrig.call(LS, 'nube_ultima'); };
  window.Nube = {
    sesion: sesion,
    salir: salir,
    /* Renueva la sesión si está por vencer (para Leo IA). cb(true|false|null) */
    renovarSiHaceFalta: function (cb) {
      var s = sesion(); if (!s) { cb(false); return; }
      if ((Number(s.expires_at) || 0) - Date.now() / 1000 > 120) { cb(true); return; }
      renovar(false, cb);
    },
    /* Copia de seguridad: todos los datos compartidos del sistema (sin claves ni sesiones) */
    copia: function () {
      var datos = {};
      for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (compartida(k)) datos[k] = getOrig.call(LS, k); }
      return { sistema: 'Sistema de Gestión Empresas Fernández', tipo: 'copia-de-seguridad', version: 1,
               fecha: new Date().toISOString(), por: (sesion() || {}).email || '', datos: datos };
    },
    traer: function (cb) { traer(false, cb); },
    subirYa: function (cb) { clearTimeout(temporizador); if (!Object.keys(pendientes).length) { cb && cb(true); return; } subir_(cb); },
    entrar: function (email, clave, mantener, cb) {
      pedir('POST', URL_SB + '/auth/v1/token?grant_type=password', { email: email, password: clave }, { sinSesion: true }, false, function (r) {
        if (r.ok && r.datos && r.datos.access_token) { guardarSesion(deRespuesta(r.datos), mantener); cb(null); }
        else cb(r.status === 0 ? 'red' : ((r.datos && (r.datos.error_code || r.datos.msg || r.datos.error_description || r.datos.error)) || 'error'));
      });
    },
    /* Comprueba la clave de quien está dentro (para acciones delicadas). No cambia la sesión. */
    verificarClave: function (clave, cb) {
      var s = sesion(); if (!s || !s.email) { cb('sin-sesion'); return; }
      pedir('POST', URL_SB + '/auth/v1/token?grant_type=password', { email: s.email, password: clave }, { sinSesion: true }, false, function (r) {
        cb(r.ok && r.datos && r.datos.access_token ? null : (r.status === 0 ? 'red' : 'clave'));
      });
    },
    /* Crea la cuenta de acceso (correo + clave). No cambia quién está dentro. */
    crearAcceso: function (email, clave, cb) {
      pedir('POST', URL_SB + '/auth/v1/signup', { email: email, password: clave }, { sinSesion: true }, false, function (r) {
        if (r.ok) cb(null, r.datos);
        else cb(r.status === 0 ? 'red' : ((r.datos && (r.datos.error_code || r.datos.msg || r.datos.error_description)) || 'error'));
      });
    },
    /* Claves de usuarios (función «clave»): cambiar e invitar (solo el dueño) y recuperar (cualquiera).
       Los correos salen desde gerencia@drleofernandez.com. */
    clave: function (accion, datos, cb) {
      var d = Object.assign({ accion: accion }, datos || {});
      var hacer = function () {
        pedir('POST', URL_SB + '/functions/v1/clave', d, null, false, function (r) {
          cb && cb(r.ok && r.datos && r.datos.ok ? null : ((r.datos && r.datos.error) || (r.status === 0 ? 'red' : 'error')), r.datos);
        });
      };
      if (window.Nube && Nube.renovarSiHaceFalta && accion !== 'recuperar') Nube.renovarSiHaceFalta(hacer); else hacer();
    },
    recuperar: function (email, cb) {
      window.Nube.clave('recuperar', { email: email }, function (err, datos) { cb(err ? 'error' : null, datos || {}); });
    },
    cambiarClave: function (clave, cb) {
      pedir('PUT', URL_SB + '/auth/v1/user', { password: clave }, null, false, function (r) { cb(r.ok ? null : ((r.datos && (r.datos.error_code || r.datos.msg)) || 'error')); });
    },
    /* ¿Este correo tiene permiso para ver los datos? */
    tengoPermiso: function (cb) {
      pedir('POST', URL_SB + '/rest/v1/rpc/es_permitido', {}, null, false, function (r) { cb(r.ok ? r.datos === true : null); });
    },
    /* Autoriza un correo. acceso = { leer: [...], editar: [...] } con los módulos que el
       dueño le asignó (ips, lab, fac, con, mkt, gh y 'ajustes'). Si la base todavía no
       tiene esas columnas (antes de correr separar-datos.sql), autoriza sin ellas. */
    permitir: function (email, nombre, cb, acceso) {
      var fila = { email: String(email).toLowerCase().trim(), nombre: nombre || '' };
      if (acceso) { fila.leer = acceso.leer || []; fila.editar = acceso.editar || []; }
      var url = URL_SB + '/rest/v1/permitidos?on_conflict=email', pref = { prefer: 'resolution=merge-duplicates,return=minimal' };
      pedir('POST', url, [fila], pref, false, function (r) {
        if (!r.ok && acceso && r.status === 400 && /leer|editar|column/i.test(JSON.stringify(r.datos || ''))) {
          pedir('POST', url, [{ email: fila.email, nombre: fila.nombre }], pref, false, function (r2) { cb && cb(r2.ok ? null : (r2.status || 'red'), { sinAcceso: true }); });
          return;
        }
        cb && cb(r.ok ? null : (r.status || 'red'));
      });
    },
    /* Llama una función de la base (por ejemplo 'personal_basico') */
    rpc: function (nombre, args, cb) {
      pedir('POST', URL_SB + '/rest/v1/rpc/' + nombre, args || {}, null, false, function (r) { cb(r.ok ? null : (r.status || 'red'), r.datos); });
    },
    /* Archivos en la nube (carpeta privada 'archivos'). Las reglas de quién puede ver o
       subir cada archivo están en la base (separar-datos.sql). */
    archivos: {
      ruta: function () {
        return Array.prototype.map.call(arguments, function (p) {
          return String(p).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'archivo';
        }).join('/');
      },
      subir: function (ruta, blob) { return pedirArchivo('POST', ruta, blob); },
      bajar: function (ruta) { return pedirArchivo('GET', ruta).then(function (r) { return r.blob(); }); },
      borrar: function (ruta) { return pedirArchivo('DELETE', ruta); },
      abrir: function (ruta, nombre) {
        var w = window.open('', '_blank');
        return this.bajar(ruta).then(function (b) {
          var url = URL.createObjectURL(b);
          if (w) w.location.href = url;
          else { var l = document.createElement('a'); l.href = url; l.download = nombre || 'archivo'; document.body.appendChild(l); l.click(); l.remove(); }
          setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
        }, function (e) { if (w) w.close(); throw e; });
      }
    },
    quitarPermiso: function (email, cb) {
      pedir('DELETE', URL_SB + '/rest/v1/permitidos?email=eq.' + encodeURIComponent(String(email).toLowerCase().trim()), null, { prefer: 'return=minimal' }, false, function (r) { cb && cb(r.ok ? null : (r.status || 'red')); });
    },
    /* Para la entrada: guarda la sesión que llega en el enlace de "olvidé mi clave" */
    tomarSesionDeEnlace: function () {
      var h = location.hash.replace(/^#/, ''); if (!/access_token=/.test(h)) return null;
      var p = {}; h.split('&').forEach(function (kv) { var a = kv.split('='); p[a[0]] = decodeURIComponent(a[1] || ''); });
      var email = '';
      try { email = JSON.parse(atob(p.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch (e) {}
      guardarSesion({ access_token: p.access_token, refresh_token: p.refresh_token, expires_at: Number(p.expires_at) || (Date.now() / 1000 + 3600), email: email.toLowerCase() }, true);
      history.replaceState(null, '', location.pathname);
      return p.type || 'enlace';
    }
  };
})();
