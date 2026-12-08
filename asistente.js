/* ════════ LEO IA — asistente con avatar en cada módulo ════════
   Vive en el marco del módulo (modulo.html), así la conversación no se pierde al
   cambiar de menú. Sabe en qué módulo está el usuario y le pregunta a la función
   segura de Supabase (supabase/functions/asistente), que lee solo los datos que
   esa persona puede ver y responde con Claude. Etapa 1: solo consultas. */
(function () {
  if (window.LeoIA) return;
  var FUNCION = 'https://wqgzgauhwlneozeoiflt.supabase.co/functions/v1/asistente';
  var CLAVE_PUBLICA = 'sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu';

  // Página del módulo → datos que consulta Leo IA (Ajustes usa los del módulo al que pertenece: ajustes.html?esp=…)
  var PAGINAS = {
    'facturacion.html': 'fac', 'reportes-facturacion.html': 'fac', 'facturacion-lab.html': 'fac',
    'contabilidad.html': 'con',
    'metas.html': 'ips', 'taller-metas.html': 'ips', 'auditoria-clinica.html': 'ips', 'gerencia.html': 'todo', 'ceo.html': 'todo',
    'marketing.html': 'mkt',
    'laboratorio.html': 'lab', 'inventario-lab.html': 'lab', 'equipos-lab.html': 'lab',
    'gestion-humana.html': 'gh',
    'aseo.html': 'aseo', 'unidades.html': 'unidades',
    'profesionales.html': 'prof',
    'solicitudes.html': 'solic', 'directrices.html': 'dir', 'reglamento.html': 'regl', 'estandares.html': 'est'
  };
  var NOMBRES = { todo: 'todas sus empresas', fac: 'Facturación', con: 'Contabilidad', ips: 'Metas de la clínica', mkt: 'Marketing', lab: 'Laboratorio', gh: 'Gestión Humana', aseo: 'Aseo y servicios generales', unidades: 'Aseo de unidades y cubículos', prof: 'Profesionales y especialistas', solic: 'Permisos e incapacidades', dir: 'Directrices y observaciones', regl: 'Reglamento interno', est: 'Estándares de la clínica' };
  var SUGERENCIAS = {
    solic: ['¿Cómo pido un permiso?', '¿Cómo va mi solicitud?', '¿Cómo reporto una incapacidad?'],
    dir: ['¿Qué directrices tengo pendientes?', '¿Cuál vence primero?', '¿Cómo respondo una directriz?'],
    regl: ['¿Cómo consulto el reglamento?', '¿Dónde está el reglamento del laboratorio?'],
    est: ['¿Cómo consulto los estándares?', '¿Quién actualiza los estándares?'],
    prof: ['¿Qué cuentas de cobro faltan por revisar?', '¿Cuánto le corresponde a cada profesional este mes?', '¿Quién no ha subido la planilla PILA?'],
    unidades: ['¿Qué unidades no tienen el cierre?', 'Terminé el inicio de jornada de la unidad 1', '¿Cómo va la calificación del mes?'],
    aseo: ['Recuérdeme el horario de hoy', '¿Qué tareas de aseo faltan hoy?', 'Anota que fui al banco a consignar', 'Cierra el reporte del día'],
    gh: ['¿Qué contratos vencen pronto?', '¿Quién está de vacaciones?', '¿Quién cumple años este mes?'],
    todo: ['¿Cómo van las ventas del mes?', '¿Qué trabajos del laboratorio están pendientes?', 'Deme un resumen general'],
    fac: ['¿Cuánto vendimos este mes?', '¿Qué proveedores tienen más gasto?', '¿Cómo va la caja menor?'],
    con: ['¿Qué facturas tienen alertas?', '¿Qué meses están cerrados?', '¿Qué impuestos vienen pronto?'],
    ips: ['¿Cómo vamos con la meta del mes?', '¿Cuánto falta para la meta?', '¿Qué retos están activos?'],
    mkt: ['¿Qué piezas están pendientes esta semana?', '¿Cómo vamos con las metas por canal?', '¿Quién tiene más piezas asignadas?'],
    lab: ['¿Qué trabajos están pendientes?', '¿Qué materiales están por agotarse?', '¿Qué equipos necesitan mantenimiento?']
  };

  // Dónde se muestra Leo IA lo decide el Dr. Leo en Ajustes → Leo IA (la función responde).
  // Mientras llega la respuesta: el dueño sí lo ve, los demás no.
  var ESTADO = null;
  function pedirEstado() {
    if (!window.Nube || !Nube.renovarSiHaceFalta) return;
    Nube.renovarSiHaceFalta(function (ok) {
      var s = Nube.sesion(); if (!ok || !s || !s.access_token) return;
      fetch(FUNCION, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token }, body: JSON.stringify({ accion: 'estado' }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.modulos) { ESTADO = d.modulos; if (modulo) conversaciones[modulo] = mensajes; modulo = undefined; revisarModulo(); } })
        .catch(function () {});
    });
  }
  function permitido(m) { return !!m && (ESTADO ? ESTADO[m] === true : esDueno()); }
  function esDueno() {
    try {
      var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario');
      var us = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
      for (var i = 0; i < us.length; i++) if (us[i].id === uid) return !!us[i].owner;
      return !us.length;   // sistema sin usuarios: es el dueño
    } catch (e) { return false; }
  }

  function miNombre() {
    try {
      var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario');
      var us = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
      for (var i = 0; i < us.length; i++) if (us[i].id === uid) {
        var n = String(us[i].nombre || '').trim().split(/\s+/)[0] || '';
        return us[i].owner && n && !/^dr/i.test(n) ? 'Dr. ' + n : n;
      }
    } catch (e) {}
    return '';
  }

  // Buenos días / tardes / noches según la hora de Colombia
  function franja() {
    var h = Number(new Date().toLocaleString('en-US', { timeZone: 'America/Bogota', hour: 'numeric', hour12: false })) % 24;
    return h >= 5 && h < 12 ? 'Buenos días' : h >= 12 && h < 19 ? 'Buenas tardes' : 'Buenas noches';
  }
  function saludo() {
    var n = miNombre();
    return franja() + (n ? ', ' + n : '') + '. ¿En qué le puedo ayudar hoy?';
  }

  // Saludo hablado al entrar. Los navegadores no dejan hablar hasta que la persona toca algo:
  // se intenta de una vez y, si lo bloquean, se dice con el primer toque o tecla en cualquier parte.
  function saludarEnVoz() {
    if (!leerEnVoz || !window.VozLeo) return;
    var dicho = false, pendiente = false;
    function decir() {
      if (dicho) return;
      VozLeo.decir(saludo(), function (ok) { if (!ok && !dicho) esperarToque(); }, function () { dicho = true; quitar(); });
    }
    var docs = [];
    function alToque() { quitar(); pendiente = false; decir(); }
    function esperarToque() {
      if (pendiente || dicho) return; pendiente = true;
      docs = [document];
      var m = document.getElementById('marco');
      try { if (m && m.contentDocument) docs.push(m.contentDocument); } catch (e) {}
      docs.forEach(poner);
      if (m) m.addEventListener('load', function () { if (pendiente) { try { poner(m.contentDocument); docs.push(m.contentDocument); } catch (e) {} } });
    }
    var EVENTOS = ['click', 'touchend', 'keydown'];   // el iPhone solo deja hablar con un toque completo
    function poner(d) { EVENTOS.forEach(function (ev) { d.addEventListener(ev, alToque, true); }); }
    function quitar() { docs.forEach(function (d) { EVENTOS.forEach(function (ev) { try { d.removeEventListener(ev, alToque, true); } catch (e) {} }); }); }
    decir();
  }

  var modulo = null, mensajes = [], ocupado = false;
  var conversaciones = {};   // una conversación por módulo

  /* ── Estilos (crema y dorado, como la marca) ── */
  var css = document.createElement('style');
  css.textContent = [
    '#leoia-boton{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:0;cursor:pointer;padding:0;',
    'background:radial-gradient(circle at 30% 25%,#fffaf0,#f3e6c9 70%);box-shadow:0 8px 24px rgba(138,116,68,.35),inset 0 0 0 2px #d9bd7a;display:none;align-items:center;justify-content:center;transition:transform .2s}',
    '#leoia-boton:hover{transform:scale(1.07)}',
    '#leoia-boton img{width:22px;height:auto;margin-left:2px}',
    '#leoia-boton .chispa{position:absolute;top:4px;right:6px;font-size:15px}',
    '#leoia-boton .etiqueta{position:absolute;right:64px;white-space:normal;width:max-content;max-width:230px;text-align:left;line-height:1.35;background:#fff;color:#8a7444;font:600 13px Inter,Arial,sans-serif;padding:7px 12px;border-radius:20px;box-shadow:0 4px 14px rgba(0,0,0,.12);opacity:0;pointer-events:none;transition:opacity .2s}',
    '#leoia-boton:hover .etiqueta,#leoia-boton.saluda .etiqueta{opacity:1}',
    /* Estrellitas que salen del círculo y un brillo que late: invitan a hablar */
    '#leoia-boton{overflow:visible;animation:leoia-late 2.8s ease-in-out infinite}',
    '@keyframes leoia-late{0%,100%{box-shadow:0 6px 18px rgba(138,116,68,.35),0 0 0 0 rgba(212,176,106,.45)}50%{box-shadow:0 6px 18px rgba(138,116,68,.35),0 0 0 10px rgba(212,176,106,0)}}',
    '#leoia-boton .estrella{position:absolute;left:50%;top:50%;font-size:14px;color:#c99a3c;pointer-events:none;opacity:0;text-shadow:0 0 6px rgba(239,212,154,.9);animation:leoia-estrella 3s ease-out infinite}',
    '@keyframes leoia-estrella{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}15%{opacity:1}100%{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.1) rotate(160deg);opacity:0}}',
    '#leoia-boton.abierto-ya .estrella{display:none}#leoia-boton.abierto-ya{animation:none}',
    /* SOLO VOZ: el cuadro de Leo IA nunca aparece (la clase "abierto" solo indica que hay conversación) */
    '#leoia-panel,#leoia-panel.abierto{display:none !important}',
    /* Colores del botón según lo que hace Leo IA */
    '#leoia-boton.e-oye{background:radial-gradient(circle at 30% 25%,#f2fbf3,#bfe3c4 70%);box-shadow:0 0 0 3px #5fae6b,0 8px 24px rgba(63,140,77,.45);animation:leoia-oye 1.1s ease-in-out infinite}',
    '@keyframes leoia-oye{0%,100%{box-shadow:0 0 0 3px #5fae6b,0 0 0 0 rgba(95,174,107,.55)}50%{box-shadow:0 0 0 3px #5fae6b,0 0 0 12px rgba(95,174,107,0)}}',
    '#leoia-boton.e-piensa{background:radial-gradient(circle at 30% 25%,#fff8e6,#f2d48f 70%);box-shadow:0 0 0 3px #d9a93a,0 8px 24px rgba(217,169,58,.45);animation:leoia-piensa .8s ease-in-out infinite alternate}',
    '@keyframes leoia-piensa{from{transform:scale(1)}to{transform:scale(1.08)}}',
    '#leoia-boton.e-habla{background:radial-gradient(circle at 30% 25%,#fff3d6,#e3b864 70%);box-shadow:0 0 0 3px #b8892c,0 8px 26px rgba(184,137,44,.55);animation:leoia-habla .5s ease-in-out infinite alternate}',
    '@keyframes leoia-habla{from{box-shadow:0 0 0 3px #b8892c,0 0 0 0 rgba(184,137,44,.5)}to{box-shadow:0 0 0 3px #b8892c,0 0 0 9px rgba(184,137,44,.15)}}',
    '#leoia-boton.e-pausa{background:radial-gradient(circle at 30% 25%,#f4f3f0,#d9d6cf 70%);box-shadow:0 0 0 2px #b9b5ab,0 6px 16px rgba(0,0,0,.18);animation:none;filter:grayscale(1)}',
    '#leoia-boton.e-pausa .estrella,#leoia-boton.e-oye .estrella,#leoia-boton.e-piensa .estrella,#leoia-boton.e-habla .estrella{display:none}',
    '#leoia-informe{position:fixed;right:18px;bottom:82px;z-index:2147483000;display:none;align-items:center;gap:8px;background:#fffaf0;border:1px solid #e3d2a8;border-radius:22px;padding:6px 8px 6px 14px;box-shadow:0 6px 18px rgba(138,116,68,.25);font:600 13px Inter,Arial,sans-serif;color:#6b5428;max-width:calc(100vw - 36px)}',
    '@media (prefers-reduced-motion:reduce){#leoia-boton,#leoia-boton .estrella{animation:none}#leoia-boton .estrella{display:none}}',
    '#leoia-panel{position:fixed;right:18px;bottom:80px;z-index:2147483000;width:290px;max-width:calc(100vw - 32px);height:390px;max-height:calc(100vh - 110px);',
    'background:#fff;border-radius:22px;box-shadow:0 18px 50px rgba(60,48,20,.28);display:none;flex-direction:column;overflow:hidden;font:13.5px/1.45 Inter,Arial,sans-serif;color:#2b2a26}',
    '#leoia-panel.abierto{display:flex}',
    '#leoia-panel .cab{padding:10px 12px;display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#fbf6ec,#f1e4cc);border-bottom:1px solid #eadcbf}',
    '#leoia-panel .cab .avatar{width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#fffaf0,#f3e6c9 70%);box-shadow:inset 0 0 0 2px #d9bd7a;display:flex;align-items:center;justify-content:center;flex:none}',
    '#leoia-panel .cab .avatar img{width:14px}',
    '#leoia-panel .cab .nombre{font:700 15px "Playfair Display",Georgia,serif}',
    '#leoia-panel .cab .sub{font-size:11px;color:#8a7444}',
    '#leoia-panel .cab button{margin-left:auto;background:none;border:0;font-size:22px;color:#8a867c;cursor:pointer;line-height:1}',
    '#leoia-panel .msjs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#fdfcfa}',
    '#leoia-panel .propuesta{align-self:stretch;background:#fffaf0;border:1px solid #e3d2a8;border-radius:14px;padding:10px 12px;font-size:12.5px;color:#4a4439}',
    '#leoia-panel .propuesta .p-tit{font-weight:700;color:#8a7444;margin-bottom:6px}',
    '#leoia-panel .propuesta .p-item{margin:3px 0;line-height:1.4}',
    '#leoia-panel .propuesta .p-botones{display:flex;gap:8px;margin-top:9px}',
    '#leoia-panel .propuesta button{border:0;border-radius:10px;padding:7px 12px;font:600 12.5px Inter,Arial,sans-serif;cursor:pointer}',
    '#leoia-panel .propuesta .p-si{background:linear-gradient(135deg,#d9b96f,#b49a62);color:#fff;flex:1}',
    '#leoia-panel .propuesta .p-no{background:#f3ede0;color:#8a7444}',
    '#leoia-panel .m{max-width:88%;padding:8px 11px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}',
    '#leoia-panel .m.yo{align-self:flex-end;background:linear-gradient(135deg,#d9b96f,#b49a62);color:#fff;border-bottom-right-radius:5px}',
    '#leoia-panel .m.ia{align-self:flex-start;background:#fff;border:1px solid #eee5d3;border-bottom-left-radius:5px}',
    '#leoia-panel .m.error{background:#fbeeee;border-color:#efcaca;color:#8a3b3b}',
    '#leoia-panel .pensando{align-self:flex-start;color:#b49a62;font-size:13px}',
    '#leoia-panel .cab .vertexto{margin-left:auto;border:1px solid #e3d2a8;background:#fffaf0;color:#8a7444;border-radius:16px;padding:5px 10px;font:600 11.5px Inter,Arial,sans-serif;cursor:pointer;white-space:nowrap;line-height:1.2}',
    '#leoia-panel .cab .vertexto{display:none}',
    '#leoia-panel .cab .vertexto + .voz{margin-left:auto}',
    '#leoia-panel.sin-texto .m,#leoia-panel.sin-texto .sug{display:none}',
    '#leoia-panel.sin-texto .m.error{display:block}',
    '#leoia-panel.sin-texto .msjs{justify-content:center;align-items:center}',
    '#leoia-panel .estado-voz{display:none;flex-direction:column;align-items:center;gap:6px;color:#8a7444;font:600 13.5px Inter,Arial,sans-serif;text-align:center;padding:18px 8px}',
    '#leoia-panel.sin-texto .estado-voz{display:flex}',
    '#leoia-panel .estado-voz .ic{font-size:30px}',
    '#leoia-panel .sug{display:flex;flex-wrap:wrap;gap:6px}',
    '#leoia-panel .sug button{border:1px solid #e3d2a8;background:#fbf6ec;color:#8a7444;border-radius:14px;padding:4px 9px;font:12px Inter,Arial,sans-serif;cursor:pointer}',
    '#leoia-panel form{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #eee5d3;background:#fff}',
    '#leoia-panel textarea{flex:1;resize:none;border:1px solid #e3d2a8;border-radius:12px;padding:7px 10px;font:13.5px Inter,Arial,sans-serif;max-height:110px;outline:none}',
    '#leoia-panel textarea:focus{border-color:#b49a62}',
    '#leoia-panel form button{border:0;border-radius:12px;padding:0 12px;font-size:13px;background:linear-gradient(135deg,#d9b96f,#b49a62);color:#fff;font-weight:600;cursor:pointer}',
    '#leoia-panel form button:disabled{opacity:.5;cursor:default}',
    '#leoia-panel form .mic{background:#fbf6ec;color:#8a7444;border:1px solid #e3d2a8;padding:0 9px;font-size:15px}',
    '#leoia-panel form .mic.oyendo{background:#c97878;color:#fff;border-color:#c97878;animation:leoiaLatido 1s infinite}',
    '@keyframes leoiaLatido{50%{opacity:.6}}',
    '#leoia-panel .cab .voz{font-size:15px;margin-left:auto}',
    '#leoia-panel .cab .voz + button{margin-left:6px}',
    '#leoia-panel .cab .nombre-leo{font-size:15px;opacity:1}#leoia-panel .cab .nombre-leo.apagado{opacity:.35;filter:grayscale(1)}',
    '#leoia-panel .hablar-grande{align-self:center;margin-top:auto;flex:none;width:76px;height:76px;min-height:76px;padding:0;border-radius:50%;border:0;cursor:pointer;font-size:24px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;color:#fff;background:radial-gradient(circle at 30% 25%,#e6c97f,#b49a62);box-shadow:0 10px 26px rgba(180,154,98,.45)}',
    '#leoia-panel .hablar-grande span{font:600 11px/1 Inter,Arial,sans-serif;letter-spacing:.2px}',
    '#leoia-panel .pie{font-size:10px;color:#a5a094;text-align:center;padding:0 10px 7px;background:#fff}',
    '@media (max-width:520px){#leoia-panel{right:8px;left:8px;width:auto;max-width:none;bottom:84px;height:calc(100vh - 110px)}#leoia-boton{right:12px;bottom:12px}}'
    ,'body.leoia-menu #leoia-boton{bottom:66px}body.leoia-menu #leoia-panel{bottom:128px;max-height:calc(100vh - 150px)}'
  ].join('');
  document.head.appendChild(css);
   // encima del botón «🎨 Fondo»

  /* ── Botón y panel ── */
  var boton = document.createElement('button');
  boton.id = 'leoia-boton'; boton.type = 'button'; boton.setAttribute('aria-label', 'Abrir Leo IA');
  boton.innerHTML = '<img src="assets/logo-correo.png" alt=""><span class="chispa">✨</span>' + [['-30px','-38px','0s'],['30px','-36px','.6s'],['-42px','-6px','1.2s'],['8px','-48px','1.8s'],['40px','-12px','2.4s'],['-14px','-46px','.9s']].map(function (e) {
    return '<span class="estrella" style="--x:' + e[0] + ';--y:' + e[1] + ';animation-delay:' + e[2] + '">✦</span>'; }).join('') + '<span class="etiqueta">Pregúntele a Leo IA</span>';
  var panel = document.createElement('div');
  panel.id = 'leoia-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Leo IA');
  panel.innerHTML =
    '<div class="cab"><div class="avatar"><img src="assets/logo-correo.png" alt=""></div>' +
    '<div><div class="nombre">Leo IA ✨</div><div class="sub" id="leoia-sub"></div></div>' +
    '<button type="button" class="vertexto" title="Mostrar u ocultar lo escrito">📝 Ver texto</button>' +
    '<button type="button" class="voz" aria-label="Leer respuestas en voz alta" title="Leer respuestas en voz alta">🔇</button>' +
    '<button type="button" class="nombre-leo" aria-label="Activar con la voz" title="">👂</button>' +
    '<button type="button" class="cerrar" aria-label="Cerrar">×</button></div>' +
    '<div class="msjs" id="leoia-msjs"></div>' +
    '<form><textarea rows="1" placeholder="Escriba o hable…" aria-label="Pregunta"></textarea>' +
    '<button type="button" class="mic" aria-label="Hablar" title="Hablar">🎤</button><button type="submit">Enviar</button></form>' +
    '<div class="pie">Leo IA consulta los datos de este módulo. Puede equivocarse: verifique las cifras importantes.</div>';
  document.body.appendChild(boton); document.body.appendChild(panel);

  var caja = panel.querySelector('#leoia-msjs'), sub = panel.querySelector('#leoia-sub');
  /* Lo escrito de la conversación se despliega solo cuando la persona lo pide («📝 Ver texto»).
     Mientras tanto el cuadro muestra qué hace Leo IA (escuchando, pensando, hablando) y las tarjetas «Sí, guardar». */
  var verTexto = false;   // solo audio en todo el sistema: lo escrito no se muestra (pedido del Dr. Leo, 7 dic 2026)
  var botonTexto = panel.querySelector('.vertexto');
  function pintarModoTexto() { panel.classList.toggle('sin-texto', !verTexto); botonTexto.textContent = verTexto ? '🙈 Ocultar texto' : '📝 Ver texto'; }
  botonTexto.onclick = function () { verTexto = !verTexto; try { localStorage.setItem('leoia_ver_texto', verTexto ? '1' : '0'); } catch (e) {} pintarModoTexto(); pintar(); };
  pintarModoTexto();
  var form = panel.querySelector('form'), area = form.querySelector('textarea'), enviar = form.querySelector('button[type=submit]');
  var botonMic = form.querySelector('.mic'), botonVoz = panel.querySelector('.voz');

  /* Botón redondo:
     · Toque corto: Leo IA escucha de una vez (verde). Si ya está escuchando, deja de escuchar.
     · Mantener presionado 1 segundo: pausa o reanuda (en pausa queda gris y no atiende su nombre). */
  var presionado = 0, largo = false, tLargo = null;
  boton.addEventListener('pointerdown', function () {
    presionado = Date.now(); largo = false;
    clearTimeout(tLargo); tLargo = setTimeout(function () { largo = true; alternarPausa(); }, 900);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { boton.addEventListener(ev, function () { clearTimeout(tLargo); }); });
  function alternarPausa() {
    if (vigiaOn) {
      vigiaOn = false; try { localStorage.setItem('leoia_nombre', '0'); } catch (e) {}
      terminarConversacion(); pararVigia(); callar(); hablar('Quedo en pausa.');
    } else {
      vigiaOn = true; try { localStorage.setItem('leoia_nombre', '1'); } catch (e) {}
      primerToque(); hablar('Estoy atento.'); setTimeout(vigilar, 2500);
    }
    try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
    pintarEstado();
  }
  boton.onclick = function (e) {
    if (largo) { largo = false; return; }   // fue un toque largo (pausa)
    primerToque();
    if (!vigiaOn) { vigiaOn = true; try { localStorage.setItem('leoia_nombre', '1'); } catch (er) {} }
    if (oyente) { terminarConversacion(); pintarEstado(); return; }
    callar(); pararVigia();
    panel.classList.add('abierto');
    escuchaSola(); escuchar();   // dentro del toque: así el iPhone sí deja usar el micrófono
    pintarEstado();
  };
  panel.querySelector('.cerrar').onclick = function () { panel.classList.remove('abierto'); callar(); dejarDeOir(); };

  /* ── Voz: dictar la pregunta (micrófono) y escuchar la respuesta ── */
  var Reconocer = window.SpeechRecognition || window.webkitSpeechRecognition, oyente = null;
  var leerEnVoz = true, porVoz = false;   // voz encendida por defecto; porVoz = la última pregunta fue hablada
  try { leerEnVoz = localStorage.getItem('leoia_voz') !== '0'; } catch (e) {}
  function pintarVoz() { botonVoz.textContent = leerEnVoz ? '🔊' : '🔇'; botonVoz.title = leerEnVoz ? 'Dejar de leer en voz alta' : 'Leer respuestas en voz alta'; }
  if (!window.speechSynthesis) botonVoz.style.display = 'none';
  pintarVoz();
  botonVoz.onclick = function () {
    leerEnVoz = !leerEnVoz; pintarVoz();
    try { localStorage.setItem('leoia_voz', leerEnVoz ? '1' : '0'); } catch (e) {}
    if (!leerEnVoz) callar();
  };
  function callar() { try { window.VozLeo && VozLeo.callar(); } catch (e) {} }
  function hablar(texto, alTerminar) {
    if (!leerEnVoz || !window.VozLeo) { alTerminar && alTerminar(); return; }
    var mio = ++turnoHabla;
    VozLeo.decir(texto, function () { if (mio === turnoHabla) { pararInterruptor(); alTerminar && alTerminar(); } }, function () { if (mio === turnoHabla) oirInterruptor(mio); });
  }
  /* «PARAR»: mientras Leo IA habla, el micrófono queda atento a «para», «parar», «pare», «detente»,
     «silencio», «basta», «ya», «stop»… Al oírlo se calla de inmediato y queda escuchando. */
  var turnoHabla = 0, interruptor = null;
  var ORDEN_PARAR = /^(?:leo\s+)?(?:para|parar|pare|p[aá]rale|detente|det[eé]ngase|silencio|c[aá]llate|c[aá]llese|basta|ya|ya est[aá]|ya basta|stop|suficiente|espera|espere|alto)(?:\s+(?:leo|ya|por favor|de hablar))*$/i;
  function pararInterruptor() { if (interruptor) { var r = interruptor; interruptor = null; try { r.abort(); } catch (e) {} } }
  function oirInterruptor(mio) {
    if (!Reconocer || interruptor || oyente) return;
    var r = new Reconocer(); interruptor = r;
    r.lang = 'es-CO'; r.continuous = true; r.interimResults = true;
    r.onresult = function (e) {
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var t = String(e.results[i][0].transcript || '').toLowerCase().replace(/[¡!¿?.,]/g, '').trim();
        // Frase corta y completa (no un pedazo de lo que el mismo Leo IA está diciendo)
        if (ORDEN_PARAR.test(t) && (e.results[i].isFinal || /^(?:leo\s+)?(?:parar|pare|detente|det[eé]ngase|silencio|c[aá]llate|c[aá]llese|basta|stop)$/.test(t))) { interrumpir(); return; }
      }
    };
    r.onend = function () { if (interruptor === r) { interruptor = null; if (mio === turnoHabla && window.VozLeo && VozLeo.hablando && VozLeo.hablando()) setTimeout(function () { oirInterruptor(mio); }, 200); } };
    try { r.start(); } catch (e) { interruptor = null; }
  }
  function interrumpir() {
    turnoHabla++; pararInterruptor(); callar();
    try { navigator.vibrate && navigator.vibrate(30); } catch (e) {}
    if (panel.classList.contains('abierto')) { manosLibres = true; atentoHasta = Date.now() + 120000; setTimeout(function () { if (!oyente && !ocupado) escuchar(); }, 350); }
  }
  if (!Reconocer) botonMic.style.display = 'none';
  /* Escucha automática: al abrir el cuadro el micrófono se activa solo y queda atento a la voz
     (hasta 2 minutos en silencio). Se apaga al escribir, al tocar el micrófono o al cerrar el cuadro. */
  var manosLibres = false, atentoHasta = 0;
  function escuchaSola() {
    if (!Reconocer) return;
    manosLibres = true; atentoHasta = Date.now() + 120000;
    setTimeout(function () { if (manosLibres && !oyente && !ocupado && panel.classList.contains('abierto')) escuchar(); }, 350);
  }
  function dejarDeOir() { manosLibres = false; if (oyente) { try { oyente.abort(); } catch (e) {} } }
  area.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && manosLibres) dejarDeOir(); });
  botonMic.onclick = function () { if (oyente) { dejarDeOir(); return; } escuchaSola(); escuchar(); };
  function escuchar() {
    if (oyente) { oyente.stop(); return; }
    if (!Reconocer || ocupado) return;
    callar(); pararInterruptor();
    oyente = new Reconocer();
    oyente.lang = 'es-CO'; oyente.interimResults = true; oyente.continuous = false;
    var base = area.value ? area.value.replace(/\s*$/, ' ') : '', final = '';
    oyente.onresult = function (e) {
      var parcial = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript; else parcial += e.results[i][0].transcript;
      }
      area.value = base + final + parcial;
    };
    oyente.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { manosLibres = false; hablar('Para hablarme, permita el uso del micrófono en el navegador.'); }
    };
    oyente.onend = function () {
      oyente = null; botonMic.classList.remove('oyendo'); if (!verTexto && !final.trim()) pintar();
      if (final.trim()) { porVoz = true; preguntar(area.value); }   // al terminar de hablar, envía la pregunta
      else if (manosLibres && Date.now() < atentoHasta && panel.classList.contains('abierto') && !ocupado) setTimeout(function () { if (manosLibres && !oyente) escuchar(); }, 250);   // silencio: sigue atento
      else if (panel.classList.contains('abierto') && !ocupado) terminarConversacion();   // pasó el tiempo en silencio: vuelve a esperar su nombre
    };
    botonMic.classList.add('oyendo'); if (!verTexto) pintar();
    try { oyente.start(); } catch (e) { oyente = null; botonMic.classList.remove('oyendo'); }
  }
  area.addEventListener('input', function () { area.style.height = 'auto'; area.style.height = Math.min(area.scrollHeight, 110) + 'px'; });
  area.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.onsubmit(e); } });
  form.onsubmit = function (e) { e.preventDefault(); preguntar(area.value); };

  function burbuja(clase, texto) {
    var d = document.createElement('div'); d.className = clase;
    if (/\bia\b/.test(clase)) {   // respuestas de Leo IA: negritas y viñetas sencillas
      var seguro = texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      d.innerHTML = seguro.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^[-*] /gm, '• ').replace(/^#{1,4} (.+)$/gm, '<b>$1</b>');
    } else d.textContent = texto;
    caja.appendChild(d); return d;
  }

  function pintar() {
    caja.innerHTML = '';
    var u = (window.Nube && Nube.sesion && Nube.sesion()) || {};
    if (!mensajes.length) {
      burbuja('m ia', saludo() + ' ✨ Soy Leo IA, su asistente administrativo. Pregúnteme escribiendo o hablando.');
      var s = document.createElement('div'); s.className = 'sug';
      (SUGERENCIAS[modulo] || []).forEach(function (t) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = function () { preguntar(t); }; s.appendChild(b);
      });
      caja.appendChild(s);
      // (el micrófono pequeño junto a «Enviar» sirve para hablar; el botón grande «Hable» se quitó por sobrar)
    }
    mensajes.forEach(function (m) {
      burbuja('m ' + (m.rol === 'usuario' ? 'yo' : 'ia') + (m.error ? ' error' : ''), m.texto);
      if (m.propuestas && m.estadoProp === 'pendiente') tarjeta(m);
    });
    if (ocupado) burbuja('pensando', 'Leo IA está revisando los datos…');
    if (!verTexto && !ocupado) {
      var ev = document.createElement('div'); ev.className = 'estado-voz';
      var oyendo = botonMic.classList.contains('oyendo');
      ev.innerHTML = '<span class="ic">' + (oyendo ? '🎤' : '✨') + '</span><span>' + (oyendo ? 'Le escucho… hable cuando quiera.' : 'Toque 🎤 para hablar o escriba abajo.') + '</span><span style="font-weight:500;font-size:12px;color:#a3966f">Lo escrito está oculto: toque «📝 Ver texto» para verlo.</span>';
      caja.appendChild(ev);
    }
    caja.scrollTop = caja.scrollHeight;
    enviar.disabled = ocupado;
  }

  /* ── Procesos: Leo IA prepara, la persona confirma, la página guarda ── */
  function tarjeta(m) {
    var t = document.createElement('div'); t.className = 'propuesta';
    var soloCorreo = m.propuestas.every(function (p) { return p.correo && !(p.acciones || []).length; });
    t.innerHTML = '<div class="p-tit">' + (soloCorreo ? '📧 Correo listo' : '📝 ¿Guardo esto?') + '</div>';
    m.propuestas.forEach(function (p) { var li = document.createElement('div'); li.className = 'p-item'; li.textContent = '• ' + p.resumen; t.appendChild(li); });
    var fila = document.createElement('div'); fila.className = 'p-botones';
    var si = document.createElement('button'); si.type = 'button'; si.className = 'p-si'; si.textContent = soloCorreo ? '📧 Abrir correo' : '✓ Sí, guardar';
    var no = document.createElement('button'); no.type = 'button'; no.className = 'p-no'; no.textContent = 'No';
    si.onclick = function () { si.disabled = no.disabled = true; si.textContent = 'Guardando…'; confirmar(m); };
    no.onclick = function () { m.estadoProp = 'cancelado'; mensajes.push({ rol: 'asistente', texto: 'Listo, no guardé nada. ¿Le ayudo con otra cosa?' }); pintar(); };
    fila.appendChild(si); fila.appendChild(no); t.appendChild(fila);
    caja.appendChild(t);
  }
  function leerJSON(c, def) { try { var v = JSON.parse(localStorage.getItem(c)); return v == null ? def : v; } catch (e) { return def; } }
  function aplicarOps(ops) {
    var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario') || 'u_owner';
    var cambios = {};
    var dato = function (c, def) { if (!(c in cambios)) cambios[c] = leerJSON(c, def); return cambios[c]; };
    var item = function (c, id) {
      var l = dato(c, []); if (!Array.isArray(l)) throw new Error('lista');
      for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i];
      throw new Error('No encontré el registro (puede que alguien lo haya cambiado). Pregúnteme de nuevo.');
    };
    ops.forEach(function (op) {
      var obj = JSON.parse(JSON.stringify(op.obj || {}).replace(/__USUARIO__/g, uid));
      if (op.op === 'agregar') { var l = dato(op.clave, []); if (!Array.isArray(l)) throw new Error('lista'); if (op.inicio) l.unshift(obj); else l.push(obj); }
      else if (op.op === 'actualizar') Object.assign(item(op.clave, op.id), op.campos);
      else if (op.op === 'sumar') { var r = item(op.clave, op.id), v = (Number(r[op.campo]) || 0) + op.delta; r[op.campo] = op.minimo != null ? Math.max(op.minimo, v) : v; }
      else if (op.op === 'empujar') { var r2 = item(op.clave, op.id); if (!Array.isArray(r2[op.campo])) r2[op.campo] = []; r2[op.campo].push(op.valor); }
      else if (op.op === 'ruta') {
        var o = dato(op.clave, null); if (!o) throw new Error('No encontré la Recopilación de ese año.');
        var cur = o; for (var k = 0; k < op.ruta.length - 1; k++) { if (cur[op.ruta[k]] == null) cur[op.ruta[k]] = typeof op.ruta[k + 1] === 'number' ? [] : {}; cur = cur[op.ruta[k]]; }
        var ult = op.ruta[op.ruta.length - 1];
        cur[ult] = op.sumar != null ? (Number(cur[ult]) || 0) + op.sumar : op.valor;
      }
      else if (op.op === 'auditar') {
        var A = dato(op.clave, {}), prev = A[op.llave] || {}, ok = op.estado === 'aprobada', ahora = new Date().toISOString();
        var por = miNombre() || ((window.Nube && Nube.sesion && Nube.sesion()) || {}).email || '';
        var checks = { soporte: ok, datos: ok, valores: ok, retencion: ok, fechas: ok };
        A[op.llave] = { estado: op.estado, checks: checks, comentario: op.comentario || '', por: por, fecha: ahora,
          historial: (prev.historial || []).concat([{ estado: op.estado, comentario: op.comentario || '', por: por, fecha: ahora, checks: ok ? 5 : 0 }]) };
      }
    });
    Object.keys(cambios).forEach(function (c) { localStorage.setItem(c, JSON.stringify(cambios[c])); });
  }
  function abrirCorreo(c) {
    var a = document.createElement('a');
    a.href = 'mailto:' + encodeURIComponent(c.para).replace(/%2C/g, ',') + '?subject=' + encodeURIComponent(c.asunto) + '&body=' + encodeURIComponent(c.cuerpo);
    a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
  }
  /* Informe por correo: solo CEO, Dr. Leo y gerente general (lo revisa la función segura) */
  function enviarInforme(v, fin) {
    Nube.renovarSiHaceFalta(function (ok) {
      var s = Nube.sesion(); if (!ok || !s || !s.access_token) { fin('No pude enviarlo: su sesión venció o no hay internet.'); return; }
      fetch(FUNCION, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token }, body: JSON.stringify({ accion: 'enviar_informe', destino: v.destino, titulo: v.titulo, contenido: v.contenido }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { fin(d && d.ok ? null : d && d.error === 'permiso' ? 'Solo el CEO y la gerente general pueden enviar informes.' : d && d.error === 'destino' ? 'No encontré el correo de esa persona en el sistema.' : 'No pude enviar el informe. Intente de nuevo.'); })
        .catch(function () { fin('No pude enviarlo: no hay conexión.'); });
    });
  }
  function confirmar(m) {
    var ops = [], correos = [], envios = [];
    m.propuestas.forEach(function (p) { ops = ops.concat(p.acciones || []); if (p.correo) correos.push(p.correo); if (p.envio) envios.push(p.envio); });
    var total = ops.length;
    var listo = function (err) {
      if (err) { m.estadoProp = 'error'; mensajes.push({ rol: 'asistente', texto: '⚠️ No pude guardar: ' + err, error: true }); pintar(); hablar('No pude guardar. ' + err); return; }
      m.estadoProp = 'hecho';
      correos.forEach(abrirCorreo);
      if (envios.length) {
        var falta = envios.length, malo = '';
        envios.forEach(function (v) { enviarInforme(v, function (err) {
          if (err) malo = err;
          if (--falta) return;
          mensajes.push({ rol: 'asistente', texto: malo ? '⚠️ ' + malo : '📧 Listo, el informe quedó enviado.', error: !!malo }); pintar();
          hablar(malo || 'Listo, el informe quedó enviado.', function () { if (manosLibres && panel.classList.contains('abierto')) { atentoHasta = Date.now() + 120000; escuchar(); } });
        }); });
        if (!total && !correos.length) { pintar(); return; }
      }
      var t = (total ? '✅ Listo, quedó guardado: ' : '📧 Le abrí el correo listo para enviar: ') + m.propuestas.map(function (p) { return p.resumen; }).join(' ');
      mensajes.push({ rol: 'asistente', texto: t });
      pintar(); hablar(total ? 'Listo, quedó guardado.' : 'Le abrí el correo. Solo toque enviar.', function () { if (manosLibres && panel.classList.contains('abierto')) { atentoHasta = Date.now() + 120000; escuchar(); } });
      // La pantalla del módulo se recarga para mostrar el cambio (y no guardar encima una copia vieja)
      var marco = document.getElementById('marco');
      if (total && marco) setTimeout(function () { try { marco.contentWindow.location.reload(); } catch (e) {} }, 400);
    };
    if (!ops.length) { listo(); return; }
    // Directrices y solicitudes van a sus propias tablas (las reglas de Supabase deciden si se puede)
    var tablas = ops.filter(function (o) { return o.op === 'tabla'; });
    ops = ops.filter(function (o) { return o.op !== 'tabla'; });
    var enTablas = function (fin) {
      var ses = (window.Nube && Nube.sesion && Nube.sesion()) || {};
      if (!tablas.length) { fin(); return; }
      if (!ses.access_token) { fin('Su sesión venció. Salga y vuelva a entrar.'); return; }
      var URL_SB = 'https://wqgzgauhwlneozeoiflt.supabase.co', PUB = 'sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu';
      var h = { apikey: PUB, Authorization: 'Bearer ' + ses.access_token, 'Content-Type': 'application/json', Prefer: 'return=representation' };
      var cadena = Promise.resolve();
      tablas.forEach(function (t) {
        cadena = cadena.then(function () {
          var url = URL_SB + '/rest/v1/' + t.tabla + (t.metodo === 'PATCH' ? '?id=eq.' + encodeURIComponent(t.id) : '');
          return fetch(url, { method: t.metodo, headers: h, body: JSON.stringify(t.fila) }).then(function (r) {
            if (!r.ok) return r.text().then(function (x) { throw new Error(/row-level|permission|42501/i.test(x) ? 'no tiene permiso para eso' : 'la nube no lo aceptó'); });
            return r.json();
          }).then(function (filas) {
            var id = filas && filas[0] && filas[0].id;
            if (!t.aviso || !id) return;
            return fetch(URL_SB + '/functions/v1/' + t.aviso, { method: 'POST', headers: h, body: JSON.stringify({ id: id }) }).catch(function () {});
          });
        });
      });
      cadena.then(function () { try { window.Directrices && Directrices.insignia && Directrices.insignia(); } catch (e) {} fin(); }, function (e) { fin(e.message || 'error'); });
    };
    var hacer = function () {
      try { aplicarOps(ops); } catch (e) { listo(e.message || 'error'); return; }
      var despues = function () { enTablas(function (err) { listo(err); }); };
      if (ops.length && window.Nube && Nube.subirYa) Nube.subirYa(despues); else despues();
    };
    if (!ops.length) { hacer(); return; }
    // Trae lo último de la nube antes de cambiar, para no pisar cambios de otra persona
    if (window.Nube && Nube.traer) Nube.traer(hacer); else hacer();
  }

  var ERRORES = {
    sesion: 'Su sesión venció. Salga y vuelva a entrar al sistema, por favor.',
    ocupado: 'Estoy atendiendo muchas preguntas. Intente de nuevo en un minuto.',
    llave: 'Leo IA todavía no está conectado. Avísele al Dr. Leo.',
    apagado: 'Leo IA está apagado aquí. El Dr. Leo lo puede encender en Ajustes.',
    saldo: 'Leo IA se quedó sin saldo para responder. Avísele al Dr. Leo para recargarlo.',
    red: 'No hay conexión a internet. Revise la red e intente de nuevo.'
  };

  function preguntar(texto) {
    texto = (texto || '').trim();
    if (!texto || ocupado || !modulo) return;
    // Solo voz: confirmar o cancelar lo preparado, o despedirse, con palabras
    var pend = null; for (var k = mensajes.length - 1; k >= 0; k--) { if (mensajes[k].rol === 'asistente') { if (mensajes[k].propuestas && mensajes[k].estadoProp === 'pendiente') pend = mensajes[k]; break; } }
    var t = texto.toLowerCase().replace(/[¡!¿?.,]/g, '').trim();
    if (pend && /^(s[ií]|sí señor|claro|dale|hazlo|h[aá]galo|confirm[ao]|confírmalo|de acuerdo|ok|okey|listo|gu[aá]rdalo|adelante|correcto|perfecto)\b/.test(t)) {
      area.value = ''; mensajes.push({ rol: 'usuario', texto: texto }); confirmar(pend); return;
    }
    if (pend && /^(no|cancela|cancelar|d[eé]jalo|mejor no|todav[ií]a no|espera)\b/.test(t)) {
      area.value = ''; mensajes.push({ rol: 'usuario', texto: texto }); pend.estadoProp = 'cancelado';
      mensajes.push({ rol: 'asistente', texto: 'Listo, no guardé nada.' }); hablar('Listo, no guardé nada. ¿Le ayudo con otra cosa?', function () { if (manosLibres) { atentoHasta = Date.now() + 120000; escuchar(); } }); return;
    }
    if (/^(gracias|muchas gracias|eso es todo|eso era todo|nada m[aá]s|adi[oó]s|chao|hasta luego|hasta ma[nñ]ana|listo gracias)\b/.test(t)) {
      area.value = ''; hablar('Con gusto. Aquí estoy cuando me necesite.'); terminarConversacion(); return;
    }
    area.value = ''; area.style.height = 'auto';
    mensajes.push({ rol: 'usuario', texto: texto });
    ocupado = true; pintar();
    var moduloPregunta = modulo, lista = mensajes;
    Nube.renovarSiHaceFalta(function (ok) {
      var s = Nube.sesion();
      if (!ok || !s || !s.access_token) { terminar(lista, null, ok === null ? 'red' : 'sesion'); return; }
      fetch(FUNCION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token },
        body: JSON.stringify({
          modulo: moduloPregunta,
          mensajes: lista.filter(function (m) { return !m.error; }).map(function (m) { return { rol: m.rol, texto: m.texto }; })
        })
      }).then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (d) { if (d && d.informe) mostrarInforme(d.informe); terminar(lista, d && d.texto, d && d.error, d && d.propuestas); if (d && d.navegar) setTimeout(function () { irA(d.navegar.url); }, 400); })
        .catch(function () { terminar(lista, null, 'red'); });
    });
  }

  function terminar(lista, texto, error, propuestas) {
    if (texto) {
      var msj = { rol: 'asistente', texto: texto };
      if (propuestas && propuestas.length) { msj.propuestas = propuestas; msj.estadoProp = 'pendiente'; }
      lista.push(msj);
      // Conversación por voz: lee la respuesta y, si la pregunta fue hablada, vuelve a escuchar
      if (lista === mensajes) { var seguir = (porVoz && leerEnVoz) || manosLibres; hablar(texto, function () { if (seguir && panel.classList.contains('abierto') && !oyente) { if (manosLibres) atentoHasta = Date.now() + 120000; escuchar(); } }); }
    } else {
      var aviso = ERRORES[error] || 'No pude responder en este momento. Intente de nuevo.';
      lista.push({ rol: 'asistente', texto: aviso, error: true });
      if (lista === mensajes) hablar(aviso);
    }
    porVoz = false;
    ocupado = false;
    if (lista === mensajes) pintar();
  }

  /* ── CEO y gerente general: Leo IA los lleva a cualquier módulo ── */
  function irA(url) {
    url = String(url || ''); if (!/^[a-z-]+\.html([?#].*)?$/.test(url)) return;
    var marco = document.getElementById('marco');
    if (url === 'inicio.html') { location.href = 'inicio.html'; return; }
    if (marco) { try { marco.contentWindow.location.href = url; } catch (e) { marco.src = url; } }
    else location.href = 'modulo.html?p=' + encodeURIComponent(url);
  }
  /* ── Informe general: botón en el cuadro para abrirlo en otra pestaña (leer, imprimir o guardar en PDF) ── */
  var ultimoInforme = null, cajaInforme = document.createElement('div');
  cajaInforme.id = 'leoia-informe'; cajaInforme.className = 'informe-listo';
  cajaInforme.innerHTML = '<span style="flex:1" class="inf-tit"></span><button type="button" class="libre" style="border:0;background:linear-gradient(135deg,#d9b96f,#b49a62);color:#fff;border-radius:10px;padding:8px 12px;font:700 12.5px Inter,Arial,sans-serif;cursor:pointer">📄 Abrir informe</button><button type="button" class="libre" aria-label="Quitar" style="border:0;background:none;color:#8a867c;cursor:pointer;font-size:15px">✕</button>';
  document.body.appendChild(cajaInforme);
  var bInf = cajaInforme.querySelectorAll('button');
  bInf[0].onclick = function () { abrirInforme(ultimoInforme); };
  bInf[1].onclick = function () { cajaInforme.style.display = 'none'; };
  var bEnv = bInf[0].cloneNode(false); bEnv.textContent = '📧 Enviármelo'; cajaInforme.insertBefore(bEnv, bInf[1]);
  bEnv.onclick = function () {
    if (!ultimoInforme || bEnv.disabled) return;
    bEnv.disabled = true; bEnv.textContent = 'Enviando…';
    enviarInforme({ destino: 'yo', titulo: ultimoInforme.titulo, contenido: ultimoInforme.contenido }, function (err) { bEnv.disabled = false; bEnv.textContent = err ? '⚠️ Reintentar' : '✔ Enviado'; if (err) hablar(err); });
  };
  function mostrarInforme(inf) {
    ultimoInforme = inf; cajaInforme.querySelector('.inf-tit').textContent = '📊 ' + (inf.titulo || 'Informe general');
    bEnv.textContent = '📧 Enviármelo'; cajaInforme.style.display = 'flex';
  }
  function mdAHtml(md) {
    var e = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var linea = function (t) { return e(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>'); };
    var out = [], L = String(md || '').split(/\r?\n/), i = 0;
    while (i < L.length) {
      var l = L[i];
      if (/^\s*\|/.test(l)) {
        var filas = []; while (i < L.length && /^\s*\|/.test(L[i])) { filas.push(L[i]); i++; }
        filas = filas.filter(function (f) { return !/^[\s|:-]+$/.test(f); });
        out.push('<table>' + filas.map(function (f, k) { var c = f.trim().replace(/^\||\|$/g, '').split('|'); var t = k === 0 ? 'th' : 'td'; return '<tr>' + c.map(function (x) { return '<' + t + '>' + linea(x.trim()) + '</' + t + '>'; }).join('') + '</tr>'; }).join('') + '</table>');
        continue;
      }
      var h = /^(#{1,4})\s+(.*)$/.exec(l);
      if (h) { var n = Math.max(2, Math.min(4, h[1].length)); out.push('<h' + n + '>' + linea(h[2]) + '</h' + n + '>'); i++; continue; }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) {
        var num = /^\s*\d/.test(l), items = [];
        while (i < L.length && /^\s*([-*•]|\d+[.)])\s+/.test(L[i]) && /^\s*\d/.test(L[i]) === num) { items.push('<li>' + linea(L[i].replace(/^\s*([-*•]|\d+[.)])\s+/, '')) + '</li>'); i++; }
        out.push((num ? '<ol>' : '<ul>') + items.join('') + (num ? '</ol>' : '</ul>')); continue;
      }
      if (/^\s*(---|\*\*\*)\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (!l.trim()) { i++; continue; }
      var p = []; while (i < L.length && L[i].trim() && !/^(#{1,4}\s|\s*\||\s*([-*•]|\d+[.)])\s)/.test(L[i])) { p.push(linea(L[i])); i++; }
      out.push('<p>' + p.join('<br>') + '</p>');
    }
    return out.join('\n');
  }
  function abrirInforme(inf) {
    if (!inf) return;
    var fecha = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
    var tit = String(inf.titulo || 'Informe general').replace(/[<>&"]/g, '');
    var html = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + tit + ' · Sistema de Gestión Empresas Fernández</title>' +
      '<style>body{margin:0;background:#faf6ec;font:15px/1.6 Inter,Arial,sans-serif;color:#2b2a26}.hoja{max-width:820px;margin:24px auto;background:#fff;border:1px solid #ead9b0;border-radius:16px;overflow:hidden}' +
      '.cab{background:linear-gradient(135deg,#e8cf8f,#b49a62);color:#fff;padding:22px 28px}.cab small{letter-spacing:2px;text-transform:uppercase;font-size:11.5px}.cab h1{margin:6px 0 2px;font:700 26px Georgia,serif}' +
      '.cuerpo{padding:20px 28px 28px}h2{font:700 20px Georgia,serif;color:#6b5428;border-bottom:1px solid #eadcbf;padding-bottom:4px;margin-top:26px}h3,h4{color:#8a6a2a}' +
      'table{border-collapse:collapse;width:100%;margin:10px 0;font-size:13.5px}th{background:#f6efdc;color:#6b5428;text-align:left}th,td{border:1px solid #eadcbf;padding:6px 9px}' +
      '.bar{max-width:820px;margin:16px auto 0;text-align:right}.bar button{border:0;background:#b49a62;color:#fff;border-radius:10px;padding:9px 16px;font:700 13px Inter,Arial,sans-serif;cursor:pointer}' +
      '@media print{body{background:#fff}.bar{display:none}.hoja{border:0;margin:0;max-width:none}}</style></head><body>' +
      '<div class="bar"><button onclick="print()">🖨️ Imprimir o guardar en PDF</button></div><div class="hoja"><div class="cab"><small>Sistema de Gestión Empresas Fernández</small><h1>' + tit + '</h1><div>Preparado por Leo IA · ' + fecha + '</div></div>' +
      '<div class="cuerpo">' + mdAHtml(inf.contenido) + '<p style="color:#9a8a68;font-size:12px;margin-top:28px">Cifras en pesos colombianos (COP), tomadas de los datos del sistema al momento de generar el informe.</p></div></div></body></html>';
    var w = window.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
    else { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = tit + '.html'; a.click(); }
  }

  /* ── ¿En qué módulo está el usuario? (página dentro del marco) ── */
  function revisarModulo() {
    var marco = document.getElementById('marco'), pagina = '', query = '';
    if (marco) { try { pagina = marco.contentWindow.location.pathname.split('/').pop(); query = marco.contentWindow.location.search; } catch (e) {} }
    var enMenu = !marco;   // fuera del marco = menú principal (inicio.html)   // menú principal: todos los módulos
    var nuevo = enMenu ? 'todo' : (pagina === 'ajustes.html' ? ({ lab: 'lab', gh: 'gh', mkt: 'mkt', fac: 'fac', con: 'con' })[new URLSearchParams(query).get('esp')] || 'ips' : PAGINAS[pagina] || null);
    if (!permitido(nuevo)) nuevo = null;
    if (nuevo === modulo) return;
    if (modulo) conversaciones[modulo] = mensajes;
    if (modulo === undefined) modulo = null;
    modulo = nuevo; mensajes = conversaciones[modulo] || [];
    boton.style.display = modulo ? 'flex' : 'none';
    // Al entrar al sistema, Leo IA saluda una vez por su nombre
    var yaSaludo = true; try { yaSaludo = sessionStorage.getItem('leoia_saludo') === '1'; } catch (e) {}
    if (modulo && !yaSaludo) {
      try { sessionStorage.setItem('leoia_saludo', '1'); } catch (e) {}
      // Solo habla: el texto no aparece hasta que el Dr. abra el cuadro (para no distraer)
      // Lo dice en voz alta (si el navegador lo permite sin tocar la pantalla)
      var yaHablo = false; try { yaHablo = sessionStorage.getItem('leoia_hablado') === '1'; } catch (e) {}
      if (!yaHablo) setTimeout(saludarEnVoz, 900);   // si ya saludó en voz al entrar, no lo repite
    }
    if (!modulo) panel.classList.remove('abierto');
    sub.textContent = modulo ? 'Su asistente administrativo' : '';
    if (panel.classList.contains('abierto')) pintar();
  }
  var marco = document.getElementById('marco');
  if (marco) { marco.addEventListener('load', revisarModulo); setInterval(revisarModulo, 1500); }
  else revisarModulo();
  pedirEstado();
  window.addEventListener('leoia-ajustes', pedirEstado);

  // Mientras el cuadro está abierto, las estrellitas descansan
  new MutationObserver(function () { boton.classList.toggle('abierto-ya', panel.classList.contains('abierto')); }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  /* ════════ «LEO»: SE ACTIVA CUANDO LO LLAMAN POR SU NOMBRE ════════
     Con el cuadro cerrado, el micrófono queda atento solo a su nombre: «Leo», «Oye Leo», «Hola Leo»
     «Leo IA» u «Hola doctor Leo». Al oírlo abre el cuadro y escucha; si después del nombre ya viene la pregunta
     («Leo, ¿cuánto facturamos este mes?») la responde de una vez. Arranca después del primer toque
     en la pantalla (los navegadores lo exigen) y se apaga con el botón 👂 del cuadro. */
  var vigia = null, vigiaOn = true, vigiaListo = false;
  try { vigiaOn = localStorage.getItem('leoia_nombre') !== '0'; } catch (e) {}
  var botonNombre = panel.querySelector('.nombre-leo');
  function pintarNombre() {
    botonNombre.classList.toggle('apagado', !vigiaOn);
    botonNombre.title = vigiaOn ? 'Atento a su nombre: diga «Hola doctor Leo» o «Leo» para llamarlo (toque para apagar)' : 'Toque para que Leo IA se active al decir «Leo»';
  }
  if (!Reconocer) botonNombre.style.display = 'none';
  pintarNombre();
  botonNombre.onclick = function () {
    vigiaOn = !vigiaOn; try { localStorage.setItem('leoia_nombre', vigiaOn ? '1' : '0'); } catch (e) {}
    pintarNombre(); if (!vigiaOn) pararVigia();
  };
  var LLAMADO = /^\s*(?:(?:oye|hola|hey|ey|ok|okey|buenas|buenos días|buenas tardes|buenas noches)[\s,]+(?:(?:doctor|dr\.?)\s*)?)?le[oó]n?(?:\s*(?:ia|i\.?\s?a))?\b[\s,.:!¡¿?]*(.*)$/i;
  function puedeVigilar() { return vigiaOn && vigiaListo && Reconocer && modulo && !panel.classList.contains('abierto') && !oyente && !ocupado && !document.hidden; }
  function pararVigia() { if (vigia) { var v = vigia; vigia = null; try { v.abort(); } catch (e) {} } }
  function vigilar() {
    if (vigia || !puedeVigilar()) return;
    var v = new Reconocer(); vigia = v;
    v.lang = 'es-CO'; v.continuous = true; v.interimResults = false;
    v.onresult = function (e) {
      if (window.VozLeo && VozLeo.hablando && VozLeo.hablando()) return;   // no se llama a sí mismo
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (!e.results[i].isFinal) continue;
        var m = LLAMADO.exec(String(e.results[i][0].transcript || ''));
        if (m) { despertar((m[1] || '').trim()); return; }
      }
    };
    v.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { vigiaListo = false; } };
    v.onend = function () { if (vigia === v) vigia = null; setTimeout(vigilar, 600); };   // los navegadores lo cortan cada rato: se reanuda
    try { v.start(); } catch (e) { vigia = null; }
  }
  function despertar(pregunta) {
    pararVigia();
    if (!modulo) return;
    panel.classList.add('abierto');
    if (pregunta.replace(/[^a-záéíóúñ0-9]/gi, '').length >= 3) { porVoz = true; manosLibres = true; atentoHasta = Date.now() + 120000; preguntar(pregunta); }
    else hablar('¿Sí? Dígame.', function () { escuchaSola(); });
  }
  // Primer toque en cualquier parte: habilita el micrófono y el sonido, y empieza a estar atento
  function primerToque() {
    if (vigiaListo) return; vigiaListo = true;
    try { window.VozLeo && VozLeo.desbloquear(); } catch (e) {}
    setTimeout(vigilar, 800);
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, primerToque, { once: true, capture: true }); });
  var marcoV = document.getElementById('marco');
  function escucharMarco() { try { var d = marcoV.contentWindow.document; ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { d.addEventListener(ev, primerToque, { once: true, capture: true }); }); } catch (e) {} }
  if (marcoV) { marcoV.addEventListener('load', escucharMarco); escucharMarco(); }
  // Mientras el cuadro está abierto o Leo IA está ocupado, el vigía descansa; al cerrar, vuelve
  new MutationObserver(function () { if (panel.classList.contains('abierto')) pararVigia(); else setTimeout(vigilar, 900); }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pararVigia(); else setTimeout(vigilar, 600); });
  setInterval(function () { if (!vigia) vigilar(); }, 5000);

  function terminarConversacion() {
    manosLibres = false; if (oyente) { try { oyente.abort(); } catch (e) {} }
    panel.classList.remove('abierto');
  }
  function pintarEstado() {
    var e = !vigiaOn && !panel.classList.contains('abierto') ? 'e-pausa'
      : (window.VozLeo && VozLeo.hablando && VozLeo.hablando()) ? 'e-habla'
      : ocupado ? 'e-piensa'
      : oyente ? 'e-oye' : '';
    ['e-pausa', 'e-habla', 'e-piensa', 'e-oye'].forEach(function (c) { boton.classList.toggle(c, c === e); });
    var tt = { 'e-pausa': 'Leo IA en pausa · mantenga presionado para activarlo', 'e-habla': 'Leo IA está hablando', 'e-piensa': 'Leo IA está pensando', 'e-oye': 'Leo IA lo está escuchando' }[e] || 'Toque para hablarle o diga «Hola doctor Leo» · mantenga presionado para pausar';
    boton.title = tt; boton.setAttribute('aria-label', tt);
  }
  setInterval(pintarEstado, 250);

  window.LeoIA = { abrir: function () { if (modulo) { panel.classList.add('abierto'); pintar(); } } };
})();
