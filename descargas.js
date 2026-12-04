/* ════════ DESCARGAS: EXCEL, WORD Y GOOGLE DRIVE ════════
   Pieza común para que cada módulo descargue su información.
   El botón "↓ Descargar" de cada módulo llama a Descargas.excel(...) y
   aquí se abre un menú para escoger:
     📊 Excel  ·  📄 Word  ·  ☁️ Guardar en Google Drive (como Hoja o Documento)

   Uso desde un módulo (no cambia):
     Descargas.excel('Facturas IPS', [
       { nombre: 'Facturas', columnas: ['N°', 'Proveedor', 'Valor'], filas: [[1, 'X', 25000]], moneda: [2] }
     ]);

   - Los números van como números y las fechas 'AAAA-MM-DD' como fechas.
   - El nombre del archivo lleva la fecha del día.
   - Google Drive: necesita GOOGLE_CLIENT_ID (ver abajo). Mientras esté vacío,
     las opciones de Drive explican que falta activarlo. */
(function () {
  if (window.Descargas) return;

  /* ── Configuración ── */
  // Identificador de la app en Google Cloud (es público, no es una clave secreta)
  var GOOGLE_CLIENT_ID = '';
  var CARPETA_DRIVE = 'Sistema de Gestión Empresas Fernández';
  var LIB_XLSX = 'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';
  var LIB_DOCX = 'https://cdn.jsdelivr.net/npm/docx@9.5.1/dist/index.iife.js';
  var LIB_GOOGLE = 'https://accounts.google.com/gsi/client';

  /* ── Cargar librerías solo cuando se necesitan ── */
  var cargas = {};
  function cargar(url, listo, cb) {
    if (listo()) return cb(null);
    if (!cargas[url]) {
      cargas[url] = [];
      var s = document.createElement('script');
      s.src = url;
      s.onload = function () { var l = cargas[url]; delete cargas[url]; l.forEach(function (f) { f(null); }); };
      s.onerror = function () { var l = cargas[url]; delete cargas[url]; s.remove(); l.forEach(function (f) { f('red'); }); };
      document.head.appendChild(s);
    }
    cargas[url].push(cb);
  }
  var libXlsx = function (cb) { cargar(LIB_XLSX, function () { return !!window.XLSX; }, cb); };
  var libDocx = function (cb) { cargar(LIB_DOCX, function () { return !!window.docx; }, cb); };
  var libGoogle = function (cb) { cargar(LIB_GOOGLE, function () { return !!(window.google && google.accounts && google.accounts.oauth2); }, cb); };

  /* ── Avisos ── */
  function aviso(msg, enlace) {
    if (!enlace) {
      if (typeof window.showToast === 'function') return window.showToast(msg);
      if (typeof window.avisoFlotante === 'function') return window.avisoFlotante(msg);
    }
    var t = document.createElement('div');
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#2b2a26;color:#fff;padding:12px 18px;border-radius:10px;font:500 13px Inter,sans-serif;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.18);max-width:90vw;text-align:center;line-height:1.45';
    t.textContent = msg;
    if (enlace) {
      var a = document.createElement('a');
      a.href = enlace; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Abrir en Drive ↗';
      a.style.cssText = 'color:#e3c98f;font-weight:600;margin-left:10px;text-decoration:underline';
      t.appendChild(a);
    }
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, enlace ? 9000 : 3200);
  }
  function sonido() { if (window.Animo && Animo.clic) Animo.clic(); }

  /* ── Utilidades ── */
  var FECHA = /^\d{4}-\d{2}-\d{2}$/;
  function celda(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'boolean') return v ? 'Sí' : 'No';
    if (typeof v === 'number') return isFinite(v) ? v : '';
    if (v instanceof Date) return v;
    if (Array.isArray(v)) return v.join(', ');
    if (typeof v === 'object') return JSON.stringify(v);
    var s = String(v);
    if (FECHA.test(s)) { var p = s.split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12); }
    return s;
  }
  function z(n) { return String(n).padStart(2, '0'); }
  function hoyTxt() { var d = new Date(); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function nombreArchivo(titulo, ext) { return String(titulo || 'Descarga').replace(/[\\\/:*?"<>|]/g, ' ').trim() + ' ' + hoyTxt() + ext; }
  function bajar(blob, nombre) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  // Registros = los de la hoja principal (las demás suelen ser resúmenes o detalles)
  function contar(hojas) { return (hojas[0] && hojas[0].filas || []).length; }
  function plural(n) { return n + ' registro' + (n === 1 ? '' : 's'); }

  /* ════════ EXCEL ════════ */
  function nombreHoja(n, usados) {
    var base = String(n || 'Hoja').replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31) || 'Hoja', x = base, i = 2;
    while (usados[x.toLowerCase()]) { x = base.slice(0, 28) + ' ' + i++; }
    usados[x.toLowerCase()] = 1;
    return x;
  }
  function crearExcel(hojas) {
    var X = window.XLSX, libro = X.utils.book_new(), usados = {};
    hojas.forEach(function (h) {
      var filas = (h.filas || []).map(function (f) { return f.map(celda); });
      var datos = [h.columnas].concat(filas.length ? filas : [['(Sin registros)']]);
      var ws = X.utils.aoa_to_sheet(datos, { cellDates: true, dateNF: 'dd/mm/yyyy' });
      ws['!cols'] = h.columnas.map(function (c, i) {
        var ancho = String(c).length;
        filas.slice(0, 300).forEach(function (f) { var v = f[i]; var l = v instanceof Date ? 10 : String(v == null ? '' : v).length; if (l > ancho) ancho = l; });
        return { wch: Math.min(Math.max(ancho + 2, 8), 60) };
      });
      h.columnas.forEach(function (c, i) {
        var ref = X.utils.encode_cell({ r: 0, c: i });
        if (ws[ref]) ws[ref].s = { font: { bold: true, color: { rgb: '2B2A26' } }, fill: { fgColor: { rgb: 'EFE6D2' } }, alignment: { vertical: 'center' } };
      });
      filas.forEach(function (f, r) {
        f.forEach(function (v, c) {
          var ref = X.utils.encode_cell({ r: r + 1, c: c });
          if (!ws[ref]) return;
          if (v instanceof Date) ws[ref].z = 'dd/mm/yyyy';
          else if (typeof v === 'number' && h.moneda && h.moneda.indexOf(c) >= 0) ws[ref].z = '"$"#,##0';
        });
      });
      ws['!freeze'] = { xSplit: 0, ySplit: 1 };
      ws['!views'] = [{ state: 'frozen', ySplit: 1 }];
      X.utils.book_append_sheet(libro, ws, nombreHoja(h.nombre, usados));
    });
    var datos = X.write(libro, { type: 'array', bookType: 'xlsx', compression: true });
    return new Blob([datos], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* ════════ WORD ════════ */
  var logoCache;
  function traerLogo(cb) {
    if (logoCache !== undefined) return cb(logoCache);
    // Se reduce a 160 px para que el Word pese poco
    var img = new Image();
    img.onload = function () {
      try {
        var lado = 160, k = Math.min(lado / img.width, lado / img.height, 1);
        var c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) {
          if (!b) { logoCache = null; return cb(null); }
          b.arrayBuffer().then(function (buf) { logoCache = { data: buf, w: c.width, h: c.height }; cb(logoCache); }, function () { logoCache = null; cb(null); });
        }, 'image/png');
      } catch (e) { logoCache = null; cb(null); }
    };
    img.onerror = function () { logoCache = null; cb(null); };
    img.src = 'assets/logo.png';
  }
  function textoCelda(v, moneda) {
    v = celda(v);
    if (v instanceof Date) return z(v.getDate()) + '/' + z(v.getMonth() + 1) + '/' + v.getFullYear();
    if (typeof v === 'number') return moneda ? '$' + Math.round(v).toLocaleString('es-CO') : v.toLocaleString('es-CO');
    return String(v);
  }
  function crearWord(titulo, hojas, logo) {
    var D = window.docx, hijos = [], DORADO = 'B49A62', TINTA = '2B2A26', GRIS = '6B675E';
    var maxCols = hojas.reduce(function (m, h) { return Math.max(m, h.columnas.length); }, 0);
    var horizontal = maxCols > 6;
    var correo = window.correoDelModulo ? window.correoDelModulo() : '';
    var ancho = horizontal ? 14400 : 9360;   // ancho útil en twips (Carta, márgenes de 1,9 cm)

    if (logo) {
      try {
        hijos.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.ImageRun({ type: 'png', data: logo.data, transformation: { width: Math.round(70 * logo.w / Math.max(logo.w, logo.h)), height: Math.round(70 * logo.h / Math.max(logo.w, logo.h)) } })] }));
      } catch (e) {}
    }
    hijos.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: 60 }, children: [new D.TextRun({ text: 'Sistema de Gestión Empresas Fernández', color: DORADO, size: 20, font: 'Calibri' })] }));
    hijos.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: 80 }, children: [new D.TextRun({ text: String(titulo || 'Informe'), bold: true, size: 36, color: TINTA, font: 'Calibri' })] }));
    var d = new Date();
    hijos.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: 360 }, children: [new D.TextRun({ text: 'Generado el ' + d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) + ' a las ' + d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }), color: GRIS, size: 18, font: 'Calibri' })] }));

    var borde = { style: D.BorderStyle.SINGLE, size: 4, color: 'D9D2C3' };
    var bordes = { top: borde, bottom: borde, left: borde, right: borde, insideHorizontal: borde, insideVertical: borde };
    hojas.forEach(function (h, idx) {
      if (hojas.length > 1 || h.nombre) {
        hijos.push(new D.Paragraph({ spacing: { before: idx ? 360 : 0, after: 120 }, children: [new D.TextRun({ text: String(h.nombre || 'Datos'), bold: true, size: 26, color: DORADO, font: 'Calibri' })] }));
      }
      var filas = h.filas || [];
      if (!filas.length) {
        hijos.push(new D.Paragraph({ children: [new D.TextRun({ text: 'Sin registros.', italics: true, color: GRIS, size: 20, font: 'Calibri' })] }));
        return;
      }
      var n = h.columnas.length, anchoCol = Math.floor(ancho / n), letra = n > 9 ? 14 : n > 6 ? 16 : 18;
      var numerica = h.columnas.map(function (c, i) { return filas.every(function (f) { var v = celda(f[i]); return v === '' || typeof v === 'number'; }); });
      var fila = function (valores, encabezado) {
        return new D.TableRow({
          tableHeader: !!encabezado,
          children: valores.map(function (v, i) {
            return new D.TableCell({
              width: { size: anchoCol, type: D.WidthType.DXA },
              shading: encabezado ? { type: D.ShadingType.CLEAR, fill: 'EFE6D2', color: 'auto' } : undefined,
              margins: { top: 40, bottom: 40, left: 80, right: 80 },
              children: [new D.Paragraph({
                alignment: !encabezado && numerica[i] ? D.AlignmentType.RIGHT : D.AlignmentType.LEFT,
                children: [new D.TextRun({ text: encabezado ? String(v) : textoCelda(v, h.moneda && h.moneda.indexOf(i) >= 0), bold: !!encabezado, size: letra, color: TINTA, font: 'Calibri' })]
              })]
            });
          })
        });
      };
      hijos.push(new D.Table({
        width: { size: ancho, type: D.WidthType.DXA },
        columnWidths: h.columnas.map(function () { return anchoCol; }),
        borders: bordes,
        rows: [fila(h.columnas, true)].concat(filas.map(function (f) { return fila(f, false); }))
      }));
      if (idx === 0) hijos.push(new D.Paragraph({ spacing: { before: 80 }, children: [new D.TextRun({ text: plural(filas.length), color: GRIS, size: 16, font: 'Calibri' })] }));
    });

    var doc = new D.Document({
      creator: 'Sistema de Gestión Empresas Fernández',
      title: String(titulo || 'Informe'),
      sections: [{
        properties: { page: {
          size: horizontal ? { orientation: D.PageOrientation.LANDSCAPE, width: 12240, height: 15840 } : { width: 12240, height: 15840 },
          margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 }
        } },
        footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [
          new D.TextRun({ text: 'Sistema de Gestión Empresas Fernández' + (correo ? ' · ' + correo : '') + ' · Página ', color: GRIS, size: 16, font: 'Calibri' }),
          new D.TextRun({ children: [D.PageNumber.CURRENT], color: GRIS, size: 16, font: 'Calibri' })
        ] })] }) },
        children: hijos
      }]
    });
    return D.Packer.toBlob(doc);
  }

  /* ════════ GOOGLE DRIVE ════════ */
  var tokenDrive = null, tokenVence = 0;
  function pedirPermisoDrive(cb) {
    if (tokenDrive && Date.now() < tokenVence) return cb(null, tokenDrive);
    libGoogle(function (err) {
      if (err) return cb('red');
      try {
        var cliente = google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/drive.file',
          callback: function (r) {
            if (!r || r.error || !r.access_token) return cb('permiso');
            tokenDrive = r.access_token; tokenVence = Date.now() + ((r.expires_in || 3600) - 60) * 1000;
            cb(null, tokenDrive);
          },
          error_callback: function () { cb('permiso'); }
        });
        cliente.requestAccessToken();
      } catch (e) { cb('permiso'); }
    });
  }
  function drive(metodo, url, token, cuerpo, tipo) {
    var h = { Authorization: 'Bearer ' + token };
    if (tipo) h['Content-Type'] = tipo;
    return fetch(url, { method: metodo, headers: h, body: cuerpo }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw j; return j; });
    });
  }
  function carpetaDrive(token) {
    var guardada = null;
    try { guardada = localStorage.getItem('nube_drive_carpeta'); } catch (e) {}
    var buscar = function () {
      var q = encodeURIComponent("name = '" + CARPETA_DRIVE.replace(/'/g, "\\'") + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
      return drive('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id)&spaces=drive', token).then(function (j) {
        if (j.files && j.files.length) return j.files[0].id;
        return drive('POST', 'https://www.googleapis.com/drive/v3/files?fields=id', token,
          JSON.stringify({ name: CARPETA_DRIVE, mimeType: 'application/vnd.google-apps.folder' }), 'application/json').then(function (c) { return c.id; });
      }).then(function (id) { try { localStorage.setItem('nube_drive_carpeta', id); } catch (e) {} return id; });
    };
    if (!guardada) return buscar();
    return drive('GET', 'https://www.googleapis.com/drive/v3/files/' + guardada + '?fields=id,trashed', token)
      .then(function (f) { return f.trashed ? buscar() : f.id; }, buscar);
  }
  function subirADrive(blob, nombre, tipoGoogle, cb) {
    pedirPermisoDrive(function (err, token) {
      if (err) return cb(err);
      carpetaDrive(token).then(function (carpeta) {
        var limite = 'sgf' + Date.now();
        var meta = { name: nombre.replace(/\.(xlsx|docx)$/i, ''), parents: [carpeta], mimeType: tipoGoogle };
        var cuerpo = new Blob([
          '--' + limite + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n',
          '--' + limite + '\r\nContent-Type: ' + blob.type + '\r\n\r\n', blob, '\r\n--' + limite + '--'
        ]);
        return drive('POST', 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', token, cuerpo, 'multipart/related; boundary=' + limite);
      }).then(function (f) { cb(null, f.webViewLink); }, function (e) {
        console.error(e);
        if (e && e.error && e.error.code === 401) { tokenDrive = null; }
        cb('subida');
      });
    });
  }

  /* ════════ MENÚ ════════ */
  var ultimoBoton = null;
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button, a, [role="button"]');
    if (b && !b.closest('.dsc-menu')) ultimoBoton = b;
  }, true);

  function estilos() {
    if (document.getElementById('dsc-css')) return;
    var css = document.createElement('style'); css.id = 'dsc-css';
    css.textContent =
      '.dsc-fondo{position:fixed;inset:0;z-index:99990;background:transparent}' +
      '.dsc-menu{position:fixed;z-index:99991;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.16);padding:8px;min-width:250px;font-family:Inter,system-ui,sans-serif;animation:dscIn .14s ease-out}' +
      '@keyframes dscIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}' +
      '.dsc-tit{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#a08a58;padding:6px 10px 4px}' +
      '.dsc-op{display:flex;align-items:center;gap:11px;width:100%;border:0;background:none;padding:10px;border-radius:10px;cursor:pointer;text-align:left;font:inherit;color:#2b2a26}' +
      '.dsc-op:hover,.dsc-op:focus-visible{background:rgba(180,154,98,.12);outline:none}' +
      '.dsc-ic{font-size:19px;width:26px;text-align:center;flex:none}' +
      '.dsc-op b{display:block;font-size:13.5px;font-weight:600}' +
      '.dsc-op small{display:block;font-size:11.5px;color:#8a8578;margin-top:1px}' +
      '.dsc-sep{height:1px;background:rgba(0,0,0,.07);margin:6px 4px}' +
      '@media(max-width:600px){.dsc-menu{left:10px!important;right:10px!important;top:auto!important;bottom:12px!important;min-width:0}.dsc-op{padding:13px 10px}}' +
      'body.tema-oscuro .dsc-menu,html.dark .dsc-menu{background:#232220;border-color:rgba(255,255,255,.08)}' +
      'body.tema-oscuro .dsc-op,html.dark .dsc-op{color:#eee}';
    document.head.appendChild(css);
  }

  function cerrarMenu() { var m = document.querySelector('.dsc-menu'), f = document.querySelector('.dsc-fondo'); m && m.remove(); f && f.remove(); document.removeEventListener('keydown', teclaMenu); }
  function teclaMenu(e) { if (e.key === 'Escape') cerrarMenu(); }

  function abrirMenu(titulo, hojas, alTerminar) {
    cerrarMenu(); estilos();
    var n = contar(hojas);
    if (GOOGLE_CLIENT_ID) libGoogle(function () {});   // dejar lista la conexión con Google

    var fondo = document.createElement('div'); fondo.className = 'dsc-fondo'; fondo.onclick = cerrarMenu;
    var m = document.createElement('div'); m.className = 'dsc-menu'; m.setAttribute('role', 'menu');
    var op = function (ic, t, s, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dsc-op'; b.setAttribute('role', 'menuitem');
      b.innerHTML = '<span class="dsc-ic">' + ic + '</span><span><b>' + t + '</b><small>' + s + '</small></span>';
      b.onclick = function () { cerrarMenu(); fn(); };
      return b;
    };
    var tit = document.createElement('div'); tit.className = 'dsc-tit'; tit.textContent = 'Descargar · ' + plural(n);
    m.appendChild(tit);
    m.appendChild(op('📊', 'Excel', 'Para trabajar con los números', function () { hacer('excel', titulo, hojas, alTerminar); }));
    m.appendChild(op('📄', 'Word', 'Informe listo para imprimir o enviar', function () { hacer('word', titulo, hojas, alTerminar); }));
    var sep = document.createElement('div'); sep.className = 'dsc-sep'; m.appendChild(sep);
    m.appendChild(op('☁️', 'Guardar en Drive como Hoja', 'Se abre en Google Sheets', function () { hacer('drive-hoja', titulo, hojas, alTerminar); }));
    m.appendChild(op('☁️', 'Guardar en Drive como Documento', 'Se abre en Google Docs', function () { hacer('drive-doc', titulo, hojas, alTerminar); }));

    document.body.appendChild(fondo); document.body.appendChild(m);
    // Ubicar el menú debajo del botón que se tocó
    var r = ultimoBoton && document.body.contains(ultimoBoton) ? ultimoBoton.getBoundingClientRect() : null;
    var w = m.offsetWidth, hgt = m.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var x = r ? Math.min(Math.max(8, r.right - w), vw - w - 8) : (vw - w) / 2;
    var y = r ? (r.bottom + 6 + hgt < vh ? r.bottom + 6 : Math.max(8, r.top - hgt - 6)) : (vh - hgt) / 2;
    m.style.left = x + 'px'; m.style.top = y + 'px';
    document.addEventListener('keydown', teclaMenu);
    var primero = m.querySelector('.dsc-op'); primero && primero.focus();
  }

  function hacer(tipo, titulo, hojas, alTerminar) {
    var n = contar(hojas);
    var fin = function (err) { alTerminar && alTerminar(err || null, n); };
    if ((tipo === 'drive-hoja' || tipo === 'drive-doc') && !GOOGLE_CLIENT_ID) {
      aviso('Guardar en Drive todavía no está activado. Mientras tanto, descargue el archivo y súbalo a su Drive.');
      return fin('sin-drive');
    }
    var esWord = tipo === 'word' || tipo === 'drive-doc';
    var preparar = function (cb) {
      if (esWord) {
        libDocx(function (err) {
          if (err) return cb(err);
          traerLogo(function (logo) {
            crearWord(titulo, hojas, logo).then(function (b) { cb(null, b); }, function (e) { console.error(e); cb('crear'); });
          });
        });
      } else {
        libXlsx(function (err) {
          if (err) return cb(err);
          try { cb(null, crearExcel(hojas)); } catch (e) { console.error(e); cb('crear'); }
        });
      }
    };
    if (tipo.indexOf('drive') === 0) aviso('Preparando el archivo para Drive…');
    preparar(function (err, blob) {
      var formato = esWord ? 'Word' : 'Excel';
      if (err) {
        aviso(err === 'red' ? 'No se pudo preparar el ' + formato + '. Revise la conexión a internet e intente de nuevo.' : 'No se pudo crear el ' + formato + '. Intente de nuevo.');
        return fin(err);
      }
      var nombre = nombreArchivo(titulo, esWord ? '.docx' : '.xlsx');
      if (tipo === 'excel' || tipo === 'word') {
        bajar(blob, nombre); sonido();
        aviso(formato + ' descargado (' + plural(n) + ')');
        return fin();
      }
      subirADrive(blob, nombre, esWord ? 'application/vnd.google-apps.document' : 'application/vnd.google-apps.spreadsheet', function (e2, enlace) {
        if (e2) {
          aviso(e2 === 'permiso' ? 'No se dio permiso para usar Google Drive. Intente de nuevo y acepte el permiso.' :
                e2 === 'red' ? 'No hay conexión con Google. Revise internet e intente de nuevo.' :
                'No se pudo guardar en Drive. Intente de nuevo.');
          return fin(e2);
        }
        sonido();
        aviso('Guardado en su Drive, carpeta "' + CARPETA_DRIVE + '".', enlace);
        fin();
      });
    });
  }

  window.Descargas = {
    /* Abre el menú (Excel, Word o Drive) para lo que el módulo entrega.
       hojas: [{ nombre, columnas: [...], filas: [[...]], moneda: [índices de columnas en pesos] }] */
    excel: function (titulo, hojas, alTerminar) {
      hojas = (hojas || []).filter(function (h) { return h && h.columnas && h.columnas.length; });
      if (!hojas.length) { aviso('No hay información para descargar'); return; }
      abrirMenu(titulo, hojas, alTerminar);
    },
    /* Directo, sin menú: tipo = 'excel' | 'word' | 'drive-hoja' | 'drive-doc' */
    como: function (tipo, titulo, hojas, alTerminar) {
      hojas = (hojas || []).filter(function (h) { return h && h.columnas && h.columnas.length; });
      if (!hojas.length) { aviso('No hay información para descargar'); return; }
      hacer(tipo, titulo, hojas, alTerminar);
    },
    driveActivo: function () { return !!GOOGLE_CLIENT_ID; },
    /* Convierte una lista de objetos en filas, con columnas [['Título', 'campo' o función], ...] */
    filas: function (lista, columnas) {
      return (lista || []).map(function (o) {
        return columnas.map(function (c) { var f = c[1]; return typeof f === 'function' ? f(o) : o[f]; });
      });
    }
  };
})();
