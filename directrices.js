/* ════════ DIRECTRICES con temporizador ════════
   El dueño, el CEO y el gerente general dan directrices a CUALQUIER usuario, con fecha y hora límite,
   correo a quien la recibe y copia a los usuarios que se escojan. Cada persona ve las suyas en
   «Mis directrices» (directrices.html) y responde: en proceso o cumplida, con lo que hizo.
   Tabla en la nube: directrices (supabase/directrices.sql). Correo: función directriz. */
(function () {
  var URL_SB = 'https://wqgzgauhwlneozeoiflt.supabase.co', CLAVE = 'sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var PRIO = { alta: ['🔴', 'Alta'], media: ['🟡', 'Media'], baja: ['🟢', 'Baja'] };
  /* Módulos a los que se puede enviar una directriz completa (la reciben todas sus personas y se ve en ese módulo) */
  var MODS = [['fac', 'Facturación'], ['con', 'Contabilidad'], ['mkt', 'Marketing'], ['gh', 'Gestión Humana'], ['lab', 'Laboratorio'], ['ips', 'Clínica']];
  var AREA_DE_ESP = { fac: 'Facturación', con: 'Contabilidad', mkt: 'Marketing', gh: 'Gestión Humana', lab: 'Laboratorio', ips: 'Clínica' };
  var AREAS = ['General', 'Clínica', 'Laboratorio', 'Facturación', 'Contabilidad', 'Marketing', 'Gestión Humana', 'Gerencia clínica', 'Auditoría clínica'];

  function aviso(t) {
    var e = document.getElementById('dzToast');
    if (!e) { e = document.createElement('div'); e.id = 'dzToast'; e.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#2b2a26;color:#fff;padding:11px 18px;border-radius:22px;font:500 13.5px Inter,sans-serif;z-index:10000;opacity:0;transition:opacity .25s;pointer-events:none;max-width:90vw;text-align:center'; document.body.appendChild(e); }
    e.textContent = t; e.style.opacity = '1'; clearTimeout(e._t); e._t = setTimeout(function () { e.style.opacity = '0'; }, 3800);
  }
  function api(metodo, ruta, cuerpo, prefer) {
    return new Promise(function (ok, mal) {
      if (!window.Nube || !Nube.renovarSiHaceFalta) { mal(new Error('sesion')); return; }
      Nube.renovarSiHaceFalta(function () {
        var s = Nube.sesion && Nube.sesion(); if (!s || !s.access_token) { mal(new Error('sesion')); return; }
        var h = { apikey: CLAVE, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' };
        if (prefer) h.Prefer = prefer;
        fetch(URL_SB + (ruta.indexOf('/functions/') === 0 ? ruta : '/rest/v1/' + ruta), { method: metodo, headers: h, body: cuerpo ? JSON.stringify(cuerpo) : undefined })
          .then(function (r) { return r.ok ? (r.status === 204 ? null : r.json()) : r.text().then(function (t) { var e = new Error(t || r.status); e.status = r.status; throw e; }); })
          .then(ok, mal);
      });
    });
  }
  function usuarios() { try { return (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (u) { return u && u.email && u.activo !== false; }); } catch (e) { return []; } }
  // Personas de un módulo (por su espacio); no incluye al CEO, al gerente general ni a quien envía
  function deModulo(U, esp, me) { return U.filter(function (u) { return !u.owner && u.espacio === esp && u.rol !== 'ceo' && u.rol !== 'gerente' && u.email !== (me && me.email); }); }
  function yo() { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'); return usuarios().filter(function (u) { return u.id === uid; })[0] || {}; } catch (e) { return {}; } }
  var ROL_TXT = { ceo: 'CEO', gerente: 'Gerente general', admin: 'Administrador', admin_lab: 'Admin. laboratorio', admin_fac: 'Facturación', auxiliar_fac: 'Aux. facturación', asistente_adm_fac: 'Asist. adm. y facturación', asistente_adm: 'Asist. administrativa', admin_con: 'Contabilidad', auxiliar_con: 'Aux. contable', admin_mkt: 'Marketing', auxiliar_mkt: 'Aux. marketing', admin_gh: 'Gestión Humana', auxiliar_gh: 'Aux. Gestión Humana', auditor_clin: 'Auditoría clínica', asistente: 'Asistente', recepcionista: 'Recepción', odontologo_ips: 'Odontólogo(a) general', odontologo_esp: 'Odontólogo(a) especialista', higienista: 'Higienista oral', aux_odonto: 'Aux. odontología', medico_general: 'Médico(a) general', medico_esp: 'Médico(a) especialista', enfermero: 'Enfermero(a)', aux_enfermeria: 'Aux. enfermería', otro_salud: 'Profesional de la salud', odontologo: 'Odontólogo(a)', disenador: 'Diseñador(a) digital', tecnico: 'Técnico(a) dental', ceramista: 'Ceramista dental' };
  function puedeDirigir() { var u = yo(); return !!(u.owner || u.rol === 'ceo' || u.rol === 'gerente'); }
  // También dan directrices el gerente en salud (administrador de la clínica / Gerencia clínica) y Gestión Humana
  // Solo el CEO y el gerente general (y el Dr. Leo) envían directrices, observaciones y tareas; los demás las ven y las ejecutan
  function puedeDar() { return puedeDirigir(); }
  var TIPO = { directriz: '🎯 Directriz', observacion: '📌 Observación' };
  function nombreU(u) { return (u.owner ? 'Dr. ' : '') + (u.nombre || u.email) + (ROL_TXT[u.rol] ? ' · ' + ROL_TXT[u.rol] : u.owner ? ' · Administrador principal' : ''); }

  /* Tiempo que queda: texto y color */
  function reloj(d) {
    if (d.estado === 'cumplida') return { t: '✔ Cumplida' + (d.cumplido ? ' el ' + new Date(d.cumplido).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : ''), c: 'ok' };
    var ms = new Date(d.limite).getTime() - Date.now(), a = Math.abs(ms), dd = Math.floor(a / 864e5), hh = Math.floor(a % 864e5 / 36e5), mm = Math.floor(a % 36e5 / 6e4);
    var txt = dd ? dd + ' d ' + hh + ' h' : hh ? hh + ' h ' + mm + ' min' : mm + ' min';
    if (ms < 0) return { t: '⛔ Vencida hace ' + txt, c: 'bad' };
    return { t: '⏱ Quedan ' + txt, c: ms < 864e5 ? 'bad' : ms < 3 * 864e5 ? 'warn' : 'ok' };
  }
  function css() {
    if (document.getElementById('dzCss')) return;
    var s = document.createElement('style'); s.id = 'dzCss';
    s.textContent = '.dz-item{border:1px solid rgba(180,154,98,.22);border-radius:14px;padding:13px 15px;margin-bottom:10px;background:#fff}' +
      '.dz-top{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}.dz-tit{font-weight:700;font-size:14.5px;color:#2b2a26}.dz-sub{font-size:12px;color:#8a867c;margin-top:3px}' +
      '.dz-det{font-size:13px;color:#4a463e;margin-top:8px;white-space:pre-wrap;line-height:1.5}.dz-res{font-size:12.5px;background:#fbf6ea;border-radius:10px;padding:8px 10px;margin-top:8px;color:#5b4a26}' +
      '.dz-reloj{font-weight:700;font-size:12.5px;border-radius:10px;padding:4px 10px;white-space:nowrap}.dz-reloj.ok{background:#e3f3e1;color:#2f7a2a}.dz-reloj.warn{background:#fff1d6;color:#9a6b0c}.dz-reloj.bad{background:#f6e1de;color:#a5372b}' +
      '.dz-est{font-size:11.5px;font-weight:700;color:#6b5a2e;background:#f4eee0;border-radius:8px;padding:3px 8px;margin-left:6px}.dz-acc{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}' +
      '.dz-b{border:1px solid rgba(180,154,98,.4);background:#fff;color:#6b5a2e;border-radius:10px;padding:7px 12px;font:600 12.5px Inter,sans-serif;cursor:pointer}.dz-b.p{background:linear-gradient(135deg,#d9b96f,#b49a62);color:#fff;border-color:transparent}.dz-b.r{color:#a5372b}' +
      '.dz-fil{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 12px}.dz-fil button{border:1px solid rgba(180,154,98,.35);background:#fff;color:#6b5a2e;border-radius:18px;padding:6px 12px;font:600 12px Inter,sans-serif;cursor:pointer}.dz-fil button.on{background:#b49a62;color:#fff;border-color:transparent}' +
      '.dz-ov{position:fixed;inset:0;background:rgba(40,30,12,.45);z-index:9800;display:flex;align-items:center;justify-content:center;padding:14px}.dz-mod{background:#fdfcfa;border:1px solid rgba(180,154,98,.35);border-radius:16px;width:100%;max-width:560px;max-height:92vh;overflow-y:auto;padding:24px;font-family:Inter,sans-serif;position:relative}' +
      '.dz-mod h3{font-family:"Playfair Display",serif;font-size:21px;margin:0 0 14px}.dz-mod label{display:block;font-size:12px;font-weight:600;color:#6b5a2e;margin:10px 0 4px}.dz-mod input,.dz-mod select,.dz-mod textarea{width:100%;box-sizing:border-box;border:1px solid rgba(180,154,98,.4);border-radius:10px;padding:9px 10px;font:14px Inter,sans-serif;background:#fff}' +
      '.dz-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dz-cc{max-height:150px;overflow-y:auto;border:1px solid rgba(180,154,98,.3);border-radius:10px;padding:6px 10px;background:#fff}.dz-cc label{display:flex;gap:8px;align-items:center;font-weight:500;color:#2b2a26;margin:5px 0}.dz-cc input{width:auto}' +
      '.dz-panel{background:#fff;border:1px solid rgba(180,154,98,.22);border-radius:14px;padding:18px 20px;margin-top:22px;box-shadow:0 2px 10px rgba(70,60,40,.05)}' +
      '.dz-x{position:absolute;top:12px;right:14px;border:0;background:none;font-size:18px;cursor:pointer;color:#8a867c}@media(max-width:560px){.dz-g2{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }
  function modal(h) { css(); var o = document.createElement('div'); o.className = 'dz-ov'; o.innerHTML = '<div class="dz-mod"><button class="dz-x" aria-label="Cerrar">✕</button>' + h + '</div>'; o.onclick = function (e) { if (e.target === o || e.target.classList.contains('dz-x')) o.remove(); }; document.body.appendChild(o); return o; }

  var cacheTodas = [], filtro = 'abiertas', contTodas = null, contMias = null;
  function tarjeta(d, modo) {
    var r = reloj(d), p = PRIO[d.prioridad] || PRIO.media, est = { pendiente: 'Pendiente', proceso: 'En proceso', cumplida: 'Cumplida' }[d.estado] || d.estado;
    var lim = new Date(d.limite).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    var h = '<div class="dz-item"><div class="dz-top"><div><div style="font-size:11px;font-weight:700;color:#9a8a68;letter-spacing:.5px;text-transform:uppercase;margin-bottom:3px">' + (TIPO[d.tipo] || TIPO.directriz) + '</div><div class="dz-tit">' + p[0] + ' ' + esc(d.titulo) + '<span class="dz-est">' + est + '</span></div>' +
      '<div class="dz-sub">' + (modo === 'todas' ? 'Para <b>' + esc(d.para_nombre || d.para_email) + '</b> · ' : 'De <b>' + esc(d.de_nombre || d.de_email) + '</b> · ') + (d.area ? esc(d.area) + ' · ' : '') + 'límite ' + esc(lim) + (d.copia && d.copia.length ? ' · copia: ' + esc(d.copia.join(', ')) : '') + '</div></div>' +
      '<span class="dz-reloj ' + r.c + '" data-dz-reloj="' + d.id + '">' + r.t + '</span></div>' +
      (d.detalle ? '<div class="dz-det">' + esc(d.detalle) + '</div>' : '') +
      (d.respuesta ? '<div class="dz-res"><b>Respuesta:</b> ' + esc(d.respuesta) + (d.respondido ? ' <span style="color:#8a867c">· ' + new Date(d.respondido).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '</span>' : '') + '</div>' : '');
    if (modo === 'mias' && d.estado !== 'cumplida') h += '<div class="dz-acc"><button class="dz-b" onclick="Directrices.responder(\'' + d.id + '\',\'proceso\')">🔄 En proceso</button><button class="dz-b p" onclick="Directrices.responder(\'' + d.id + '\',\'cumplida\')">✔ Cumplida</button></div>';
    if (modo === 'todas') h += '<div class="dz-acc">' + (d.estado !== 'cumplida' ? '<button class="dz-b" onclick="Directrices.plazo(\'' + d.id + '\')">⏱ Cambiar plazo</button><button class="dz-b" onclick="Directrices.cerrar(\'' + d.id + '\')">✔ Dar por cumplida</button>' : '') + '<button class="dz-b r" onclick="Directrices.borrar(\'' + d.id + '\')">Eliminar</button></div>';
    return h + '</div>';
  }
  /* Eficiencia por persona (solo CEO, gerente y dueño): qué tanto cumplen a tiempo y qué tan rápido responden */
  function horas(ms) { var h = ms / 36e5; return h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? (Math.round(h * 10) / 10) + ' h' : (Math.round(h / 24 * 10) / 10) + ' días'; }
  function eficiencia() {
    var P = {}, ahora = Date.now();
    cacheTodas.forEach(function (d) {
      var k = String(d.para_email || '').toLowerCase(); if (!k) return;
      var p = P[k] || (P[k] = { nombre: d.para_nombre || d.para_email, n: 0, cumplidas: 0, aTiempo: 0, tarde: 0, vencAb: 0, abiertas: 0, tCum: [], tResp: [] });
      p.n++;
      var lim = new Date(d.limite).getTime(), cre = new Date(d.creado).getTime();
      if (d.estado === 'cumplida') { p.cumplidas++; var c = d.cumplido ? new Date(d.cumplido).getTime() : ahora; if (c <= lim) p.aTiempo++; else p.tarde++; if (d.cumplido) p.tCum.push(c - cre); }
      else { p.abiertas++; if (lim < ahora) p.vencAb++; }
      if (d.respondido) p.tResp.push(new Date(d.respondido).getTime() - cre);
    });
    var L = Object.keys(P).map(function (k) { var p = P[k], base = p.aTiempo + p.tarde + p.vencAb; p.pct = base ? Math.round(p.aTiempo / base * 100) : null; return p; })
      .sort(function (a, b) { return (a.pct == null ? 101 : a.pct) - (b.pct == null ? 101 : b.pct); });
    if (!L.length) return '';
    var prom = function (v) { return v.length ? horas(v.reduce(function (x, y) { return x + y; }, 0) / v.length) : '—'; };
    var col = function (p) { return p == null ? '#8a867c' : p >= 85 ? '#2f7a2a' : p >= 60 ? '#9a6b0c' : '#a5372b'; };
    var sem = function (p) { return p == null ? '⚪' : p >= 85 ? '🟢' : p >= 60 ? '🟡' : '🔴'; };
    return '<div style="border:1px solid rgba(180,154,98,.25);border-radius:14px;background:#fffdf7;padding:14px;margin-bottom:14px"><div style="font-weight:700;font-size:14.5px;color:#6b5428">📊 Eficiencia de respuesta por persona</div>' +
      '<div style="font-size:12px;color:#8a867c;margin:3px 0 10px">«A tiempo» = cumplidas antes del límite sobre todas las que ya debían estar listas. Primero aparecen las personas que más se atrasan.</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:560px"><thead><tr style="color:#9a8a68;text-align:left">' +
      ['Persona', 'Recibidas', 'Cumplidas', 'A tiempo', 'Vencidas sin cumplir', 'Responde en', 'Cumple en'].map(function (h) { return '<th style="padding:6px 8px;border-bottom:1px solid rgba(180,154,98,.25);font-weight:600">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      L.map(function (p) { return '<tr><td style="padding:7px 8px;border-bottom:1px solid rgba(180,154,98,.12)"><b>' + esc(p.nombre) + '</b></td><td style="padding:7px 8px;border-bottom:1px solid rgba(180,154,98,.12)">' + p.n + '</td><td style="padding:7px 8px;border-bottom:1px solid rgba(180,154,98,.12)">' + p.cumplidas + '</td><td style="padding:7px 8px;border-bottom:1px solid rgba(180,154,98,.12);font-weight:700;color:' + col(p.pct) + '">' + sem(p.pct) + ' ' + (p.pct == null ? 'sin datos aún' : p.pct + '%') + '</td><td style="padding:7px 8px;border-bottom:1px solid rgba(180,154,98,.12);' + (p.vencAb ? 'color:#a5372b;font-weight:700' : '') + '">' + p.vencAb + '</td><td style="padding:7px 8px;border-bottom:1px solid rgba(180,154,98,.12)">' + prom(p.tResp) + '</td><td style="padding:7px 8px;border-bottom:1px solid rgba(180,154,98,.12)">' + prom(p.tCum) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div>';
  }
  function pintarTodas() {
    if (!contTodas) return;
    var L = cacheTodas.filter(function (d) { var venc = d.estado !== 'cumplida' && new Date(d.limite) < new Date(); return filtro === 'todas' ? true : filtro === 'vencidas' ? venc : filtro === 'cumplidas' ? d.estado === 'cumplida' : d.estado !== 'cumplida'; });
    var n = function (f) { return cacheTodas.filter(f).length; };
    contTodas.innerHTML = (puedeDar() ? eficiencia() : '') + '<div class="dz-fil">' + [['abiertas', 'Abiertas (' + n(function (d) { return d.estado !== 'cumplida'; }) + ')'], ['vencidas', 'Vencidas (' + n(function (d) { return d.estado !== 'cumplida' && new Date(d.limite) < new Date(); }) + ')'], ['cumplidas', 'Cumplidas'], ['todas', 'Todas']].map(function (f) { return '<button class="' + (filtro === f[0] ? 'on' : '') + '" onclick="Directrices.filtrar(\'' + f[0] + '\')">' + f[1] + '</button>'; }).join('') + '</div>' +
      (L.length ? L.map(function (d) { return tarjeta(d, 'todas'); }).join('') : '<div style="color:#8a867c;font-size:13.5px;padding:18px;text-align:center">No hay nada en esta lista.</div>');
  }
  var soloYo = false;
  function cargarTodas() { cargarModulo(); if (!contTodas) return; var me = yo(); api('GET', 'directrices?select=*' + (soloYo ? '&de_email=ilike.' + encodeURIComponent(me.email || '-') : '') + '&order=estado.asc,limite.asc').then(function (l) { cacheTodas = l || []; pintarTodas(); }, function () { contTodas.innerHTML = '<div style="color:#a5372b;font-size:13px">No se pudieron traer las directrices. Revise su internet.</div>'; }); }
  function cargarMias() {
    cargarModulo();
    if (!contMias) return;
    var u = yo(); if (!u.email) { contMias.innerHTML = '<div style="color:#8a867c">Entre con su usuario para ver sus directrices.</div>'; return; }
    api('GET', 'directrices?select=*&para_email=ilike.' + encodeURIComponent(u.email) + '&order=estado.asc,limite.asc').then(function (l) {
      l = l || [];
      contMias.innerHTML = l.length ? l.map(function (d) { return tarjeta(d, 'mias'); }).join('') : '<div style="color:#8a867c;font-size:13.5px;padding:24px;text-align:center;background:#fff;border-radius:14px;border:1px solid rgba(180,154,98,.2)">✔ No tiene directrices ni observaciones pendientes.</div>';
      l.filter(function (d) { return !d.visto; }).forEach(function (d) { api('PATCH', 'directrices?id=eq.' + d.id, { visto: new Date().toISOString() }).catch(function () {}); });
    }, function () { contMias.innerHTML = '<div style="color:#a5372b;font-size:13px">No se pudieron traer sus directrices. Revise su internet.</div>'; });
  }
  // Los relojes avanzan solos
  setInterval(function () {
    document.querySelectorAll('[data-dz-reloj]').forEach(function (el) {
      var d = cacheTodas.concat(window.Directrices._mias || []).filter(function (x) { return x.id === el.dataset.dzReloj; })[0];
      if (!d) { var lim = el.dataset.lim; if (!lim) return; d = { limite: lim, estado: 'pendiente' }; }
      var r = reloj(d); el.textContent = r.t; el.className = 'dz-reloj ' + r.c;
    });
  }, 30000);

  /* Temporizador para CUALQUIER directriz (también las del CEO al gerente, que guardan solo la fecha):
     relojHtml(limite, estado) → <span> que se actualiza solo cada 30 s. Una fecha sin hora vence al final de ese día. */
  function limiteMs(l) { l = String(l || ''); if (!l) return NaN; return new Date(/^\d{4}-\d{2}-\d{2}$/.test(l) ? l + 'T23:59:59-05:00' : l).getTime(); }
  function relojHtml(limite, estado) {
    css();
    if (!limite) return '<span class="dz-reloj warn">⏱ Sin fecha límite</span>';
    var r = reloj({ limite: new Date(limiteMs(limite)).toISOString(), estado: estado });
    return '<span class="dz-reloj ' + r.c + '" data-dz-lim="' + String(limite).replace(/"/g, '') + '" data-dz-est="' + (estado || '') + '">' + r.t + '</span>';
  }
  setInterval(function () {
    document.querySelectorAll('[data-dz-lim]').forEach(function (el) {
      var r = reloj({ limite: new Date(limiteMs(el.getAttribute('data-dz-lim'))).toISOString(), estado: el.getAttribute('data-dz-est') });
      el.textContent = r.t; el.className = 'dz-reloj ' + r.c;
    });
  }, 30000);

  /* ── PANEL PRINCIPAL DEL CEO Y DEL GERENTE GENERAL: todas las directrices y observaciones del sistema,
        enviadas y recibidas, con el área desde donde salieron, el temporizador y el tiempo de respuesta ── */
  var AREA_ROL = { ceo: 'CEO', gerente: 'Gerente general', admin: 'Gerencia clínica', auditor_clin: 'Auditoría clínica', admin_gh: 'Gestión Humana', auxiliar_gh: 'Gestión Humana',
    admin_con: 'Contabilidad', auxiliar_con: 'Contabilidad', admin_lab: 'Laboratorio', admin_fac: 'Facturación', auxiliar_fac: 'Facturación', asistente_adm_fac: 'Facturación', asistente_adm: 'Administración', admin_mkt: 'Marketing', auxiliar_mkt: 'Marketing', servicios_generales: 'Servicios generales' };
  function areaDe(email) {
    email = String(email || '').toLowerCase();
    var u = usuarios().filter(function (x) { return String(x.email || '').toLowerCase() === email; })[0];
    if (!u) return email === 'doctorleofernandez@gmail.com' ? 'Dr. Leo (dueño)' : '—';
    if (u.owner) return 'Dr. Leo (dueño)';
    var n = u.niveles || {};
    return AREA_ROL[u.rol] || (n.gerclin === 'editar' ? 'Gerencia clínica' : n.talento === 'editar' ? 'Gestión Humana' : 'Equipo');
  }
  function dur(ms) { var a = Math.max(0, ms), d = Math.floor(a / 864e5), h = Math.floor(a % 864e5 / 36e5), m = Math.floor(a % 36e5 / 6e4); return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + m + ' min' : m + ' min'; }
  function respuestaDe(d) {
    var ini = new Date(d.creado).getTime(), fin = d.respondido || d.cumplido;
    if (fin) { var t = new Date(fin).getTime() - ini, aTiempo = !d.limite || new Date(fin).getTime() <= new Date(d.limite).getTime();
      return { txt: (d.estado === 'cumplida' ? '✔ Cumplida en ' : '💬 Respondió en ') + dur(t), ok: aTiempo, ms: t }; }
    return { txt: '⏳ Sin respuesta (lleva ' + dur(Date.now() - ini) + ')', ok: !d.limite || Date.now() <= new Date(d.limite).getTime(), ms: null };
  }
  var contRes = null, filtroRes = 'abiertas';
  function pintarResumen(l) {
    if (!contRes) return; css();
    var ahora = Date.now(), venc = function (d) { return d.estado !== 'cumplida' && d.limite && new Date(d.limite).getTime() < ahora; };
    var abiertas = l.filter(function (d) { return d.estado !== 'cumplida'; }), vencidas = l.filter(venc), cumplidas = l.filter(function (d) { return d.estado === 'cumplida'; });
    var conResp = l.map(respuestaDe).filter(function (r) { return r.ms != null; });
    var prom = conResp.length ? conResp.reduce(function (a, r) { return a + r.ms; }, 0) / conResp.length : null;
    var aTiempo = cumplidas.length ? Math.round(cumplidas.filter(function (d) { return !d.limite || new Date(d.cumplido || d.respondido || 0).getTime() <= new Date(d.limite).getTime(); }).length / cumplidas.length * 100) : null;
    var vis = filtroRes === 'vencidas' ? vencidas : filtroRes === 'cumplidas' ? cumplidas : filtroRes === 'todas' ? l : abiertas;
    var kpi = function (t, v, c) { return '<div style="flex:1;min-width:120px;background:#fff;border:1px solid rgba(180,154,98,.22);border-radius:12px;padding:10px 12px"><div style="font-size:11.5px;color:#8a867c">' + t + '</div><div style="font:700 22px Georgia,serif;color:' + (c || '#6b5428') + '">' + v + '</div></div>'; };
    var bot = function (k, t) { return '<button type="button" data-dzf="' + k + '" style="border:1px solid rgba(180,154,98,.35);background:' + (filtroRes === k ? 'linear-gradient(135deg,#d9b96f,#b49a62);color:#fff' : '#fff;color:#6b5a2e') + ';border-radius:18px;padding:6px 12px;font:600 12.5px Inter,sans-serif;cursor:pointer">' + t + '</button>'; };
    contRes.innerHTML = '<div class="panel" style="border-color:#d9b96f"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0">🎯 Directrices y observaciones de todo el sistema</h3><a href="directrices.html" style="font-size:12.5px;color:#8a6a2a;font-weight:600">Abrir directrices →</a></div>' +
      '<div class="ph" style="margin:4px 0 10px">Todas las enviadas y recibidas en la clínica y el laboratorio: desde qué área salió, a quién, el tiempo que queda y cuánto tardaron en responder.</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' + kpi('Abiertas', abiertas.length) + kpi('Vencidas', vencidas.length, vencidas.length ? '#a5372b' : '#2f7a2a') + kpi('Cumplidas', cumplidas.length, '#2f7a2a') +
        kpi('Tiempo promedio de respuesta', prom == null ? '—' : dur(prom)) + kpi('Cumplidas a tiempo', aTiempo == null ? '—' : aTiempo + ' %', aTiempo != null && aTiempo < 70 ? '#a5372b' : '#2f7a2a') + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">' + bot('abiertas', 'Abiertas (' + abiertas.length + ')') + bot('vencidas', 'Vencidas (' + vencidas.length + ')') + bot('cumplidas', 'Cumplidas (' + cumplidas.length + ')') + bot('todas', 'Todas (' + l.length + ')') + '</div>' +
      (vis.length ? '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="text-align:left;color:#8a6a2a;background:#f6efdc"><th style="padding:7px">Directriz</th><th style="padding:7px">Desde (área)</th><th style="padding:7px">Para</th><th style="padding:7px">Enviada</th><th style="padding:7px">Temporizador</th><th style="padding:7px">Respuesta</th></tr></thead><tbody>' +
        vis.slice(0, 60).map(function (d) {
          var r = respuestaDe(d);
          return '<tr style="border-top:1px solid rgba(180,154,98,.18)"><td style="padding:7px"><b>' + (d.tipo === 'observacion' ? '📌 ' : '🎯 ') + esc(d.titulo) + '</b>' + (d.respuesta ? '<div style="font-size:11.5px;color:#8a867c">💬 ' + esc(d.respuesta).slice(0, 140) + '</div>' : '') + '</td>' +
            '<td style="padding:7px">' + esc(areaDe(d.de_email)) + '<div style="font-size:11.5px;color:#8a867c">' + esc(d.de_nombre || d.de_email) + '</div></td>' +
            '<td style="padding:7px">' + esc(d.para_nombre || d.para_email) + '<div style="font-size:11.5px;color:#8a867c">' + esc(areaDe(d.para_email)) + '</div></td>' +
            '<td style="padding:7px;white-space:nowrap">' + new Date(d.creado).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '</td>' +
            '<td style="padding:7px">' + relojHtml(d.limite, d.estado) + '</td>' +
            '<td style="padding:7px;color:' + (r.ok ? '#2f7a2a' : '#a5372b') + ';font-weight:600">' + r.txt + (r.ok ? '' : ' · fuera de tiempo') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div style="color:#8a867c;font-size:13px;padding:14px;text-align:center">No hay directrices en esta lista.</div>') + '</div>';
    contRes.querySelectorAll('[data-dzf]').forEach(function (b) { b.onclick = function () { filtroRes = b.getAttribute('data-dzf'); pintarResumen(l); }; });
  }
  function cargarResumen() {
    if (!contRes) return;
    api('GET', 'directrices?select=*&order=creado.desc&limit=300').then(function (l) { pintarResumen(l || []); },
      function () { contRes.innerHTML = '<div class="panel"><div style="color:#a5372b;font-size:13px">No se pudieron traer las directrices. Revise su internet.</div></div>'; });
  }

  /* ── Al pie de cada módulo: directrices y tareas con temporizador ──
     Cada persona ve las suyas (y responde). El dueño, el CEO, el gerente y quienes dan directrices
     ven además todas las de esa área del módulo. Directrices.montarModulo(contenedor, 'Facturación') */
  var contMod = null, areaMod = '', verCumplidasMod = false;
  function cargarModulo() {
    if (!contMod) return;
    var u = yo(); if (!u.email) { contMod.innerHTML = ''; return; }
    // Se ven: las suyas, las del área del módulo y las dirigidas a las personas de ese módulo (aunque tengan otra área)
    var esp = Object.keys(AREA_DE_ESP).filter(function (k) { return AREA_DE_ESP[k] === areaMod; })[0];
    var gente = esp ? deModulo(usuarios(), esp, null).map(function (x) { return String(x.email).toLowerCase().replace(/[,()"]/g, ''); }) : [];
    var dirige = puedeDar(), q = 'or=(' + ['para_email.ilike.' + u.email, 'area.eq.' + areaMod].concat(gente.length ? ['para_email.in.(' + gente.map(function (e) { return '"' + e + '"'; }).join(',') + ')'] : []).map(encodeURIComponent).join(',') + ')';
    api('GET', 'directrices?select=*&' + q + '&order=estado.asc,limite.asc&limit=200').then(function (l) { pintarModulo(l || [], u, dirige); },
      function () { contMod.innerHTML = '<div class="dz-panel"><div style="color:#a5372b;font-size:13px">No se pudieron traer las directrices. Revise su internet.</div></div>'; });
  }
  function pintarModulo(l, u, dirige) {
    css();
    var mail = String(u.email).toLowerCase(), mia = function (d) { return String(d.para_email || '').toLowerCase() === mail; };
    var ab = l.filter(function (d) { return d.estado !== 'cumplida'; }), cu = l.filter(function (d) { return d.estado === 'cumplida'; });
    var venc = ab.filter(function (d) { return new Date(d.limite) < new Date(); }).length;
    var V = (verCumplidasMod ? l : ab).slice().sort(function (a, b) { return (a.estado === 'cumplida') - (b.estado === 'cumplida') || new Date(a.limite) - new Date(b.limite); });
    contMod.innerHTML = '<div class="dz-panel"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start;margin-bottom:6px">' +
      '<div><div style="font-family:\'Playfair Display\',serif;font-size:18px;font-weight:700;color:#2b2a26">🎯 Directrices y tareas · ' + esc(areaMod) + '</div>' +
      '<div style="font-size:12.5px;color:#8a867c;margin-top:3px">' + (dirige ? 'Todas las de ' + esc(areaMod) + ', con su temporizador. Para enviar una nueva, use el módulo del CEO o del Gerente general.' : 'Lo que le pidieron el CEO o el gerente general, con su temporizador. Márquelo en proceso o cumplido al terminar.') + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="dz-reloj ' + (venc ? 'bad' : ab.length ? 'warn' : 'ok') + '">' + (ab.length ? ab.length + ' abierta' + (ab.length > 1 ? 's' : '') + (venc ? ' · ' + venc + ' vencida' + (venc > 1 ? 's' : '') : '') : '✔ Al día') + '</span>' +
      '</div></div>' +
      (V.length ? V.map(function (d) { return tarjeta(d, mia(d) ? 'mias' : (puedeDirigir() || String(d.de_email || '').toLowerCase() === mail) ? 'todas' : 'ver'); }).join('')
        : '<div style="color:#8a867c;font-size:13.5px;padding:18px;text-align:center">✔ No hay directrices ni tareas abiertas' + (dirige ? ' en ' + esc(areaMod) : '') + '.</div>') +
      (cu.length ? '<div style="text-align:center;margin-top:4px"><button class="dz-b" onclick="Directrices.cumplidasModulo()">' + (verCumplidasMod ? 'Ocultar las cumplidas' : 'Ver también las cumplidas (' + cu.length + ')') + '</button></div>' : '') + '</div>';
  }

  window.Directrices = {
    montarModulo: function (cont, area) { css(); contMod = cont; areaMod = area || 'General'; cargarModulo(); clearInterval(window.__dzMod); window.__dzMod = setInterval(cargarModulo, 120000); },
    cumplidasModulo: function () { verCumplidasMod = !verCumplidasMod; cargarModulo(); },
    nuevaEnModulo: function () { window.Directrices.nueva(); setTimeout(function () { var a = document.getElementById('dzArea'); if (a && areaMod) a.value = areaMod; }, 0); },
    _mias: [],
    relojHtml: relojHtml,
    montarResumen: function (cont) { if (!puedeDirigir()) { cont.innerHTML = ''; return; } contRes = cont; cargarResumen(); clearInterval(window.__dzRes); window.__dzRes = setInterval(cargarResumen, 120000); },
    puedeDirigir: puedeDirigir,
    puedeDar: puedeDar,
    montarTodas: function (cont, solo) { css(); contTodas = cont; soloYo = !!solo; cont.innerHTML = '<div style="color:#8a867c;font-size:13px">Cargando…</div>'; cargarTodas(); },
    montarMias: function (cont) { css(); contMias = cont; cont.innerHTML = '<div style="color:#8a867c;font-size:13px">Cargando…</div>'; cargarMias(); },
    filtrar: function (f) { filtro = f; pintarTodas(); },
    nueva: function (paraEmail, tipo) {
      if (!puedeDirigir()) { aviso('🔒 Las directrices, observaciones y tareas las envían el CEO y el gerente general'); return; }
      var dirige = true; tipo = tipo || 'directriz';
      var U = usuarios().sort(function (a, b) { return (a.nombre || '') < (b.nombre || '') ? -1 : 1; }), me = yo();
      var manana = new Date(Date.now() + 864e5); manana.setHours(17, 0, 0, 0);
      var loc = function (d) { var z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 16); };
      var o = modal('<h3 id="dzH">Nueva <span style="color:#b49a62">' + (tipo === 'directriz' ? 'directriz' : 'observación') + '</span></h3>' +
        (dirige ? '<label>Tipo</label><select id="dzTipo"><option value="directriz"' + (tipo === 'directriz' ? ' selected' : '') + '>🎯 Directriz (una instrucción que debe cumplir)</option><option value="observacion"' + (tipo === 'observacion' ? ' selected' : '') + '>📌 Observación (algo que debe corregir o tener en cuenta)</option></select>' : '') +
        '<label>Para</label><select id="dzPara"><option value="">Escoja un módulo o una persona…</option>' +
          '<optgroup label="Todo un módulo (la reciben sus personas y se ve en ese módulo)">' + MODS.map(function (m) { var n = deModulo(U, m[0], me).length; return '<option value="mod:' + m[0] + '"' + (n ? '' : ' disabled') + '>🏢 ' + m[1] + ' · ' + (n ? n + ' persona' + (n > 1 ? 's' : '') : 'sin personas') + '</option>'; }).join('') + '</optgroup>' +
          '<optgroup label="Una persona">' + U.filter(function (u) { return u.email !== me.email; }).map(function (u) { return '<option value="' + esc(u.email) + '"' + (u.email === paraEmail ? ' selected' : '') + '>' + esc(nombreU(u)) + '</option>'; }).join('') + '</optgroup></select>' +
        '<label id="dzTitL">' + (tipo === 'directriz' ? 'Directriz' : 'Observación') + '</label><input id="dzTit" maxlength="140" placeholder="' + (tipo === 'directriz' ? 'Ej: Entregar el informe de cartera del laboratorio' : 'Ej: Falta adjuntar la factura del pedido 123') + '">' +
        '<label>Detalle (opcional)</label><textarea id="dzDet" rows="3" placeholder="Qué se espera, cómo y cualquier indicación"></textarea>' +
        '<div class="dz-g2"><div><label>Área</label><select id="dzArea">' + AREAS.map(function (a) { return '<option>' + a + '</option>'; }).join('') + '</select></div>' +
        '<div><label>Prioridad</label><select id="dzPrio"><option value="alta">🔴 Alta</option><option value="media" selected>🟡 Media</option><option value="baja">🟢 Baja</option></select></div></div>' +
        '<label>Fecha y hora límite para atenderla (temporizador)</label><input type="datetime-local" id="dzLim" value="' + loc(manana) + '">' +
        '<div class="dz-fil" style="margin-top:6px">' + [['2 horas', 2 / 24], ['Hoy 6 p. m.', 'hoy'], ['1 día', 1], ['3 días', 3], ['1 semana', 7], ['1 mes', 30]].map(function (x) { return '<button type="button" data-dzr="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>' +
        '<label>Con copia por correo a (opcional)</label><div class="dz-cc">' + U.map(function (u) { return '<label><input type="checkbox" value="' + esc(u.email) + '"> ' + esc(nombreU(u)) + '</label>'; }).join('') + '</div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><button class="dz-b" data-cancelar>Cancelar</button><button class="dz-b p" id="dzEnviar">Enviar</button></div>');
      o.querySelector('[data-cancelar]').onclick = function () { o.remove(); };
      var selT = o.querySelector('#dzTipo'); if (selT) selT.onchange = function () { tipo = selT.value; var t = tipo === 'directriz' ? 'directriz' : 'observación'; o.querySelector('#dzH').innerHTML = 'Nueva <span style="color:#b49a62">' + t + '</span>'; o.querySelector('#dzTitL').textContent = t.charAt(0).toUpperCase() + t.slice(1); };
      // El área se pone sola según el módulo o la persona escogida (así se ve en el módulo que corresponde)
      var selP = o.querySelector('#dzPara'), selA = o.querySelector('#dzArea');
      var ponerArea = function () { var v = selP.value, a = ''; if (/^mod:/.test(v)) a = AREA_DE_ESP[v.slice(4)]; else { var pu0 = U.filter(function (u) { return u.email === v; })[0]; if (pu0) a = AREA_DE_ESP[pu0.espacio] || ''; } if (a) selA.value = a; };
      selP.onchange = ponerArea; ponerArea();
      o.querySelectorAll('[data-dzr]').forEach(function (b) { b.onclick = function () { var v = b.dataset.dzr, d; if (v === 'hoy') { d = new Date(); d.setHours(18, 0, 0, 0); } else d = new Date(Date.now() + Number(v) * 864e5); o.querySelector('#dzLim').value = loc(d); }; });
      o.querySelector('#dzEnviar').onclick = function () {
        var para = o.querySelector('#dzPara').value, tit = o.querySelector('#dzTit').value.trim(), lim = o.querySelector('#dzLim').value;
        if (!para) { aviso('Escoja a quién va dirigida.'); return; }
        if (!tit) { aviso('Escriba el texto.'); return; }
        if (!lim || new Date(lim) < new Date()) { aviso('La fecha límite debe ser en el futuro.'); return; }
        var mod = /^mod:/.test(para) ? para.slice(4) : '', destinos = mod ? deModulo(U, mod, me) : U.filter(function (u) { return u.email === para; });
        if (!destinos.length) { aviso(mod ? 'Ese módulo no tiene personas todavía.' : 'Escoja a quién va dirigida.'); return; }
        var copia = Array.prototype.map.call(o.querySelectorAll('.dz-cc input:checked'), function (i) { return i.value; });
        var base = { de_email: me.email, de_nombre: me.nombre || '', titulo: tit, detalle: o.querySelector('#dzDet').value.trim(), area: o.querySelector('#dzArea').value, prioridad: o.querySelector('#dzPrio').value, limite: new Date(lim).toISOString(), tipo: tipo };
        var nom = tipo === 'directriz' ? '🎯 Directriz' : '📌 Observación', b = this; b.disabled = true; b.textContent = 'Enviando…';
        var correos = 0, sinClave = false;
        Promise.all(destinos.map(function (pu) {
          var fila = Object.assign({}, base, { para_email: pu.email, para_nombre: pu.nombre || '', copia: mod ? [] : copia.filter(function (e) { return e !== pu.email; }) });
          return api('POST', 'directrices', fila, 'return=representation').then(function (r) {
            var id = r && r[0] && r[0].id; if (!id) return;
            return api('POST', '/functions/v1/directriz', { id: id }).then(function (x) { if (x && x.ok) correos++; }, function (e) { if (/sin_clave/.test(String(e.message))) sinClave = true; });
          });
        })).then(function () {
          o.remove(); cargarTodas();
          var a = mod ? nom + ' enviada a ' + AREA_DE_ESP[mod] + ' (' + destinos.length + ' persona' + (destinos.length > 1 ? 's' : '') + ')' : nom + ' enviada a ' + (destinos[0].nombre || destinos[0].email);
          aviso(a + (correos ? ' · llegó al correo' : sinClave ? '. El correo no salió: falta configurar la clave del correo del sistema.' : ''));
        }, function (e) { b.disabled = false; b.textContent = 'Enviar'; aviso(e.status === 403 || /row-level/.test(String(e.message)) ? '🔒 Las directrices las envían el CEO y el gerente general.' : 'No se pudo guardar. Revise su internet.'); });
      };
    },
    responder: function (id, estado) {
      var o = modal('<h3>' + (estado === 'cumplida' ? '✔ Marcar como <span style="color:#b49a62">cumplida / atendida</span>' : '🔄 Marcar <span style="color:#b49a62">en proceso</span>') + '</h3><label>Cuente qué hizo (lo verá quien se la envió)</label><textarea id="dzResp" rows="4" placeholder="Ej: Ya envié el informe al correo del gerente"></textarea><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="dz-b" data-cancelar>Cancelar</button><button class="dz-b p" id="dzOk">Guardar</button></div>');
      o.querySelector('[data-cancelar]').onclick = function () { o.remove(); };
      o.querySelector('#dzOk').onclick = function () {
        var t = o.querySelector('#dzResp').value.trim(); if (estado === 'cumplida' && !t) { aviso('Cuente brevemente qué hizo.'); return; }
        api('PATCH', 'directrices?id=eq.' + id, { estado: estado, respuesta: t || null }).then(function () { o.remove(); aviso(estado === 'cumplida' ? '✔ Directriz cumplida' : '🔄 Marcada en proceso'); cargarMias(); actualizarInsignia(); }, function () { aviso('No se pudo guardar. Revise su internet.'); });
      };
    },
    plazo: function (id) {
      var d = cacheTodas.filter(function (x) { return x.id === id; })[0]; if (!d) return;
      var z = new Date(new Date(d.limite).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
      var o = modal('<h3>⏱ Cambiar <span style="color:#b49a62">plazo</span></h3><label>Nueva fecha y hora límite</label><input type="datetime-local" id="dzNL" value="' + z + '"><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="dz-b" data-cancelar>Cancelar</button><button class="dz-b p" id="dzOk">Guardar</button></div>');
      o.querySelector('[data-cancelar]').onclick = function () { o.remove(); };
      o.querySelector('#dzOk').onclick = function () { var v = o.querySelector('#dzNL').value; if (!v) return; api('PATCH', 'directrices?id=eq.' + id, { limite: new Date(v).toISOString() }).then(function () { o.remove(); aviso('Plazo actualizado'); cargarTodas(); }, function () { aviso('No se pudo guardar.'); }); };
    },
    cerrar: function (id) { api('PATCH', 'directrices?id=eq.' + id, { estado: 'cumplida', cumplido: new Date().toISOString() }).then(function () { aviso('✔ Dada por cumplida'); cargarTodas(); }, function () { aviso('No se pudo guardar.'); }); },
    borrar: function (id) { if (!confirm('¿Eliminar? La persona deja de verla.')) return; api('DELETE', 'directrices?id=eq.' + id).then(function () { aviso('Eliminada'); cargarTodas(); }, function () { aviso('No se pudo eliminar.'); }); }
  };

  /* Insignia en el menú: cuántas directrices tiene abiertas la persona */
  function actualizarInsignia() {
    var u = yo(); if (!u.email) return;
    api('GET', 'directrices?select=id,tipo,titulo,limite,estado&estado=neq.cumplida&para_email=ilike.' + encodeURIComponent(u.email)).then(function (l) {
      l = l || []; var venc = l.filter(function (d) { return new Date(d.limite) < new Date(); }).length;
      document.querySelectorAll('[data-dz-insignia]').forEach(function (b) { b.textContent = l.length || ''; b.style.display = l.length ? '' : 'none'; b.style.background = venc ? '#c0392b' : '#b49a62'; });
      // Campana: dorada si no hay nada; roja y moviéndose si hay directrices u observaciones pendientes
      document.querySelectorAll('[data-dz-campana]').forEach(function (c) { c.style.color = l.length ? '#c0392b' : '#b49a62'; c.classList.toggle('dz-suena', !!l.length); c.title = l.length ? l.length + ' pendiente' + (l.length > 1 ? 's' : '') : 'Sin pendientes'; });
      alerta(l, venc);
    }).catch(function () {});
  }
  /* Aviso de alerta al entrar: si la persona tiene directrices abiertas, aparece un aviso hasta que lo cierre
     (vuelve a salir en la siguiente sesión, o antes si le llega una nueva o se le vence una). */
  function alerta(l, venc) {
    var viejo = document.getElementById('dzAlerta'); if (viejo) viejo.remove();
    if (!l.length || /directrices\.html/.test(location.pathname)) return;
    var firma = l.length + ':' + venc + ':' + l.map(function (d) { return d.id; }).sort().join(',');
    if (sessionStorage.getItem('dz_alerta_cerrada') === firma) return;
    var prox = l.slice().sort(function (a, b) { return new Date(a.limite) - new Date(b.limite); })[0], r = reloj(prox);
    var e = document.createElement('div'); e.id = 'dzAlerta';
    e.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:9700;width:min(440px,92vw);background:#fffdf7;border:1px solid ' + (venc ? '#e3a59c' : '#e6cf96') + ';border-left:5px solid ' + (venc ? '#c0392b' : '#b49a62') + ';border-radius:14px;box-shadow:0 14px 36px rgba(90,65,25,.22);padding:13px 15px;font:13.5px Inter,sans-serif;color:#2b2a26';
    e.innerHTML = '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><b style="font-size:14.5px">🔔 Tiene ' + (l.length === 1 ? '1 directriz u observación pendiente' : l.length + ' directrices u observaciones pendientes') + '</b><button aria-label="Cerrar" style="border:0;background:none;font-size:16px;cursor:pointer;color:#8a867c">✕</button></div>' +
      (venc ? '<div style="color:#a5372b;font-weight:700;margin-top:4px">⛔ ' + venc + ' vencida' + (venc > 1 ? 's' : '') + '</div>' : '') +
      '<div style="margin-top:6px;color:#5b5548">La más próxima (' + (TIPO[prox.tipo] || TIPO.directriz) + '): <b>' + esc(prox.titulo || '') + '</b> · ' + r.t + '</div>' +
      '<a href="directrices.html" style="display:block;text-align:center;margin-top:10px;background:linear-gradient(135deg,#d9b96f,#b49a62);color:#fff;text-decoration:none;border-radius:10px;padding:9px;font-weight:700">Ver y responder</a>';
    e.querySelector('button').onclick = function () { sessionStorage.setItem('dz_alerta_cerrada', firma); e.remove(); };
    document.body.appendChild(e);
  }
  window.Directrices.insignia = actualizarInsignia;
  (function () {
    var st = document.createElement('style');
    st.textContent = '@keyframes dzCampana{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(14deg)}20%,40%{transform:rotate(-14deg)}}[data-dz-campana]{display:inline-block}.dz-suena{animation:dzCampana 2.4s ease-in-out infinite;transform-origin:50% 10%}@media (prefers-reduced-motion:reduce){.dz-suena{animation:none}}';
    document.head.appendChild(st);
    var ir = function () { if (document.querySelector('[data-dz-campana]')) actualizarInsignia(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(ir, 800); }); else setTimeout(ir, 800);
    setInterval(ir, 300000);
  })();
})();
