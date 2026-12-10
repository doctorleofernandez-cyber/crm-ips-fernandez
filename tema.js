/* ══════════════════════════════════════════════════════════
   APARIENCIA POR USUARIO — tema (claro / oscuro / sistema) y
   tamaño de letra. Cada persona escoge la suya:
   - Se guarda en 'apariencia_<correo>' (viaja por la nube, así
     le sigue a cualquier aparato donde entre).
   - Copia local en 'tema_ips' / 'letra_ips' para la pantalla
     de entrada (antes de saber quién es).
   - Botón «🎨 Apariencia» en el pie del menú lateral, para
     todos los usuarios, aunque no tengan permiso de Ajustes.
   ══════════════════════════════════════════════════════════ */
(function () {
  var LETRAS = { pequena: 0.92, normal: 1, grande: 1.1, muy: 1.2 };
  var NOMBRES_LETRA = { pequena: 'Pequeña', normal: 'Normal', grande: 'Grande', muy: 'Muy grande' };
  var pagina = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  pagina = decodeURIComponent(pagina);

  function correo() {
    try {
      var s = JSON.parse(localStorage.getItem('sb_sesion') || sessionStorage.getItem('sb_sesion') || 'null');
      return (s && s.email || '').toLowerCase();
    } catch (e) { return ''; }
  }
  function clave() { var c = correo(); return c ? 'apariencia_' + c : ''; }

  function leer() {
    var p = {}, k = clave();
    try { if (k) p = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) {}
    /* Con sesión, cada usuario arranca en lo predeterminado (claro, normal)
       y no hereda lo que escogió otra persona en el mismo aparato. */
    var base = k ? { tema: 'claro', letra: 'normal' }
                 : { tema: localStorage.getItem('tema_ips') || 'claro', letra: localStorage.getItem('letra_ips') || 'normal' };
    return {
      tema: ({ claro: 1, oscuro: 1, sistema: 1 })[p.tema] ? p.tema : base.tema,
      letra: LETRAS[p.letra] ? p.letra : (LETRAS[base.letra] ? base.letra : 'normal')
    };
  }

  function aplicar() {
    var p = leer(), t = p.tema;
    if (t === 'sistema') t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
    var html = document.documentElement;
    html.setAttribute('data-theme', t);
    html.setAttribute('data-pagina', pagina);
    /* modulo.html solo enmarca la página: el tamaño se aplica dentro, no dos veces */
    if (pagina !== 'modulo') html.style.zoom = LETRAS[p.letra] === 1 ? '' : String(LETRAS[p.letra]);
    pintarMenu();
  }

  function guardar(cambios) {
    var p = leer();
    for (var x in cambios) p[x] = cambios[x];
    var k = clave();
    try {
      if (k) localStorage.setItem(k, JSON.stringify(p));
      localStorage.setItem('tema_ips', p.tema);
      localStorage.setItem('letra_ips', p.letra);
    } catch (e) {}
    aplicar();
    /* Avisar al marco (modulo.html) o a la página interna */
    try { if (window.parent !== window && window.parent.Apariencia) window.parent.Apariencia.refrescar(); } catch (e) {}
    try { var f = document.querySelector('iframe'); if (f && f.contentWindow && f.contentWindow.Apariencia) f.contentWindow.Apariencia.refrescar(); } catch (e) {}
  }

  window.Apariencia = { leer: leer, guardar: guardar, refrescar: aplicar, LETRAS: NOMBRES_LETRA };
  /* Compatibilidad con Ajustes y páginas antiguas */
  window.aplicarTema = function (tema) { guardar({ tema: tema }); };

  aplicar();

  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === 'tema_ips' || e.key === 'letra_ips' || e.key.indexOf('apariencia_') === 0) aplicar();
  });
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', aplicar);

  /* ── Botón «🎨 Apariencia» en el pie del menú lateral ── */
  var CSS = [
    '.apar-wrap{position:relative;margin-bottom:8px}',
    '.apar-btn{width:100%;background:transparent;border:1px solid rgba(0,0,0,0.10);border-radius:8px;padding:7px 10px;font:inherit;font-size:12.5px;color:#6b6457;cursor:pointer;text-align:center}',
    '.apar-btn:hover{border-color:rgba(180,154,98,0.5);color:#8a7444}',
    '.apar-pop{display:none;position:absolute;left:0;right:0;bottom:calc(100% + 8px);background:#fff;border:1px solid rgba(180,154,98,0.35);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,0.14);padding:12px;z-index:60;text-align:left}',
    '.apar-wrap.abierto .apar-pop{display:block}',
    '.apar-tit{font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#9a8a68;font-weight:700;margin:2px 0 7px}',
    '.apar-fila{display:flex;gap:5px;margin-bottom:10px}',
    '.apar-fila.temas{flex-direction:column}',
    '.apar-fila.temas .apar-op{text-align:left;padding:8px 10px}',
    '.apar-op{flex:1;min-width:0;border:1px solid rgba(0,0,0,0.10);background:#faf9f6;border-radius:8px;padding:7px 6px;font:inherit;font-size:12px;color:#4a4439;cursor:pointer;white-space:nowrap}',
    '.apar-op.sel{border-color:#b49a62;background:rgba(180,154,98,0.14);color:#7a6334;font-weight:700}',
    '.apar-nota{font-size:10.5px;color:#9a917f;line-height:1.35;margin-top:2px}',
    'html[data-theme="oscuro"] .apar-btn{border-color:var(--o-borde-fuerte,rgba(255,255,255,.14));color:var(--o-sub,#bab4a8)}',
    'html[data-theme="oscuro"] .apar-btn:hover{border-color:rgba(214,181,108,0.55);color:var(--o-dorado,#d6b56c)}',
    'html[data-theme="oscuro"] .apar-pop{background:var(--o-elev,#27272b);border-color:var(--o-borde-dorado,rgba(214,181,108,.38));box-shadow:0 12px 32px rgba(0,0,0,0.5)}',
    'html[data-theme="oscuro"] .apar-tit{color:var(--o-tenue,#9f998d)}',
    'html[data-theme="oscuro"] .apar-wrap .apar-op{background:var(--o-boton,rgba(255,255,255,.06))!important;border:1px solid var(--o-borde-fuerte,rgba(255,255,255,.14))!important;color:var(--o-cuerpo,#dcd7cd)!important}',
    'html[data-theme="oscuro"] .apar-wrap .apar-op.sel{border-color:var(--o-dorado,#d6b56c)!important;background:rgba(214,181,108,0.16)!important;color:var(--o-dorado-claro,#e8cf94)!important}',
    'html[data-theme="oscuro"] .apar-nota{color:var(--o-tenue,#9f998d)}'
  ].join('\n');

  function pintarMenu() {
    var p = leer();
    document.querySelectorAll('.apar-op').forEach(function (b) {
      b.classList.toggle('sel', !!((b.dataset.tema && b.dataset.tema === p.tema) || (b.dataset.letra && b.dataset.letra === p.letra)));
    });
  }

  /* Apariencia y sonido viven en Ajustes → Apariencia. Solo quien NO puede entrar a
     Ajustes de su módulo los conserva al pie del menú (para no quedarse sin ellos). */
  window.controlesEnAjustes = function () {
    return true;   // 10 dic 2026: ya no van al pie del menú; están en «Mi perfil y clave» (Menú principal) y en Ajustes
    if (/ajustes\.html$/.test(location.pathname)) return true;
    try {
      var esp = window.espacioDePagina && window.espacioDePagina();
      if (!esp || typeof puedeAcceder !== 'function') return false;
      return puedeAcceder('ajustes_' + esp);
    } catch (e) { return false; }
  };
  function ponerBoton() {
    var pie = document.querySelector('.sidebar-footer');
    if (!pie || pie.querySelector('.apar-wrap')) return;
    if (window.controlesEnAjustes()) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var w = document.createElement('div'); w.className = 'apar-wrap';
    w.innerHTML =
      '<div class="apar-pop" role="dialog" aria-label="Apariencia">' +
        '<div class="apar-tit">Modo de color</div>' +
        '<div class="apar-fila temas">' +
          '<button type="button" class="apar-op" data-tema="claro">☀️ Claro</button>' +
          '<button type="button" class="apar-op" data-tema="oscuro">🌙 Oscuro</button>' +
          '<button type="button" class="apar-op" data-tema="sistema">🖥 Sistema</button>' +
        '</div>' +
        '<div class="apar-tit">Tamaño de letra</div>' +
        '<div class="apar-fila">' +
          '<button type="button" class="apar-op" data-letra="pequena" style="font-size:10.5px">A</button>' +
          '<button type="button" class="apar-op" data-letra="normal" style="font-size:12px">A</button>' +
          '<button type="button" class="apar-op" data-letra="grande" style="font-size:14px">A</button>' +
          '<button type="button" class="apar-op" data-letra="muy" style="font-size:16px">A</button>' +
        '</div>' +
        '<div class="apar-nota">Solo cambia para usted: cada usuario tiene su propia apariencia.</div>' +
      '</div>' +
      '<button type="button" class="apar-btn" aria-haspopup="dialog">🎨 Apariencia</button>';
    var salir = pie.querySelector('.animo-btn-sonido') || pie.querySelector('.logout-btn');
    pie.insertBefore(w, salir || null);
    w.querySelector('.apar-btn').addEventListener('click', function (e) { e.stopPropagation(); w.classList.toggle('abierto'); });
    w.querySelectorAll('.apar-op').forEach(function (b) {
      b.title = b.dataset.letra ? 'Letra ' + NOMBRES_LETRA[b.dataset.letra].toLowerCase() : 'Modo ' + b.textContent.replace(/^\S+\s/, '').toLowerCase();
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        guardar(b.dataset.tema ? { tema: b.dataset.tema } : { letra: b.dataset.letra });
      });
    });
    document.addEventListener('click', function (e) { if (!w.contains(e.target)) w.classList.remove('abierto'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') w.classList.remove('abierto'); });
    pintarMenu();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ponerBoton); else ponerBoton();
  /* animo.js pone su botón después: reintentar una vez por si el pie aún no existía */
  window.addEventListener('load', ponerBoton);
})();
