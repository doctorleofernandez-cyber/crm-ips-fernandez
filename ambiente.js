/* ════════ MÚSICA DE AMBIENTE (YouTube) ════════
   Para que la música NO se corte al pasar de un menú a otro, cada módulo se
   abre dentro de un marco fijo (modulo.html): el reproductor vive en el marco y
   las páginas del módulo cambian adentro. Este archivo tiene tres papeles:
   · En modulo.html: es el reproductor (cambia de música solo al cambiar de módulo).
   · En una página de módulo dentro del marco: solo envía al marco los enlaces
     que salen del módulo (Menú principal, cerrar sesión).
   · En una página de módulo abierta directamente: la vuelve a abrir dentro del marco.
   Cada usuario tiene su música y cada módulo la suya: 'ambiente:<usuario>:<módulo>'.
   En la entrada y en el inicio no suena. */
(function () {
  if (window.__ambiente) return;
  window.__ambiente = true;

  var pagina = location.pathname.split('/').pop() || 'index.html';
  /* Higienistas: solo «Aseo de unidades y cubículos», más sus Permisos y Directrices (pedido del Dr. Leo, 9 dic 2026) */
  try {
    var uidH = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario');
    var yoH = (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x && x.id === uidH; })[0];
    if (yoH && yoH.rol === 'higienista' && ['unidades.html', 'solicitudes.html', 'directrices.html', 'reglamento.html', 'estandares.html', 'modulo.html', 'index.html', 'inicio.html'].indexOf(pagina) === -1) {
      var abajo = window.self !== window.top; (abajo ? window : window.top).location.replace(abajo ? 'unidades.html' : 'modulo.html?p=unidades.html'); return;
    }
  } catch (e) {}
  var FUERA = /^(index|inicio)\.html$/;                    // páginas sin música
  function moduloDe(pag, query) {
    if (/gestion-humana/.test(pag) || /esp=gh/.test(query || '')) return 'gh';
    if (/^marketing\.html$/.test(pag) || /esp=mkt/.test(query || '')) return 'mkt';
    if (/^(facturacion|reportes-facturacion|facturacion-lab)\.html$/.test(pag) || /esp=fac/.test(query || '')) return 'fac';
    if (/^contabilidad\.html$/.test(pag) || /esp=con/.test(query || '')) return 'con';
    if (/(^laboratorio|-lab)\.html$/.test(pag) || /esp=lab/.test(query || '')) return 'lab';
    return 'ips';
  }
  var enMarco = false;
  try { enMarco = window.self !== window.top && (window.top.__marcoModulo === true || /modulo\.html$/.test(window.top.location.pathname)); } catch (e) {}

  /* ── Página de módulo dentro del marco: los enlaces que salen del módulo van al marco ── */
  if (enMarco) {
    if (FUERA.test(pagina)) { window.top.location.href = pagina; return; }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var href = a.getAttribute('href') || '';
      if (/^(index|inicio)\.html/.test(href)) { e.preventDefault(); e.stopPropagation(); window.top.location.href = href; }
    }, true);
    return;
  }
  /* ── Página sin música ── */
  if (FUERA.test(pagina)) { try { sessionStorage.removeItem('amb_modulo'); } catch (e) {} return; }
  /* ── Página de módulo abierta directamente: se abre dentro del marco ── */
  if (pagina !== 'modulo.html') {
    location.replace('modulo.html?p=' + encodeURIComponent(pagina + location.search + location.hash));
    return;
  }

  /* ════════ EN EL MARCO: EL REPRODUCTOR ════════ */
  /* Música de ambiente APAGADA en todo el sistema (pedido del Dr. Leo, 7 dic 2026): no se muestra el
     botón ni suena nada. Este archivo sigue abriendo cada página dentro del marco. Para volver a
     activarla basta con poner MUSICA = true. */
  var MUSICA = false;
  var AMBIENTES = [
    { id: 'concentracion', icon: '🎧', nombre: 'Concentración', url: 'https://www.youtube.com/watch?v=DtYrxTp_1fA&t=284s' },
    { id: 'calma',         icon: '🌿', nombre: 'Calma',         url: '' },
    { id: 'energia',       icon: '⚡', nombre: 'Energía',       url: '' },
    { id: 'cafe',          icon: '☕', nombre: 'Café',          url: '' },
    { id: 'clasica',       icon: '🎻', nombre: 'Clásica',       url: '' },
    { id: 'frecuencias',   icon: '🔔', nombre: 'Frecuencias',   url: '' }
  ];
  var NOMBRES = { ips: 'Clínica Dental', lab: 'Laboratorio Fernández', gh: 'Gestión Humana', mkt: 'Marketing', fac: 'Facturación', con: 'Contabilidad' };
  var UID = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario') || 'u_owner';
  var MODULO = null, KEY = '', POS = '', pref = {};
  var player = null, listo = false, bloqueado = false, sonando = false;
  function nombreUsuario() { try { var u = (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === UID; })[0]; return u ? u.nombre : ''; } catch (e) { return ''; } }

  function leer() {
    var p;
    try { p = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { p = null; }
    // Primera vez en este módulo: parte de los enlaces que la persona ya tenía (si los había)
    if (!p) { try { var viejo = JSON.parse(localStorage.getItem('ambiente')) || {}; p = { links: viejo.links || {}, vol: viejo.vol, auto: viejo.auto }; } catch (e) { p = {}; } }
    p.links = p.links || {};
    if (!p.mood) p.mood = 'concentracion';
    if (p.vol == null) p.vol = 35;
    if (p.auto == null) p.auto = true;
    return p;
  }
  function guardarPref() { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {} }
  /* Cada categoría puede tener varios enlaces (se guardan como lista; acepta el formato viejo de uno solo) */
  function listaDe(id) {
    var a = AMBIENTES.filter(function (x) { return x.id === id; })[0], v = pref.links[id];
    if (v == null) v = a ? a.url : '';
    var l = Array.isArray(v) ? v : String(v || '').split(/\s*\n\s*/);
    return l.map(function (x) { return String(x).trim(); }).filter(function (x) { return x && parsear(x); });
  }
  function urlDe(id) { var l = listaDe(id); if (!l.length) return ''; pref.idx = pref.idx || {}; return l[(pref.idx[id] || 0) % l.length]; }
  /* Extrae el video, la lista y el segundo de inicio de un enlace de YouTube */
  function parsear(url) {
    if (!url) return null;
    var v = null, list = null, t = 0, m;
    if ((m = url.match(/[?&]v=([\w-]{11})/))) v = m[1];
    else if ((m = url.match(/youtu\.be\/([\w-]{11})/))) v = m[1];
    else if ((m = url.match(/(?:embed|shorts|live)\/([\w-]{11})/))) v = m[1];
    if ((m = url.match(/[?&]list=([\w-]+)/))) list = m[1];
    var mm = url.match(/[?&#]t=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?/);
    if (mm) t = Number(mm[1] || 0) * 3600 + Number(mm[2] || 0) * 60 + Number(mm[3] || 0);
    if (!v && !list) return null;
    return { v: v, list: list, t: t };
  }

  /* ── Estilos ── */
  var css = document.createElement('style');
  css.textContent = [
    '.amb-btn{position:fixed;left:16px;bottom:16px;z-index:8000;display:flex;align-items:center;gap:8px;background:#2b2a26;color:#fff;border:none;border-radius:24px;padding:9px 14px 9px 12px;font:600 12.5px Inter,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,0.22);cursor:pointer}',
    '.amb-btn .eq{display:inline-flex;gap:2px;align-items:flex-end;height:12px}.amb-btn .eq i{width:3px;background:#d4c39a;border-radius:2px;height:4px}',
    '.amb-btn.on .eq i{animation:ambEq .9s ease-in-out infinite}.amb-btn.on .eq i:nth-child(2){animation-delay:.2s}.amb-btn.on .eq i:nth-child(3){animation-delay:.4s}',
    '@keyframes ambEq{0%,100%{height:3px}50%{height:12px}}',
    '.amb-btn.pide{animation:ambPulso 1.4s ease-in-out infinite}@keyframes ambPulso{0%,100%{box-shadow:0 0 0 0 rgba(180,154,98,.7)}50%{box-shadow:0 0 0 10px rgba(180,154,98,0)}}',
    '.amb-panel{position:fixed;left:16px;bottom:64px;z-index:8001;width:300px;max-width:calc(100vw - 32px);background:#fff;border:1px solid rgba(180,154,98,0.35);border-radius:16px;box-shadow:0 18px 46px rgba(0,0,0,0.2);padding:14px;max-height:calc(100vh - 90px);overflow-y:auto;font-family:Inter,sans-serif;transform:translateY(12px);opacity:0;pointer-events:none;transition:all .2s}',
    '.amb-panel.open{transform:none;opacity:1;pointer-events:auto}',
    '.amb-tit{font:700 15px "Playfair Display",serif;color:#2b2a26;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center}',
    '.amb-video{width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#111;margin-bottom:10px}.amb-video iframe{width:100%;height:100%;border:0}',
    '.amb-moods{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}',
    '.amb-mood .n{display:inline-block;font-size:9px;color:#8a7444;font-weight:700;margin-left:2px}',
    '.amb-cfg textarea{width:100%;margin-top:3px;padding:7px 9px;border:1px solid rgba(0,0,0,0.12);border-radius:7px;font-size:11.5px;font-family:Inter,sans-serif;resize:vertical;min-height:52px}',
    '.amb-ahora{font-size:11px;color:#6b675e;margin:-4px 0 8px;text-align:center}',
    '.amb-mood{border:1px solid rgba(0,0,0,0.1);background:#faf9f6;border-radius:10px;padding:7px 2px;font-size:18px;cursor:pointer;text-align:center;line-height:1.1}.amb-mood span{display:block;font-size:9.5px;color:#6b675e;margin-top:3px}',
    '.amb-mood.sel{border-color:#b49a62;background:rgba(180,154,98,0.14)}.amb-mood.vacio{opacity:.45}',
    '.amb-ctrl{display:flex;align-items:center;gap:10px}.amb-ctrl button{border:none;background:#b49a62;color:#2b2a26;font-weight:800;border-radius:50%;width:38px;height:38px;cursor:pointer;font-size:15px;flex-shrink:0}',
    '.amb-ctrl input[type=range]{flex:1;accent-color:#b49a62}',
    '.amb-cfg{margin-top:10px;font-size:12px}.amb-cfg summary{cursor:pointer;color:#8a7444;font-weight:600}',
    '.amb-cfg label{display:block;margin-top:8px;color:#6b675e}.amb-cfg input[type=text]{width:100%;margin-top:3px;padding:7px 9px;border:1px solid rgba(0,0,0,0.12);border-radius:7px;font-size:12px}',
    '.amb-cfg .fila{display:flex;align-items:center;gap:6px;margin-top:10px;color:#2b2a26}',
    '.amb-nota{font-size:10.5px;color:#8a867c;margin-top:8px;line-height:1.4}',
    '@media (min-width:761px){.amb-btn,.amb-panel{left:240px}}',   // a la derecha del menú lateral de la página
    '@media (max-width:760px){.amb-btn{left:auto;right:14px;top:14px;bottom:auto;width:48px;height:48px;justify-content:center;padding:0;border-radius:12px}.amb-btn .txt,.amb-btn .eq{display:none}.amb-btn.on .ico::after{content:"";position:absolute;top:7px;right:7px;width:8px;height:8px;border-radius:50%;background:#7ab648}.amb-panel{left:12px;right:12px;width:auto;top:70px;bottom:auto}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── Interfaz ── */
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'amb-btn';
  btn.innerHTML = '<span class="eq"><i></i><i></i><i></i></span><span class="ico">🎵</span><span class="txt">Ambiente</span>';
  var panel = document.createElement('div');
  panel.className = 'amb-panel';
  panel.innerHTML =
    '<div class="amb-tit"><span>🎵 Música · <span style="color:#b49a62" id="ambModulo"></span></span> <span style="font:600 11px Inter;color:#8a867c;cursor:pointer" id="ambCerrar">✕</span></div>' +
    '<div style="font-size:11px;color:#8a867c;margin:-6px 0 10px">Su música personal para este módulo' + (nombreUsuario() ? ' · ' + nombreUsuario() : '') + '. No cambia la de nadie más.</div>' +
    '<div class="amb-video"><div id="ambPlayer"></div></div>' +
    '<div class="amb-moods" id="ambMoods"></div>' +
    '<div class="amb-ahora" id="ambAhora"></div>' +
    '<div class="amb-ctrl"><button type="button" id="ambPlay">▶</button><button type="button" id="ambSig" title="Siguiente enlace de esta categoría" style="background:#efe8d8">⏭</button><span style="font-size:14px">🔈</span><input type="range" id="ambVol" min="0" max="100" /></div>' +
    '<details class="amb-cfg"><summary>⚙ Configurar ambientes</summary><div id="ambLinks"></div>' +
    '<div class="fila"><input type="checkbox" id="ambAuto" /> <span>Iniciar la música al entrar a <span id="ambModulo2"></span></span></div>' +
    '<button type="button" id="ambGuardar" style="margin-top:10px;width:100%;padding:8px;border:none;border-radius:8px;background:#2b2a26;color:#fff;font-weight:600;cursor:pointer">Guardar enlaces</button>' +
    '<div class="amb-nota">Pegue en cada categoría uno o <b>varios enlaces de YouTube, uno por línea</b> (videos o listas). Suenan uno tras otro; con ⏭ pasa al siguiente. Si la música va a sonar para pacientes, recuerde la licencia de comunicación pública (SAYCO-ACINPRO).</div></details>';

  function montar() {
    if (!MUSICA) return;
    document.body.appendChild(btn); document.body.appendChild(panel);
    btn.onclick = function (e) { e.stopPropagation(); if (bloqueado) { reanudar(); return; } panel.classList.toggle('open'); };
    document.getElementById('ambCerrar').onclick = function () { panel.classList.remove('open'); };
    document.getElementById('ambPlay').onclick = function () { sonando ? pausar() : tocar(); };
    document.getElementById('ambSig').onclick = function () { siguiente(); };
    document.getElementById('ambVol').oninput = function () { pref.vol = Number(this.value); guardarPref(); if (player && listo) player.setVolume(pref.vol); };
    document.getElementById('ambAuto').onchange = function () { pref.auto = this.checked; guardarPref(); };
    document.getElementById('ambGuardar').onclick = guardarLinks;
    // Cerrar al tocar fuera (ignorando elementos que se acaban de redibujar dentro del panel)
    document.addEventListener('click', function (e) { if (!document.contains(e.target)) return; if (!panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) panel.classList.remove('open'); });
  }
  /* Cambia al módulo indicado: si es el mismo, la música sigue sin cortarse */
  function irAModulo(m) {
    if (!MUSICA) { MODULO = m; return; }
    if (m === MODULO) return;
    guardarPos();
    MODULO = m; KEY = 'ambiente:' + UID + ':' + m; POS = 'ambiente_pos:' + UID + ':' + m; pref = leer();
    document.getElementById('ambModulo').textContent = NOMBRES[m];
    document.getElementById('ambModulo2').textContent = NOMBRES[m];
    document.getElementById('ambVol').value = pref.vol;
    document.getElementById('ambAuto').checked = !!pref.auto;
    pintarMoods(); pintarLinks();
    var anterior = sessionStorage.getItem('amb_modulo');
    sessionStorage.setItem('amb_modulo', m);
    if (anterior !== m) {   // acaba de entrar a este módulo (o de iniciar sesión)
      if (pref.auto && urlDe(pref.mood)) pref.playing = true;
      else if (!pref.auto) pref.playing = false;
      guardarPref();
    }
    if (pref.playing) cargarAPI();
    else if (player && listo) { player.pauseVideo(); sonando = false; }
    actualizarBoton();
  }
  function pintarMoods() {
    document.getElementById('ambMoods').innerHTML = AMBIENTES.map(function (a) {
      var n = listaDe(a.id).length;
      return '<div class="amb-mood' + (a.id === pref.mood ? ' sel' : '') + (n ? '' : ' vacio') + '" data-id="' + a.id + '" title="' + a.nombre + (n ? ' · ' + n + ' enlace(s)' : ' · sin enlaces') + '">' + a.icon + '<span>' + a.nombre + (n > 1 ? '<b class="n">' + n + '</b>' : '') + '</span></div>';
    }).join('');
    pintarAhora();
    Array.prototype.forEach.call(document.querySelectorAll('.amb-mood'), function (el) { el.onclick = function () { elegirMood(el.dataset.id); }; });
  }
  function pintarLinks() {
    document.getElementById('ambLinks').innerHTML = AMBIENTES.map(function (a) {
      return '<label>' + a.icon + ' ' + a.nombre + ' <span style="color:#8a867c">(uno por línea)</span><textarea data-id="' + a.id + '" placeholder="https://www.youtube.com/watch?v=…&#10;https://youtu.be/…">' + listaDe(a.id).join('\n').replace(/</g, '&lt;') + '</textarea></label>';
    }).join('');
  }
  function pintarAhora() {
    var l = listaDe(pref.mood), el = document.getElementById('ambAhora'); if (!el) return;
    el.textContent = l.length > 1 ? 'Enlace ' + (((pref.idx || {})[pref.mood] || 0) % l.length + 1) + ' de ' + l.length + ' en esta categoría' : '';
    var sg = document.getElementById('ambSig'); if (sg) sg.style.display = l.length > 1 ? '' : 'none';
  }
  function aviso(t) { try { var f = document.getElementById('marco'); var w = f && f.contentWindow; if (w && w.avisoFlotante) { w.avisoFlotante(t); return; } } catch (e) {} }
  function guardarLinks() {
    var malos = 0;
    Array.prototype.forEach.call(document.querySelectorAll('#ambLinks textarea'), function (t) {
      var lineas = t.value.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
      var buenos = lineas.filter(function (x) { return parsear(x); });
      malos += lineas.length - buenos.length;
      t.style.borderColor = lineas.length !== buenos.length ? '#c0392b' : '';
      pref.links[t.dataset.id] = buenos;
    });
    pref.idx = {};
    guardarPref(); pintarMoods(); pintarLinks();
    aviso(malos ? '🎵 Guardado. ' + malos + ' línea(s) no eran enlaces de YouTube y se quitaron.' : '🎵 Ambientes guardados');
  }
  function actualizarBoton() {
    var a = AMBIENTES.filter(function (x) { return x.id === pref.mood; })[0];
    btn.classList.toggle('on', sonando); btn.classList.toggle('pide', bloqueado);
    btn.querySelector('.ico').textContent = a ? a.icon : '🎵';
    btn.querySelector('.txt').textContent = bloqueado ? 'Toque para iniciar la música' : (sonando ? a.nombre : 'Ambiente');
    var pb = document.getElementById('ambPlay'); if (pb) pb.textContent = sonando ? '❚❚' : '▶';
  }

  /* ── YouTube ── */
  function cargarAPI() {
    if (window.YT && window.YT.Player) { crearPlayer(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); crearPlayer(); };
    if (!document.getElementById('ytApi')) { var s = document.createElement('script'); s.id = 'ytApi'; s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
  }
  function posGuardada(info) {
    try { var p = JSON.parse(sessionStorage.getItem(POS)); if (p && p.mood === pref.mood && p.v === info.v) return Math.max(0, Math.floor(p.t)); } catch (e) {}
    return info.t || 0;
  }
  function crearPlayer() {
    var info = parsear(urlDe(pref.mood));
    if (!info) { pref.playing = false; guardarPref(); panel.classList.add('open'); aviso('Este ambiente no tiene enlace. Péguelo en "Configurar ambientes".'); return; }
    var vars = { autoplay: 1, controls: 1, rel: 0, playsinline: 1, modestbranding: 1, start: posGuardada(info) };
    var varios = listaDe(pref.mood).length > 1;
    if (info.list && /^PL|^UU|^OL/.test(info.list)) { vars.listType = 'playlist'; vars.list = info.list; }
    else if (info.v && !varios) { vars.loop = 1; vars.playlist = info.v; }   // uno solo: se repite
    if (player) { try { player.destroy(); } catch (e) {} player = null; }
    // El reproductor necesita su contenedor (YouTube lo reemplaza al destruirse)
    if (!document.getElementById('ambPlayer')) { var d = document.createElement('div'); d.id = 'ambPlayer'; panel.querySelector('.amb-video').appendChild(d); }
    listo = false;
    player = new YT.Player('ambPlayer', {
      width: '100%', height: '100%', videoId: info.v || undefined, playerVars: vars,
      events: {
        onReady: function (e) { listo = true; e.target.setVolume(pref.vol); e.target.playVideo(); setTimeout(comprobar, 1500); },
        onStateChange: function (e) {
          if (e.data === 0 && listaDe(pref.mood).length > 1) { siguiente(); return; }   // terminó: sigue con el próximo enlace
          sonando = e.data === 1; if (sonando) { bloqueado = false; pref.playing = true; guardarPref(); }
          actualizarBoton();
        },
        onError: function () {
          if (listaDe(pref.mood).length > 1) { aviso('Un enlace no está disponible en YouTube: pasando al siguiente.'); setTimeout(siguiente, 1200); }
          else aviso('YouTube no permite reproducir este video aquí. Pruebe con otro enlace.');
        }
      }
    });
    window.__ambInfo = info;
  }
  /* Si el navegador bloqueó el sonido, arranca con el primer toque (en el marco o en la página) */
  function comprobar() {
    if (!player || !listo) return;
    if (player.getPlayerState() !== 1 && pref.playing) {
      bloqueado = true; actualizarBoton();
      var unaVez = function () { document.removeEventListener('pointerdown', unaVez, true); try { document.getElementById('marco').contentDocument.removeEventListener('pointerdown', unaVez, true); } catch (e) {} reanudar(); };
      document.addEventListener('pointerdown', unaVez, true);
      try { document.getElementById('marco').contentDocument.addEventListener('pointerdown', unaVez, true); } catch (e) {}
    }
  }
  function reanudar() { bloqueado = false; actualizarBoton(); if (player && listo) { player.setVolume(pref.vol); player.playVideo(); } else cargarAPI(); }
  function tocar() { pref.playing = true; guardarPref(); if (player && listo) player.playVideo(); else cargarAPI(); }
  function pausar() { pref.playing = false; guardarPref(); if (player && listo) player.pauseVideo(); sonando = false; actualizarBoton(); }
  function siguiente() {
    var l = listaDe(pref.mood); if (l.length < 2) return;
    pref.idx = pref.idx || {}; pref.idx[pref.mood] = ((pref.idx[pref.mood] || 0) + 1) % l.length; pref.playing = true; guardarPref();
    try { sessionStorage.removeItem(POS); } catch (e) {}
    pintarAhora(); cargarAPI();
  }
  function elegirMood(id) {
    if (!urlDe(id)) { pref.mood = id; guardarPref(); pintarMoods(); document.querySelector('.amb-cfg').open = true; var inp = document.querySelector('#ambLinks textarea[data-id="' + id + '"]'); if (inp) inp.focus(); return; }
    pref.mood = id; pref.playing = true; guardarPref();
    try { sessionStorage.removeItem(POS); } catch (e) {}
    pintarMoods(); actualizarBoton(); cargarAPI();
  }
  /* Guarda la posición (para volver a este módulo o recargar la página) */
  function guardarPos() {
    if (!player || !listo || !window.__ambInfo || !POS) return;
    try { sessionStorage.setItem(POS, JSON.stringify({ mood: pref.mood, v: window.__ambInfo.v, t: player.getCurrentTime() || 0 })); } catch (e) {}
  }
  setInterval(guardarPos, 3000);
  window.addEventListener('pagehide', guardarPos);

  /* ── El marco: abre la página pedida y sigue su navegación ── */
  function iniciarMarco() {
    window.__marcoModulo = true;   // las páginas de adentro saben que están en el marco (aunque la dirección se vea limpia)
    var marco = document.getElementById('marco');
    var p = new URLSearchParams(location.search).get('p') || 'metas.html';
    if (!/^[\w\-]+\.html([?#].*)?$/.test(p) || FUERA.test(p.split(/[?#]/)[0])) p = 'metas.html';
    marco.addEventListener('load', function () {
      var w = marco.contentWindow, ruta, pag;
      try { pag = w.location.pathname.split('/').pop(); ruta = pag + w.location.search + w.location.hash; } catch (e) { return; }
      if (FUERA.test(pag)) { location.href = pag; return; }          // salió del módulo (menú principal o sesión)
      try { document.title = w.document.title; } catch (e) {}
      var limpia = window.direccionLimpia && window.direccionLimpia(ruta);   // se ve empresasfernandez.co/metas?esp=lab
      history.replaceState(null, '', limpia || 'modulo.html?p=' + encodeURIComponent(ruta));
      irAModulo(moduloDe(pag, w.location.search));
      // Avisos de la página que deben verse aunque el reproductor esté en el marco
      try { w.document.addEventListener('click', function (e) { if (!panel.contains(e.target)) panel.classList.remove('open'); }); } catch (e) {}
    });
    marco.src = p;
  }
  /* Mientras la página tenga una ventana abierta (formulario), el botón se esconde para no taparla */
  if (MUSICA) setInterval(function () {
    var abierta = false;
    try { abierta = !!document.getElementById('marco').contentDocument.querySelector('.overlay.open, .umodal-overlay.open, #candado:not([style*="none"])'); } catch (e) {}
    btn.style.display = abierta ? 'none' : '';
    if (abierta) panel.classList.remove('open');
  }, 400);

  window.Ambiente = { tocar: tocar, pausar: pausar, elegir: elegirMood, ambientes: AMBIENTES };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { montar(); iniciarMarco(); }); else { montar(); iniciarMarco(); }
})();
