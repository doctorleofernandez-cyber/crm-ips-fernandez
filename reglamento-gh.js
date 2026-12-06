/* ════════ REGLAMENTO INTERNO (Gestión Humana · clínica y laboratorio) ════════
   El encargado de Gestión Humana sube en Word el reglamento interno de trabajo y los documentos
   internos de la empresa; el equipo los abre y el gerente da su visto bueno. Cada espacio tiene los suyos:
     'gh_reglamento_ips' / 'gh_reglamento_lab' = { docs: [ {id, cat, nombre, version, vigente, archivo: {ruta, nombre}, versiones: [], vistoGerencia, vistoPor, por, fecha} ] } */
(function () {
  if (!document.getElementById('tab-empleados') || typeof ESP === 'undefined') return;
  var LAB = ESP === 'lab', K = LAB ? 'gh_reglamento_lab' : 'gh_reglamento_ips', EMP = LAB ? 'Laboratorio Fernández' : 'IPS Fernández O&M';
  var CATS = [['rit', '📘 Reglamento interno de trabajo'], ['etica', '🤝 Código de ética y buen gobierno'], ['convivencia', '🕊️ Comité de convivencia laboral y acoso laboral (Ley 1010/2006)'], ['sst', '🦺 Reglamento de higiene y seguridad industrial'], ['politicas', '📋 Políticas internas (uso de uniformes, celulares, horarios, datos personales)'], ['otros', '📌 Otros documentos internos']];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fTxt = function (f) { return f ? new Date(String(f).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; };
  var hoy = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); };
  var nid = function () { return 'rg' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  function leer() { try { var d = JSON.parse(localStorage.getItem(K)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function guardar(d) { localStorage.setItem(K, JSON.stringify(d)); if (window.Nube && Nube.subirYa) Nube.subirYa(); }
  var puede = function () { return !(typeof soloVer === 'function' && soloVer()); };
  var gerente = function () { return window.Habilitacion ? Habilitacion.esGerente() : false; };
  var quien = function () { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'), u = (JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []).filter(function (x) { return x.id === uid; })[0]; return u ? u.nombre : ''; } catch (e) { return ''; } };
  function aviso(t) { if (typeof avisoFlotante === 'function') avisoFlotante(t); else alert(t); }
  var nube = function () { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); };

  // Pestaña, sección y enlace en el menú
  var tabs = document.querySelector('.gh-tabs'), ref = tabs.querySelector('[data-tab="cursos"]');
  var btn = document.createElement('button'); btn.className = 'gh-tab'; btn.dataset.tab = 'reglamento'; btn.innerHTML = '📘 Subir reglamento interno';
  btn.onclick = function () { ir(); }; tabs.insertBefore(btn, ref || null);
  var sec = document.createElement('div'); sec.className = 'gh-sec'; sec.id = 'tab-reglamento';
  document.getElementById('tab-cursos').parentNode.insertBefore(sec, document.getElementById('tab-cursos'));
  (function () {
    var nav = document.querySelector('.sidebar .nav'), aj = nav && nav.querySelector('a[href^="ajustes.html"]'); if (!aj) return;
    var a = document.createElement('a'); a.href = '#reglamento'; a.className = 'nav-item'; a.innerHTML = '<span class="nav-icon">📘</span> Subir reglamento interno';
    a.onclick = function (e) { e.preventDefault(); ir(); };
    var div = aj.previousElementSibling; nav.insertBefore(a, div && div.classList.contains('nav-divider') ? div : aj);
  })();
  var ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ovReg'; ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); };
  ov.innerHTML = '<div class="modal hb-m" style="max-width:560px;max-height:90vh;overflow-y:auto"><button class="modal-close" onclick="document.getElementById(\'ovReg\').classList.remove(\'open\')">✕</button><div id="regCuerpo"></div></div>';
  document.body.appendChild(ov);
  if (!document.querySelector('style[data-reg]')) { var css = document.createElement('style'); css.dataset.reg = '1'; css.textContent = '#ovReg label{display:block;font-size:10.5px;letter-spacing:.8px;text-transform:uppercase;color:#9a8a68;font-weight:700;margin:10px 0 4px}#ovReg input,#ovReg select{width:100%;border:1px solid rgba(180,154,98,.35);border-radius:9px;padding:9px 11px;font:13.5px Inter,sans-serif;background:#fffdf8;box-sizing:border-box}'; document.head.appendChild(css); }
  function cerrar() { ov.classList.remove('open'); }
  function ir() { verTab('reglamento'); pintar(); window.scrollTo(0, 0); }

  function pintar() {
    var D = (leer().docs || []).slice().sort(function (a, b) { return (a.nombre || '') < (b.nombre || '') ? -1 : 1; }), rw = puede(), ger = gerente();
    var h = '<div class="panel"><div class="panel-head"><div class="ph-title">📘 Reglamento interno · ' + EMP + '</div><div class="filtros">' + (rw ? '<button class="btn-primary" onclick="Reglamento.form()">＋ Subir documento (Word)</button>' : '') + '</div></div>' +
      '<div class="ley" style="margin:0 0 10px">El encargado de Gestión Humana sube aquí, en <b>Word</b>, el reglamento interno de trabajo y los demás documentos internos de ' + EMP + '. Toque <b>Abrir</b> para leerlo. Si cambia, suba la versión nueva con <b>Actualizar</b> (la anterior queda en el historial). El gerente revisa y da su visto bueno. Recuerde publicar el reglamento en un lugar visible y socializarlo con el equipo.</div>';
    h += CATS.map(function (c) {
      var L = D.filter(function (x) { return (x.cat || 'otros') === c[0]; });
      return '<div style="margin-top:14px"><div style="font-weight:700;color:#6b5428;font-size:13.5px;padding:6px 10px;background:#f6f1e4;border-radius:8px;display:flex;justify-content:space-between"><span>' + c[1] + '</span><span style="font-weight:500;color:#9a8a68">' + L.length + ' documento' + (L.length !== 1 ? 's' : '') + '</span></div>' +
        (L.length ? L.map(function (x) {
          var ext = x.archivo ? (x.archivo.nombre.split('.').pop() || '').toLowerCase() : '';
          return '<div style="display:flex;gap:10px;align-items:center;padding:9px 10px;border-bottom:1px solid rgba(180,154,98,.14);flex-wrap:wrap"><span style="font-size:20px">' + (/docx?/.test(ext) ? '📘' : ext === 'pdf' ? '📕' : '📄') + '</span><div style="flex:1;min-width:200px"><div style="font-weight:600">' + esc(x.nombre) + '</div><div style="font-size:11.5px;color:#8a867c">' + [x.version ? 'versión ' + esc(x.version) : '', 'vigente desde ' + fTxt(x.vigente), (x.versiones || []).length ? (x.versiones.length + ' versión' + (x.versiones.length > 1 ? 'es' : '') + ' anterior' + (x.versiones.length > 1 ? 'es' : '')) : '', x.vistoGerencia ? '👔 visto bueno de gerencia ' + fTxt(x.vistoGerencia) : '<span style="color:#a8741c">pendiente visto bueno de gerencia</span>'].filter(Boolean).join(' · ') + '</div></div>' +
            (x.archivo ? '<button class="btn-primary" style="padding:6px 12px" onclick="Reglamento.abrir(\'' + x.id + '\')">Abrir</button>' : '') +
            (rw ? '<button class="btn-sec" style="padding:6px 12px" onclick="Reglamento.form(\'' + x.id + '\')">Actualizar</button>' : '') +
            (ger ? '<button class="btn-sec" style="padding:6px 12px" onclick="Reglamento.visto(\'' + x.id + '\')">👔 Visto bueno</button>' : '') + '</div>';
        }).join('') : '<div style="font-size:12.5px;color:#9a917f;padding:8px 10px">Sin documentos todavía.</div>') + '</div>';
    }).join('') + '</div>';
    sec.innerHTML = h;
  }

  window.Reglamento = {
    abrir: function (id) {
      var x = (leer().docs || []).filter(function (y) { return y.id === id; })[0]; if (!x || !x.archivo) return;
      if (!nube()) { aviso('Para abrir el documento se necesita conexión a internet.'); return; }
      Nube.archivos.abrir(x.archivo.ruta, x.archivo.nombre).catch(function () { aviso('No se pudo abrir el documento.'); });
    },
    form: function (id) {
      var x = (leer().docs || []).filter(function (y) { return y.id === id; })[0] || {};
      document.getElementById('regCuerpo').innerHTML = '<div class="modal-title">' + (id ? 'Actualizar' : 'Subir') + ' <span>documento interno</span></div><input type="hidden" id="rgId" value="' + (id || '') + '">' +
        '<label>Tipo de documento</label><select id="rgCat">' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + ((x.cat || 'rit') === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>' +
        '<label>Nombre</label><input id="rgNom" value="' + esc(x.nombre || '') + '" placeholder="Ej: Reglamento interno de trabajo ' + EMP + '">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label>Versión</label><input id="rgVer" value="' + esc(x.version || '') + '" placeholder="Ej: 2"></div><div><label>Vigente desde</label><input type="date" id="rgVig" value="' + (x.vigente || hoy()) + '"></div></div>' +
        '<label>Archivo en Word ' + (x.archivo ? '(vacío conserva: ' + esc(x.archivo.nombre) + ')' : '') + '</label><input type="file" id="rgArch" accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf">' +
        '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:14px">' + (id ? '<button class="btn-sec" style="color:#c0392b" onclick="Reglamento.borrar(\'' + id + '\')">Eliminar</button>' : '<span></span>') + '<div style="display:flex;gap:8px"><button class="btn-sec" onclick="document.getElementById(\'ovReg\').classList.remove(\'open\')">Cancelar</button><button class="btn-primary" id="rgGuardar" onclick="Reglamento.guardar()">Guardar</button></div></div>';
      ov.classList.add('open');
    },
    guardar: function () {
      var id = document.getElementById('rgId').value, nom = document.getElementById('rgNom').value.trim(), f = document.getElementById('rgArch').files[0];
      if (!nom) { aviso('Escriba el nombre del documento.'); return; }
      if (!id && !f) { aviso('Adjunte el documento en Word.'); return; }
      if (f && f.size > 10 * 1048576) { aviso('El archivo pesa más de 10 MB.'); return; }
      if (f && !nube()) { aviso('Para subir el documento se necesita conexión a internet.'); return; }
      var b = document.getElementById('rgGuardar'); b.disabled = true; b.textContent = 'Subiendo…';
      var ruta = f ? Nube.archivos.ruta('gh', 'reglamento-' + ESP, nid() + '-' + f.name) : null;
      (f ? Nube.archivos.subir(ruta, f) : Promise.resolve()).then(function () {
        var d = leer(); d.docs = d.docs || [];
        var x = d.docs.filter(function (y) { return y.id === id; })[0];
        if (!x) { x = { id: nid() }; d.docs.push(x); }
        if (f && x.archivo) { (x.versiones = x.versiones || []).push({ archivo: x.archivo, version: x.version, vigente: x.vigente }); delete x.vistoGerencia; }
        if (f) x.archivo = { ruta: ruta, nombre: f.name };
        x.cat = document.getElementById('rgCat').value; x.nombre = nom; x.version = document.getElementById('rgVer').value.trim(); x.vigente = document.getElementById('rgVig').value; x.por = quien(); x.fecha = new Date().toISOString();
        guardar(d); cerrar(); pintar(); aviso('Documento guardado');
      }, function () { b.disabled = false; b.textContent = 'Guardar'; aviso('No se pudo subir el documento. Revise la conexión.'); });
    },
    visto: function (id) { var d = leer(), x = (d.docs || []).filter(function (y) { return y.id === id; })[0]; if (!x) return; x.vistoGerencia = hoy(); x.vistoPor = quien(); guardar(d); pintar(); aviso('👔 Visto bueno registrado'); },
    borrar: function (id) { if (!confirm('¿Eliminar este documento?')) return; var d = leer(); d.docs = (d.docs || []).filter(function (y) { return y.id !== id; }); guardar(d); cerrar(); pintar(); }
  };
  pintar();
  if (location.hash === '#reglamento') setTimeout(ir, 300);
  window.addEventListener('storage', function (e) { if (e.key === K) pintar(); });
})();
