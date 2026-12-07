/* ════════ ESTÁNDARES DE LA IPS (dentro de Auditoría clínica) ════════
   Biblioteca de documentos en Word de los estándares de calidad y habilitación de la IPS:
   el auditor o el administrador de la clínica los sube; se abren con un toque; el gerente da su visto bueno.
     'audc_estandares' = { docs: [ {id, cat, nombre, version, revisado, archivo: {ruta, nombre}, versiones: [], vistoGerencia, vistoPor, por, fecha} ] }
   Archivos en la carpeta privada ips/estandares/... (supabase/estandares-ips.sql). */
(function () {
  var K = 'audc_estandares';
  var CATS = [
    ['tecadm', '🏛️ Condición 1 · Capacidad técnico-administrativa'], ['financiera', '💰 Condición 2 · Suficiencia patrimonial y financiera'],
    ['talento', '👥 Talento humano'], ['infra', '🏢 Infraestructura'], ['dotacion', '🦷 Dotación'],
    ['medicamentos', '💊 Medicamentos, dispositivos médicos e insumos'], ['procesos', '📋 Procesos prioritarios'],
    ['historia', '📁 Historia clínica y registros'], ['interdep', '🔗 Interdependencia'],
    ['guias', '📚 Guías de práctica clínica y protocolos odontológicos'], ['seguridad', '🛡️ Seguridad del paciente'],
    ['pamec', '📈 PAMEC, calidad e indicadores (Res. 256/2016)'], ['bioseg', '🧤 Bioseguridad, esterilización y PGIRASA'],
    ['norma', '⚖️ Normas (resoluciones y decretos)'], ['otros', '📌 Otros']];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fTxt = function (f) { return f ? new Date(String(f).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; };
  var hoy = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }); };
  var dias = function (a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); };
  var nid = function () { return 'es' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  function leer() { try { var d = JSON.parse(localStorage.getItem(K)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function guardar(d) { localStorage.setItem(K, JSON.stringify(d)); if (window.Nube && Nube.subirYa) Nube.subirYa(); }
  function usuario() { try { var uid = localStorage.getItem('crm_usuario') || sessionStorage.getItem('crm_usuario'), L = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]') || []; return { u: L.filter(function (x) { return x.id === uid; })[0] || null, vacio: !L.length }; } catch (e) { return { u: null, vacio: false }; } }
  var puede = function () { return typeof window.puedeEditar === 'function' ? window.puedeEditar('gerclin') : true; };
  var gerente = function () { var x = usuario(); return x.vacio || !!(x.u && (x.u.owner || x.u.rol === 'gerente' || x.u.rol === 'ceo')); };
  var quien = function () { var x = usuario(); return x.u ? x.u.nombre : ''; };
  var nube = function () { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); };
  function aviso(t) { if (typeof toast === 'function') toast(t); else alert(t); }

  function pintar(cont) {
    var D = (leer().docs || []).slice().sort(function (a, b) { return (a.nombre || '') < (b.nombre || '') ? -1 : 1; }), rw = puede(), ger = gerente();
    var viejos = D.filter(function (x) { return x.revisado && dias(x.revisado, hoy()) > 365; }).length, sinVisto = D.filter(function (x) { return !x.vistoGerencia; }).length;
    var h = '<div class="panel"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><h3>📑 Estándares de gestión de IPS O&amp;M</h3><div class="ph">Suba aquí, en <b>Word</b>, la versión vigente de los documentos de los estándares de habilitación y calidad de la IPS (Res. 3100 de 2019, vigente: las condiciones de capacidad técnico-administrativa y suficiencia patrimonial y financiera, y los 7 estándares de capacidad tecnológica y científica; y el Sistema Obligatorio de Garantía de Calidad): manuales, procesos prioritarios, guías y protocolos clínicos, seguridad del paciente, PAMEC e indicadores. Toque <b>Abrir</b> para verlo; con <b>Actualizar</b> sube la versión nueva y la anterior queda en el historial. Si pasa un año sin revisión se marca "revisar". El gerente da su visto bueno.</div></div>' +
      (rw ? '<button class="btn accion" onclick="EstandaresIPS.form()">＋ Subir estándar (Word)</button>' : '') + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 4px;font-size:12.5px;color:#6b675e"><span>📄 <b>' + D.length + '</b> documentos</span>' + (viejos ? '<span style="color:#9a6b0c">⏰ <b>' + viejos + '</b> por revisar</span>' : '') + (sinVisto ? '<span style="color:#9a6b0c">💼 <b>' + sinVisto + '</b> sin visto bueno de gerencia</span>' : '') + '</div>';
    h += CATS.map(function (c) {
      var L = D.filter(function (x) { return (x.cat || 'otros') === c[0]; });
      return '<div style="margin-top:14px"><div class="sec-crit" style="display:flex;justify-content:space-between"><span>' + c[1] + '</span><span style="font-weight:500;color:#9a8a68">' + L.length + '</span></div>' +
        (L.length ? L.map(function (x) {
          var ext = x.archivo ? (x.archivo.nombre.split('.').pop() || '').toLowerCase() : '', vieja = x.revisado && dias(x.revisado, hoy()) > 365;
          return '<div style="display:flex;gap:10px;align-items:center;padding:9px 6px;border-bottom:1px solid rgba(180,154,98,.14);flex-wrap:wrap"><span style="font-size:20px">' + (/docx?/.test(ext) ? '📘' : ext === 'pdf' ? '📕' : /xlsx?/.test(ext) ? '📗' : '📄') + '</span><div style="flex:1;min-width:200px"><div style="font-weight:600">' + esc(x.nombre) + '</div><div class="t-peq">' + [x.version ? 'versión ' + esc(x.version) : '', 'revisado ' + fTxt(x.revisado) + (vieja ? ' · <b style="color:#9a6b0c">revisar</b>' : ''), (x.versiones || []).length ? x.versiones.length + ' versión(es) anterior(es)' : '', x.vistoGerencia ? '💼 visto bueno ' + fTxt(x.vistoGerencia) : '<span style="color:#9a6b0c">pendiente visto bueno de gerencia</span>'].filter(Boolean).join(' · ') + '</div></div>' +
            (x.archivo ? '<button class="btn peq accion" onclick="EstandaresIPS.abrir(\'' + x.id + '\')">Abrir</button>' : '') +
            (rw ? '<button class="btn peq sec" onclick="EstandaresIPS.form(\'' + x.id + '\')">Actualizar</button>' : '') +
            (ger ? '<button class="btn peq sec" onclick="EstandaresIPS.visto(\'' + x.id + '\')">💼 Visto bueno</button>' : '') + '</div>';
        }).join('') : '<div class="t-peq" style="padding:8px 6px">Sin documentos todavía.</div>') + '</div>';
    }).join('') + '</div>';
    cont.innerHTML = h;
  }

  var ov = null;
  function modal(h) {
    if (!ov) { ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ovEst'; ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); }; document.body.appendChild(ov); }
    ov.innerHTML = '<div class="modal" style="max-width:560px"><button class="modal-close" onclick="document.getElementById(\'ovEst\').classList.remove(\'open\')">✕</button>' + h + '</div>';
    ov.classList.add('open');
  }
  function refrescar() { var c = document.getElementById('v-estandares'); if (c) pintar(c); }

  window.EstandaresIPS = {
    pintar: pintar, CATS: CATS, K: K,
    abrir: function (id) {
      var x = (leer().docs || []).filter(function (y) { return y.id === id; })[0]; if (!x || !x.archivo) return;
      if (!nube()) { aviso('Para abrir el documento se necesita conexión a internet.'); return; }
      aviso('Abriendo…'); Nube.archivos.abrir(x.archivo.ruta, x.archivo.nombre).catch(function () { aviso('No se pudo abrir el documento.'); });
    },
    form: function (id) {
      var x = (leer().docs || []).filter(function (y) { return y.id === id; })[0] || {};
      modal('<div class="modal-title">' + (id ? 'Actualizar' : 'Subir') + ' <span>estándar</span></div><input type="hidden" id="esId" value="' + (id || '') + '"><div class="grid">' +
        '<div class="full"><label>Estándar</label><select id="esCat">' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + ((x.cat || 'procesos') === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="full"><label>Nombre del documento</label><input id="esNom" value="' + esc(x.nombre || '') + '" placeholder="Ej: Protocolo de higiene de manos · Guía de manejo de caries"></div>' +
        '<div><label>Versión</label><input id="esVer" value="' + esc(x.version || '') + '" placeholder="Ej: 2"></div><div><label>Fecha de revisión</label><input type="date" id="esRev" value="' + (x.revisado || hoy()) + '"></div>' +
        '<div class="full"><label>Archivo en Word ' + (x.archivo ? '(vacío conserva: ' + esc(x.archivo.nombre) + ')' : '') + '</label><input type="file" id="esArch" accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,.xls,.xlsx"></div></div>' +
        '<div class="footer" style="display:flex;gap:8px;margin-top:16px">' + (id ? '<button class="btn rojo" onclick="EstandaresIPS.borrar(\'' + id + '\')">Eliminar</button>' : '') + '<span style="flex:1"></span><button class="btn sec" onclick="document.getElementById(\'ovEst\').classList.remove(\'open\')">Cancelar</button><button class="btn accion" id="esGuardar" onclick="EstandaresIPS.guardar()">Guardar</button></div>');
    },
    guardar: function () {
      var id = document.getElementById('esId').value, nom = document.getElementById('esNom').value.trim(), f = document.getElementById('esArch').files[0];
      if (!nom) { aviso('Escriba el nombre del documento.'); return; }
      if (!id && !f) { aviso('Adjunte el documento en Word.'); return; }
      if (f && f.size > 10 * 1048576) { aviso('El archivo pesa más de 10 MB.'); return; }
      if (f && !nube()) { aviso('Para subir el documento se necesita conexión a internet.'); return; }
      var b = document.getElementById('esGuardar'); b.disabled = true; b.textContent = 'Subiendo…';
      var ruta = f ? Nube.archivos.ruta('ips', 'estandares', nid() + '-' + f.name) : null;
      (f ? Nube.archivos.subir(ruta, f) : Promise.resolve()).then(function () {
        var d = leer(); d.docs = d.docs || [];
        var x = d.docs.filter(function (y) { return y.id === id; })[0];
        if (!x) { x = { id: nid() }; d.docs.push(x); }
        if (f && x.archivo) { (x.versiones = x.versiones || []).push({ archivo: x.archivo, version: x.version, revisado: x.revisado }); delete x.vistoGerencia; }
        if (f) x.archivo = { ruta: ruta, nombre: f.name };
        x.cat = document.getElementById('esCat').value; x.nombre = nom; x.version = document.getElementById('esVer').value.trim(); x.revisado = document.getElementById('esRev').value; x.por = quien(); x.fecha = new Date().toISOString();
        guardar(d); ov.classList.remove('open'); refrescar(); aviso('Estándar guardado');
      }, function () { b.disabled = false; b.textContent = 'Guardar'; aviso('No se pudo subir el documento. Revise la conexión.'); });
    },
    visto: function (id) { var d = leer(), x = (d.docs || []).filter(function (y) { return y.id === id; })[0]; if (!x) return; x.vistoGerencia = hoy(); x.vistoPor = quien(); guardar(d); refrescar(); aviso('💼 Visto bueno registrado'); },
    borrar: function (id) { if (!confirm('¿Eliminar este documento?')) return; var d = leer(); d.docs = (d.docs || []).filter(function (y) { return y.id !== id; }); guardar(d); ov.classList.remove('open'); refrescar(); }
  };
})();
