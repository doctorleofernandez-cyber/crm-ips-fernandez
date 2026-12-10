/* ════════ FACTURA Y FIRMAS (Facturación: caja mayor y caja menor) ════════
   - En el formulario: se adjunta la factura (foto o PDF), se ve en vista previa y se ponen las firmas
     (foto de la firma o firmando con el dedo / el ratón en la pantalla).
   - En las tablas: botón 📎 que abre la factura con sus firmas; ahí mismo se pueden agregar o cambiar.
   Guarda en cada factura/gasto:  archivo|soporte: {ruta, nombre}
                                  firmas: { recibe: {ruta, nombre, quien, fecha}, autoriza: {...} }
   Archivos en la nube: fac/<carpeta>/<id>-... (reglas de Facturación: editan quienes editan Facturación;
   ven Facturación y Contabilidad).
   Uso:
     var c = Adjuntos.form(contenedor)        → c.reset(), c.cargar(archivo, firmas), c.listo() (¿hay algo nuevo?),
                                                c.subir(carpeta, id) → Promise({archivo, firmas})
     Adjuntos.visor({ titulo, archivo, firmas, carpeta, id, editar, alGuardar: function (archivo, firmas) {} }) */
(function () {
  var MAX = 10 * 1024 * 1024;
  var FIRMAS = [['recibe', 'Firma de quien recibe'], ['autoriza', 'Firma de quien autoriza']];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var nube = function () { return !!(window.Nube && Nube.archivos && Nube.sesion && Nube.sesion()); };
  function aviso(m) { if (typeof window.avisoFlotante === 'function') window.avisoFlotante(m); else alert(m); }
  var esPdf = function (n, t) { return /pdf/i.test(t || '') || /\.pdf$/i.test(n || ''); };

  function css() {
    if (document.getElementById('adjCss')) return;
    var s = document.createElement('style'); s.id = 'adjCss';
    s.textContent =
      '.adj-lbl{font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#8a7444;display:block;margin:4px 0 6px}' +
      '.adj-prev{border:1px dashed rgba(180,154,98,.45);border-radius:10px;background:#fbf9f4;min-height:70px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-top:8px}' +
      '.adj-prev img{max-width:100%;max-height:420px;display:block}.adj-prev iframe{width:100%;height:420px;border:0;background:#fff}' +
      '.adj-prev .vacio{font-size:12px;color:#9a968c;padding:14px;text-align:center}' +
      '.adj-firmas{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}@media(max-width:560px){.adj-firmas{grid-template-columns:1fr}}' +
      '.adj-f{border:1px solid rgba(180,154,98,.3);border-radius:10px;padding:10px;background:#fff}' +
      '.adj-f b{font-size:12.5px;color:#6b5428}.adj-f .img{height:90px;margin:8px 0;border-radius:8px;background:#fbf9f4;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
      '.adj-f .img img{max-height:90px;max-width:100%}.adj-f .img span{font-size:11.5px;color:#9a968c}' +
      '.adj-f input[type=text]{width:100%;padding:7px 9px;border:1px solid rgba(0,0,0,.12);border-radius:7px;font:13px Inter,sans-serif;margin-bottom:6px}' +
      '.adj-bts{display:flex;gap:6px;flex-wrap:wrap}.adj-b{border:1px solid rgba(180,154,98,.4);background:#fff;color:#7a6234;border-radius:8px;padding:6px 10px;font:600 12px Inter,sans-serif;cursor:pointer}' +
      '.adj-b:hover{background:rgba(180,154,98,.12)}.adj-b.p{background:linear-gradient(135deg,#b49a62,#d4c39a);color:#2b2a26;border-color:transparent}' +
      '.adj-ov{position:fixed;inset:0;background:rgba(40,30,12,.5);z-index:3000;display:flex;align-items:center;justify-content:center;padding:12px}' +
      '.adj-md{background:#fdfcfa;border:1px solid rgba(180,154,98,.35);border-radius:14px;width:100%;max-width:640px;max-height:94vh;overflow-y:auto;padding:22px;position:relative;box-shadow:0 24px 60px rgba(70,60,40,.25)}' +
      '.adj-md h3{font-family:"Playfair Display",serif;font-size:18px;margin:0 0 12px;color:#2b2a26}.adj-x{position:absolute;top:12px;right:14px;background:none;border:0;font-size:18px;color:#8a867c;cursor:pointer}' +
      '.adj-pad{width:100%;height:200px;border:1px solid rgba(180,154,98,.45);border-radius:10px;background:#fff;touch-action:none;display:block}';
    document.head.appendChild(s);
  }

  /* Vista previa de un archivo (File/Blob local o {ruta,nombre} en la nube) */
  var urls = [];
  function mostrar(cont, fuente) {
    if (!cont) return;
    if (!fuente) { cont.innerHTML = '<div class="vacio">Todavía no hay factura adjunta</div>'; return; }
    var pintar = function (blob, nombre) {
      var u = URL.createObjectURL(blob); urls.push(u);
      cont.innerHTML = esPdf(nombre, blob.type) ? '<iframe src="' + u + '#view=FitH" title="Factura"></iframe>' : '<img src="' + u + '" alt="Factura">';
    };
    if (fuente instanceof Blob) { pintar(fuente, fuente.name); return; }
    if (!fuente.ruta) { cont.innerHTML = '<div class="vacio">—</div>'; return; }
    if (!nube()) { cont.innerHTML = '<div class="vacio">Para ver la factura debe haber entrado con su cuenta y tener internet</div>'; return; }
    cont.innerHTML = '<div class="vacio">Cargando la factura…</div>';
    Nube.archivos.bajar(fuente.ruta).then(function (b) { pintar(b, fuente.nombre); }, function () { cont.innerHTML = '<div class="vacio">No se pudo cargar la factura. Revise la conexión.</div>'; });
  }
  function miniatura(cont, fuente) {
    if (!cont) return;
    if (!fuente) { cont.innerHTML = '<span>Sin firma</span>'; return; }
    var pintar = function (b) { var u = URL.createObjectURL(b); urls.push(u); cont.innerHTML = '<img src="' + u + '" alt="Firma">'; };
    if (fuente instanceof Blob) { pintar(fuente); return; }
    if (!nube()) { cont.innerHTML = '<span>✔ Firmada</span>'; return; }
    cont.innerHTML = '<span>Cargando…</span>';
    Nube.archivos.bajar(fuente.ruta).then(pintar, function () { cont.innerHTML = '<span>✔ Firmada</span>'; });
  }
  function limpiarUrls() { urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} }); urls = []; }

  /* Firmar con el dedo o el ratón → Promise(Blob PNG) */
  function firmarEnPantalla(titulo) {
    css();
    return new Promise(function (ok) {
      var ov = document.createElement('div'); ov.className = 'adj-ov';
      ov.innerHTML = '<div class="adj-md" style="max-width:520px"><h3>✍️ ' + esc(titulo) + '</h3><div style="font-size:12.5px;color:#8a867c;margin-bottom:8px">Firme dentro del recuadro con el dedo o con el ratón.</div>' +
        '<canvas class="adj-pad"></canvas><div class="adj-bts" style="justify-content:flex-end;margin-top:12px"><button type="button" class="adj-b" data-a="borrar">Borrar</button><button type="button" class="adj-b" data-a="cancelar">Cancelar</button><button type="button" class="adj-b p" data-a="ok">Usar esta firma</button></div></div>';
      document.body.appendChild(ov);
      var cv = ov.querySelector('canvas'), r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      var cx = cv.getContext('2d'); cx.scale(dpr, dpr); cx.lineWidth = 2.4; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#1d2a4a';
      var dib = false, hubo = false, pt = function (e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      cv.addEventListener('pointerdown', function (e) { dib = true; hubo = true; cv.setPointerCapture(e.pointerId); var p = pt(e); cx.beginPath(); cx.moveTo(p[0], p[1]); });
      cv.addEventListener('pointermove', function (e) { if (!dib) return; var p = pt(e); cx.lineTo(p[0], p[1]); cx.stroke(); });
      var fin = function () { dib = false; }; cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
      ov.addEventListener('click', function (e) {
        var a = e.target.dataset && e.target.dataset.a; if (!a) return;
        if (a === 'borrar') { cx.clearRect(0, 0, cv.width, cv.height); hubo = false; return; }
        if (a === 'cancelar') { ov.remove(); ok(null); return; }
        if (!hubo) { aviso('Firme dentro del recuadro'); return; }
        cv.toBlob(function (b) { ov.remove(); if (b) b.name = 'firma.png'; ok(b); }, 'image/png');
      });
    });
  }

  /* Bloque de firmas (lo comparten el formulario y el visor) */
  function bloqueFirmas(cont, firmas, editar) {
    var nuevas = {}, quien = {};
    cont.innerHTML = '<span class="adj-lbl">Firmas</span><div class="adj-firmas">' + FIRMAS.map(function (f) {
      var x = (firmas || {})[f[0]] || {};
      return '<div class="adj-f" data-f="' + f[0] + '"><b>' + f[1] + '</b><div class="img"></div>' +
        (editar ? '<input type="text" placeholder="Nombre de quien firma" value="' + esc(x.quien || '') + '">' +
          '<div class="adj-bts"><button type="button" class="adj-b" data-a="pad">✍️ Firmar aquí</button><button type="button" class="adj-b" data-a="foto">📷 Subir foto</button></div><input type="file" accept="image/*" style="display:none">'
          : (x.quien ? '<div style="font-size:12px;color:#6b675e">' + esc(x.quien) + '</div>' : '')) + '</div>';
    }).join('') + '</div>';
    FIRMAS.forEach(function (f) { miniatura(cont.querySelector('[data-f="' + f[0] + '"] .img'), (firmas || {})[f[0]]); });
    if (editar) cont.querySelectorAll('.adj-f').forEach(function (box) {
      var k = box.dataset.f, inp = box.querySelector('input[type=file]'), img = box.querySelector('.img'), lbl = FIRMAS.filter(function (f) { return f[0] === k; })[0][1];
      box.querySelector('[data-a=pad]').onclick = function () { firmarEnPantalla(lbl).then(function (b) { if (b) { nuevas[k] = b; miniatura(img, b); } }); };
      box.querySelector('[data-a=foto]').onclick = function () { inp.value = ''; inp.click(); };
      inp.onchange = function () { var fl = inp.files[0]; if (!fl) return; if (fl.size > MAX) { aviso('La foto pesa más de 10 MB'); return; } nuevas[k] = fl; miniatura(img, fl); };
    });
    return {
      nuevas: nuevas,
      nombres: function () { var o = {}; cont.querySelectorAll('.adj-f').forEach(function (b) { var i = b.querySelector('input[type=text]'); if (i) o[b.dataset.f] = i.value.trim(); }); return o; },
      cambio: function (firmasPrev) { var n = this.nombres(); return Object.keys(nuevas).length > 0 || FIRMAS.some(function (f) { return (n[f[0]] || '') !== (((firmasPrev || {})[f[0]] || {}).quien || ''); }); }
    };
  }

  /* Sube la factura nueva y las firmas nuevas; conserva las que ya estaban */
  function subirTodo(carpeta, id, archivoNuevo, archivoPrev, bf, firmasPrev) {
    var hay = archivoNuevo || Object.keys(bf.nuevas).length;
    if (hay && !nube()) return Promise.reject(new Error('Para subir la factura o las firmas debe haber entrado con su cuenta y tener internet.'));
    var ruta = function (n) { return Nube.archivos.ruta('fac', carpeta, id + '-' + Date.now() + '-' + n); };
    var pa = archivoNuevo ? (function () { var r = ruta(archivoNuevo.name || 'factura'); return Nube.archivos.subir(r, archivoNuevo).then(function () {
      if (archivoPrev && archivoPrev.ruta) Nube.archivos.borrar(archivoPrev.ruta).catch(function () {});
      return { ruta: r, nombre: archivoNuevo.name || 'factura' }; }); })() : Promise.resolve(archivoPrev || null);
    var nom = bf.nombres(), firmas = {};
    var pf = Promise.all(FIRMAS.map(function (f) {
      var k = f[0], prev = (firmasPrev || {})[k], b = bf.nuevas[k];
      if (!b) { if (prev) firmas[k] = Object.assign({}, prev, { quien: nom[k] != null ? nom[k] : prev.quien }); return null; }
      var r = ruta('firma-' + k + '.png');
      return Nube.archivos.subir(r, b).then(function () {
        if (prev && prev.ruta) Nube.archivos.borrar(prev.ruta).catch(function () {});
        firmas[k] = { ruta: r, nombre: 'firma-' + k + '.png', quien: nom[k] || '', fecha: new Date().toISOString() };
      });
    }));
    return Promise.all([pa, pf]).then(function (r) { return { archivo: r[0], firmas: Object.keys(firmas).length ? firmas : null }; });
  }

  window.Adjuntos = {
    /* Bloque para un formulario */
    form: function (cont) {
      css();
      var st = { archivo: null, prev: null, firmasPrev: null, bf: null };
      cont.innerHTML = '<span class="adj-lbl">Factura o recibo (foto o PDF)</span><input type="file" accept="image/*,.pdf" class="adj-file"><div class="adj-prev"></div><div class="adj-fz" style="margin-top:12px"></div>';
      var inp = cont.querySelector('.adj-file'), prev = cont.querySelector('.adj-prev'), fz = cont.querySelector('.adj-fz');
      inp.onchange = function () { var f = inp.files[0]; if (f && f.size > MAX) { aviso('La factura pesa más de 10 MB. Suba una versión más liviana.'); inp.value = ''; return; } st.archivo = f || null; mostrar(prev, st.archivo || st.prev); };
      var api = {
        reset: function () { limpiarUrls(); inp.value = ''; st.archivo = null; st.prev = null; st.firmasPrev = null; mostrar(prev, null); st.bf = bloqueFirmas(fz, null, true); },
        cargar: function (archivo, firmas) { api.reset(); st.prev = archivo || null; st.firmasPrev = firmas || null; mostrar(prev, st.prev); st.bf = bloqueFirmas(fz, st.firmasPrev, true); },
        listo: function () { return !!st.archivo || st.bf.cambio(st.firmasPrev); },
        archivoNuevo: function () { return st.archivo; },
        subir: function (carpeta, id) { return subirTodo(carpeta, id, st.archivo, st.prev, st.bf, st.firmasPrev); }
      };
      api.reset();
      return api;
    },
    /* Ver la factura con sus firmas; si puede editar, agregar o cambiar */
    visor: function (o) {
      css();
      var ov = document.createElement('div'); ov.className = 'adj-ov';
      ov.innerHTML = '<div class="adj-md"><button class="adj-x" type="button" data-a="cerrar">✕</button><h3>📎 ' + esc(o.titulo || 'Factura') + '</h3>' +
        (o.editar ? '<div class="adj-bts" style="margin-bottom:4px"><button type="button" class="adj-b" data-a="cambiar">' + (o.archivo ? '🔁 Cambiar la factura' : '＋ Adjuntar la factura') + '</button>' + (o.archivo ? '<button type="button" class="adj-b" data-a="abrir">↗ Abrir en otra pestaña</button>' : '') + '</div><input type="file" accept="image/*,.pdf" style="display:none" class="adj-file">'
          : (o.archivo ? '<div class="adj-bts"><button type="button" class="adj-b" data-a="abrir">↗ Abrir en otra pestaña</button></div>' : '')) +
        '<div class="adj-prev"></div><div class="adj-fz" style="margin-top:14px"></div>' +
        (o.editar ? '<div class="adj-bts" style="justify-content:flex-end;margin-top:16px"><button type="button" class="adj-b" data-a="cerrar">Cancelar</button><button type="button" class="adj-b p" data-a="guardar">Guardar</button></div>' : '') + '</div>';
      document.body.appendChild(ov);
      var prev = ov.querySelector('.adj-prev'), nuevo = null, inp = ov.querySelector('.adj-file');
      mostrar(prev, o.archivo);
      var bf = bloqueFirmas(ov.querySelector('.adj-fz'), o.firmas, o.editar);
      if (inp) inp.onchange = function () { var f = inp.files[0]; if (!f) return; if (f.size > MAX) { aviso('La factura pesa más de 10 MB'); return; } nuevo = f; mostrar(prev, f); };
      var cerrar = function () { ov.remove(); limpiarUrls(); };
      ov.addEventListener('click', function (e) {
        if (e.target === ov) { cerrar(); return; }
        var a = e.target.dataset && e.target.dataset.a; if (!a) return;
        if (a === 'cerrar') cerrar();
        else if (a === 'cambiar') { inp.value = ''; inp.click(); }
        else if (a === 'abrir') { if (nube()) Nube.archivos.abrir(o.archivo.ruta, o.archivo.nombre).catch(function () { aviso('No se pudo abrir la factura'); }); }
        else if (a === 'guardar') {
          if (!nuevo && !bf.cambio(o.firmas)) { cerrar(); return; }
          e.target.disabled = true; e.target.textContent = 'Subiendo…';
          subirTodo(o.carpeta, o.id, nuevo, o.archivo, bf, o.firmas).then(function (r) { cerrar(); if (o.alGuardar) o.alGuardar(r.archivo, r.firmas); aviso('📎 Factura y firmas guardadas'); },
            function (err) { e.target.disabled = false; e.target.textContent = 'Guardar'; aviso(err && err.message || 'No se pudo subir. Revise la conexión.'); });
        }
      });
    }
  };
})();
