/* ════════ MENÚ LATERAL de las páginas de aseo (aseo.html y unidades.html) ════════
   Mismo estilo del menú de los módulos: Menú principal, Permisos e incapacidades,
   Mis directrices y observaciones, Reglamento interno y Mi perfil y clave. */
(function () {
  if (window.__menuLateral) return; window.__menuLateral = true;
  var esp = /(^|[?&])esp=lab/.test(location.search) ? 'lab' : 'ips';
  var pag = location.pathname.split('/').pop();
  try { sessionStorage.setItem('ultimo_modulo', pag + location.search); } catch (e) {}   // para que «Volver» regrese aquí
  function yo() { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'); return (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x && x.id === uid; })[0] || {}; } catch (e) { return {}; } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = document.createElement('style');
  css.textContent =
    '.ml-side{position:fixed;left:0;top:0;bottom:0;width:230px;background:#f2f0eb;border-right:1px solid rgba(0,0,0,.07);display:flex;flex-direction:column;z-index:50;font-family:Inter,sans-serif}' +
    '.ml-logo{padding:22px 20px 16px;border-bottom:1px solid rgba(0,0,0,.06)}.ml-logo b{font:700 16px "Playfair Display",serif;color:#2b2a26;display:block}.ml-logo span{font-size:10px;letter-spacing:2px;color:#8a867c;text-transform:uppercase}' +
    '.ml-nav{flex:1;overflow:auto;padding:12px 10px}.ml-nav a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:9px;color:#4a463e;text-decoration:none;font-size:13.5px;cursor:pointer}' +
    '.ml-nav a:hover{background:rgba(180,154,98,.12)}.ml-nav a.on{background:rgba(180,154,98,.18);color:#6b5a2e;font-weight:600}.ml-nav .ml-div{height:1px;background:rgba(0,0,0,.07);margin:8px 4px}' +
    '.ml-pie{padding:12px 14px 18px;border-top:1px solid rgba(0,0,0,.06)}.ml-pie .ml-u{font-size:13px;font-weight:600;color:#2b2a26}.ml-pie .ml-r{font-size:11px;color:#8a867c;margin-bottom:10px}' +
    '.ml-pie button{width:100%;padding:9px;border-radius:9px;border:1px solid rgba(180,154,98,.4);background:rgba(255,255,255,.6);color:#8a7444;font:600 13px Inter,sans-serif;cursor:pointer}' +
    '@media(min-width:900px){body.ml-con{padding-left:230px}body.ml-con #btnVolver,body.ml-con .volver-ml{display:none!important}}' +
    '@media(max-width:899px){.ml-side{position:static;width:auto;border-right:0;border-bottom:1px solid rgba(0,0,0,.07)}.ml-logo,.ml-pie{display:none}.ml-nav{display:flex;flex-wrap:wrap;gap:4px;padding:8px}.ml-nav a{padding:7px 10px;font-size:12.5px}.ml-nav .ml-div{display:none}}';
  document.head.appendChild(css);
  function poner() {
    if (document.getElementById('mlSide')) return;
    var u = yo();
    var items = [
      ['inicio.html', '🏠', 'Menú principal', false],
      ['div'],
      ['aseo.html' + (esp === 'lab' ? '?esp=lab' : ''), '🧹', 'Aseo y servicios generales', pag === 'aseo.html'],
      ['unidades.html', '🦷', 'Aseo de unidades y cubículos', pag === 'unidades.html'],
      ['div'],
      ['solicitudes.html?esp=' + esp, '🙋', 'Permisos e incapacidades', false],
      ['directrices.html?esp=' + esp, '🔔', 'Mis directrices y observaciones', false],
      ['reglamento.html?esp=' + esp, '📘', 'Reglamento interno', false],
      ['estandares.html', '📑', 'Estándares de la clínica', false],
      ['#perfil', '👤', 'Mi perfil y clave', false]
    ];
    // Cada módulo de aseo va aparte: en su menú solo aparece él mismo (pedido del Dr. Leo, 10 dic 2026)
    if (esp !== 'ips') items = items.filter(function (x) { return x[0] !== 'estandares.html'; });   // los estándares son de la clínica
    items = items.filter(function (x) { return !(/^aseo\.html/.test(x[0]) && pag !== 'aseo.html') && !(/^unidades\.html/.test(x[0]) && pag !== 'unidades.html'); });
    var a = document.createElement('aside'); a.className = 'ml-side'; a.id = 'mlSide';
    a.innerHTML = '<div class="ml-logo"><b>' + (esp === 'lab' ? 'Laboratorio Fernández' : 'IPS Fernández O&amp;M') + '</b><span>' + (pag === 'unidades.html' ? 'Aseo de unidades' : 'Servicios generales') + '</span></div><nav class="ml-nav">' +
      items.map(function (x) {
        if (x[0] === 'div') return '<div class="ml-div"></div>';
        var href = x[0] === 'inicio.html' ? '#inicio' : x[0];
        return '<a href="' + href + '" class="' + (x[3] ? 'on' : '') + '" data-ml="' + esc(x[0]) + '"><span>' + x[1] + '</span> ' + x[2] + '</a>';
      }).join('') + '</nav>' +
      '<div class="ml-pie"><div class="ml-u">' + esc(u.nombre || '') + '</div><div class="ml-r">' + esc(u.email || '') + '</div><button type="button" data-ml="salir">→ Cerrar sesión</button></div>';
    a.addEventListener('click', function (e) {
      var t = e.target.closest('[data-ml]'); if (!t) return;
      var k = t.getAttribute('data-ml');
      if (k === 'inicio.html') { e.preventDefault(); (window.top || window).location.href = 'inicio.html'; }
      else if (k === '#perfil') {
        e.preventDefault();
        var abrir = function () { if (window.Perfil) Perfil.abrir(); };
        if (window.Perfil) abrir(); else { var s = document.createElement('script'); s.src = 'perfil.js?v=5'; s.onload = abrir; document.head.appendChild(s); }
      }
      else if (k === 'salir') {
        if (window.Nube && Nube.salir) { Nube.salir(true); return; }
        ['crm_sesion', 'crm_rol', 'crm_usuario'].forEach(function (x) { localStorage.removeItem(x); sessionStorage.removeItem(x); });
        (window.top || window).location.href = 'index.html';
      }
    });
    document.body.insertBefore(a, document.body.firstChild);
    document.body.classList.add('ml-con');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner); else poner();
})();
