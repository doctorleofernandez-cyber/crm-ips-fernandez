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
  var LOCALES = /^(crm_sesion|crm_usuario|crm_rol|sb_sesion|nube_.*|tema_ips|letra_ips|sonido_sistema|sidebarPinned|fontsize_ips|densidad_ips|amb_modulo|metas_sonido|gh_abierto|ambiente|ambiente_pos:.*)$/;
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
        claves.forEach(function (k) { if (!(k in pendientes)) pendientes[k] = lote[k]; });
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
    if (filas.length) pedir('POST', TABLA + '?on_conflict=clave', filas, { prefer: 'resolution=merge-duplicates,return=minimal' }, false, terminado);
    borrar.forEach(function (k) { pedir('DELETE', TABLA + '?clave=eq.' + encodeURIComponent(k), null, { prefer: 'return=minimal' }, false, terminado); });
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
      else marcarSinDemora(k);                                    // dato nuevo de este aparato: subirlo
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

  /* ── Funciones para la entrada y Ajustes ── */
  window.Nube = {
    sesion: sesion,
    salir: salir,
    /* Copia de seguridad: todos los datos compartidos del sistema (sin claves ni sesiones) */
    copia: function () {
      var datos = {};
      for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (compartida(k)) datos[k] = getOrig.call(LS, k); }
      return { sistema: 'Sistema de Gestión Clínica Fernández', tipo: 'copia-de-seguridad', version: 1,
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
    /* Crea la cuenta de acceso (correo + clave). No cambia quién está dentro. */
    crearAcceso: function (email, clave, cb) {
      pedir('POST', URL_SB + '/auth/v1/signup', { email: email, password: clave }, { sinSesion: true }, false, function (r) {
        if (r.ok) cb(null, r.datos);
        else cb(r.status === 0 ? 'red' : ((r.datos && (r.datos.error_code || r.datos.msg || r.datos.error_description)) || 'error'));
      });
    },
    recuperar: function (email, cb) {
      var vuelta = location.href.replace(/[^/]*$/, '') + 'index.html';
      pedir('POST', URL_SB + '/auth/v1/recover?redirect_to=' + encodeURIComponent(vuelta), { email: email }, { sinSesion: true }, false, function (r) { cb(r.ok ? null : 'error'); });
    },
    cambiarClave: function (clave, cb) {
      pedir('PUT', URL_SB + '/auth/v1/user', { password: clave }, null, false, function (r) { cb(r.ok ? null : ((r.datos && (r.datos.error_code || r.datos.msg)) || 'error')); });
    },
    /* ¿Este correo tiene permiso para ver los datos? */
    tengoPermiso: function (cb) {
      pedir('POST', URL_SB + '/rest/v1/rpc/es_permitido', {}, null, false, function (r) { cb(r.ok ? r.datos === true : null); });
    },
    permitir: function (email, nombre, cb) {
      pedir('POST', URL_SB + '/rest/v1/permitidos?on_conflict=email', [{ email: String(email).toLowerCase().trim(), nombre: nombre || '' }],
        { prefer: 'resolution=merge-duplicates,return=minimal' }, false, function (r) { cb && cb(r.ok ? null : (r.status || 'red')); });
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
