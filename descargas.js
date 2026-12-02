/* ════════ DESCARGAS A EXCEL ════════
   Pieza común para que cada módulo descargue su información en un
   archivo de Excel (.xlsx) de verdad, con una o varias hojas.

   Uso:
     Descargas.excel('Facturas IPS', [
       { nombre: 'Facturas', columnas: ['N°', 'Proveedor', 'Valor'], filas: [[1, 'X', 25000], ...] },
       { nombre: 'Resumen',  columnas: [...], filas: [...] }
     ]);

   - Los números se guardan como números (se pueden sumar en Excel).
   - Las fechas 'AAAA-MM-DD' se guardan como fechas de Excel.
   - La primera fila (títulos) queda en negrita y fija al bajar.
   - El nombre del archivo lleva la fecha del día. */
(function () {
  if (window.Descargas) return;
  var LIB = 'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';
  var cargando = null;

  function cargarLib(cb) {
    if (window.XLSX) return cb(null);
    if (!cargando) {
      cargando = [];
      var s = document.createElement('script');
      s.src = LIB;
      s.onload = function () { var l = cargando; cargando = null; l.forEach(function (f) { f(null); }); };
      s.onerror = function () { var l = cargando; cargando = null; l.forEach(function (f) { f('red'); }); };
      document.head.appendChild(s);
    }
    cargando.push(cb);
  }

  function aviso(msg) {
    if (typeof window.showToast === 'function') return window.showToast(msg);
    if (typeof window.avisoFlotante === 'function') return window.avisoFlotante(msg);
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#2b2a26;color:#fff;padding:11px 18px;border-radius:10px;font:500 13px Inter,sans-serif;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.18);max-width:90vw;text-align:center';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }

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

  function nombreHoja(n, usados) {
    var base = String(n || 'Hoja').replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31) || 'Hoja', x = base, i = 2;
    while (usados[x.toLowerCase()]) { x = base.slice(0, 28) + ' ' + i++; }
    usados[x.toLowerCase()] = 1;
    return x;
  }

  function crear(titulo, hojas) {
    var X = window.XLSX, libro = X.utils.book_new(), usados = {}, total = 0;
    hojas.forEach(function (h) {
      var filas = (h.filas || []).map(function (f) { return f.map(celda); });
      total += filas.length;
      var datos = [h.columnas].concat(filas.length ? filas : [['(Sin registros)']]);
      var ws = X.utils.aoa_to_sheet(datos, { cellDates: true, dateNF: 'dd/mm/yyyy' });
      // Anchos de columna según el contenido
      ws['!cols'] = h.columnas.map(function (c, i) {
        var ancho = String(c).length;
        filas.slice(0, 300).forEach(function (f) { var v = f[i]; var l = v instanceof Date ? 10 : String(v == null ? '' : v).length; if (l > ancho) ancho = l; });
        return { wch: Math.min(Math.max(ancho + 2, 8), 60) };
      });
      // Títulos en negrita con fondo dorado claro
      h.columnas.forEach(function (c, i) {
        var ref = X.utils.encode_cell({ r: 0, c: i });
        if (ws[ref]) ws[ref].s = { font: { bold: true, color: { rgb: '2B2A26' } }, fill: { fgColor: { rgb: 'EFE6D2' } }, alignment: { vertical: 'center' } };
      });
      // Formato de números y fechas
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
    var d = new Date(), z = function (n) { return String(n).padStart(2, '0'); };
    var archivo = String(titulo || 'Descarga').replace(/[\\\/:*?"<>|]/g, ' ').trim() + ' ' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '.xlsx';
    X.writeFile(libro, archivo, { compression: true });
    return total;
  }

  window.Descargas = {
    /* hojas: [{ nombre, columnas: [...], filas: [[...]], moneda: [índices de columnas en pesos] }] */
    excel: function (titulo, hojas, alTerminar) {
      hojas = (hojas || []).filter(function (h) { return h && h.columnas && h.columnas.length; });
      if (!hojas.length) { aviso('No hay información para descargar'); return; }
      cargarLib(function (err) {
        if (err) { aviso('No se pudo preparar el Excel. Revise la conexión a internet e intente de nuevo.'); return; }
        try {
          var n = crear(titulo, hojas);
          aviso('Excel descargado (' + n + ' registro' + (n === 1 ? '' : 's') + ')');
          if (window.Animo && Animo.clic) Animo.clic();
          alTerminar && alTerminar(null, n);
        } catch (e) {
          console.error(e);
          aviso('No se pudo crear el Excel. Intente de nuevo.');
          alTerminar && alTerminar(e);
        }
      });
    },
    /* Convierte una lista de objetos en filas, con columnas [['Título', 'campo' o función], ...] */
    filas: function (lista, columnas) {
      return (lista || []).map(function (o) {
        return columnas.map(function (c) { var f = c[1]; return typeof f === 'function' ? f(o) : o[f]; });
      });
    }
  };
})();
