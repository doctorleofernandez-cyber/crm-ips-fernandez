/* ════════ MÚSICA DE AMBIENTE (YouTube) ════════
   Reproductor pequeño con varios ambientes (estados de ánimo). Cada ambiente
   tiene un enlace de YouTube que el usuario puede cambiar. Arranca al ingresar
   al sistema (si está activado) y, al cambiar de página, sigue desde el mismo
   punto. Si el navegador bloquea el sonido, continúa con el primer toque.
   Preferencias en 'ambiente' (localStorage); posición en 'ambiente_pos'. */
(function () {
  if (window.__ambiente) return;
  window.__ambiente = true;

  var AMBIENTES = [
    { id: 'concentracion', icon: '🎧', nombre: 'Concentración', url: 'https://www.youtube.com/watch?v=DtYrxTp_1fA&t=284s' },
    { id: 'calma',         icon: '🌿', nombre: 'Calma',         url: '' },
    { id: 'energia',       icon: '⚡', nombre: 'Energía',       url: '' },
    { id: 'cafe',          icon: '☕', nombre: 'Café',          url: '' },
    { id: 'clasica',       icon: '🎻', nombre: 'Clásica',       url: '' }
  ];
  /* Cada usuario tiene su música, y cada módulo la suya (Clínica, Laboratorio y
     Gestión Humana): 'ambiente:<usuario>:<módulo>'. En el inicio no suena. */
  var pagina = location.pathname.split('/').pop() || 'index.html';
  var MODULO = /gestion-humana/.test(pagina) ? 'gh'
    : (/(^laboratorio|-lab)\.html$/.test(pagina) || /esp=lab/.test(location.search)) ? 'lab'
    : /^inicio\.html$/.test(pagina) ? 'inicio' : 'ips';
  // La música solo funciona dentro de los módulos (no en el inicio ni en la entrada)
  if (MODULO === 'inicio' || pagina === 'index.html') { try { sessionStorage.removeItem('amb_modulo'); } catch (e) {} return; }
  var NOMBRE_MODULO = { ips: 'Clínica Dental', lab: 'Laboratorio Dental', gh: 'Gestión Humana' }[MODULO];
  var UID = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario') || 'u_owner';
  var KEY = 'ambiente:' + UID + ':' + MODULO, POS = 'ambiente_pos:' + UID + ':' + MODULO;
  function nombreUsuario() { try { var u = (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === UID; })[0]; return u ? u.nombre : ''; } catch (e) { return ''; } }

  function leer() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { p = null; }
    // Primera vez en este módulo: parte de los enlaces que la persona ya tenía (si los había)
    if (!p) { try { var viejo = JSON.parse(localStorage.getItem('ambiente')) || {}; p = { links: viejo.links || {}, vol: viejo.vol, auto: viejo.auto }; } catch (e) { p = {}; } }
    p.links = p.links || {};
    if (!p.mood) p.mood = 'concentracion';
    if (p.vol == null) p.vol = 35;
    if (p.auto == null) p.auto = true;
    return p;
  }
  function guardarPref(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function urlDe(id, p) { var a = AMBIENTES.filter(function (x) { return x.id === id; })[0]; return (p.links[id] != null ? p.links[id] : (a ? a.url : '')) || ''; }
  /* Extrae el video, la lista y el segundo de inicio de un enlace de YouTube */
  function parsear(url) {
    if (!url) return null;
    var v = null, list = null, t = 0, m;
    if ((m = url.match(/[?&]v=([\w-]{11})/))) v = m[1];
    else if ((m = url.match(/youtu\.be\/([\w-]{11})/))) v = m[1];
    else if ((m = url.match(/(?:embed|shorts|live)\/([\w-]{11})/))) v = m[1];
    if ((m = url.match(/[?&]list=([\w-]+)/))) list = m[1];
    if ((m = url.match(/[?&#]t=(\d+)h?(\d+)?m?(\d+)?s?/))) {
      var mm = url.match(/[?&#]t=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?/);
      t = mm ? (Number(mm[1] || 0) * 3600 + Number(mm[2] || 0) * 60 + Number(mm[3] || 0)) : 0;
    }
    if (!v && !list) return null;
    return { v: v, list: list, t: t };
  }

  var pref = leer(), player = null, listo = false, bloqueado = false, sonando = false;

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
    '.amb-panel.oculto{left:-9999px}',
    '.amb-tit{font:700 15px "Playfair Display",serif;color:#2b2a26;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center}',
    '.amb-video{width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#111;margin-bottom:10px}.amb-video iframe{width:100%;height:100%;border:0}',
    '.amb-moods{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px}',
    '.amb-mood{border:1px solid rgba(0,0,0,0.1);background:#faf9f6;border-radius:10px;padding:7px 2px;font-size:18px;cursor:pointer;text-align:center;line-height:1.1}.amb-mood span{display:block;font-size:9.5px;color:#6b675e;margin-top:3px}',
    '.amb-mood.sel{border-color:#b49a62;background:rgba(180,154,98,0.14)}.amb-mood.vacio{opacity:.45}',
    '.amb-ctrl{display:flex;align-items:center;gap:10px}.amb-ctrl button{border:none;background:#b49a62;color:#2b2a26;font-weight:800;border-radius:50%;width:38px;height:38px;cursor:pointer;font-size:15px;flex-shrink:0}',
    '.amb-ctrl input[type=range]{flex:1;accent-color:#b49a62}',
    '.amb-cfg{margin-top:10px;font-size:12px}.amb-cfg summary{cursor:pointer;color:#8a7444;font-weight:600}',
    '.amb-cfg label{display:block;margin-top:8px;color:#6b675e}.amb-cfg input[type=text]{width:100%;margin-top:3px;padding:7px 9px;border:1px solid rgba(0,0,0,0.12);border-radius:7px;font-size:12px}',
    '.amb-cfg .fila{display:flex;align-items:center;gap:6px;margin-top:10px;color:#2b2a26}',
    '.amb-nota{font-size:10.5px;color:#8a867c;margin-top:8px;line-height:1.4}',
    '@media (min-width:761px){body:has(.sidebar) .amb-btn,body:has(.sidebar) .amb-panel{left:240px}}',
    '@media (max-width:760px){.amb-btn{left:12px;bottom:12px;padding:9px 12px}.amb-btn .txt{display:none}.amb-panel{left:12px;bottom:60px}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── Interfaz ── */
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'amb-btn';
  btn.innerHTML = '<span class="eq"><i></i><i></i><i></i></span><span class="ico">🎵</span><span class="txt">Ambiente</span>';
  var panel = document.createElement('div');
  panel.className = 'amb-panel';
  panel.innerHTML =
    '<div class="amb-tit"><span>🎵 Música · <span style="color:#b49a62">' + NOMBRE_MODULO + '</span></span> <span style="font:600 11px Inter;color:#8a867c;cursor:pointer" id="ambCerrar">✕</span></div>' +
    '<div style="font-size:11px;color:#8a867c;margin:-6px 0 10px">Su música personal para este módulo' + (nombreUsuario() ? ' · ' + nombreUsuario() : '') + '. No cambia la de nadie más.</div>' +
    '<div class="amb-video"><div id="ambPlayer"></div></div>' +
    '<div class="amb-moods" id="ambMoods"></div>' +
    '<div class="amb-ctrl"><button type="button" id="ambPlay">▶</button><span style="font-size:14px">🔈</span><input type="range" id="ambVol" min="0" max="100" /></div>' +
    '<details class="amb-cfg"><summary>⚙ Configurar ambientes</summary><div id="ambLinks"></div>' +
    '<div class="fila"><input type="checkbox" id="ambAuto" /> <span>Iniciar la música al entrar a ' + NOMBRE_MODULO + '</span></div>' +
    '<button type="button" id="ambGuardar" style="margin-top:10px;width:100%;padding:8px;border:none;border-radius:8px;background:#2b2a26;color:#fff;font-weight:600;cursor:pointer">Guardar enlaces</button>' +
    '<div class="amb-nota">Pegue el enlace de YouTube de cada ambiente (video o lista de reproducción). Si la música va a sonar para pacientes, recuerde la licencia de comunicación pública (SAYCO-ACINPRO).</div></details>';
  function montar() {
    document.body.appendChild(btn); document.body.appendChild(panel);
    pintarMoods(); pintarLinks();
    document.getElementById('ambVol').value = pref.vol;
    document.getElementById('ambAuto').checked = !!pref.auto;
    btn.onclick = function (e) { e.stopPropagation(); if (bloqueado) { reanudar(); return; } panel.classList.toggle('open'); };
    document.getElementById('ambCerrar').onclick = function () { panel.classList.remove('open'); };
    document.getElementById('ambPlay').onclick = function () { sonando ? pausar() : tocar(); };
    document.getElementById('ambVol').oninput = function () { pref.vol = Number(this.value); guardarPref(pref); if (player && listo) player.setVolume(pref.vol); };
    document.getElementById('ambAuto').onchange = function () { pref.auto = this.checked; guardarPref(pref); };
    document.getElementById('ambGuardar').onclick = guardarLinks;
    // Cerrar al tocar fuera (ignorando elementos que se acaban de redibujar dentro del panel)
    document.addEventListener('click', function (e) { if (!document.contains(e.target)) return; if (!panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) panel.classList.remove('open'); });
    actualizarBoton();
    var anterior = sessionStorage.getItem('amb_modulo');
    sessionStorage.setItem('amb_modulo', MODULO);
    if (anterior !== MODULO) {        // acaba de entrar a este módulo (o de iniciar sesión)
      if (pref.auto && urlDe(pref.mood, pref)) { pref.playing = true; guardarPref(pref); }
      else if (pref.playing && !pref.auto) { pref.playing = false; guardarPref(pref); }
    }
    if (pref.playing) cargarAPI();   // suena (o sigue sonando desde la página anterior del mismo módulo)
  }
  function pintarMoods() {
    document.getElementById('ambMoods').innerHTML = AMBIENTES.map(function (a) {
      return '<div class="amb-mood' + (a.id === pref.mood ? ' sel' : '') + (urlDe(a.id, pref) ? '' : ' vacio') + '" data-id="' + a.id + '" title="' + a.nombre + '">' + a.icon + '<span>' + a.nombre + '</span></div>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('.amb-mood'), function (el) { el.onclick = function () { elegirMood(el.dataset.id); }; });
  }
  function pintarLinks() {
    document.getElementById('ambLinks').innerHTML = AMBIENTES.map(function (a) {
      return '<label>' + a.icon + ' ' + a.nombre + '<input type="text" data-id="' + a.id + '" value="' + (urlDe(a.id, pref) || '').replace(/"/g, '&quot;') + '" placeholder="https://www.youtube.com/watch?v=…" /></label>';
    }).join('');
  }
  function guardarLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('#ambLinks input'), function (i) {
      var v = i.value.trim();
      if (v && !parsear(v)) { i.style.borderColor = '#c0392b'; return; }
      i.style.borderColor = ''; pref.links[i.dataset.id] = v;
    });
    guardarPref(pref); pintarMoods();
    if (window.avisoFlotante) window.avisoFlotante('🎵 Ambientes guardados');
  }
  function actualizarBoton() {
    var a = AMBIENTES.filter(function (x) { return x.id === pref.mood; })[0];
    btn.classList.toggle('on', sonando); btn.classList.toggle('pide', bloqueado);
    btn.querySelector('.ico').textContent = a ? a.icon : '🎵';
    btn.querySelector('.txt').textContent = bloqueado ? 'Toque para seguir la música' : (sonando ? a.nombre : 'Ambiente');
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
    try { var p = JSON.parse(sessionStorage.getItem(POS)); if (p && p.mood === pref.mood && p.v === info.v) return Math.max(0, Math.floor(p.t + (Date.now() - p.ts) / 1000 * (p.sonando ? 1 : 0))); } catch (e) {}
    return info.t || 0;
  }
  function crearPlayer() {
    var info = parsear(urlDe(pref.mood, pref));
    if (!info) { pref.playing = false; guardarPref(pref); panel.classList.add('open'); if (window.avisoFlotante) window.avisoFlotante('Este ambiente no tiene enlace. Péguelo en "Configurar ambientes".'); return; }
    var vars = { autoplay: 1, controls: 1, rel: 0, playsinline: 1, modestbranding: 1, start: posGuardada(info) };
    if (info.list && /^PL|^UU|^OL/.test(info.list)) { vars.listType = 'playlist'; vars.list = info.list; }
    else if (info.v) { vars.loop = 1; vars.playlist = info.v; }
    if (player) { try { player.destroy(); } catch (e) {} player = null; }
    listo = false;
    player = new YT.Player('ambPlayer', {
      width: '100%', height: '100%', videoId: info.v || undefined, playerVars: vars,
      events: {
        onReady: function (e) { listo = true; e.target.setVolume(pref.vol); e.target.playVideo(); setTimeout(comprobar, 1500); },
        onStateChange: function (e) {
          sonando = e.data === 1; if (sonando) { bloqueado = false; pref.playing = true; guardarPref(pref); }
          actualizarBoton();
        },
        onError: function () { if (window.avisoFlotante) window.avisoFlotante('YouTube no permite reproducir este video aquí. Pruebe con otro enlace.'); }
      }
    });
    window.__ambInfo = info;
  }
  /* Si el navegador bloqueó el sonido, se continúa con el primer toque en la página */
  function comprobar() {
    if (!player || !listo) return;
    var st = player.getPlayerState();
    if (st !== 1 && pref.playing) {
      bloqueado = true; actualizarBoton();
      var unaVez = function () { document.removeEventListener('pointerdown', unaVez, true); reanudar(); };
      document.addEventListener('pointerdown', unaVez, true);
    }
  }
  function reanudar() { bloqueado = false; actualizarBoton(); if (player && listo) { player.setVolume(pref.vol); player.playVideo(); } else cargarAPI(); }
  function tocar() { pref.playing = true; guardarPref(pref); if (player && listo) player.playVideo(); else cargarAPI(); }
  function pausar() { pref.playing = false; guardarPref(pref); if (player && listo) player.pauseVideo(); sonando = false; actualizarBoton(); }
  function elegirMood(id) {
    if (!urlDe(id, pref)) { pref.mood = id; guardarPref(pref); pintarMoods(); document.querySelector('.amb-cfg').open = true; var inp = document.querySelector('#ambLinks input[data-id="' + id + '"]'); if (inp) inp.focus(); return; }
    pref.mood = id; pref.playing = true; guardarPref(pref);
    try { sessionStorage.removeItem(POS); } catch (e) {}
    pintarMoods(); actualizarBoton(); cargarAPI(); if (player && listo) crearPlayer();
  }
  /* Guarda la posición para seguir en la próxima página */
  function guardarPos() {
    if (!player || !listo || !window.__ambInfo) return;
    try { sessionStorage.setItem(POS, JSON.stringify({ mood: pref.mood, v: window.__ambInfo.v, t: player.getCurrentTime() || 0, ts: Date.now(), sonando: sonando })); } catch (e) {}
  }
  setInterval(guardarPos, 2000);
  window.addEventListener('pagehide', guardarPos);
  window.addEventListener('beforeunload', guardarPos);

  window.Ambiente = { tocar: tocar, pausar: pausar, elegir: elegirMood, ambientes: AMBIENTES };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();
