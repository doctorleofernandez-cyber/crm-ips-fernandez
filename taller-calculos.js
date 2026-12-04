/* ════════ RECOPILACIÓN DE DATOS PARA METAS — CÁLCULOS ════════
   Reproduce, fórmula por fórmula, el libro de Excel "TALLER METAS 2027"
   (plantilla del Taller OdontoAsesores). La fuente de verdad es el volcado
   FORMULAS_CELDA_POR_CELDA.md que entregó el Dr.

   AÑO MODIFICABLE: el libro original es para 2027, pero aquí el año se
   escoge. Con año meta Y: año base = Y−1 (ventas mensuales), históricos
   Y−4, Y−3, Y−2 y crecimientos Y−3, Y−2, Y−1. Por compatibilidad con los
   datos ya guardados, los nombres internos de los campos conservan los años
   del libro (ventas2026 = ventas del año base; ventas_2023/2024/2025 =
   totales de Y−4/Y−3/Y−2; meta2027 = meta del año Y, etc.).

   Este archivo NO toca la pantalla: recibe el "estado" (lo que el usuario
   escribió) y devuelve todos los resultados. Así se puede probar solo, en
   Node (pruebas/taller-calculos.test.mjs).

   Reglas del libro:
   - Un campo vacío NO es cero: el vacío se guarda como null y, si falta un
     dato, el resultado sale null (en pantalla: vacío, sin 0 y sin error).
   - Donde Excel daría un error (#¡DIV/0!, #¡VALOR!), aquí se devuelve null.
   - Donde el libro trata una celda vacía como 0 (sumas, multiplicaciones
     directas), aquí se hace igual, para que los números coincidan.
   - Un mes = 4 semanas.

   Uso:  var r = TallerCalc.calcular(estado);
   En el navegador queda como window.TallerCalc; en Node, module.exports. */
(function (raiz) {
  'use strict';

  /* ── Textos fijos del libro (listas desplegables) ── */
  var MODO_SI = 'Sí (tengo histórico)';
  var MODO_NO = 'No (estoy empezando)';
  var MODOS = [MODO_SI, MODO_NO];
  var PERIODO_TRIM = 'Último trimestre (sep–nov 2026)';
  var PERIODO_ANIO = 'Año (ene–nov 2026)';
  var PERIODOS = [PERIODO_TRIM, PERIODO_ANIO];
  var ANIO_LIBRO = 2027;
  var ANIO_PRIMERO = 2027;   // primer año del sistema (las metas arrancan aquí)
  /* Año que se abre por defecto en Metas y en la Recopilación: el año en curso,
     y en noviembre–diciembre el siguiente (es cuando se planea la meta del año
     que viene). Nunca antes del primer año del sistema. */
  function anioEnCurso(fecha) {
    var f = fecha || new Date();
    return Math.max(f.getFullYear() + (f.getMonth() >= 10 ? 1 : 0), ANIO_PRIMERO);
  }
  /* Último año que se ofrece en los selectores: 15 años después del año en curso. */
  function anioMaximo(fecha) {
    var f = fecha || new Date();
    return Math.max(f.getFullYear() + 15, anioEnCurso(f) + 1);
  }
  /* Opciones de "Periodo" para el año meta (se refieren al año base Y−1) */
  function periodos(anio) {
    var b = (anio || ANIO_LIBRO) - 1;
    return ['Último trimestre (sep–nov ' + b + ')', 'Año (ene–nov ' + b + ')'];
  }
  function periodoEsAnio(p) { return /^Año\b/.test(String(p || '')); }
  var INDICADORES = ['Ninguno', '1. Cumplimiento del mes', '2. Cumplimiento acumulado', '3. Tratamientos', '4. Ticket promedio', '5. Ocupación'];
  var N_TRAT = 10;

  /* Tabla de referencia (Mis datos, filas 73 a 83): materiales y laboratorio
     como % del precio. Se usa el valor "Medio". */
  var CATEGORIAS = [
    { nombre: 'Consulta, prevención y control', bajo: 0.03, medio: 0.05, alto: 0.12, nota: 'Valoración, profilaxis, detartraje, flúor, sellantes.' },
    { nombre: 'Resinas y operatoria', bajo: 0.08, medio: 0.16, alto: 0.22, nota: 'Resinas de 1 a 3 superficies, reconstrucciones.' },
    { nombre: 'Endodoncia', bajo: 0.12, medio: 0.15, alto: 0.18, nota: 'Endodoncias y re tratamientos.' },
    { nombre: 'Cirugía oral y periodoncia', bajo: 0.03, medio: 0.08, alto: 0.15, nota: 'Exodoncias, cordales, raspajes. Pocos datos.' },
    { nombre: 'Estética sin laboratorio', bajo: 0.06, medio: 0.12, alto: 0.2, nota: 'Blanqueamientos, carillas y bordes en resina.' },
    { nombre: 'Con laboratorio (coronas, incrustaciones, prótesis)', bajo: 0.2, medio: 0.3, alto: 0.37, nota: 'Diseños de 20 carillas en porcelana: 50–60%.' },
    { nombre: 'Implantes y rehabilitación sobre implantes', bajo: 0.28, medio: 0.35, alto: 0.45, nota: 'Full arch en zirconio: hasta 55–68%.' },
    { nombre: 'Alineadores', bajo: 0.4, medio: 0.47, alto: 0.6, nota: 'Marcas premium: 60–64%.' },
    { nombre: 'Ortodoncia con brackets (tratamiento completo)', bajo: 0.15, medio: 0.2, alto: 0.3, nota: 'Montaje más controles.' },
    { nombre: 'Ortopedia y aparatos', bajo: 0.13, medio: 0.2, alto: 0.35, nota: 'Casi todo es laboratorio.' },
    { nombre: 'Armonización facial', bajo: 0.4, medio: 0.55, alto: 0.67, nota: 'Toxina, rellenos, bioestimuladores.' }
  ];

  /* Costos fijos (C29 a C37) y variables (C46 a C50), en el orden del libro */
  var COSTOS_FIJOS = [
    ['arriendo', 'Arriendo'],
    ['nomina', 'Nómina con prestaciones y seguridad social'],
    ['servicios', 'Servicios públicos e internet'],
    ['software', 'Software'],
    ['contador', 'Contador'],
    ['administracion', 'Administración del inmueble'],
    ['creditos', 'Cuotas de créditos (equipos, remodelación)'],
    ['salario', 'Tu salario fijo como odontólogo (si te lo pagas)'],
    ['otros', 'Otros']
  ];
  var COSTOS_VARIABLES = [
    ['materiales', 'Materiales odontológicos'],
    ['laboratorio', 'Laboratorio'],
    ['odontologos', 'Pagos a odontólogos por % (incluido tú)'],
    ['datafono', 'Comisión del datáfono'],
    ['otros', 'Otros costos variables']
  ];

  /* Textos de diagnóstico y lectura (exactos del libro) */
  var TXT = {
    noAplica: 'No aplica',
    noSeLogra: 'No se logra: costos variables muy altos',
    lecturaNoCrece1: 'Tu consultorio no ha crecido: crecer ',
    lecturaNoCrece2: ' exige cambios concretos',
    lecturaDoble: 'Estás pidiendo más del doble de tu crecimiento habitual: define qué vas a hacer distinto',
    lecturaEncima: 'Estás por encima de tu crecimiento habitual: exigente, pero alcanzable si haces algo distinto',
    lecturaLinea: 'Tu meta está en línea con tu crecimiento habitual',
    diagCompleta: 'Completa tus datos',
    diagUtilidad: 'Escribe la utilidad que esperas',
    diagOk: 'Tu meta deja la utilidad que esperas',
    diagSube1: 'No alcanza: sube el crecimiento al menos a ',
    diagSube2: ' o revisa precios y costos',
    diagRevisa: 'No alcanza: revisa precios y costos',
    agendaCompleta: 'Completa horas abiertas y las horas de silla de tus tratamientos',
    agendaTope: 'Define tu tope',
    agendaOk: 'Tu agenda alcanza para la meta',
    agendaNo: 'No alcanza: crece (más horas, unidades u odontólogos), sube precios o revisa tus costos',
    subieron: 'Subieron frente al plan',
    enLinea: 'En línea con el plan',
    noSeLograSinBajar: 'No se logra sin bajar costos o subir precios'
  };

  /* ── Utilidades ── */
  function esNum(v) { return typeof v === 'number' && isFinite(v); }
  function vacio(v) { return v === null || v === undefined || v === ''; }
  function num0(v) { return esNum(v) ? v : 0; }                 // celda vacía en una operación de Excel = 0
  function suma(a) { var s = 0; for (var i = 0; i < a.length; i++) if (esNum(a[i])) s += a[i]; return s; }
  function cuenta(a) { var c = 0; for (var i = 0; i < a.length; i++) if (esNum(a[i])) c++; return c; }
  function promedio(a) { var c = cuenta(a); return c ? suma(a) / c : null; }
  function lista(n, v) { var a = []; for (var i = 0; i < n; i++) a.push(typeof v === 'function' ? v(i) : v); return a; }
  /* Excel trabaja con 15 cifras significativas: se limpia el "ruido" binario
     (p. ej. 3,0000000000000004 → 3) antes de redondear, como hace Excel. */
  function limpiar(x) { return Number(x.toPrecision(15)); }
  /* REDONDEAR.MAS (ROUNDUP) a entero: hacia arriba, alejándose de cero */
  function redondearMas(x) { var y = limpiar(x); return y >= 0 ? Math.ceil(y) : -Math.ceil(-y); }
  /* Redondeo de Excel (mitad hacia afuera) con 'dec' decimales */
  function redondear(x, dec) {
    var f = Math.pow(10, dec || 0), y = limpiar(Math.abs(x) * f);
    var r = Math.floor(y + 0.5) / f;
    return x < 0 ? -r : r;
  }

  /* ── Estado inicial (valores iniciales del libro) ── */
  function estadoInicial(anio) {
    anio = anio || ANIO_LIBRO;
    var cf = {}, cv = {};
    COSTOS_FIJOS.forEach(function (c) { cf[c[0]] = null; });
    COSTOS_VARIABLES.forEach(function (c) { cv[c[0]] = null; });
    return {
      version: 1,
      anio: anio,
      inicio: { modo: MODO_SI, unidades: 1, odontologos: 1 },
      datos: {
        horas_mes: null,              // A. horas abiertas al mes, por unidad
        dias_semana: null,            // A. días que abres por semana
        ventas2026: lista(12, null),  // B. enero..diciembre (diciembre opcional)
        ventas_2023: null, ventas_2024: null, ventas_2025: null,
        costos_fijos: cf,             // C. conceptos fijos
        otros_fijos: lista(4, function () { return { nombre: '', valor: null }; }),
        periodo: periodos(anio)[0],   // D. (último trimestre, como la plantilla)
        costos_variables: cv,
        pct_datafono: 0.02,
        tratamientos: lista(N_TRAT, function () { return { nombre: '', precio: null, cantidad: null, horas: null, categoria: '' }; })
      },
      meta: { crecimiento: null, utilidad: 0.2 },
      tratamientos: { tu_cantidad: lista(N_TRAT, null), tope: 0.85 },
      vendidos: lista(N_TRAT, function () { return lista(12, null); }),
      tablero: { verde: 1, amarillo: 0.9, ventas: lista(12, null), horas: lista(12, null) },
      revision: {
        meses: lista(12, function () { return { fecha: '', indicador: '', causa: '', accion: '', responsable: '', limite: '' }; }),
        costos_variables: lista(4, null)
      }
    };
  }

  /* Completa un estado guardado con la forma actual (por si faltan campos o
     viene de una versión anterior). El tipo de cada campo lo da el estado
     inicial: textos son textos; números aceptan número o null (vacío). */
  function fusionar(base, dato) {
    if (Array.isArray(base)) {
      var arr = Array.isArray(dato) ? dato : [];
      return base.map(function (b, i) { return fusionar(b, arr[i]); });
    }
    if (base !== null && typeof base === 'object') {
      var o = {}, d = (dato && typeof dato === 'object' && !Array.isArray(dato)) ? dato : {};
      Object.keys(base).forEach(function (k) { o[k] = fusionar(base[k], d[k]); });
      return o;
    }
    if (typeof base === 'string') return typeof dato === 'string' ? dato : base;
    // Campo numérico (base null o número)
    if (dato === null) return null;
    if (esNum(dato)) return dato;
    return base;
  }
  function normalizar(estado, anio) {
    var dato = estado || {};
    anio = anio || (esNum(dato.anio) ? dato.anio : ANIO_LIBRO);
    var e = fusionar(estadoInicial(anio), dato);
    e.version = 1; e.anio = anio;
    // El periodo guardado se ajusta al año (mismo tipo: año o último trimestre)
    var ps = periodos(anio);
    if (periodoEsAnio(e.datos.periodo)) e.datos.periodo = ps[1];
    else if (/^Último trimestre/.test(e.datos.periodo)) e.datos.periodo = ps[0];
    return e;
  }

  /* "Traer datos del año anterior": copia la configuración del consultorio
     (unidades, bloques A, C, D y E de Mis datos) del año Y−1 y llena las
     ventas mensuales del año base con las ventas del Tablero de Y−1. Los
     totales de años anteriores se corren un año (el de Y−2 sale de las
     ventas del año base de Y−1). Lo demás arranca con los valores iniciales. */
  function traerDelAnterior(previo, anio) {
    var p = normalizar(previo, anio - 1), e = estadoInicial(anio), rp = calcular(p, anio - 1);
    e.inicio.modo = p.inicio.modo; e.inicio.unidades = p.inicio.unidades; e.inicio.odontologos = p.inicio.odontologos;
    ['horas_mes', 'dias_semana', 'costos_fijos', 'otros_fijos', 'costos_variables', 'pct_datafono', 'tratamientos'].forEach(function (k) {
      e.datos[k] = JSON.parse(JSON.stringify(p.datos[k]));
    });
    e.datos.periodo = periodoEsAnio(p.datos.periodo) ? periodos(anio)[1] : periodos(anio)[0];
    p.tablero.ventas.forEach(function (v, m) { e.datos.ventas2026[m] = esNum(v) ? v : null; });
    e.datos.ventas_2023 = p.datos.ventas_2024;
    e.datos.ventas_2024 = p.datos.ventas_2025;
    e.datos.ventas_2025 = esNum(rp.datos.ventasAnio) ? rp.datos.ventasAnio : null;
    return e;
  }

  /* ════════ CÁLCULO COMPLETO ════════ */
  function calcular(entrada, anio) {
    var e = normalizar(entrada, anio);
    var d = e.datos, noModo = e.inicio.modo === MODO_NO;
    var v = d.ventas2026;

    /* ── 1. Mis datos ── */
    var prom = cuenta(v) === 0 ? null : promedio(v);                                   // C20
    var ventasAnio = prom === null ? null : (vacio(v[11]) ? prom * 12 : suma(v));      // C21
    var totalCF = suma(COSTOS_FIJOS.map(function (c) { return d.costos_fijos[c[0]]; })) +
                  suma(d.otros_fijos.map(function (o) { return o.valor; }));          // C42
    var totalCV = suma(COSTOS_VARIABLES.map(function (c) { return d.costos_variables[c[0]]; })); // C51
    var ventasPeriodo = periodoEsAnio(d.periodo) ? suma(v.slice(0, 11)) : suma(v.slice(8, 11)); // C52
    var pctCVCalc = ventasPeriodo !== 0 ? totalCV / ventasPeriodo : null;              // C53
    var pctCategoria = d.tratamientos.map(function (t) {                               // G59:G68
      if (!noModo || vacio(t.categoria)) return null;
      for (var i = 0; i < CATEGORIAS.length; i++) if (CATEGORIAS[i].nombre === t.categoria) return CATEGORIAS[i].medio;
      return null;
    });
    var pctCVUsado;                                                                    // C55
    if (noModo) {
      var numer = 0, denom = 0;
      d.tratamientos.forEach(function (t, i) {
        var pc = num0(t.precio) * num0(t.cantidad);
        numer += pc * num0(pctCategoria[i]);
        if (pctCategoria[i] !== null) denom += pc;
      });
      pctCVUsado = denom !== 0 ? numer / denom + num0(d.pct_datafono) : null;
    } else pctCVUsado = pctCVCalc;

    /* ── 2. Meta ── */
    var crec = e.meta.crecimiento, util = e.meta.utilidad;
    var mVentas = noModo ? TXT.noAplica : ventasAnio;                                  // C5
    var costosFijos = totalCF;                                                         // C16
    var pctCV = pctCVUsado;                                                            // C17
    var margen = pctCV === null ? null : 1 - pctCV;                                    // C19
    var ventasMin;                                                                     // C18
    if (margen === null || vacio(util) || costosFijos <= 0) ventasMin = null;
    else if (margen <= util) ventasMin = TXT.noSeLogra;
    else ventasMin = costosFijos / (margen - util);
    var metaMensual;                                                                   // C7
    if (noModo) metaMensual = esNum(ventasMin) ? ventasMin : null;
    else metaMensual = (mVentas === null || vacio(crec)) ? null : mVentas * (1 + crec) / 12;
    var metaAnual = metaMensual === null ? null : metaMensual * 12;                    // C8
    var metaSemana = metaMensual === null ? null : metaMensual / 4;                    // C9
    var metaDia = (metaSemana !== null && num0(d.dias_semana) !== 0) ? metaSemana / d.dias_semana : null; // C10
    var c1 = (esNum(d.ventas_2023) && esNum(d.ventas_2024) && d.ventas_2023 > 0) ? d.ventas_2024 / d.ventas_2023 - 1 : null; // C12
    var c2 = (esNum(d.ventas_2024) && esNum(d.ventas_2025) && d.ventas_2024 > 0) ? d.ventas_2025 / d.ventas_2024 - 1 : null; // D12
    var c3 = (esNum(d.ventas_2025) && esNum(mVentas) && d.ventas_2025 > 0) ? mVentas / d.ventas_2025 - 1 : null;           // E12
    var crecHist = promedio([c1, c2, c3]);                                             // C11
    var lectura = null;                                                                // C13
    if (crecHist !== null && !vacio(crec)) {
      if (crecHist <= 0) lectura = TXT.lecturaNoCrece1 + textoPct0(crec) + TXT.lecturaNoCrece2;
      else if (crec > 2 * crecHist) lectura = TXT.lecturaDoble;
      else if (crec > crecHist + 0.005) lectura = TXT.lecturaEncima;
      else lectura = TXT.lecturaLinea;
    }
    var utilMensual = (metaMensual === null || margen === null) ? null : metaMensual * margen - costosFijos; // C21
    var pctUtil = (utilMensual !== null && metaMensual !== 0) ? utilMensual / metaMensual : null;          // C22
    var crecMin;                                                                       // C23
    if (noModo) crecMin = TXT.noAplica;
    else crecMin = (esNum(ventasMin) && esNum(mVentas) && mVentas !== 0) ? Math.max(0, ventasMin * 12 / mVentas - 1) : null;
    var diagMeta;                                                                      // C24
    if (!esNum(pctUtil)) diagMeta = TXT.diagCompleta;
    else if (vacio(util)) diagMeta = TXT.diagUtilidad;
    else if (pctUtil >= util - 0.00001) diagMeta = TXT.diagOk;
    else if (esNum(crecMin)) diagMeta = TXT.diagSube1 + textoPct0(crecMin) + TXT.diagSube2;
    else diagMeta = TXT.diagRevisa;
    var utilAnual = utilMensual === null ? null : utilMensual * 12;                    // C25
    var semUtil = (esNum(pctUtil) && esNum(util)) ? (pctUtil >= util - 0.00001 ? 'verde' : 'rojo') : null;

    /* ── 3. Tratamientos ── */
    var filasT = d.tratamientos.map(function (t, i) {
      var nombre = String(t.nombre || '').trim();
      var precio = vacio(t.precio) ? null : t.precio, cant = vacio(t.cantidad) ? null : t.cantidad, horas = vacio(t.horas) ? null : t.horas;
      return { nombre: nombre, precio: precio, cantidad: cant, horas: horas,
               ventasHoy: (precio === null || cant === null) ? null : precio * cant, // F
               tuCantidad: vacio(e.tratamientos.tu_cantidad[i]) ? null : e.tratamientos.tu_cantidad[i] };
    });
    var totVentasHoy = suma(filasT.map(function (f) { return f.ventasHoy; }));          // F18
    var vendesHoy = noModo ? totVentasHoy : prom;                                      // C4
    var factor = (metaMensual !== null && esNum(vendesHoy) && vendesHoy !== 0) ? metaMensual / vendesHoy : null; // C5
    filasT.forEach(function (f) {
      f.metaMes = (f.cantidad === null || factor === null) ? null : redondearMas(f.cantidad * factor);   // G
      f.metaSemana = f.metaMes === null ? null : f.metaMes / 4;                                         // H
      f.cantidadFinal = f.nombre === '' ? null : (f.tuCantidad === null ? f.metaMes : f.tuCantidad);   // J
      f.ventasFinal = (f.precio === null || f.cantidadFinal === null) ? null : f.precio * f.cantidadFinal; // K
      f.horasMes = (f.horas === null || f.cantidadFinal === null) ? null : f.horas * f.cantidadFinal;   // L
      f.pctCategoria = null;
    });
    filasT.forEach(function (f, i) { f.pctCategoria = pctCategoria[i]; });
    var totMetaMes = suma(filasT.map(function (f) { return f.metaMes; }));             // G18
    var totCantFinal = suma(filasT.map(function (f) { return f.cantidadFinal; }));     // J18
    var totVentasFinal = suma(filasT.map(function (f) { return f.ventasFinal; }));     // K18
    var totHorasMes = suma(filasT.map(function (f) { return f.horasMes; }));           // L18
    var cumplimiento = (metaMensual === null || totVentasFinal === 0 || metaMensual === 0) ? null : totVentasFinal / metaMensual; // C23
    var horasAbiertas = num0(d.horas_mes) * num0(e.inicio.unidades);                   // C27
    var usoAgenda = horasAbiertas !== 0 ? totHorasMes / horasAbiertas : null;          // C29
    var tope = e.tratamientos.tope;                                                    // C30
    var diagAgenda;                                                                    // C31
    if (!esNum(usoAgenda)) diagAgenda = TXT.agendaCompleta;
    else if (vacio(tope)) diagAgenda = TXT.agendaTope;
    else if (usoAgenda <= tope) diagAgenda = TXT.agendaOk;
    else diagAgenda = TXT.agendaNo;
    var semCumpl = esNum(cumplimiento) ? (cumplimiento >= 1 ? 'verde' : 'rojo') : null;
    var semUso = esNum(usoAgenda) ? (usoAgenda <= num0(tope) ? 'verde' : 'rojo') : null;

    /* ── 4. Tratamientos vendidos ── */
    var filasV = filasT.map(function (f, i) {
      var cant = e.vendidos[i].map(function (q) { return vacio(q) ? null : q; });
      var meta = f.cantidadFinal;
      return {
        nombre: f.nombre, metaAlMes: meta, cantidades: cant, totalAnio: suma(cant),
        semaforos: cant.map(function (q) { return semaforoCantidad(q, meta); })
      };
    });
    var totalMes = lista(12, function (m) { return suma(filasV.map(function (f) { return f.cantidades[m]; })); });
    var hayMes = lista(12, function (m) { return filasV.some(function (f) { return esNum(f.cantidades[m]); }); });
    var metaTotalTrat = suma(filasV.map(function (f) { return f.metaAlMes; }));        // B15
    var totalAnioTrat = suma(totalMes);                                                // O15
    /* Fila "Total": el semáforo se pinta solo en los meses con algún dato
       (un mes sin registrar no se pinta de rojo; ver informe). */
    var semTotalMes = lista(12, function (m) { return hayMes[m] ? semaforoCantidad(totalMes[m], metaTotalTrat) : null; });

    /* ── 5. Tablero ── */
    var verde = e.tablero.verde, amarillo = e.tablero.amarillo;
    function semTablero(x) { return esNum(x) ? (x >= num0(verde) ? 'verde' : (x >= num0(amarillo) ? 'amarillo' : 'rojo')) : null; }
    /* Ocupación (N7:N18): verde hasta el tope de uso (Tratamientos C30), rojo si lo pasa; sin color si falta alguno */
    function semOcupacion(x) { return (esNum(x) && esNum(tope)) ? (x > tope ? 'rojo' : 'verde') : null; }
    var ventasMes = e.tablero.ventas.map(function (x) { return vacio(x) ? null : x; });
    var horasPac = e.tablero.horas.map(function (x) { return vacio(x) ? null : x; });
    var filasTab = lista(12, function (m) {
      var C = ventasMes[m], B = metaMensual, M = horasPac[m];
      var D = (C === null || B === null || B === 0) ? null : C / B;
      var E = C === null ? null : suma(ventasMes.slice(0, m + 1));
      var F = (C === null || B === null) ? null : B * (m + 1);
      var G = (E === null || F === null || F === 0) ? null : E / F;
      var H = totalMes[m] === 0 ? null : totalMes[m];
      var I = metaTotalTrat;
      var J = (H === null || I === 0) ? null : H / I;
      var K = (C === null || H === null) ? null : C / H;
      var L = horasAbiertas;
      var N = (M === null || L === 0) ? null : M / L;
      return { mes: m + 1, metaMes: B, ventas: C, cumplMes: D, ventasAcum: E, metaAcum: F, cumplAcum: G,
               tratVendidos: H, metaTrat: I, cumplTrat: J, ticket: K, horasAbiertas: L, horasPaciente: M, ocupacion: N,
               semCumplMes: semTablero(D), semCumplAcum: semTablero(G), semCumplTrat: semTablero(J), semOcupacion: semOcupacion(N) };
    });
    var grafica = {
      ventasAcumuladas: filasTab.map(function (f) { return f.ventasAcum; }),
      metaAcumulada: lista(12, function (m) { return metaMensual === null ? null : metaMensual * (m + 1); })
    };
    var ultimoAcum = null;
    filasTab.forEach(function (f) { if (f.cumplAcum !== null) ultimoAcum = f; });

    /* ── 6. 2026 vs 2027 ── */
    var filasC = lista(12, function (m) {
      var B = m < 11 ? (vacio(v[m]) ? null : v[m]) : (!vacio(v[11]) ? v[11] : (noModo ? null : prom));
      var C = metaMensual, E = ventasMes[m];
      return { mes: m + 1, ventas2026: B, meta2027: C,
               metaVs2026: (esNum(B) && esNum(C) && B > 0) ? C / B - 1 : null,
               real2027: E,
               realVs2026: (esNum(E) && esNum(B) && B > 0) ? E / B - 1 : null,
               realVsMeta: (esNum(E) && esNum(C) && C > 0) ? E / C : null };
    });
    var tB = suma(filasC.map(function (f) { return f.ventas2026; }));
    var tC = suma(filasC.map(function (f) { return f.meta2027; }));
    var realesE = filasC.map(function (f) { return f.real2027; });
    var nReales = cuenta(realesE);
    var tE = nReales === 0 ? null : suma(realesE);
    var base2026 = 0; filasC.forEach(function (f) { if (f.real2027 !== null) base2026 += num0(f.ventas2026); });
    var totalesC = {
      ventas2026: tB, meta2027: tC,
      metaVs2026: tB > 0 ? tC / tB - 1 : null,
      real2027: tE,
      realVs2026: (tE === null || base2026 === 0) ? null : tE / base2026 - 1,
      realVsMeta: (tE === null || !esNum(metaMensual) || nReales * metaMensual === 0) ? null : tE / (nReales * metaMensual)
    };
    function semReal2026(x) { return esNum(x) ? (x >= 0 ? 'verde' : 'rojo') : null; }
    function semRealMeta(x) { return esNum(x) ? (x >= 1 ? 'verde' : (x >= 0.9 ? 'amarillo' : 'rojo')) : null; }
    filasC.forEach(function (f) { f.semRealVs2026 = semReal2026(f.realVs2026); f.semRealVsMeta = semRealMeta(f.realVsMeta); });
    totalesC.semRealVs2026 = semReal2026(totalesC.realVs2026);
    totalesC.semRealVsMeta = semRealMeta(totalesC.realVsMeta);

    /* ── 7. Revisión trimestral de costos variables ── */
    var trimestres = lista(4, function (q) {
      var meses = ventasMes.slice(q * 3, q * 3 + 3);
      var B = cuenta(meses) === 0 ? null : suma(meses);
      var C = vacio(e.revision.costos_variables[q]) ? null : e.revision.costos_variables[q];
      var D = (B === null || C === null || B === 0) ? null : C / B;
      var E = pctCVUsado;
      var F = (D === null || E === null) ? null : (D > E + 0.005 ? TXT.subieron : TXT.enLinea);
      var G = (D === null || !esNum(metaMensual) || metaMensual === 0) ? null : (metaMensual * (1 - D) - costosFijos) / metaMensual;
      var H = D === null ? null : ((1 - D) <= num0(util) ? TXT.noSeLograSinBajar : costosFijos / (1 - D - num0(util)));
      return { trimestre: q + 1, ventas: B, costosVariables: C, pctReal: D, pctPlan: E, lectura: F,
               utilidadPctReal: G, ventasMantener: H,
               semLectura: F === TXT.subieron ? 'rojo' : (F === TXT.enLinea ? 'verde' : null) };
    });

    return {
      anio: e.anio, anioBase: e.anio - 1, modo: e.inicio.modo, empezando: noModo,
      datos: { promedio: prom, ventasAnio: ventasAnio, totalCostosFijos: totalCF, totalCostosVariables: totalCV,
               ventasPeriodo: ventasPeriodo, pctCVCalculado: pctCVCalc, pctCVUsado: pctCVUsado, pctCategoria: pctCategoria },
      meta: { ventas2026: mVentas, metaMensual: metaMensual, metaAnual: metaAnual, metaSemana: metaSemana, metaDia: metaDia,
              crecimientoHistorico: crecHist, crecimientos: [c1, c2, c3], lectura: lectura,
              costosFijos: costosFijos, pctCV: pctCV, ventasMinimas: ventasMin, margen: margen,
              utilidadMensual: utilMensual, pctUtilidad: pctUtil, crecimientoMinimo: crecMin, diagnostico: diagMeta,
              utilidadAnual: utilAnual, semPctUtilidad: semUtil },
      tratamientos: { metaMensual: metaMensual, vendesHoy: vendesHoy, factor: factor, filas: filasT,
                      totales: { ventasHoy: totVentasHoy, metaMes: totMetaMes, cantidadFinal: totCantFinal, ventasFinal: totVentasFinal, horasMes: totHorasMes },
                      ventasEstrella: totVentasFinal, cumplimiento: cumplimiento, semCumplimiento: semCumpl,
                      horasAbiertas: horasAbiertas, horasExige: totHorasMes, usoAgenda: usoAgenda, semUsoAgenda: semUso,
                      diagnostico: diagAgenda,
                      rotulos: rotulosModo(noModo) },
      vendidos: { filas: filasV, totalMes: totalMes, metaTotal: metaTotalTrat, totalAnio: totalAnioTrat, semTotalMes: semTotalMes },
      tablero: { filas: filasTab, grafica: grafica, ultimoAcumulado: ultimoAcum },
      comparativo: { filas: filasC, totales: totalesC },
      revision: { trimestres: trimestres }
    };
  }

  /* Semáforo de "Tratamientos vendidos": solo si la meta del tratamiento es > 0 */
  function semaforoCantidad(q, meta) {
    if (!esNum(q) || !esNum(meta) || !(meta > 0)) return null;
    if (q >= meta) return 'verde';
    if (q >= 0.9 * meta) return 'amarillo';
    return 'rojo';
  }

  /* Rótulos que cambian según el modo (Tratamientos B4, D7, F7) */
  function rotulosModo(noModo) {
    return noModo
      ? { vendesHoy: 'Ventas de tus tratamientos al mes', hoyAlMes: 'Plan al mes', ventasHoy: 'Ventas del plan' }
      : { vendesHoy: 'Lo que vendes hoy al mes', hoyAlMes: 'Hoy al mes', ventasHoy: 'Ventas hoy' };
  }

  /* ════════ FORMATOS (como los del libro, con separadores de Colombia) ════════ */
  function miles(entero) { return String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function conDecimales(abs, dec) {
    var r = redondear(abs, dec), s = r.toFixed(dec), p = s.split('.');
    return miles(p[0]) + (dec ? ',' + p[1] : '');
  }
  /* $#,##0;-$#,##0;"-" */
  function fmtMoneda(x) {
    if (x === null || x === undefined || x === '') return '';
    if (typeof x === 'string') return x;
    if (x === 0) return '-';
    return (x < 0 ? '-' : '') + '$' + conDecimales(Math.abs(x), 0);
  }
  /* 0.0%;-0.0%;"-" */
  function fmtPct(x) {
    if (x === null || x === undefined || x === '') return '';
    if (typeof x === 'string') return x;
    if (x === 0) return '-';
    return (x < 0 ? '-' : '') + conDecimales(Math.abs(x) * 100, 1) + '%';
  }
  /* #,##0;-#,##0;"-" (dec = 0) y #,##0.0;-#,##0.0;"-" (dec = 1) */
  function fmtNumero(x, dec) {
    if (x === null || x === undefined || x === '') return '';
    if (typeof x === 'string') return x;
    if (x === 0) return '-';
    return (x < 0 ? '-' : '') + conDecimales(Math.abs(x), dec || 0);
  }
  /* 0.00 (factor de crecimiento) */
  function fmtFactor(x) {
    if (!esNum(x)) return x == null ? '' : String(x);
    return (x < 0 ? '-' : '') + conDecimales(Math.abs(x), 2);
  }
  /* TEXTO(x;"0%") de Excel: porcentaje sin decimales */
  function textoPct0(x) {
    var r = redondear(x * 100, 0);
    return (r === 0 ? '0' : String(r)) + '%';
  }

  /* Lee un número escrito por el usuario: acepta "4.500.000", "$ 4.500.000",
     "1,5", "15%". Devuelve null si está vacío o no es número.
     esPct = true: lo escrito son puntos porcentuales (15 → 0,15). */
  function leerNumero(texto, esPct) {
    if (texto === null || texto === undefined) return null;
    if (typeof texto === 'number') return isFinite(texto) ? texto : null;
    var s = String(texto).trim().replace(/[\s$%]/g, '');
    if (!s) return null;
    var neg = /^-/.test(s); s = s.replace(/^[-+]/, '');
    if (!/^[\d.,]+$/.test(s)) return null;
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');           // coma decimal, puntos de miles
    else {
      var puntos = s.split('.').length - 1;
      if (puntos > 1 || (puntos === 1 && /^\d{1,3}\.\d{3}$/.test(s))) s = s.replace(/\./g, ''); // puntos de miles
    }
    if ((s.match(/\./g) || []).length > 1) return null;
    var n = Number(s);
    if (!isFinite(n)) return null;
    if (neg) n = -n;
    return esPct ? limpiar(n / 100) : n;
  }
  /* Texto para editar un número (sin $ ni %, con separadores de Colombia) */
  function textoEdicion(x, esPct) {
    if (!esNum(x)) return '';
    var y = esPct ? limpiar(x * 100) : x;
    var abs = Math.abs(y), ent = Math.trunc(abs), dec = limpiar(abs - ent);
    var s = miles(ent);
    if (dec) s += ',' + String(Number(dec.toFixed(6))).split('.')[1];
    return (y < 0 ? '-' : '') + s;
  }

  var API = {
    MODO_SI: MODO_SI, MODO_NO: MODO_NO, MODOS: MODOS,
    PERIODO_TRIM: PERIODO_TRIM, PERIODO_ANIO: PERIODO_ANIO, PERIODOS: PERIODOS, ANIO_LIBRO: ANIO_LIBRO,
    periodos: periodos, traerDelAnterior: traerDelAnterior,
    ANIO_PRIMERO: ANIO_PRIMERO, anioEnCurso: anioEnCurso, anioMaximo: anioMaximo,
    INDICADORES: INDICADORES, CATEGORIAS: CATEGORIAS, COSTOS_FIJOS: COSTOS_FIJOS, COSTOS_VARIABLES: COSTOS_VARIABLES,
    N_TRAT: N_TRAT, TEXTOS: TXT,
    estadoInicial: estadoInicial, normalizar: normalizar, calcular: calcular,
    fmtMoneda: fmtMoneda, fmtPct: fmtPct, fmtNumero: fmtNumero, fmtFactor: fmtFactor, textoPct0: textoPct0,
    leerNumero: leerNumero, textoEdicion: textoEdicion, redondearMas: redondearMas, esNum: esNum
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (raiz) raiz.TallerCalc = API;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
