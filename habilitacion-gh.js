/* ════════ HABILITACIÓN · ESTÁNDAR DE TALENTO HUMANO (Gestión Humana de la clínica) ════════
   El encargado de Gestión Humana sube, por cada profesional de salud, los soportes que exige la norma
   (Res. 3100 de 2019 y normas relacionadas) con su fecha de vencimiento, y mantiene la biblioteca de
   normas vigentes. Datos:
     'gh_habilitacion' = { reqs: [ {id, nombre, norma, roles: [], meses, obligatorio, nota} ] | null (= los de base),
                           soportes: [ {id, empId, reqId, expedicion, vence, noAplica, nota, archivo: {ruta, nombre}, por, fecha} ],
                           normas: [ {id, nombre, norma, version, revisado, archivo: {ruta, nombre}, por, fecha} ] }
   La lógica (window.Habilitacion) también la usan Auditoría clínica y Gerencia. */
(function () {
  var K = 'gh_habilitacion';
  var ROLES = { odontologo: 'Odontólogo(a)', especialista: 'Especialista', higienista: 'Higienista oral', auxiliar: 'Auxiliar en salud oral' };
  var TODOS = ['odontologo', 'especialista', 'higienista', 'auxiliar'];
  var BASE = [
    { id: 'r1', nombre: 'Título profesional, tecnólogo o técnico (convalidado si es del exterior)', norma: 'Res. 3100/2019 · Talento humano', roles: TODOS, meses: 0, obligatorio: true },
    { id: 'r2', nombre: 'Registro en ReTHUS / tarjeta profesional', norma: 'Ley 1164/2007 · Res. 3100/2019', roles: TODOS, meses: 0, obligatorio: true },
    { id: 'r3', nombre: 'Título de especialización (convalidado si aplica)', norma: 'Res. 3100/2019 · Talento humano', roles: ['especialista'], meses: 0, obligatorio: true },
    { id: 'r4', nombre: 'Verificación de autenticidad del título (constancia de la institución o consulta ReTHUS)', norma: 'Res. 3100/2019 · Talento humano', roles: TODOS, meses: 0, obligatorio: true },
    { id: 'r5', nombre: 'Certificado de soporte vital básico (RCP)', norma: 'Res. 3100/2019', roles: TODOS, meses: 24, obligatorio: true },
    { id: 'r6', nombre: 'Curso de protección radiológica (si toma radiografías)', norma: 'Res. 482/2018', roles: ['odontologo', 'especialista', 'auxiliar'], meses: 48, obligatorio: true },
    { id: 'r7', nombre: 'Certificado de atención integral a víctimas de violencia sexual', norma: 'Res. 459/2012 · Res. 3100/2019', roles: ['odontologo', 'especialista'], meses: 0, obligatorio: false, nota: 'Verifique con su asesor si aplica a sus servicios habilitados.' },
    { id: 'r8', nombre: 'Carné de vacunación (hepatitis B, tétanos, influenza)', norma: 'Res. 3100/2019 · SG-SST', roles: TODOS, meses: 12, obligatorio: true },
    { id: 'r9', nombre: 'Capacitación en bioseguridad y gestión de residuos (PGIRASA)', norma: 'Res. 591/2024 · Decreto 780/2016', roles: TODOS, meses: 12, obligatorio: true },
    { id: 'r10', nombre: 'Inducción o reinducción en seguridad del paciente y protocolos de la IPS', norma: 'Res. 3100/2019 · Procesos prioritarios', roles: TODOS, meses: 12, obligatorio: true },
    { id: 'r11', nombre: 'Examen médico ocupacional periódico', norma: 'Res. 2346/2007', roles: TODOS, meses: 12, obligatorio: true },
    { id: 'r12', nombre: 'Póliza de responsabilidad civil profesional (si es contratista independiente)', norma: 'Recomendado · contratos de prestación de servicios', roles: ['odontologo', 'especialista'], meses: 12, obligatorio: false }
  ];
  var CARGOS = [[/higienist/, 'higienista'], [/auxiliar/, 'auxiliar'], [/especialist|ortodon|endodon|periodon|rehabilit|cirujan|cirug|implant|odontopediat|maxilo/, 'especialista'], [/odontolog|dentist/, 'odontologo']];
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function leer() { try { var d = JSON.parse(localStorage.getItem(K)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function hoy() { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); }
  function sumarMeses(f, m) { if (!f || !m) return ''; var d = new Date(f + 'T12:00:00'); d.setMonth(d.getMonth() + Number(m)); return d.toISOString().slice(0, 10); }
  function dias(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
  var H = {
    ROLES: ROLES, BASE: BASE, K: K,
    datos: leer,
    reqs: function (d) { d = d || leer(); return Array.isArray(d.reqs) && d.reqs.length ? d.reqs : BASE; },
    rolDe: function (e) { var n = norm(e && e.cargo); for (var i = 0; i < CARGOS.length; i++) if (CARGOS[i][0].test(n)) return CARGOS[i][1]; return null; },
    sumarMeses: sumarMeses,
    /* Estado de un requisito para un empleado: ok | pronto | vencido | falta | na */
    estado: function (e, r, d) {
      d = d || leer();
      var l = (d.soportes || []).filter(function (s) { return s.empId === e.id && s.reqId === r.id; }).sort(function (a, b) { return (a.fecha || '') < (b.fecha || '') ? 1 : -1; });
      var s = l[0];
      if (!s) return { est: 'falta' };
      if (s.noAplica) return { est: 'na', s: s };
      var v = s.vence || sumarMeses(s.expedicion, r.meses);
      if (!v) return { est: 'ok', s: s };
      var k = dias(hoy(), v);
      return { est: k < 0 ? 'vencido' : k <= 30 ? 'pronto' : 'ok', vence: v, s: s };
    },
    /* Resumen de un empleado (o null si no es personal de salud) */
    resumen: function (e, d) {
      d = d || leer(); var rol = H.rolDe(e); if (!rol) return null;
      var R = H.reqs(d).filter(function (r) { return (r.roles || []).indexOf(rol) >= 0; }), out = { rol: rol, total: 0, ok: 0, pronto: 0, vencido: 0, falta: 0, items: [] };
      R.forEach(function (r) {
        var x = H.estado(e, r, d); x.r = r; out.items.push(x);
        if (x.est === 'na') return;
        if (!r.obligatorio && x.est === 'falta') return;
        out.total++; if (x.est === 'ok') out.ok++; else out[x.est]++;
      });
      out.pct = out.total ? Math.round((out.ok + out.pronto) / out.total * 100) : 100;
      return out;
    },
    esGerente: function () { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'), L = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || [], u = L.filter(function (x) { return x.id === uid; })[0]; return !L.length || !!(u && (u.owner || u.rol === 'gerente' || u.rol === 'ceo')); } catch (e) { return false; } },
    ultimaRevision: function (d) { d = d || leer(); var R = (d.revisiones || []).slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }); return R[0] || null; },
    /* Totales de toda la clínica */
    totales: function (d) { d = d || leer(); var t = { total: 0, ok: 0, pronto: 0, vencido: 0, falta: 0, personas: 0 }; H.personal().forEach(function (e) { var r = H.resumen(e, d); if (!r) return; t.personas++; ['total', 'ok', 'pronto', 'vencido', 'falta'].forEach(function (k) { t[k] += r[k]; }); }); t.pct = t.total ? Math.round((t.ok + t.pronto) / t.total * 100) : null; return t; },
    /* Personal de salud activo de la clínica */
    personal: function () { var E = []; try { E = JSON.parse(localStorage.getItem('gh_empleados')) || []; } catch (e) {} return E.filter(function (e) { return e && (e.espacio || 'ips') === 'ips' && e.estado !== 'retirado' && H.rolDe(e); }); }
  };
  window.Habilitacion = H;

  /* ── Pantalla dentro de Gestión Humana (solo la clínica) ── */
  if (!document.getElementById('tab-empleados') || typeof ESP === 'undefined') return;
  var LAB = ESP === 'lab', KE = LAB ? 'gh_estandares_lab' : K;   // el laboratorio tiene su propia biblioteca de estándares
  function leerE() { try { var d = JSON.parse(localStorage.getItem(KE)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function guardarE(d) { localStorage.setItem(KE, JSON.stringify(d)); if (window.Nube && Nube.subirYa) Nube.subirYa(); }
  var puedeEsc = function () { return !(typeof soloVer === 'function' && soloVer()); };
  var esc2 = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fTxt = function (f) { return f ? new Date(f + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; };
  var id = function (p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  var quien = function () { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'), u = (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === uid; })[0]; return u ? u.nombre : ''; } catch (e) { return ''; } };
  function guardar(d) { localStorage.setItem(K, JSON.stringify(d)); if (window.Nube && Nube.subirYa) Nube.subirYa(); }
  function aviso(t) { if (typeof avisoFlotante === 'function') avisoFlotante(t); else alert(t); }
  var nube = function () { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); };
  function subir(carpeta, file) {
    if (!file) return Promise.resolve(null);
    if (file.size > 10 * 1048576) return Promise.reject('El archivo pesa más de 10 MB.');
    if (!nube()) return Promise.reject('Para subir archivos se necesita conexión a internet.');
    var ruta = Nube.archivos.ruta('gh', carpeta, id('h') + '-' + file.name);
    return Nube.archivos.subir(ruta, file).then(function () { return { ruta: ruta, nombre: file.name }; });
  }

  // Pestaña y sección
  var tabs = document.querySelector('.gh-tabs'), btn = document.createElement('button');
  btn.className = 'gh-tab'; btn.dataset.tab = 'habilitacion'; btn.innerHTML = '🏥 Habilitación (norma) <span id="nHab"></span>';
  btn.onclick = function () { verTab('habilitacion'); pintar(); };
  var ref = tabs.querySelector('[data-tab="cursos"]'); if (!LAB) tabs.insertBefore(btn, ref || null);
  var sec = document.createElement('div'); sec.className = 'gh-sec'; sec.id = 'tab-habilitacion';
  document.getElementById('tab-cursos').parentNode.insertBefore(sec, document.getElementById('tab-cursos'));
  var btn2 = document.createElement('button'); btn2.className = 'gh-tab'; btn2.dataset.tab = 'estandares'; btn2.innerHTML = '📑 Subir estándares de gestión';
  btn2.onclick = function () { verTab('estandares'); pintarEstandares(); }; tabs.insertBefore(btn2, ref || null);
  var sec2 = document.createElement('div'); sec2.className = 'gh-sec'; sec2.id = 'tab-estandares';
  document.getElementById('tab-cursos').parentNode.insertBefore(sec2, document.getElementById('tab-cursos'));
  (function () {
    var nav = document.querySelector('.sidebar .nav'), aj = nav && nav.querySelector('a[href^="ajustes.html"]'); if (!aj) return;
    var a = document.createElement('a'); a.href = '#estandares'; a.className = 'nav-item'; a.innerHTML = '<span class="nav-icon">📑</span> Subir estándares de gestión';
    a.onclick = function (e) { e.preventDefault(); H.ui.irEstandares(); };
    var b = document.createElement('a'); b.href = '#habilitacion'; b.className = 'nav-item'; b.innerHTML = '<span class="nav-icon">🏥</span> Habilitación del personal';
    b.onclick = function (e) { e.preventDefault(); verTab('habilitacion'); pintar(); window.scrollTo(0, 0); };
    var div = aj.previousElementSibling; nav.insertBefore(a, div && div.classList.contains('nav-divider') ? div : aj); if (!LAB) nav.insertBefore(b, a);
  })();
  var css = document.createElement('style');
  css.textContent = '.hb-c{text-align:center;cursor:pointer;font-size:15px}.hb-c:hover{background:rgba(180,154,98,.1)}.hb-kpis{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}.hb-k{background:#fff;border:1px solid rgba(180,154,98,.22);border-radius:12px;padding:10px 14px;min-width:140px}.hb-k b{display:block;font-size:22px;font-family:Playfair Display,serif}.hb-k span{font-size:11px;color:#8a867c;text-transform:uppercase;letter-spacing:.8px}.hb-th{font-size:10px!important;max-width:110px;white-space:normal!important;line-height:1.25}.hb-m label{display:block;font-size:10.5px;letter-spacing:.8px;text-transform:uppercase;color:#9a8a68;font-weight:700;margin:10px 0 4px}.hb-m input,.hb-m select,.hb-m textarea{width:100%;border:1px solid rgba(180,154,98,.35);border-radius:9px;padding:9px 11px;font:13.5px Inter,sans-serif;background:#fffdf8;box-sizing:border-box}.hb-m .fila{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hb-roles label{display:inline-flex;gap:5px;align-items:center;text-transform:none;letter-spacing:0;font-weight:500;color:#4a463e;font-size:13px;margin-right:12px}.hb-roles input{width:auto}.hb-rev{color:#a8741c;font-weight:600}';
  document.head.appendChild(css);
  var ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ovHab'; ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); };
  ov.innerHTML = '<div class="modal hb-m" style="max-width:600px;max-height:90vh;overflow-y:auto"><button class="modal-close" onclick="document.getElementById(\'ovHab\').classList.remove(\'open\')">✕</button><div id="hbCuerpo"></div></div>';
  document.body.appendChild(ov);
  function abrir(h) { document.getElementById('hbCuerpo').innerHTML = h; ov.classList.add('open'); }
  function cerrarM() { ov.classList.remove('open'); }
  var IC = { ok: '✔', pronto: '⏰', vencido: '⛔', falta: '✗', na: '—' }, COL = { ok: '#2f7a2a', pronto: '#a8741c', vencido: '#c0392b', falta: '#c0392b', na: '#9a917f' };

  function pintar() {
    var d = leer(), R = H.reqs(d), P = H.personal(), tot = { total: 0, ok: 0, pronto: 0, vencido: 0, falta: 0 };
    var filas = P.map(function (e) { var r = H.resumen(e, d); ['total', 'ok', 'pronto', 'vencido', 'falta'].forEach(function (k) { tot[k] += r[k]; }); return [e, r]; });
    var pct = tot.total ? Math.round((tot.ok + tot.pronto) / tot.total * 100) : null;
    var n = document.getElementById('nHab'), malos = tot.vencido + tot.falta; if (n) n.innerHTML = malos ? '<span style="background:#c0392b;color:#fff;border-radius:10px;padding:0 6px;font-size:10.5px">' + malos + '</span>' : '';
    var rw = puedeEsc();
    var h = '<div class="panel"><div class="panel-head"><div class="ph-title">🏥 Habilitación · estándar de Talento humano</div><div class="filtros">' +
      (rw ? '<button class="btn-sec" onclick="Habilitacion.ui.requisitos()">📚 Requisitos de la norma</button><button class="btn-primary" onclick="Habilitacion.ui.soporte()">＋ Subir soporte</button>' : '') + '</div></div>' +
      '<div class="ley" style="margin:0 0 12px">El encargado de Gestión Humana sube aquí, por cada profesional de salud, los soportes que exige la norma con su fecha de vencimiento. El sistema avisa 30 días antes de que venzan. Lista basada en la Res. 3100 de 2019: si la norma cambia, actualícela en <b>📚 Requisitos de la norma</b> y verifíquela con su asesor de habilitación.</div>' +
      '<div class="hb-kpis"><div class="hb-k"><span>Cumplimiento</span><b style="color:' + (pct == null ? '#6b675e' : pct >= 90 ? '#2f7a2a' : pct >= 75 ? '#a8741c' : '#c0392b') + '">' + (pct == null ? '—' : pct + ' %') + '</b></div><div class="hb-k"><span>Vencidos</span><b style="color:#c0392b">' + tot.vencido + '</b></div><div class="hb-k"><span>Por vencer (30 días)</span><b style="color:#a8741c">' + tot.pronto + '</b></div><div class="hb-k"><span>Faltan</span><b style="color:#c0392b">' + tot.falta + '</b></div><div class="hb-k"><span>Personal de salud</span><b>' + P.length + '</b></div></div>';
    var rv = H.ultimaRevision(d), ger = H.esGerente();
    h += '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fdfaf2;border:1px solid rgba(180,154,98,.25);border-radius:10px;padding:10px 14px;margin-bottom:12px;font-size:13px">💼 <span style="flex:1">' + (rv ? '<b>Revisado por gerencia</b> el ' + fTxt(rv.fecha.slice(0, 10)) + ' por ' + esc2(rv.por || 'Gerencia') + ' · cumplimiento en ese momento: ' + (rv.pct == null ? '—' : rv.pct + ' %') + (rv.nota ? ' · “' + esc2(rv.nota) + '”' : '') + (Math.round((Date.now() - new Date(rv.fecha)) / 86400000) > 31 ? ' · <b style="color:#a8741c">hace más de un mes</b>' : '') : '<b>Pendiente de revisión por gerencia.</b> El gerente revisa estos soportes y deja su visto bueno.') + '</span>' +
      (ger ? '<button class="btn-primary" onclick="Habilitacion.ui.revisar()">💼 Registrar revisión de gerencia</button>' : '') + '</div>';
    if (!P.length) h += '<div class="empty">Aún no hay personal de salud en la clínica. Registre a los empleados con su cargo (odontólogo, especialista, higienista oral o auxiliar) en la pestaña Empleados.</div>';
    else h += '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Profesional</th><th>%</th>' + R.map(function (r) { return '<th class="hb-th" title="' + esc2(r.norma) + '">' + esc2(r.nombre.length > 46 ? r.nombre.slice(0, 44) + '…' : r.nombre) + (r.obligatorio ? '' : ' <i>(si aplica)</i>') + '</th>'; }).join('') + '</tr></thead><tbody>' +
      filas.map(function (x) { var e = x[0], r = x[1]; return '<tr><td style="font-weight:600;white-space:nowrap">' + esc2(e.nombre) + '<div style="font-size:11px;color:#8a867c;font-weight:400">' + esc2(e.cargo || ROLES[r.rol]) + '</div></td><td style="font-weight:700;color:' + (r.pct >= 90 ? '#2f7a2a' : r.pct >= 75 ? '#a8741c' : '#c0392b') + '">' + r.pct + ' %</td>' +
        R.map(function (q) { var it = r.items.filter(function (i) { return i.r.id === q.id; })[0]; if (!it) return '<td style="color:#ddd;text-align:center">·</td>'; var est = it.est === 'falta' && !q.obligatorio ? 'na' : it.est;
          return '<td class="hb-c" style="color:' + COL[est] + '" title="' + esc2(q.nombre) + (it.vence ? ' · vence ' + fTxt(it.vence) : '') + '" onclick="Habilitacion.ui.soporte(\'' + e.id + '\',\'' + q.id + '\')">' + IC[est] + (it.vence && est !== 'ok' ? '<div style="font-size:10px">' + fTxt(it.vence) + '</div>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="ley">✔ vigente · ⏰ vence en 30 días o menos · ⛔ vencido · ✗ falta · — no aplica. Toque una casilla para subir o ver el soporte.</div>';
    h += '</div>';
    h += '<div class="ley" style="margin-top:-6px">📑 Las normas y los documentos de cada estándar (en Word) están en <a href="#" onclick="Habilitacion.ui.irEstandares();return false" style="color:#8a7444;font-weight:700">Estándares de gestión</a>.</div>';
    sec.innerHTML = h;
    pintarEstandares();
  }

  /* ── Estándares de gestión: documentos en Word por estándar de habilitación ── */
  var ESTANDARES = LAB ? [['talento', '👥 Talento humano'], ['infra', '🏭 Infraestructura y áreas de trabajo'], ['equipos', '⚙️ Equipos y mantenimiento'], ['materiales', '🧪 Materiales e insumos (trazabilidad y lotes)'], ['procesos', '📋 Procesos y protocolos de fabricación'], ['bioseg', '🧤 Bioseguridad y residuos'], ['sst', '🦺 Seguridad y salud en el trabajo'], ['norma', '⚖️ Normas'], ['otros', '📌 Otros documentos de gestión']] : [['talento', '👥 Talento humano'], ['infra', '🏢 Infraestructura'], ['dotacion', '🦷 Dotación'], ['medicamentos', '💊 Medicamentos, dispositivos médicos e insumos'], ['procesos', '📋 Procesos prioritarios (protocolos y guías)'], ['historia', '📁 Historia clínica y registros'], ['interdep', '🔗 Interdependencia'], ['norma', '⚖️ Normas (resoluciones y decretos)'], ['otros', '📌 Otros documentos de gestión']];
  function pintarEstandares() {
    var d = leerE(), N = (d.normas || []).slice().sort(function (a, b) { return (a.nombre || '') < (b.nombre || '') ? -1 : 1; }), rw = puedeEsc();
    var h = '<div class="panel"><div class="panel-head"><div class="ph-title">📑 Estándares de gestión</div><div class="filtros">' + (rw ? '<button class="btn-primary" onclick="Habilitacion.ui.normaForm()">＋ Subir documento (Word)</button>' : '') + '</div></div>' +
      '<div class="ley" style="margin:0 0 10px">El encargado de Gestión Humana sube aquí, en <b>Word</b>, la versión vigente de cada documento de los estándares ' + (LAB ? 'del laboratorio' : 'de habilitación (Res. 3100 de 2019)') + ': manuales, procesos, protocolos, guías, perfiles de cargo y formatos. Toque <b>Abrir</b> para verlo. Cuando cambie la norma, suba la versión nueva con <b>Actualizar</b>. Si pasa un año sin revisión, se marca "revisar". El gerente revisa y deja su visto bueno.</div>';
    h += ESTANDARES.map(function (es) {
      var L = N.filter(function (x) { return (x.estandar || (/^res|^decreto|^ley/i.test(x.nombre || '') ? 'norma' : 'otros')) === es[0]; });
      return '<div style="margin-top:14px"><div style="font-weight:700;color:#6b5428;font-size:13.5px;padding:6px 10px;background:#f6f1e4;border-radius:8px;display:flex;justify-content:space-between"><span>' + es[1] + '</span><span style="font-weight:500;color:#9a8a68">' + L.length + ' documento' + (L.length !== 1 ? 's' : '') + '</span></div>' +
        (L.length ? L.map(function (x) {
          var vieja = x.revisado && dias(x.revisado, hoy()) > 365, ext = x.archivo ? (x.archivo.nombre.split('.').pop() || '').toLowerCase() : '';
          return '<div style="display:flex;gap:10px;align-items:center;padding:9px 10px;border-bottom:1px solid rgba(180,154,98,.14);flex-wrap:wrap"><span style="font-size:20px">' + (/docx?/.test(ext) ? '📘' : ext === 'pdf' ? '📕' : /xlsx?/.test(ext) ? '📗' : '📄') + '</span><div style="flex:1;min-width:200px"><div style="font-weight:600">' + esc2(x.nombre) + '</div><div style="font-size:11.5px;color:#8a867c">' + [x.norma, x.version ? 'versión ' + x.version : '', 'revisado ' + fTxt(x.revisado) + (vieja ? ' · <b style="color:#a8741c">revisar</b>' : ''), x.vistoGerencia ? '💼 visto bueno de gerencia ' + fTxt(x.vistoGerencia.slice(0, 10)) : ''].filter(Boolean).join(' · ') + '</div></div>' +
            (x.archivo ? '<button class="btn-primary" style="padding:6px 12px" onclick="Habilitacion.ui.abrirArchivo(\'' + x.archivo.ruta.replace(/'/g, "\\'") + '\',\'' + esc2(x.archivo.nombre).replace(/'/g, "\\'") + '\')">Abrir</button>' : '<span style="font-size:12px;color:#c0392b">sin archivo</span>') +
            (rw ? '<button class="btn-sec" style="padding:6px 12px" onclick="Habilitacion.ui.normaForm(\'' + x.id + '\')">Actualizar</button>' : '') +
            (H.esGerente() ? '<button class="btn-sec" style="padding:6px 12px" onclick="Habilitacion.ui.vistoBueno(\'' + x.id + '\')">💼 Visto bueno</button>' : '') + '</div>';
        }).join('') : '<div style="font-size:12.5px;color:#9a917f;padding:8px 10px">Sin documentos todavía.</div>') + '</div>';
    }).join('') + '</div>';
    sec2.innerHTML = h;
  }

  H.ui = {
    pintar: pintar,
    abrirArchivo: function (ruta, nombre) { if (!nube()) { aviso('Para abrir el archivo se necesita conexión a internet.'); return; } Nube.archivos.abrir(ruta, nombre).catch(function () { aviso('No se pudo abrir el archivo.'); }); },
    soporte: function (empId, reqId) {
      var d = leer(), P = H.personal(), R = H.reqs(d), rw = puedeEsc();
      if (!P.length) { aviso('Primero registre al personal de salud con su cargo en la pestaña Empleados.'); return; }
      var e = P.filter(function (x) { return x.id === empId; })[0] || P[0], rol = H.rolDe(e);
      var Rr = R.filter(function (r) { return (r.roles || []).indexOf(rol) >= 0; }), r = Rr.filter(function (x) { return x.id === reqId; })[0] || Rr[0];
      var x = r ? H.estado(e, r, d) : { est: 'falta' }, s = x.s || {};
      var hist = (d.soportes || []).filter(function (y) { return y.empId === e.id && r && y.reqId === r.id; }).sort(function (a, b) { return (a.fecha || '') < (b.fecha || '') ? 1 : -1; });
      abrir('<div class="modal-title">Soporte de <span>habilitación</span></div>' +
        '<label>Profesional</label><select id="hbEmp" onchange="Habilitacion.ui.soporte(this.value)" ' + (rw ? '' : 'disabled') + '>' + P.map(function (p) { return '<option value="' + p.id + '"' + (p.id === e.id ? ' selected' : '') + '>' + esc2(p.nombre) + ' · ' + esc2(p.cargo || '') + '</option>'; }).join('') + '</select>' +
        '<label>Requisito</label><select id="hbReq" onchange="Habilitacion.ui.soporte(document.getElementById(\'hbEmp\').value, this.value)">' + Rr.map(function (q) { var st = H.estado(e, q, d).est; return '<option value="' + q.id + '"' + (r && q.id === r.id ? ' selected' : '') + '>' + IC[st] + ' ' + esc2(q.nombre) + '</option>'; }).join('') + '</select>' +
        (r ? '<div style="font-size:12px;color:#8a867c;margin-top:6px">' + esc2(r.norma) + (r.meses ? ' · vigencia ' + r.meses + ' meses' : ' · no vence') + (r.nota ? '<br>' + esc2(r.nota) : '') + '</div>' : '') +
        '<div style="margin-top:10px;font-weight:700;color:' + COL[x.est] + '">' + IC[x.est] + ' ' + ({ ok: 'Vigente', pronto: 'Vence pronto', vencido: 'Vencido', falta: 'Falta el soporte', na: 'No aplica' })[x.est] + (x.vence ? ' · vence el ' + fTxt(x.vence) : '') + '</div>' +
        (s.archivo ? '<div style="margin-top:6px"><a href="#" onclick="Habilitacion.ui.abrirArchivo(\'' + s.archivo.ruta.replace(/'/g, "\\'") + '\',\'' + esc2(s.archivo.nombre).replace(/'/g, "\\'") + '\');return false">📎 Ver soporte actual: ' + esc2(s.archivo.nombre) + '</a></div>' : '') +
        (rw ? '<div style="border-top:1px solid rgba(180,154,98,.2);margin-top:14px;padding-top:4px"><b style="font-size:13px">Subir soporte nuevo o actualizado</b>' +
          '<div class="fila"><div><label>Fecha de expedición</label><input type="date" id="hbExp" value="' + hoy() + '" onchange="var v=Habilitacion.sumarMeses(this.value,' + (r ? r.meses || 0 : 0) + ');if(v)document.getElementById(\'hbVence\').value=v"></div><div><label>Vence ' + (r && r.meses ? '(se calcula sola)' : '(si aplica)') + '</label><input type="date" id="hbVence" value="' + (r && r.meses ? H.sumarMeses(hoy(), r.meses) : '') + '"></div></div>' +
          '<label>Archivo (PDF o foto, máx. 10 MB)</label><input type="file" id="hbArch" accept=".pdf,image/*">' +
          '<label>Nota</label><input id="hbNota" placeholder="Ej: número de certificado, entidad que lo expidió">' +
          '<label style="text-transform:none;letter-spacing:0;font-weight:500;color:#4a463e;font-size:13px"><input type="checkbox" id="hbNA" style="width:auto"> No aplica a este profesional</label>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn-sec" onclick="document.getElementById(\'ovHab\').classList.remove(\'open\')">Cancelar</button><button class="btn-primary" id="hbGuardar" onclick="Habilitacion.ui.guardarSoporte()">Guardar soporte</button></div></div>' : '') +
        (hist.length ? '<div style="margin-top:14px;font-size:12px;color:#8a867c"><b>Historial</b>' + hist.map(function (y) { return '<div>' + fTxt(y.fecha) + ' · ' + (y.noAplica ? 'No aplica' : 'expedido ' + fTxt(y.expedicion) + (y.vence ? ', vence ' + fTxt(y.vence) : '')) + (y.archivo ? ' · 📎 ' + esc2(y.archivo.nombre) : '') + (y.nota ? ' · ' + esc2(y.nota) : '') + (y.por ? ' · ' + esc2(y.por) : '') + '</div>'; }).join('') + '</div>' : ''));
    },
    guardarSoporte: function () {
      var empId = document.getElementById('hbEmp').value, reqId = document.getElementById('hbReq').value, na = document.getElementById('hbNA').checked;
      var f = document.getElementById('hbArch').files[0], exp = document.getElementById('hbExp').value, ven = document.getElementById('hbVence').value;
      if (!na && !f) { aviso('Adjunte el archivo del soporte (o marque "No aplica").'); return; }
      var b = document.getElementById('hbGuardar'); b.disabled = true; b.textContent = 'Subiendo…';
      subir(empId, na ? null : f).then(function (arch) {
        var d = leer(); d.soportes = d.soportes || [];
        d.soportes.push({ id: id('s'), empId: empId, reqId: reqId, expedicion: na ? '' : exp, vence: na ? '' : ven, noAplica: na, nota: document.getElementById('hbNota').value.trim(), archivo: arch, por: quien(), fecha: new Date().toISOString() });
        guardar(d); cerrarM(); pintar(); if (typeof render === 'function') try { renderAlertas(); renderKPIs(); } catch (e) {}
        aviso(na ? 'Marcado como "no aplica"' : '✔ Soporte guardado');
      }, function (m) { b.disabled = false; b.textContent = 'Guardar soporte'; aviso(typeof m === 'string' ? m : 'No se pudo subir el archivo. Revise la conexión.'); });
    },
    requisitos: function () {
      var R = H.reqs();
      abrir('<div class="modal-title">Requisitos de la <span>norma</span></div><div style="font-size:12.5px;color:#6b675e;line-height:1.5">Edite la lista cuando cambie la norma: nombre, referencia, vigencia en meses (0 = no vence), a quién aplica y si es obligatorio.</div>' +
        R.map(function (r, i) { return '<div style="border:1px solid rgba(180,154,98,.25);border-radius:10px;padding:10px 12px;margin-top:10px" data-req="' + r.id + '"><input data-k="nombre" value="' + esc2(r.nombre) + '"><div class="fila"><div><label>Norma</label><input data-k="norma" value="' + esc2(r.norma || '') + '"></div><div><label>Vigencia (meses)</label><input data-k="meses" type="number" min="0" value="' + (r.meses || 0) + '"></div></div><div class="hb-roles" style="margin-top:8px">' + Object.keys(ROLES).map(function (k) { return '<label><input type="checkbox" data-rol="' + k + '"' + ((r.roles || []).indexOf(k) >= 0 ? ' checked' : '') + '>' + ROLES[k] + '</label>'; }).join('') + '<label><input type="checkbox" data-k="obligatorio"' + (r.obligatorio ? ' checked' : '') + '><b>Obligatorio</b></label><a href="#" style="color:#c0392b;font-size:12px" onclick="this.closest(\'[data-req]\').remove();return false">Quitar</a></div></div>'; }).join('') +
        '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:14px;flex-wrap:wrap"><div style="display:flex;gap:8px"><button class="btn-sec" onclick="Habilitacion.ui.agregarReq()">＋ Agregar requisito</button><button class="btn-sec" onclick="if(confirm(\'¿Volver a la lista de base de la norma?\')){var d=Habilitacion.datos();d.reqs=null;localStorage.setItem(Habilitacion.K,JSON.stringify(d));Habilitacion.ui.requisitos();Habilitacion.ui.pintar()}">Restaurar lista de base</button></div><button class="btn-primary" onclick="Habilitacion.ui.guardarReqs()">Guardar requisitos</button></div>');
    },
    agregarReq: function () {
      var c = document.createElement('div'); c.style.cssText = 'border:1px solid rgba(180,154,98,.25);border-radius:10px;padding:10px 12px;margin-top:10px'; c.dataset.req = id('r');
      c.innerHTML = '<input data-k="nombre" placeholder="Nombre del requisito"><div class="fila"><div><label>Norma</label><input data-k="norma" placeholder="Ej: Res. 3100/2019"></div><div><label>Vigencia (meses)</label><input data-k="meses" type="number" min="0" value="0"></div></div><div class="hb-roles" style="margin-top:8px">' + Object.keys(ROLES).map(function (k) { return '<label><input type="checkbox" data-rol="' + k + '" checked>' + ROLES[k] + '</label>'; }).join('') + '<label><input type="checkbox" data-k="obligatorio" checked><b>Obligatorio</b></label></div>';
      var ult = document.querySelectorAll('#hbCuerpo [data-req]'); (ult.length ? ult[ult.length - 1] : document.querySelector('#hbCuerpo .modal-title')).after(c);
    },
    guardarReqs: function () {
      var R = [].map.call(document.querySelectorAll('#hbCuerpo [data-req]'), function (c) {
        var g = function (k) { return c.querySelector('[data-k="' + k + '"]'); };
        return { id: c.dataset.req, nombre: g('nombre').value.trim(), norma: g('norma').value.trim(), meses: Number(g('meses').value) || 0, obligatorio: g('obligatorio').checked, roles: [].filter.call(c.querySelectorAll('[data-rol]'), function (x) { return x.checked; }).map(function (x) { return x.dataset.rol; }), nota: (H.BASE.filter(function (b) { return b.id === c.dataset.req; })[0] || {}).nota };
      }).filter(function (r) { return r.nombre; });
      var d = leer(); d.reqs = R; guardar(d); cerrarM(); pintar(); aviso('Requisitos actualizados');
    },
    normaForm: function (nid) {
      var d = leerE(), x = (d.normas || []).filter(function (y) { return y.id === nid; })[0] || {};
      abrir('<div class="modal-title">' + (nid ? 'Editar' : 'Subir') + ' <span>norma o documento</span></div><input type="hidden" id="nbId" value="' + (nid || '') + '">' +
        '<label>Estándar</label><select id="nbEst">' + ESTANDARES.map(function (es) { return '<option value="' + es[0] + '"' + ((x.estandar || 'talento') === es[0] ? ' selected' : '') + '>' + es[1] + '</option>'; }).join('') + '</select>' +
        '<label>Nombre del documento</label><input id="nbNom" value="' + esc2(x.nombre || '') + '" placeholder="Ej: Manual de bioseguridad · Perfil de cargo del odontólogo">' +
        '<div class="fila"><div><label>Norma o referencia</label><input id="nbNorma" value="' + esc2(x.norma || '') + '" placeholder="Ej: Ministerio de Salud"></div><div><label>Versión o fecha de la norma</label><input id="nbVer" value="' + esc2(x.version || '') + '" placeholder="Ej: 2019, versión 3"></div></div>' +
        '<label>Fecha de la última revisión</label><input type="date" id="nbRev" value="' + (x.revisado || hoy()) + '">' +
        '<label>Archivo en Word ' + (x.archivo ? '(para actualizar suba la versión nueva; vacío conserva: ' + esc2(x.archivo.nombre) + ')' : '') + '</label><input type="file" id="nbArch" accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,.xls,.xlsx">' +
        '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:14px">' + (nid ? '<button class="btn-sec" style="color:#c0392b" onclick="Habilitacion.ui.borrarNorma(\'' + nid + '\')">Eliminar</button>' : '<span></span>') + '<div style="display:flex;gap:8px"><button class="btn-sec" onclick="document.getElementById(\'ovHab\').classList.remove(\'open\')">Cancelar</button><button class="btn-primary" id="nbGuardar" onclick="Habilitacion.ui.guardarNorma()">Guardar</button></div></div>');
    },
    guardarNorma: function () {
      var nid = document.getElementById('nbId').value, nom = document.getElementById('nbNom').value.trim(), f = document.getElementById('nbArch').files[0];
      if (!nom) { aviso('Escriba el nombre del documento.'); return; }
      if (!nid && !f) { aviso('Adjunte el documento en Word.'); return; }
      var b = document.getElementById('nbGuardar'); b.disabled = true; b.textContent = 'Subiendo…';
      subir('normas', f).then(function (arch) {
        var d = leerE(); d.normas = d.normas || [];
        var x = d.normas.filter(function (y) { return y.id === nid; })[0];
        if (!x) { x = { id: id('n') }; d.normas.push(x); }
        if (arch && x.archivo) (x.versiones = x.versiones || []).push({ archivo: x.archivo, revisado: x.revisado, version: x.version, fecha: x.fecha });
        if (arch) delete x.vistoGerencia;
        x.estandar = document.getElementById('nbEst').value; x.nombre = nom; x.norma = document.getElementById('nbNorma').value.trim(); x.version = document.getElementById('nbVer').value.trim(); x.revisado = document.getElementById('nbRev').value; x.por = quien(); x.fecha = new Date().toISOString();
        if (arch) x.archivo = arch;
        guardarE(d); cerrarM(); pintarEstandares(); verTab('estandares'); aviso('Documento guardado');
      }, function (m) { b.disabled = false; b.textContent = 'Guardar'; aviso(typeof m === 'string' ? m : 'No se pudo subir el archivo.'); });
    },
    irEstandares: function () { verTab('estandares'); pintarEstandares(); window.scrollTo(0, 0); },
    vistoBueno: function (nid) { var d = leerE(), x = (d.normas || []).filter(function (y) { return y.id === nid; })[0]; if (!x) return; x.vistoGerencia = new Date().toISOString(); x.vistoPor = quien(); guardarE(d); pintarEstandares(); aviso('💼 Visto bueno registrado'); },
    revisar: function () {
      var t = H.totales();
      abrir('<div class="modal-title">Revisión de <span>gerencia</span></div><div style="font-size:13px;line-height:1.6">Cumplimiento actual: <b>' + (t.pct == null ? '—' : t.pct + ' %') + '</b> · vencidos <b style="color:#c0392b">' + t.vencido + '</b> · por vencer <b style="color:#a8741c">' + t.pronto + '</b> · faltan <b style="color:#c0392b">' + t.falta + '</b> · personal de salud ' + t.personas + '</div>' +
        '<label>Concepto u observación del gerente</label><textarea id="rvNota" rows="3" placeholder="Ej: Revisados los soportes; pedir a la Dra. X renovar el RCP antes del 20 de diciembre"></textarea>' +
        '<div style="font-size:12px;color:#8a867c;margin-top:8px">Si algo se debe corregir, también puede dejar una observación al módulo desde el panel de Gerencia (📌 Observar) para que el encargado responda.</div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn-sec" onclick="document.getElementById(\'ovHab\').classList.remove(\'open\')">Cancelar</button><button class="btn-primary" onclick="Habilitacion.ui.guardarRevision()">✔ Registrar revisión</button></div>');
    },
    guardarRevision: function () {
      var d = leer(), t = H.totales(d); d.revisiones = d.revisiones || [];
      d.revisiones.push({ fecha: new Date().toISOString(), por: quien() || 'Gerencia', pct: t.pct, vencidos: t.vencido, faltan: t.falta, nota: document.getElementById('rvNota').value.trim() });
      guardar(d); cerrarM(); pintar(); aviso('✔ Revisión de gerencia registrada');
    },
    borrarNorma: function (nid) { if (!confirm('¿Eliminar este documento de la biblioteca?')) return; var d = leerE(); d.normas = (d.normas || []).filter(function (y) { return y.id !== nid; }); guardarE(d); cerrarM(); pintarEstandares(); }
  };

  // Alertas de Gestión Humana: soportes vencidos, por vencer y faltantes
  if (!LAB && typeof alertas === 'function') {
    var orig = alertas;
    alertas = function () {
      var l = orig(), d = leer();
      H.personal().forEach(function (e) {
        var r = H.resumen(e, d); if (!r) return;
        r.items.forEach(function (it) {
          if (it.est === 'vencido') l.push({ ic: '🏥', nivel: 'rojo', txt: 'Habilitación: <b>' + esc2(it.r.nombre) + '</b> de <b>' + esc2(e.nombre) + '</b> venció el ' + fTxt(it.vence), cuando: 'vencido', orden: -1 });
          else if (it.est === 'pronto') l.push({ ic: '🏥', nivel: 'ambar', txt: 'Habilitación: <b>' + esc2(it.r.nombre) + '</b> de <b>' + esc2(e.nombre) + '</b> vence el ' + fTxt(it.vence), cuando: 'en ' + dias(hoy(), it.vence) + ' días', orden: dias(hoy(), it.vence) });
        });
        if (r.falta) l.push({ ic: '🏥', nivel: 'ambar', txt: 'Habilitación: a <b>' + esc2(e.nombre) + '</b> le falta' + (r.falta > 1 ? 'n ' + r.falta + ' soportes' : ' 1 soporte') + ' de la norma', cuando: 'falta', orden: 900 });
      });
      return l;
    };
  }
  if (LAB) pintarEstandares(); else pintar();
  if (location.hash === '#estandares') setTimeout(H.ui.irEstandares, 300); else if (location.hash === '#habilitacion') setTimeout(function () { verTab('habilitacion'); }, 300);
  window.addEventListener('storage', function (e) { if (LAB) { if (e.key === KE) pintarEstandares(); } else if (e.key === K || e.key === 'gh_empleados') pintar(); });
})();
