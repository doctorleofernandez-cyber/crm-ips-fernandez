/* ════════ MI PERFIL: foto y clave de cada usuario ════════
   Cualquier persona toca su nombre o su foto (pie del menú lateral, o el botón 👤 arriba a la derecha
   en las pantallas sin menú) y abre «Mi perfil»:
     · Foto de perfil: se reduce a 240 px y se guarda en 'perfil_foto_<id del usuario>' (dato común:
       la ve todo el equipo en el menú y en la lista de usuarios).
     · Cambiar la clave cuando quiera: pide la actual y la nueva dos veces (Nube.cambiarClave).
   Lo carga sidebar.js en todas las pantallas que tienen menú.
   API: Perfil.abrir(), Perfil.foto(idUsuario) → dataURL o '' */
(function () {
  if (window.Perfil) return;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function yo() {
    try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'); return (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === uid; })[0] || null; } catch (e) { return null; }
  }
  var clave = function (id) { return 'perfil_foto_' + id; };
  function foto(id) { try { return id ? localStorage.getItem(clave(id)) || '' : ''; } catch (e) { return ''; } }
  function iniciales(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('') || '?'; }
  function aviso(t) {
    if (typeof window.showToast === 'function') { window.showToast(t); return; }
    if (typeof window.avisoFlotante === 'function') { window.avisoFlotante(t); return; }
    var e = document.getElementById('pfToast');
    if (!e) { e = document.createElement('div'); e.id = 'pfToast'; e.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#2b2a26;color:#fff;padding:11px 18px;border-radius:22px;font:500 13.5px Inter,sans-serif;z-index:2147483646;transition:opacity .3s'; document.body.appendChild(e); }
    e.textContent = t; e.style.opacity = '1'; clearTimeout(e._t); e._t = setTimeout(function () { e.style.opacity = '0'; }, 3500);
  }
  function css() {
    if (document.getElementById('pfCss')) return;
    var s = document.createElement('style'); s.id = 'pfCss';
    s.textContent =
      '.pf-ov{position:fixed;inset:0;background:rgba(40,30,12,.5);z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:12px}' +
      '.pf-md{background:#fdfcfa;border:1px solid rgba(180,154,98,.35);border-radius:16px;width:100%;max-width:440px;max-height:94vh;overflow-y:auto;padding:24px;position:relative;box-shadow:0 24px 60px rgba(70,60,40,.25);font-family:Inter,sans-serif;color:#2b2a26}' +
      '.pf-md h3{font-family:"Playfair Display",serif;font-size:20px;margin:0 0 4px}.pf-sub{font-size:12.5px;color:#8a867c;margin-bottom:16px}' +
      '.pf-x{position:absolute;top:12px;right:14px;background:none;border:0;font-size:18px;color:#8a867c;cursor:pointer}' +
      '.pf-foto{display:flex;align-items:center;gap:16px;margin-bottom:18px}.pf-av{width:84px;height:84px;border-radius:50%;flex-shrink:0;background:rgba(180,154,98,.15);border:2px solid rgba(180,154,98,.45);display:flex;align-items:center;justify-content:center;font:700 26px Inter,sans-serif;color:#8a7444;overflow:hidden}' +
      '.pf-av img{width:100%;height:100%;object-fit:cover}.pf-b{border:1px solid rgba(180,154,98,.4);background:#fff;color:#7a6234;border-radius:9px;padding:8px 12px;font:600 12.5px Inter,sans-serif;cursor:pointer;margin:0 6px 6px 0}' +
      '.pf-ops{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}.pf-ops .pf-b{margin:0}.pf-b.p{background:linear-gradient(135deg,#b49a62,#d4c39a);color:#2b2a26;border-color:transparent}.pf-sec{border-top:1px solid rgba(180,154,98,.22);padding-top:14px;margin-top:4px}' +
      '.pf-sec b{font-size:13.5px;color:#6b5428}.pf-md label{display:block;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#8a7444;margin:10px 0 4px}' +
      '.pf-md input[type=password]{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid rgba(0,0,0,.14);border-radius:9px;font:14px Inter,sans-serif;background:#fff}' +
      '.pf-msg{font-size:12.5px;margin-top:8px;min-height:16px}.pf-ab{position:fixed;top:12px;right:14px;z-index:2147482990;width:40px;height:40px;border-radius:50%;border:2px solid rgba(180,154,98,.5);background:#fffaf0;cursor:pointer;padding:0;overflow:hidden;font:700 13px Inter,sans-serif;color:#8a7444;box-shadow:0 3px 10px rgba(70,60,40,.15)}' +
      '.pf-ab img{width:100%;height:100%;object-fit:cover}.pf-link{display:block;width:100%;margin:0 0 8px;background:transparent;border:1px solid rgba(180,154,98,.3);border-radius:8px;padding:7px 10px;font:600 12px Inter,sans-serif;color:#8a7444;cursor:pointer;text-align:center}';
    document.head.appendChild(s);
  }

  /* Reduce la foto a un cuadrado de 240 px (JPEG liviano) */
  function reducir(file) {
    return new Promise(function (ok, mal) {
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var L = 240, c = document.createElement('canvas'); c.width = c.height = L;
          var s = Math.min(img.width, img.height), x = (img.width - s) / 2, y = (img.height - s) / 2;
          var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, L, L); cx.drawImage(img, x, y, s, s, 0, 0, L, L);
          ok(c.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = function () { mal(new Error('No se pudo leer la foto. Pruebe con otra (JPG o PNG).')); };
        img.src = r.result;
      };
      r.onerror = function () { mal(new Error('No se pudo leer la foto.')); };
      r.readAsDataURL(file);
    });
  }

  /* Pinta la foto (o las iniciales) en el pie del menú y en el botón flotante */
  function pintar() {
    var u = yo(); if (!u) return;
    var f = foto(u.id);
    document.querySelectorAll('.sidebar-footer .user-avatar').forEach(function (a) {
      if (f) { a.innerHTML = '<img src="' + f + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'; a.style.overflow = 'hidden'; a.style.padding = '0'; }
      else if (a.querySelector('img')) a.textContent = iniciales(u.nombre);
    });
    var ab = document.getElementById('pfAb'); if (ab) ab.innerHTML = f ? '<img src="' + f + '" alt="">' : esc(iniciales(u.nombre));
  }
  var enEntrada = function () { return /^(index\.html)?$/.test(location.pathname.split('/').pop() || ''); };   // la pantalla de entrada no lleva perfil
  function montar() {
    if (enEntrada()) return;
    var u = yo(); if (!u) return;
    css();
    var info = document.querySelector('.sidebar-footer .user-info');
    if (info && !info.dataset.pf) {
      info.dataset.pf = '1'; info.style.cursor = 'pointer'; info.title = 'Mi perfil: foto y clave';
      info.addEventListener('click', abrir);
      // El botón «Mi perfil y clave» ya no va en el menú de cada módulo: está en el Menú principal (pedido del Dr. Leo, 10 dic 2026)
    }
    var enInicio = /inicio\.html$/.test(location.pathname);
    if (false && enInicio && !document.getElementById('pfInicio')) {   // quitado: al Dr. no le gustó abajo del Menú principal
      var sal = document.querySelector('.salir');
      if (sal) {
        var l = document.createElement('a'); l.href = '#'; l.id = 'pfInicio'; l.textContent = '👤 Mi perfil y clave';
        l.onclick = function (e) { e.preventDefault(); abrir(); };
        sal.insertBefore(l, sal.firstChild);
        sal.style.display = 'flex'; sal.style.justifyContent = 'center'; sal.style.gap = '22px'; sal.style.flexWrap = 'wrap';
      }
    }
    if (!info && !enInicio && !document.getElementById('mlSide') && window.top === window && !document.getElementById('pfAb')) {   // pantallas sin menú lateral (p. ej. el menú principal)
      var ab = document.createElement('button'); ab.type = 'button'; ab.id = 'pfAb'; ab.className = 'pf-ab'; ab.title = 'Mi perfil: foto y clave';
      ab.onclick = abrir; document.body.appendChild(ab);
    }
    pintar();
  }

  function abrir() {
    var u = yo(); if (!u) { aviso('Entre con su usuario para ver su perfil'); return; }
    css();
    var s = window.Nube && Nube.sesion && Nube.sesion();
    var ov = document.createElement('div'); ov.className = 'pf-ov';
    ov.innerHTML = '<div class="pf-md"><button class="pf-x" type="button" data-a="cerrar" aria-label="Cerrar">✕</button><h3>👤 Mi perfil</h3>' +
      '<div class="pf-sub">' + esc(u.nombre || '') + (u.email ? ' · ' + esc(u.email) : '') + '</div>' +
      '<div class="pf-foto"><div class="pf-av"></div><div><button type="button" class="pf-b p" data-a="elegir">📷 ' + (foto(u.id) ? 'Cambiar foto' : 'Subir foto') + '</button>' +
      '<button type="button" class="pf-b" data-a="quitar" style="' + (foto(u.id) ? '' : 'display:none') + '">Quitar foto</button><div style="font-size:11.5px;color:#9a968c">La ve el equipo en el menú y en la lista de usuarios.</div></div>' +
      '<input type="file" accept="image/*" style="display:none"></div>' +
      '<div class="pf-sec"><b>🔑 Cambiar mi clave</b>' +
      (s && s.access_token
        ? '<label>Clave actual</label><input type="password" id="pfA" autocomplete="current-password"><label>Clave nueva (mínimo 6)</label><input type="password" id="pfN" autocomplete="new-password"><label>Repita la clave nueva</label><input type="password" id="pfN2" autocomplete="new-password">' +
          '<div class="pf-msg" id="pfMsg"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px"><a href="#" data-a="olvide" style="font-size:12px;color:#8a7444">¿Olvidó su clave actual?</a><button type="button" class="pf-b p" data-a="clave" style="margin:0">Cambiar clave</button></div>'
        : '<div style="font-size:12.5px;color:#8a867c;margin-top:8px">Para cambiar la clave debe haber entrado con su correo y tener internet.</div>') + '</div>' +
      '<div class="pf-sec"><b>🎨 Apariencia y sonido</b><div style="font-size:11.5px;color:#9a968c;margin:2px 0 6px">Solo cambia para usted.</div>' +
        '<label>Modo de color</label><div class="pf-ops" data-g="tema">' + [['claro', '☀️ Claro'], ['oscuro', '🌙 Oscuro'], ['sistema', '🖥 Sistema']].map(function (o) { return '<button type="button" class="pf-b" data-a="tema" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
        '<label>Tamaño de letra</label><div class="pf-ops" data-g="letra">' + [['pequena', 10.5], ['normal', 12], ['grande', 14], ['muy', 16]].map(function (o) { return '<button type="button" class="pf-b" data-a="letra" data-v="' + o[0] + '" style="font-size:' + o[1] + 'px">A</button>'; }).join('') + '</div>' +
        '<label>Sonidos</label><div class="pf-ops"><button type="button" class="pf-b" data-a="sonido" id="pfSon"></button><button type="button" class="pf-b" data-a="teclas" id="pfTec"></button></div>' +
      '</div></div>';
    document.body.appendChild(ov);
    var av = ov.querySelector('.pf-av'), inp = ov.querySelector('input[type=file]');
    var verAp = function () {
      var p = window.Apariencia ? Apariencia.leer() : {};
      ov.querySelectorAll('[data-a=tema],[data-a=letra]').forEach(function (b) { var on = p[b.dataset.a] === b.dataset.v; b.classList.toggle('p', on); });
      var A = window.Animo; ov.querySelector('#pfSon').textContent = (!A || A.activo()) ? '🔊 Sonidos activados' : '🔇 Sonidos apagados';
      ov.querySelector('#pfTec').textContent = (!A || !A.teclasActivas || A.teclasActivas()) ? '⌨️ Teclas con sonido' : '🔇 Teclas sin sonido';
    };
    verAp();
    var verAv = function () { var f = foto(u.id); av.innerHTML = f ? '<img src="' + f + '" alt="">' : esc(iniciales(u.nombre)); ov.querySelector('[data-a=quitar]').style.display = f ? '' : 'none'; ov.querySelector('[data-a=elegir]').textContent = '📷 ' + (f ? 'Cambiar foto' : 'Subir foto'); };
    verAv();
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      reducir(f).then(function (d) {
        try { localStorage.setItem(clave(u.id), d); } catch (e) { aviso('No se pudo guardar la foto'); return; }
        if (window.Nube && Nube.subirYa) Nube.subirYa();
        verAv(); pintar(); aviso('📷 Foto de perfil guardada');
      }, function (e) { aviso(e.message); });
    };
    var msg = function (t, bien) { var m = ov.querySelector('#pfMsg'); if (m) { m.textContent = t; m.style.color = bien ? '#2f7a2a' : '#a5372b'; } };
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { ov.remove(); return; }
      var a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'cerrar') ov.remove();
      else if (a === 'tema' || a === 'letra') { if (window.Apariencia) { var c = {}; c[a] = e.target.dataset.v; Apariencia.guardar(c); } verAp(); }
      else if (a === 'sonido') { if (window.Animo) Animo.alternar(); verAp(); }
      else if (a === 'teclas') { if (window.Animo && Animo.alternarTeclas) Animo.alternarTeclas(); verAp(); }
      else if (a === 'elegir') { inp.value = ''; inp.click(); }
      else if (a === 'quitar') { try { localStorage.removeItem(clave(u.id)); } catch (x) {} if (window.Nube && Nube.subirYa) Nube.subirYa(); verAv(); pintar(); aviso('Foto quitada'); }
      else if (a === 'olvide') {
        e.preventDefault();
        if (!(window.Nube && Nube.recuperar && s && s.email)) { msg('Sin conexión con la nube'); return; }
        Nube.recuperar(s.email, function (err) { msg(err ? 'No se pudo enviar el correo. Intente en unos minutos.' : '📧 Le enviamos un correo a ' + s.email + ' para escoger una clave nueva (revise también spam).', !err); });
      }
      else if (a === 'clave') {
        var ca = ov.querySelector('#pfA').value, n = ov.querySelector('#pfN').value, n2 = ov.querySelector('#pfN2').value, b = e.target;
        if (!ca) { msg('Escriba su clave actual'); return; }
        if (n.length < 6) { msg('La clave nueva debe tener mínimo 6 caracteres'); return; }
        if (n !== n2) { msg('Las dos claves nuevas no son iguales'); return; }
        if (n === ca) { msg('La clave nueva debe ser distinta de la actual'); return; }
        b.disabled = true; b.textContent = 'Cambiando…'; msg('');
        Nube.verificarClave(ca, function (err) {
          if (err) { b.disabled = false; b.textContent = 'Cambiar clave'; msg(err === 'red' ? 'Sin internet. Intente de nuevo.' : 'La clave actual no es correcta'); return; }
          Nube.cambiarClave(n, function (err2) {
            b.disabled = false; b.textContent = 'Cambiar clave';
            if (err2) { msg(/same|different/i.test(String(err2)) ? 'La clave nueva debe ser distinta de la actual' : 'No se pudo cambiar. Intente de nuevo.'); return; }
            ['#pfA', '#pfN', '#pfN2'].forEach(function (q) { ov.querySelector(q).value = ''; });
            msg('✅ Clave cambiada. Úsela la próxima vez que entre.', true);
          });
        });
      }
    });
  }

  window.Perfil = { abrir: abrir, foto: foto, pintar: pintar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  window.addEventListener('load', function () { montar(); setTimeout(montar, 1200); });   // el menú lateral se arma al cargar
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('perfil_foto_') === 0) pintar(); });
})();
