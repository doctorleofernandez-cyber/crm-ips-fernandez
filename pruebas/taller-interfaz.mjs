/* Prueba de interfaz de "Recopilación de datos para metas" (Taller de Metas, Playwright).
   Uso, desde la carpeta del proyecto:
     CAPTURAS=/ruta/de/capturas node pruebas/taller-interfaz.mjs
   - Sirve la carpeta con python3 -m http.server en un puerto al azar (9500–9599).
   - Simula la sesión y la nube (Supabase) sin tocar datos reales.
   - Llena el juego de datos A desde la pantalla y compara con taller-calculos.js
     (que a su vez coincide con el Excel original). */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { escenarioA } from './taller-escenarios.mjs';

const require = createRequire(import.meta.url);
const T = require('../taller-calculos.js');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAP = process.env.CAPTURAS || fs.mkdtempSync(path.join(os.tmpdir(), 'taller-'));
fs.mkdirSync(CAP, { recursive: true });
const PUERTO = 9500 + Math.floor(Math.random() * 100);
const URL0 = `http://127.0.0.1:${PUERTO}/`;

let fallas = 0, oks = 0;
function ok(cond, msg) { if (cond) { oks++; } else { fallas++; console.log('  ✖', msg); } }
function igual(a, b, msg) { ok(a === b, `${msg}: pantalla ${JSON.stringify(a)} ≠ esperado ${JSON.stringify(b)}`); }

const servidor = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));

/* Nube simulada: guarda lo que el sistema sube y lo devuelve al leer */
function nubeSimulada(semilla) {
  const almacen = Object.assign({ semilla_prueba: '1' }, semilla || {});
  return async route => {
    const req = route.request(), url = req.url(), m = req.method();
    if (/\/rest\/v1\/datos/.test(url)) {
      if (m === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.entries(almacen).map(([clave, valor]) => ({ clave, valor }))) });
      if (m === 'POST') { (JSON.parse(req.postData() || '[]') || []).forEach(f => { almacen[f.clave] = f.valor; }); return route.fulfill({ status: 201, body: '' }); }
      if (m === 'DELETE') { const k = decodeURIComponent((url.match(/clave=eq\.([^&]+)/) || [])[1] || ''); delete almacen[k]; return route.fulfill({ status: 204, body: '' }); }
    }
    if (/\/rpc\//.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: 'true' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  };
}
function sesion(usuario, rol) {
  const s = JSON.stringify({ access_token: 't', refresh_token: 'r', expires_at: Math.floor(Date.now() / 1000) + 3600, email: 'doctorleofernandez@gmail.com' });
  return `(() => { try { if (sessionStorage.getItem('__prep')) return; sessionStorage.setItem('__prep','1');
    localStorage.setItem('sb_sesion', ${JSON.stringify(s)}); localStorage.setItem('crm_sesion','activa');
    localStorage.setItem('crm_usuario', ${JSON.stringify(usuario)}); localStorage.setItem('crm_rol', ${JSON.stringify(rol)}); } catch (e) {} })();`;
}
const errores = [];
async function contexto(navegador, opciones, semilla, usuario = 'u_owner', rol = 'admin') {
  const ctx = await navegador.newContext(Object.assign({ viewport: { width: 1280, height: 900 }, acceptDownloads: true }, opciones || {}));
  await ctx.route(/supabase\.co/, nubeSimulada(semilla));
  await ctx.route(/youtube\.com|ytimg\.com|googlevideo\.com/, r => r.abort());
  await ctx.addInitScript(sesion(usuario, rol));
  ctx.on('page', p => vigilar(p));
  return ctx;
}
function vigilar(p) {
  p.on('pageerror', e => errores.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/youtube|ytimg|ERR_FAILED|net::ERR_BLOCKED|Failed to load resource/i.test(m.text())) errores.push('console: ' + m.text()); });
}
async function esperarMarco(p) {
  await p.waitForFunction(() => { const fr = document.getElementById('marco'); return fr && fr.contentWindow && fr.contentWindow.TallerCalc && fr.contentDocument.querySelector('.tm-hoja.active') && fr.contentDocument.getElementById('anioSelect').options.length; }, null, { timeout: 15000 });
  return p.frame({ name: 'marco' });
}
async function abrir(ctx, pagina = 'taller-metas.html') {
  const p = await ctx.newPage(); vigilar(p);
  await p.goto(URL0 + pagina);
  await p.waitForFunction(() => { const f = document.getElementById('marco'); return f && f.contentWindow && f.contentWindow.TallerCalc && f.contentDocument.querySelector('.tm-hoja.active'); }, null, { timeout: 15000 });
  return { p, f: p.frame({ name: 'marco' }) };
}
async function verHoja(f, id) { await f.click(`.tm-tab[data-tab="${id}"]`); await f.waitForTimeout(350); }
async function texto(f, id) { return (await f.textContent('#' + id)).trim(); }
async function clase(f, id) { return f.getAttribute('#' + id, 'class'); }

/* Lista de entradas del escenario: [ruta, tipo de casilla, valor] */
function entradas(e) {
  const base = T.estadoInicial(), lista = [];
  (function rec(a, b, ruta) {
    if (Array.isArray(a) || (a && typeof a === 'object')) { for (const k of Object.keys(a)) rec(a[k], b == null ? undefined : b[k], ruta ? ruta + '.' + k : k); return; }
    if (JSON.stringify(a) !== JSON.stringify(b)) lista.push([ruta, a]);
  })(e, base, '');
  return lista;
}
function textoPara(tipo, v) {
  if (v === null) return '';
  if (tipo === 'pct') return String(Number((v * 100).toPrecision(12))).replace('.', ',');
  if (tipo === 'moneda' || tipo === 'num' || tipo === 'dec') return String(v).replace('.', ',');
  return String(v);
}
const HOJA_DE = r => r.startsWith('inicio') ? 'inicio' : r.startsWith('datos') ? 'datos' : r.startsWith('meta') ? 'meta' : r.startsWith('tratamientos') ? 'trat' : r.startsWith('vendidos') ? 'vendidos' : r.startsWith('tablero') ? 'tablero' : 'revision';

async function llenar(f, e) {
  let hoja = '';
  for (const [ruta, v] of entradas(e)) {
    const h = HOJA_DE(ruta); if (h !== hoja) { await verHoja(f, h); hoja = h; }
    const sel = `[data-c="${ruta}"]`, tipo = await f.getAttribute(sel, 'data-t');
    if (tipo === 'sel') await f.selectOption(sel, String(v));
    else await f.fill(sel, textoPara(tipo, v));
  }
}

/* Comprueba en pantalla los resultados clave contra taller-calculos.js */
async function comprobar(f, e, etiqueta, anio = 2027) {
  const r = T.calcular(e, anio), M = T.fmtMoneda, P = T.fmtPct;
  await verHoja(f, 'meta');
  igual(await texto(f, 'mMeta'), M(r.meta.metaMensual), etiqueta + ' meta mensual');
  igual(await texto(f, 'mVentas'), M(r.meta.ventas2026), etiqueta + ' ventas 2026');
  igual(await texto(f, 'mMin'), M(r.meta.ventasMinimas), etiqueta + ' ventas mínimas');
  igual(await texto(f, 'mPctUtil'), P(r.meta.pctUtilidad), etiqueta + ' % utilidad');
  ok((await clase(f, 'mPctUtil')).includes('sem-' + r.meta.semPctUtilidad), etiqueta + ' semáforo % utilidad');
  igual(await texto(f, 'mDiag'), r.meta.diagnostico, etiqueta + ' diagnóstico meta');
  igual(await texto(f, 'mLectura'), r.meta.lectura || '', etiqueta + ' lectura');
  igual(await texto(f, 'mCrecMin'), P(r.meta.crecimientoMinimo), etiqueta + ' crecimiento mínimo');
  await verHoja(f, 'datos');
  igual(await texto(f, 'dAnio'), M(r.datos.ventasAnio), etiqueta + ' ventas año');
  igual(await texto(f, 'dCF'), M(r.datos.totalCostosFijos), etiqueta + ' total costos fijos');
  igual(await texto(f, 'dPctUsa'), P(r.datos.pctCVUsado), etiqueta + ' % CV usado');
  await verHoja(f, 'trat');
  igual(await texto(f, 'tHoyLbl'), r.tratamientos.rotulos.vendesHoy, etiqueta + ' rótulo vendes hoy');
  igual(await texto(f, 'tThD'), r.tratamientos.rotulos.hoyAlMes, etiqueta + ' rótulo hoy al mes');
  igual(await texto(f, 'tFactor'), T.fmtFactor(r.tratamientos.factor), etiqueta + ' factor');
  for (let i = 0; i < 6; i++) igual(await texto(f, 'tJ' + i), T.fmtNumero(r.tratamientos.filas[i].cantidadFinal, 0), etiqueta + ' cantidad final ' + i);
  igual(await texto(f, 'tCumpl'), P(r.tratamientos.cumplimiento), etiqueta + ' cumplimiento');
  igual(await texto(f, 'tUso'), P(r.tratamientos.usoAgenda), etiqueta + ' uso agenda');
  igual(await texto(f, 'tDiag'), r.tratamientos.diagnostico, etiqueta + ' diagnóstico agenda');
  await verHoja(f, 'vendidos');
  igual(await texto(f, 'vTM0'), T.fmtNumero(r.vendidos.totalMes[0], 0), etiqueta + ' vendidos enero');
  await verHoja(f, 'tablero');
  for (let m = 0; m < 4; m++) {
    igual(await texto(f, 'bG' + m), P(r.tablero.filas[m].cumplAcum), etiqueta + ' cumpl. acumulado ' + m);
    const sg = r.tablero.filas[m].semCumplAcum, cl = await clase(f, 'bG' + m);
    ok(sg ? cl.includes('sem-' + sg) : !/sem-/.test(cl), etiqueta + ' semáforo acumulado ' + m);
    igual(await texto(f, 'bK' + m), M(r.tablero.filas[m].ticket), etiqueta + ' ticket ' + m);
  }
  igual(await texto(f, 'bG4'), '', etiqueta + ' mes sin ventas queda vacío');
  await verHoja(f, 'comparativo');
  igual(await texto(f, 'cFT'), P(r.comparativo.totales.realVs2026), etiqueta + ' real vs 2026 total');
  igual(await texto(f, 'cGT'), P(r.comparativo.totales.realVsMeta), etiqueta + ' real vs meta total');
  await verHoja(f, 'revision');
  igual(await texto(f, 'qF0'), r.revision.trimestres[0].lectura || '', etiqueta + ' lectura T1');
  igual(await texto(f, 'qH0'), M(r.revision.trimestres[0].ventasMantener), etiqueta + ' ventas para mantener T1');
  await verHoja(f, 'inicio');
  igual(await texto(f, 'iMeta'), M(r.meta.metaMensual) || '—', etiqueta + ' resumen meta');
  igual(await texto(f, 'iAcum'), r.tablero.ultimoAcumulado ? P(r.tablero.ultimoAcumulado.cumplAcum) : '—', etiqueta + ' resumen acumulado');
}
async function desborde(f, p) {
  const a = await f.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  const b = await p.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  return a.s - a.c > 1 || b.s - b.c > 1 ? `marco ${a.s}/${a.c}, página ${b.s}/${b.c}` : '';
}
async function capturas(f, p, prefijo, hojas) {
  for (const h of hojas) { await verHoja(f, h); await f.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400); await p.screenshot({ path: path.join(CAP, `${prefijo}-${h}.png`), fullPage: false }); }
}
async function capturaCompleta(f, p, nombre, hoja) {
  await verHoja(f, hoja); await p.waitForTimeout(400);
  const alto = await f.evaluate(() => document.documentElement.scrollHeight);
  const vp = p.viewportSize(); await p.setViewportSize({ width: vp.width, height: Math.min(alto, 6000) }); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(CAP, nombre + '.png') });
  await p.setViewportSize(vp);
}

const navegador = await chromium.launch();
try {
  const e = escenarioA();
  /* 1. Escritorio: llenar desde la pantalla */
  console.log('1. Escritorio 1280: llenar el juego de datos A');
  const ctx = await contexto(navegador);
  let { p, f } = await abrir(ctx);
  ok(p.url().includes('modulo.html?p=taller-metas.html'), 'se abre dentro del marco del módulo');
  ok(await f.isVisible('.nav-item.active[href="taller-metas.html"]'), 'menú lateral marca el taller');
  igual(await f.inputValue('[data-c="meta.utilidad"]'), '20%', 'valor inicial utilidad');
  igual(await f.inputValue('[data-c="tratamientos.tope"]'), '85%', 'valor inicial tope');
  igual(await texto(f, 'mDiag').catch(() => ''), 'Completa tus datos', 'diagnóstico con libro vacío');
  await capturas(f, p, 'vacio', ['inicio']);
  await llenar(f, e);
  await f.waitForTimeout(300);
  const guardado = await f.evaluate(() => JSON.parse(localStorage.getItem('taller_metas_2027')));
  ok(JSON.stringify(guardado) === JSON.stringify(T.normalizar(e)), 'lo guardado en taller_metas_2027 es exactamente lo escrito');
  await comprobar(f, e, '[A]');
  await capturas(f, p, 'claro-1280', ['inicio', 'datos', 'meta', 'trat', 'vendidos', 'tablero', 'comparativo', 'revision']);
  await capturaCompleta(f, p, 'claro-1280-meta-completa', 'meta');
  await capturaCompleta(f, p, 'claro-1280-tablero-completo', 'tablero');
  await capturaCompleta(f, p, 'claro-1280-datos-completo', 'datos');
  await capturaCompleta(f, p, 'claro-1280-inicio-completo', 'inicio');

  /* 2. Recargar: persiste (y sube a la nube simulada) */
  console.log('2. Recargar y confirmar que persiste');
  await p.waitForTimeout(900);
  await p.reload();
  await p.waitForFunction(() => { const fr = document.getElementById('marco'); return fr && fr.contentWindow && fr.contentWindow.TallerCalc && fr.contentDocument.querySelector('.tm-hoja.active'); });
  f = p.frame({ name: 'marco' });
  await verHoja(f, 'datos');
  igual(await f.inputValue('[data-c="datos.ventas2026.0"]'), '$38.500.000', 'enero 2026 tras recargar');
  igual(await f.inputValue('[data-c="datos.tratamientos.0.nombre"]'), 'Valoración y profilaxis', 'tratamiento tras recargar');
  await comprobar(f, e, '[A recargado]');

  /* 3. Modo "No (estoy empezando)" */
  console.log('3. Modo No (estoy empezando)');
  await verHoja(f, 'inicio');
  await f.selectOption('[data-c="inicio.modo"]', T.MODO_NO);
  const eNo = T.normalizar(e); eNo.inicio.modo = T.MODO_NO;
  await comprobar(f, eNo, '[modo No]');
  await verHoja(f, 'meta'); igual(await texto(f, 'mVentas'), 'No aplica', 'modo No: ventas 2026 dice No aplica');
  await verHoja(f, 'datos'); igual(await texto(f, 'dPc0'), '5%', 'modo No: % de la categoría aparece');
  await capturas(f, p, 'modo-no-1280', ['trat', 'datos']);
  await verHoja(f, 'inicio');
  await f.selectOption('[data-c="inicio.modo"]', T.MODO_SI);
  await comprobar(f, e, '[vuelta a modo Sí]');

  /* 4. Campo vacío: borrar el crecimiento deja la meta vacía (sin 0) */
  await verHoja(f, 'meta');
  await f.click('[data-c="meta.crecimiento"]'); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.press('Backspace');   // borrar como una persona
  igual(await texto(f, 'mMeta'), '', 'sin crecimiento la meta queda vacía');
  igual(await texto(f, 'mDiag'), 'Completa tus datos', 'sin crecimiento: Completa tus datos');
  await f.fill('[data-c="meta.crecimiento"]', '15');
  igual(await texto(f, 'mMeta'), T.fmtMoneda(T.calcular(e).meta.metaMensual), 'meta vuelve al escribir 15');

  /* 4b. Año modificable */
  console.log('4b. Cambiar de año y traer datos del año anterior');
  igual(await f.inputValue('#anioSelect'), '2027', 'año por defecto 2027');
  igual((await f.evaluate(() => document.querySelector('.page-title').textContent)).trim(), 'Recopilación de datos para metas', 'título sin año');
  ok((await p.title()).includes('Recopilación de datos para metas'), 'título de la ventana con el nombre nuevo');
  await f.selectOption('#anioSelect', '2028');
  await p.waitForURL(/anio%3D2028|anio=2028/, { timeout: 10000 });
  f = await esperarMarco(p);
  igual(await f.inputValue('#anioSelect'), '2028', 'año 2028 abierto');
  ok(await f.isVisible('#tmNuevo'), 'aviso de año sin datos visible');
  ok(await f.isVisible('#tmTraer'), 'botón Traer datos del año anterior visible');
  await verHoja(f, 'meta');
  igual(await f.textContent('#hoja-meta .tm-h'), 'Meta de ventas 2028', 'encabezado con el año 2028');
  igual(await texto(f, 'mDiag'), 'Completa tus datos', '2028 arranca vacío');
  igual(await f.inputValue('[data-c="meta.utilidad"]'), '20%', '2028 arranca con los valores iniciales');
  await verHoja(f, 'datos');
  ok((await f.textContent('#hoja-datos')).includes('Enero 2027'), 'ventas del año base 2027 en Mis datos');
  ok((await f.textContent('#hoja-datos')).includes('Ventas totales 2024 (opcional)'), 'históricos Y−4..Y−2');
  await verHoja(f, 'tablero');
  ok((await f.textContent('#hoja-tablero')).includes('Ene 2028'), 'meses Ene 2028 en el Tablero');
  ok((await f.textContent('.tm-tab[data-tab="comparativo"]')).includes('2027 vs 2028'), 'pestaña 2027 vs 2028');
  await p.screenshot({ path: path.join(CAP, 'anio-2028-sin-datos.png') });
  await f.click('#tmTraer');
  await f.waitForTimeout(400);
  ok(!(await f.isVisible('#tmNuevo')), 'el aviso se oculta después de traer');
  const e28 = T.traerDelAnterior(e, 2028);
  const g28 = await f.evaluate(() => JSON.parse(localStorage.getItem('taller_metas_2028')));
  ok(JSON.stringify(g28) === JSON.stringify(T.normalizar(e28, 2028)), 'taller_metas_2028 guardado con lo traído');
  await verHoja(f, 'datos');
  igual(await f.inputValue('[data-c="datos.horas_mes"]'), '192', 'horas abiertas traídas');
  igual(await f.inputValue('[data-c="datos.ventas2026.0"]'), '$47.000.000', 'enero 2027 = ventas del Tablero de 2027');
  igual(await f.inputValue('[data-c="datos.tratamientos.3.nombre"]'), 'Corona en zirconio', 'tratamientos traídos');
  await verHoja(f, 'meta'); await f.fill('[data-c="meta.crecimiento"]', '10');
  e28.meta.crecimiento = 0.1;
  await comprobar(f, e28, '[2028]', 2028);
  await capturas(f, p, 'anio-2028', ['inicio', 'meta']);
  await f.selectOption('#anioSelect', '2027');
  await p.waitForURL(/anio%3D2027|anio=2027/, { timeout: 10000 });
  f = await esperarMarco(p);
  ok(!(await f.isVisible('#tmNuevo')), '2027 con datos: sin aviso');
  await comprobar(f, e, '[2027 conserva sus datos]');
  const g27 = await f.evaluate(() => JSON.parse(localStorage.getItem('taller_metas_2027')));
  ok(JSON.stringify(g27) === JSON.stringify(T.normalizar(e)), 'taller_metas_2027 intacto');

  /* 5. Descarga */
  console.log('5. Descarga');
  await f.click('.btn-descargar');
  await f.waitForSelector('.dsc-op', { timeout: 5000 });
  const [descarga] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), f.click('.dsc-op >> nth=0')]);
  const archivo = path.join(CAP, descarga.suggestedFilename()); await descarga.saveAs(archivo);
  ok(/\.xlsx$/.test(archivo) && fs.statSync(archivo).size > 3000, 'descarga Excel: ' + path.basename(archivo));
  ok(/Recopilaci/.test(path.basename(archivo)) && /2027/.test(path.basename(archivo)), 'nombre del archivo con el nombre nuevo y el año');

  /* 6. Modo oscuro */
  console.log('6. Modo oscuro');
  await f.evaluate(() => localStorage.setItem('apariencia_doctorleofernandez@gmail.com', JSON.stringify({ tema: 'oscuro', letra: 'normal' })));   // tema.js v3: apariencia por usuario
  await p.reload();
  await p.waitForFunction(() => { const fr = document.getElementById('marco'); return fr && fr.contentWindow && fr.contentWindow.TallerCalc && fr.contentDocument.querySelector('.tm-hoja.active'); });
  f = p.frame({ name: 'marco' });
  igual(await f.evaluate(() => document.documentElement.getAttribute('data-theme')), 'oscuro', 'tema oscuro activo');
  const fondoEd = await f.evaluate(() => getComputedStyle(document.querySelector('[data-c="inicio.unidades"]')).backgroundColor);
  ok(/rgba\(214, 181, 108/.test(fondoEd), 'casilla editable dorada en oscuro: ' + fondoEd);
  await capturas(f, p, 'oscuro-1280', ['inicio', 'datos', 'meta', 'trat', 'vendidos', 'tablero', 'comparativo', 'revision']);
  await capturaCompleta(f, p, 'oscuro-1280-tablero-completo', 'tablero');
  await f.evaluate(() => localStorage.setItem('apariencia_doctorleofernandez@gmail.com', JSON.stringify({ tema: 'claro', letra: 'normal' })));
  const datosNube = await f.evaluate(() => localStorage.getItem('taller_metas_2027'));
  await ctx.close();

  /* 7. Celular 390 */
  console.log('7. Celular 390');
  const ctxM = await contexto(navegador, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { taller_metas_2027: datosNube });
  ({ p, f } = await abrir(ctxM));
  await comprobar(f, e, '[celular]');
  for (const h of ['inicio', 'datos', 'meta', 'trat', 'vendidos', 'tablero', 'comparativo', 'revision']) {
    await verHoja(f, h); const d = await desborde(f, p); ok(!d, `celular sin desborde horizontal en ${h} ${d}`);
  }
  await capturas(f, p, 'celular-390', ['inicio', 'datos', 'meta', 'trat', 'vendidos', 'tablero', 'comparativo', 'revision']);
  await capturaCompleta(f, p, 'celular-390-meta-completa', 'meta');
  await capturaCompleta(f, p, 'celular-390-inicio-completo', 'inicio');
  // Tabla ancha: se desplaza dentro de su caja y la primera columna queda fija
  await verHoja(f, 'tablero');
  const fija = await f.evaluate(() => { const sc = document.querySelector('#hoja-tablero .tm-scroll'); sc.scrollLeft = 400; const td = sc.querySelector('tbody td'); return { scroll: sc.scrollLeft, izq: td.getBoundingClientRect().left - sc.getBoundingClientRect().left }; });
  ok(fija.scroll > 0 && Math.abs(fija.izq) < 3, 'tabla del tablero con scroll propio y primera columna fija ' + JSON.stringify(fija));
  await f.evaluate(() => document.querySelector('#hoja-tablero .tm-scroll').scrollIntoView()); await p.waitForTimeout(300); await p.screenshot({ path: path.join(CAP, 'celular-390-tablero-desplazado.png') });
  await verHoja(f, 'vendidos'); await f.evaluate(() => document.querySelector('#hoja-vendidos .tm-scroll').scrollIntoView()); await p.waitForTimeout(300); await p.screenshot({ path: path.join(CAP, 'celular-390-vendidos-tabla.png') });
  await ctxM.close();

  /* 8. Solo lectura */
  console.log('8. Solo lectura');
  const usuarios = JSON.stringify([
    { id: 'u_owner', nombre: 'Dr. Leo', owner: true, rol: 'admin', espacio: 'ambos', permisos: { metas: true }, niveles: { metas: 'editar' } },
    { id: 'u_ver', nombre: 'Asistente', rol: 'asistente', espacio: 'ips', permisos: { metas: true, ajustes_ips: false }, niveles: { metas: 'ver' } }
  ]);
  const ctxL = await contexto(navegador, null, { taller_metas_2027: datosNube, usuarios_sistema: usuarios }, 'u_ver', 'asistente');
  ({ p, f } = await abrir(ctxL));
  ok(await f.isVisible('.aviso-lectura'), 'aviso de solo lectura visible');
  const habilitadas = await f.evaluate(() => Array.from(document.querySelectorAll('.tm .ed')).filter(x => !x.disabled).length);
  igual(habilitadas, 0, 'todas las casillas deshabilitadas');
  ok(await f.isVisible('.btn-descargar'), 'botón Descargar visible en solo lectura');
  await verHoja(f, 'meta');
  igual(await texto(f, 'mMeta'), T.fmtMoneda(T.calcular(e).meta.metaMensual), 'solo lectura ve los resultados');
  await f.fill('[data-c="meta.crecimiento"]', '99', { force: true, timeout: 1500 }).catch(() => {});
  igual(await f.evaluate(() => JSON.parse(localStorage.getItem('taller_metas_2027')).meta.crecimiento), 0.15, 'en solo lectura no se modifica');
  await verHoja(f, 'tablero'); ok(await f.isVisible('.tm-tab[data-tab="tablero"].active'), 'en solo lectura se puede cambiar de pestaña');
  await capturas(f, p, 'solo-lectura-1280', ['meta']);
  // El selector de año se puede usar en solo lectura (y no ofrece traer datos)
  await f.selectOption('#anioSelect', '2029');
  await p.waitForURL(/anio%3D2029|anio=2029/, { timeout: 10000 });
  f = await esperarMarco(p);
  igual(await f.inputValue('#anioSelect'), '2029', 'solo lectura puede cambiar de año');
  ok(!(await f.isVisible('#tmTraer')), 'solo lectura: sin botón de traer datos');
  igual(await f.evaluate(() => localStorage.getItem('taller_metas_2029')), null, 'solo lectura no crea datos del año');
  await ctxL.close();
} catch (err) {
  fallas++; console.log('  ✖ Error en la prueba:', err.message);
} finally {
  await navegador.close();
  servidor.kill();
}
const errs = [...new Set(errores)];
ok(errs.length === 0, 'sin errores de consola: ' + errs.join(' | '));
console.log(`\nComprobaciones: ${oks} correctas, ${fallas} con falla. Capturas en ${CAP}`);
process.exit(fallas ? 1 : 0);
