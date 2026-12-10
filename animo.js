/* ════════ ÁNIMO: sonidos, celebraciones y frases para todo el sistema ════════
   Uso desde cualquier módulo:
     Animo.clic()                       → clic suave al guardar o elegir
     Animo.exito(grande)                → melodía corta de logro
     Animo.celebrar({ emoji, titulo, sub, premio, grande })
                                        → tarjeta con estrellas + sonido
     Animo.frase()                      → frase motivadora al azar
   Los sonidos se apagan/prenden con el botón 🔊 de la barra lateral
   (se recuerda en 'sonido_sistema'). Sin archivos: todo es Web Audio. */
(function () {
  var KEY = 'sonido_sistema';
  // Migra la preferencia vieja del módulo de Metas
  try {
    if (localStorage.getItem(KEY) === null && localStorage.getItem('metas_sonido')) {
      localStorage.setItem(KEY, localStorage.getItem('metas_sonido'));
    }
  } catch (e) {}

  var FRASES = [
    '¡Cada paso cuenta! 🙌', '¡Qué buen trabajo! 💪', '¡Así se hace, equipo! 🚀',
    '¡Vas con toda! ⭐', '¡Imparables! 🔥', '¡Excelente! Sigue así 👏',
    '¡El equipo IPS brilla! ✨', '¡Un logro más! 🎯'
  ];

  /* ── Estilos de la celebración (se inyectan una sola vez) ── */
  var css = document.createElement('style');
  css.textContent = [
    '.animo-capa{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;pointer-events:none}',
    '.animo-capa.show{display:flex}',
    '.animo-card{background:rgba(26,18,8,0.93);border:1px solid rgba(180,154,98,0.55);border-radius:18px;padding:26px 36px;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,0.45);animation:animoPop .45s cubic-bezier(.2,1.3,.4,1);max-width:90vw}',
    '.animo-emoji{font-size:56px;line-height:1;margin-bottom:10px;animation:animoBounce .6s ease}',
    '.animo-titulo{font-family:"Playfair Display",serif;font-size:27px;font-weight:700;color:#b49a62;margin-bottom:6px}',
    '.animo-sub{font-size:14px;color:#efece5;max-width:300px;margin:0 auto}',
    '.animo-premio{margin-top:12px;display:inline-block;background:#b49a62;color:#2b2a26;font-weight:800;font-size:15px;padding:5px 16px;border-radius:999px}',
    '.animo-card.chica{padding:16px 26px}.animo-card.chica .animo-emoji{font-size:40px;margin-bottom:6px}.animo-card.chica .animo-titulo{font-size:21px}',
    '@keyframes animoPop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}',
    '@keyframes animoBounce{0%{transform:scale(0)}60%{transform:scale(1.28)}100%{transform:scale(1)}}',
    '.animo-star{position:fixed;left:50%;top:50%;font-size:26px;pointer-events:none;animation:animoStar 1.15s ease-out forwards}',
    '@keyframes animoStar{0%{transform:translate(-50%,-50%) scale(.4) rotate(0);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.1) rotate(var(--rot));opacity:0}}',
    '.animo-btn-sonido{width:100%;margin-bottom:8px;background:transparent;border:1px solid rgba(0,0,0,0.10);border-radius:8px;padding:7px 10px;font-size:12px;color:#6b675e;cursor:pointer;font-family:Inter,sans-serif}',
    '.animo-btn-sonido:hover{border-color:rgba(180,154,98,0.5);color:#8a7444}',
    /* Tarjetas que "se levantan" al pasar el mouse y se hunden al tocarlas */
    '.stat-card,.meta-card,.canal-card,.reto,.bono-cifra{transition:transform .18s ease,box-shadow .18s ease}',
    '.stat-card:hover,.meta-card:hover,.canal-card:hover,.reto:hover,.bono-cifra:hover{transform:translateY(-3px);box-shadow:0 8px 22px rgba(70,60,40,0.10)}',
    'button:active,.meta-card:active,.modulo:active,.nav-item:active{transform:scale(0.97)}',
    '.animo-latido{animation:animoLatido .35s ease}',
    '@keyframes animoLatido{0%{transform:scale(1)}40%{transform:scale(1.035)}100%{transform:scale(1)}}',
    '.stat-card,.canal-card,.reto,.bono-cifra,.ingresos-banner{cursor:pointer}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── Sonido ── */
  var ctx = null;
  // Despierta el audio y toca cuando esté listo; si tarda mucho, ese sonido se omite (mejor callar que sonar cortado)
  function enAudio(tocar) {
    if (ctx.state === 'running') { tocar(); return; }
    var pedido = Date.now();
    try { ctx.resume().then(function () { if (Date.now() - pedido < 300) tocar(); }).catch(function () {}); } catch (e) {}
  }
  function activo() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  /* Sonido de las teclas (al escribir y al entrar a una casilla): se apaga aparte con el botón ⌨️ de cada pantalla.
     Se guarda en la misma preferencia de este aparato: 'sin_teclas' = los demás sonidos sí, las teclas no. */
  function teclasActivas() { try { var v = localStorage.getItem(KEY); return v !== 'off' && v !== 'sin_teclas'; } catch (e) { return true; } }
  function notas(lista, paso, dur, vol, tipo) {
    if (!activo()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = ctx || new AC();
      // Suena solo cuando el audio ya despertó (si no, arranca cortado y suena como un golpe)
      enAudio(function () {
        lista.forEach(function (f, k) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = tipo; o.frequency.value = f;
          var t = ctx.currentTime + 0.015 + k * paso;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(vol, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g); g.connect(ctx.destination);
          o.start(t); o.stop(t + dur + 0.04);
        });
      });
    } catch (e) { /* si el navegador bloquea el audio, no pasa nada */ }
  }
  // (si el toque del botón acaba de sonar, no repite)
  function clic() { if (Date.now() - ultimoToque < 250) return; notas([880], 0, 0.09, 0.06, 'sine'); }
  // Barrido de tono (de f1 a f2) — para abrir/cerrar ventanas
  function barrido(f1, f2, dur, vol) {
    if (!activo()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = ctx || new AC();
      enAudio(function () {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + 0.015;
        o.type = 'sine';
        o.frequency.setValueAtTime(f1, t);
        o.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + dur + 0.04);
      });
    } catch (e) {}
  }
  var SONIDOS = {
    toque:   function () { notas([1046.5], 0, 0.06, 0.045, 'sine'); },
    check:   function () { notas([987.8, 1318.5], 0.06, 0.12, 0.07, 'sine'); },
    abrir:   function () { barrido(420, 840, 0.16, 0.06); },
    cerrar:  function () { barrido(760, 380, 0.14, 0.05); },
    borrar:  function () { notas([440, 330], 0.09, 0.16, 0.07, 'triangle'); },
    navegar: function () { notas([659.25, 880], 0.07, 0.14, 0.06, 'sine'); },
    caja:    function () { notas([783.99, 1174.66], 0.05, 0.12, 0.05, 'sine'); },
    enfocar: function () { if (teclasActivas()) notas([1318.5], 0, 0.07, 0.035, 'sine'); },
    tecla:   function () { if (teclasActivas()) notas([1600 + Math.random() * 300], 0, 0.025, 0.018, 'square'); }
  };
  // Cajas (tarjetas de cifras, canales, retos, bono…) que suenan y "laten" al tocarlas
  var CAJAS = '.stat-card, .canal-card, .reto, .bono-cifra, .ingresos-banner, .metas-canal-row, .danger-row, .int-card, .notif-row';
  // Arpegio ascendente alegre (Do-Mi-Sol[-Do]), más largo si es un gran logro
  function exito(grande) {
    notas(grande ? [523.25, 659.25, 783.99, 1046.50] : [523.25, 659.25, 783.99], 0.10, 0.38, 0.20, 'triangle');
  }

  /* ── Celebración ── */
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function capa() {
    var c = document.getElementById('animoCapa');
    if (!c) { c = document.createElement('div'); c.id = 'animoCapa'; c.className = 'animo-capa'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); }
    return c;
  }
  function estrellas(cont, cantidad) {
    var lista = ['⭐', '🌟', '✨', '💫', '🎊'];
    for (var k = 0; k < cantidad; k++) {
      var s = document.createElement('div');
      s.className = 'animo-star';
      s.textContent = lista[Math.floor(Math.random() * lista.length)];
      var ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 180;
      s.style.setProperty('--dx', (Math.cos(ang) * dist) + 'px');
      s.style.setProperty('--dy', (Math.sin(ang) * dist) + 'px');
      s.style.setProperty('--rot', ((Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 240)) + 'deg');
      s.style.fontSize = (18 + Math.random() * 18) + 'px';
      s.style.animationDelay = (Math.random() * 0.15) + 's';
      cont.appendChild(s);
    }
  }
  function celebrar(o) {
    o = o || {};
    var c = capa();
    c.innerHTML =
      '<div class="animo-card ' + (o.grande ? '' : 'chica') + '">' +
        '<div class="animo-emoji">' + (o.emoji || '🎉') + '</div>' +
        '<div class="animo-titulo">' + esc(o.titulo || '¡Lo lograste!') + '</div>' +
        '<div class="animo-sub">' + esc(o.sub || frase()) + '</div>' +
        (o.premio ? '<div class="animo-premio">' + esc(o.premio) + '</div>' : '') +
      '</div>';
    estrellas(c, o.grande ? 34 : 14);
    c.classList.add('show');
    exito(!!o.grande);
    clearTimeout(c._timer);
    c._timer = setTimeout(function () { c.classList.remove('show'); c.innerHTML = ''; }, o.grande ? 2800 : 1800);
  }
  function frase() { return FRASES[Math.floor(Math.random() * FRASES.length)]; }

  /* ── Botón 🔊 en la barra lateral ── */
  function pintarBoton(b) { b.textContent = activo() ? '🔊 Sonidos activados' : '🔇 Sonidos apagados'; }
  function alternarTeclas() { try { localStorage.setItem(KEY, teclasActivas() ? 'sin_teclas' : 'on'); } catch (e) {} if (teclasActivas()) SONIDOS.tecla(); }
  function alternar() {
    try { localStorage.setItem(KEY, activo() ? 'off' : 'on'); } catch (e) {}
    document.querySelectorAll('.animo-btn-sonido').forEach(pintarBoton);
    clic();
  }
  function ponerBoton() {
    var pie = document.querySelector('.sidebar-footer');
    if (!pie || pie.querySelector('.animo-btn-sonido')) return;
    if (window.controlesEnAjustes && window.controlesEnAjustes()) return;   // está en Ajustes → Apariencia
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'animo-btn-sonido';
    b.onclick = alternar; pintarBoton(b);
    var salir = pie.querySelector('.logout-btn');
    pie.insertBefore(b, salir || null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ponerBoton); else ponerBoton();

  /* ── Botón ⌨️ flotante (abajo a la derecha, junto a Leo IA, en todas las pantallas): prende o apaga el sonido de las teclas ── */
  function pintarTeclas(b) {
    var on = teclasActivas();
    b.innerHTML = '⌨️' + (on ? '' : '<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:24px;color:#c0392b;pointer-events:none">⃠</span>');
    b.title = on ? 'Sonido de las teclas: prendido (toque para apagarlo)' : 'Sonido de las teclas: apagado (toque para prenderlo)';
    b.setAttribute('aria-label', b.title);
    b.style.opacity = on ? '0.75' : '1';
  }
  function avisoTeclas(t) {
    var a = document.getElementById('animoTeclasAviso');
    if (!a) { a = document.createElement('div'); a.id = 'animoTeclasAviso'; a.style.cssText = 'position:fixed;left:'+((document.getElementById('animoTeclas')||{}).offsetLeft+50||70)+'px;bottom:31px;z-index:2147482999;background:rgba(26,18,8,.9);color:#efece5;font:600 12.5px Inter,sans-serif;padding:7px 12px;border-radius:16px;pointer-events:none;transition:opacity .3s'; document.body.appendChild(a); }
    a.textContent = t; a.style.opacity = '1'; clearTimeout(a._t); a._t = setTimeout(function () { a.style.opacity = '0'; }, 1600);
  }
  function ponerBotonTeclas() {
    if (!document.body || document.getElementById('animoTeclas')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'animoTeclas';
    b.style.cssText = 'position:fixed;left:20px;bottom:24px;z-index:2147482999;width:40px;height:40px;border-radius:50%;border:1px solid rgba(180,154,98,.45);background:#fffaf0;box-shadow:0 4px 14px rgba(70,60,40,.18);font-size:18px;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center';
    b.onclick = function () {
      var on = teclasActivas();
      try { localStorage.setItem(KEY, on ? 'sin_teclas' : 'on'); } catch (e) {}
      pintarTeclas(b); document.querySelectorAll('.animo-btn-sonido').forEach(pintarBoton);
      avisoTeclas(on ? '🔇 Sonido de las teclas apagado' : '🔊 Sonido de las teclas prendido');
      if (!on) SONIDOS.tecla();
    };
    pintarTeclas(b);
    document.body.appendChild(b);
    // Al otro extremo de Leo IA: abajo a la izquierda, justo después del menú lateral (sin tapar «Cerrar sesión»)
    var ubicar = function () { var sb = document.querySelector('.sidebar'), r = sb && sb.getBoundingClientRect(), x = (r && r.width > 0 && r.right > 0 && getComputedStyle(sb).display !== 'none' && r.right < innerWidth * 0.6) ? r.right + 20 : 20; b.style.left = Math.round(x) + 'px'; };
    ubicar(); window.addEventListener('resize', ubicar); setTimeout(ubicar, 600);
    window.addEventListener('storage', function (e) { if (e.key === KEY) pintarTeclas(b); });
  }
  // El botón flotante ⌨️ se quitó (estorbaba, 10 dic 2026): las teclas se prenden o apagan en Ajustes → Apariencia y sonido

  /* ════════ INTERACCIÓN EN TODO EL SISTEMA ════════ */

  /* Toque suave en cada botón, casilla, selector o tarjeta.
     Eliminar suena distinto (dos notas que bajan). */
  var ultimoToque = 0;
  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest) return;
    var el = e.target.closest('button, a, select, label, input, textarea, [onclick], .meta-card, .modulo');
    var caja = e.target.closest(CAJAS);
    if (!el && caja) {
      if (Date.now() - ultimoToque < 60) return;
      ultimoToque = Date.now();
      SONIDOS.caja();
      caja.classList.remove('animo-latido'); void caja.offsetWidth; caja.classList.add('animo-latido');
      return;
    }
    if (!el || el.classList.contains('animo-btn-sonido') || el.id === 'animoTeclas') return;
    if ((el.tagName === 'INPUT' && !/checkbox|radio|button|submit/.test(el.type)) || el.tagName === 'TEXTAREA') return; // las suena el foco
    if (Date.now() - ultimoToque < 60) return;
    ultimoToque = Date.now();
    var txt = (el.getAttribute('title') || '') + ' ' + (el.textContent || '');
    if (/elimin|borrar|🗑|✕/i.test(txt) && el.tagName === 'BUTTON' && !/cerrar|cancel/i.test(el.className)) SONIDOS.borrar();
    else if (el.type === 'checkbox' || el.type === 'radio' || (el.tagName === 'LABEL' && el.querySelector('input[type=checkbox], input[type=radio]'))) SONIDOS.check();
    else if (el.tagName === 'A' && el.getAttribute('href') && /\.html/.test(el.getAttribute('href'))) SONIDOS.navegar();
    else SONIDOS.toque();
  }, true);

  /* Cajas de texto: un "tin" al entrar y teclas suaves al escribir. */
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if ((t.tagName === 'INPUT' && !/checkbox|radio|button|submit|hidden/.test(t.type)) || t.tagName === 'TEXTAREA') SONIDOS.enfocar();
  });
  var ultimaTecla = 0;
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (!(t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') || e.key.length > 1 && e.key !== 'Backspace') return;
    if (Date.now() - ultimaTecla < 35) return;
    ultimaTecla = Date.now();
    SONIDOS.tecla();
  });

  /* Al ir a otra página, espera un instante para que alcance a sonar. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !activo() || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === '_blank') return;
    var href = a.getAttribute('href');
    if (!/^[\w\-./]+\.html/.test(href)) return;
    e.preventDefault();
    setTimeout(function () { location.href = href; }, 150);
  });

  /* Sonido al abrir y cerrar ventanas (modales con la clase "open"). */
  function vigilarVentanas() {
    var obs = new MutationObserver(function (cambios) {
      cambios.forEach(function (c) {
        var el = c.target, abierto = el.classList.contains('open'), antes = /(^|\s)open(\s|$)/.test(c.oldValue || '');
        if (abierto && !antes) SONIDOS.abrir();
        else if (!abierto && antes) SONIDOS.cerrar();
      });
    });
    document.querySelectorAll('.overlay, [id^="ov"]').forEach(function (el) {
      obs.observe(el, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    });
  }

  /* Las cifras grandes "cuentan" desde cero al abrir la página. */
  function contar(el) {
    var txt = el.textContent, m = txt.match(/\d[\d.]*/);
    if (!m) return;
    var fin = Number(m[0].replace(/\./g, ''));
    if (!(fin >= 10)) return;
    var antes = txt.slice(0, m.index), despues = txt.slice(m.index + m[0].length);
    var t0 = null, dur = 900, escrito = txt;
    function paso(t) {
      if (el.textContent !== escrito) return; // la página ya lo cambió: no pisar
      t0 = t0 || t;
      var k = Math.min(1, (t - t0) / dur), v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
      escrito = antes + v.toLocaleString('es-CO') + despues;
      el.textContent = escrito;
      if (k < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  function animarCifras() {
    document.querySelectorAll('.stat-value, #ibLogrado, .bono-cifra .val, .canal-num').forEach(function (el) {
      if (el.children.length === 0) contar(el);
    });
  }

  function alCargar() { vigilarVentanas(); setTimeout(animarCifras, 120); }
  if (document.readyState === 'complete') alCargar(); else window.addEventListener('load', alCargar);

  /* Música de ambiente (reproductor de YouTube), en todas las páginas del sistema */
  (function () { var sc = document.createElement('script'); sc.src = 'ambiente.js?v=16'; sc.defer = true; document.head.appendChild(sc); })();

  window.Animo = { clic: clic, exito: exito, celebrar: celebrar, frase: frase, activo: activo, teclasActivas: teclasActivas, alternarTeclas: alternarTeclas, alternar: alternar, sonido: SONIDOS };
})();
