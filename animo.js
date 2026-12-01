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
    '.animo-btn-sonido:hover{border-color:rgba(180,154,98,0.5);color:#8a7444}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── Sonido ── */
  var ctx = null;
  function activo() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function notas(lista, paso, dur, vol, tipo) {
    if (!activo()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = ctx || new AC();
      if (ctx.state === 'suspended') ctx.resume();
      lista.forEach(function (f, k) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = tipo; o.frequency.value = f;
        var t = ctx.currentTime + k * paso;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + dur + 0.04);
      });
    } catch (e) { /* si el navegador bloquea el audio, no pasa nada */ }
  }
  function clic() { notas([880], 0, 0.09, 0.06, 'sine'); }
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
  function alternar() {
    try { localStorage.setItem(KEY, activo() ? 'off' : 'on'); } catch (e) {}
    document.querySelectorAll('.animo-btn-sonido').forEach(pintarBoton);
    clic();
  }
  function ponerBoton() {
    var pie = document.querySelector('.sidebar-footer');
    if (!pie || pie.querySelector('.animo-btn-sonido')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'animo-btn-sonido';
    b.onclick = alternar; pintarBoton(b);
    var salir = pie.querySelector('.logout-btn');
    pie.insertBefore(b, salir || null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ponerBoton); else ponerBoton();

  window.Animo = { clic: clic, exito: exito, celebrar: celebrar, frase: frase, activo: activo, alternar: alternar };
})();
