/* Prueba de interfaz del módulo de Metas: la meta "Recaudo" se llena sola con la
   "Recopilación de datos para metas" (Playwright).
   Uso, desde la carpeta del proyecto:
     CAPTURAS=/ruta/de/capturas node pruebas/metas-recaudo.mjs
   - Sirve la carpeta con python3 -m http.server en un puerto al azar (9600–9699).
   - Simula la sesión (usuario de prueba genérico) y la nube (Supabase) con filas
     sembradas (si la nube devolviera [] nube.js borraría lo sembrado).
   Casos: (a) sin Recopilación → Recaudo en cero, sin errores; (b) juego A de
   2027 → metas = meta mensual, logrado = ventas del Tablero, retos/bono/ingresos;
   (c) datos viejos con cifras fijas en 'metas_ips' → quedan limpios; (d) solo
   lectura; (e) claro, oscuro y celular 390; además, años sin fecha fija. */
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
const CAP = process.env.CAPTURAS || fs.mkdtempSync(path.join(os.tmpdir(), 'metas-'));
fs.mkdirSync(CAP, { recursive: true });
const PUERTO = 9600 + Math.floor(Math.random() * 100);
const URL0 = `http://127.0.0.1:${PUERTO}/`;
const CORREO = 'usuario.prueba@ejemplo.test';

let fallas = 0, oks = 0;
function ok(cond, msg) { if (cond) { oks++; } else { fallas++; console.log('  ✖', msg); } }
function igual(a, b, msg) { ok(a === b, `${msg}: pantalla ${JSON.stringify(a)} ≠ esperado ${JSON.stringify(b)}`); }

const servidor = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));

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
  const s = JSON.stringify({ access_token: 't', refresh_token: 'r', expires_at: Math.floor(Date.now() / 1000) + 3600, email: CORREO });
  return `(() => { try { if (sessionStorage.getItem('__prep')) return; sessionStorage.setItem('__prep','1');
    localStorage.setItem('sb_sesion', ${JSON.stringify(s)}); localStorage.setItem('crm_sesion','activa');
    localStorage.setItem('crm_usuario', ${JSON.stringify(usuario)}); localStorage.setItem('crm_rol', ${JSON.stringify(rol)}); } catch (e) {} })();`;
}
const errores = [];
function vigilar(p) {
  p.on('pageerror', e => errores.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/youtube|ytimg|ERR_FAILED|net::ERR_BLOCKED|Failed to load resource/i.test(m.text())) errores.push('console: ' + m.text()); });
}
async function contexto(navegador, opciones, semilla, usuario = 'u_owner', rol = 'admin') {
  const ctx = await navegador.newContext(Object.assign({ viewport: { width: 1280, height: 900 } }, opciones || {}));
  await ctx.route(/supabase\.co/, nubeSimulada(semilla));
  await ctx.route(/youtube\.com|ytimg\.com|googlevideo\.com/, r => r.abort());
  await ctx.addInitScript(sesion(usuario, rol));
  return ctx;
}
async function esperarMetas(p) {
  await p.waitForFunction(() => { const fr = document.getElementById('marco'); const d = fr && fr.contentDocument; return d && d.getElementById('metasGrid') && d.getElementById('metasGrid').children.length && d.getElementById('yearSelect').options.length; }, null, { timeout: 15000 });
  const f = p.frame({ name: 'marco' });
  await f.waitForTimeout(1800);   // las cifras se animan al aparecer
  return f;
}
async function abrir(ctx, pagina = 'metas.html') {
  const p = await ctx.newPage(); vigilar(p);
  await p.goto(URL0 + pagina);
  return { p, f: await esperarMetas(p) };
}
async function ir2027(f) { if (T.anioEnCurso() !== 2027) { await f.selectOption('#yearSelect', '2027'); await f.waitForTimeout(1800); } }
const txt = async (f, sel) => ((await f.textContent(sel)) || '').trim();
const pesos = v => '$' + Number(v).toLocaleString('es-CO', { maximumFractionDigits: 0 });
async function desborde(f, p) {
  const a = await f.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  const b = await p.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  return a.s - a.c > 1 || b.s - b.c > 1 ? `marco ${a.s}/${a.c}, página ${b.s}/${b.c}` : '';
}

const A = escenarioA(), datosA = JSON.stringify(A), rA = T.calcular(A, 2027);
const ANIO = T.anioEnCurso();                   // el año que debe abrir Metas
const VIEJO = JSON.stringify([
  { id: 'meta_recaudo', nombre: 'Recaudo', tipo: 'dinero', unidad: '$', color: '#b49a62',
    anios: { '2027': { objetivos: Array(12).fill(163444708), meses: [150000000, null, null, null, null, null, null, null, null, null, null, null] },
             '2030': { objetivos: Array(12).fill(217544906), meses: Array(12).fill(null) } } },
  { id: 'meta_pub', nombre: 'Publicaciones', tipo: 'numero', unidad: 'publicaciones', color: '#6f93bd',
    anios: { '2027': { objetivos: Array(12).fill(8), meses: [6, 9, null, null, null, null, null, null, null, null, null, null] } } }
]);
const PREMIOS = JSON.stringify({ meta_recaudo: { r100: 'Cena del equipo' } });
const BONO = JSON.stringify({ meta_recaudo: { pct: 2, empleados: 4, modalidad: 'economico' } });

const navegador = await chromium.launch();
try {
  /* (a) Sin Recopilación */
  console.log('a. Sin Recopilación: Recaudo en cero');
  let ctx = await contexto(navegador, null, {});
  let { p, f } = await abrir(ctx);
  igual(await f.inputValue('#yearSelect'), String(ANIO), 'abre en el año en curso (regla compartida)');
  ok((await txt(f, '#yearSelect option:checked')).includes('(año en curso)'), 'selector marca el año en curso');
  const opciones = await f.evaluate(() => Array.from(document.querySelectorAll('#yearSelect option')).map(o => Number(o.value)));
  igual(opciones[0], 2027, 'lista desde 2027'); igual(opciones[opciones.length - 1], T.anioMaximo(), 'lista hasta 5 años después del año en curso');
  igual(await txt(f, '#metasTitle'), 'Tus metas del ' + ANIO, 'título de la sección con el año elegido');
  igual(await txt(f, '#ibPeriodo'), String(ANIO), 'Ingresos con el año elegido');
  igual(await txt(f, '#ibLogrado'), '$0', 'Ingresos logrado $0'); igual(await txt(f, '#ibMeta'), '$0', 'Ingresos meta $0');
  igual(await txt(f, '#ibFalta'), 'Sin meta para este periodo', 'sin "¡Meta alcanzada!" cuando no hay meta');
  ok(!/desde enero/.test(await txt(f, '#mesChip')), 'sin distintivo "Metas desde enero"');
  ok(/^📅 Hoy, \d+ de [a-z]+ de \d{4}$/.test(await txt(f, '#mesChip')), 'distintivo con la fecha de hoy: ' + await txt(f, '#mesChip'));
  igual(await txt(f, '.page-sub'), 'Seguimiento de la meta con los datos de la Recopilación de datos para metas', 'subtítulo nuevo');
  igual(await f.locator('.meta-card:not(.add)').count(), 1, 'solo la meta Recaudo');
  ok(!/1\.961\.336\.496|163\.444\.708/.test(await txt(f, 'main')), 'sin cifras heredadas');
  ok(await f.isVisible('#recopWrap'), 'aviso de la Recopilación visible');
  ok((await txt(f, '#recopWrap')).includes('Esta meta se llena sola con la Recopilación de datos para metas'), 'texto del aviso');
  igual(await f.getAttribute('#recopWrap a.recop-ir', 'href'), 'taller-metas.html?anio=' + ANIO, 'enlace a la Recopilación del año');
  igual(await f.locator('#monthBody input').count(), 0, 'Recaudo: sin casillas editables');
  ok(!(await f.isVisible('#proyWrap')), 'sin proyección por año (no hay datos)');
  igual(await f.locator('.meta-card').first().locator('button[title="Eliminar"]').count(), 0, 'Recaudo sin botón eliminar');
  await p.screenshot({ path: path.join(CAP, 'a-sin-datos-1280.png'), fullPage: true });
  const visible = await f.evaluate(() => document.body.innerText);
  ok(!/\b(2026|2046)\b/.test(visible.replace(/Hoy, \d+ de \S+ de 2026/, '')), 'sin años fijos visibles (2026/2046)');
  await f.click('.meta-card >> nth=0 >> button[title="Editar"]');
  ok(await f.isVisible('#hintVinculo'), 'editar Recaudo explica de dónde salen sus cifras');
  ok(!(await f.isVisible('#grpObjetivo')) && !(await f.isVisible('#grpModo')) && !(await f.isVisible('#grpTipo')), 'editar Recaudo no permite objetivos ni tipo');
  await f.click('.btn-cancel');
  await ctx.close();

  /* (b) Con el juego A de 2027 */
  console.log('b. Juego A de 2027: Recaudo vinculado');
  ctx = await contexto(navegador, null, { taller_metas_2027: datosA, metas_premios: PREMIOS });
  ({ p, f } = await abrir(ctx));
  await ir2027(f);
  const mm = rA.meta.metaMensual, ventas = A.tablero.ventas;
  const filas = await f.evaluate(() => Array.from(document.querySelectorAll('#monthBody tr')).map(tr => Array.from(tr.querySelectorAll('td')).map(td => td.textContent.trim())));
  igual(filas.length, 12, '12 meses');
  for (let i = 0; i < 12; i++) {
    igual(filas[i][1], pesos(mm), 'meta del mes ' + i + ' = meta mensual');
    igual(filas[i][2], ventas[i] == null ? '—' : pesos(ventas[i]), 'logrado del mes ' + i + ' = ventas del Tablero');
    igual(filas[i][3], ventas[i] == null ? '—' : Math.round(ventas[i] / mm * 100) + '%', 'cumplimiento del mes ' + i);
  }
  const logrAnio = ventas.reduce((a, b) => a + (b || 0), 0);
  igual(await txt(f, '#ibMeta'), pesos(mm * 12), 'Ingresos: meta del año');
  igual(await txt(f, '#ibLogrado'), pesos(logrAnio), 'Ingresos: logrado del año');
  igual(await txt(f, '#ibPct'), Math.round(logrAnio / (mm * 12) * 100) + '%', 'Ingresos: %');
  const rec = await txt(f, '#recopWrap');
  ok(rec.includes(T.fmtMoneda(rA.meta.ventas2026)), 'resumen: ventas del año base');
  ok(rec.includes('Ventas del año 2026'), 'resumen: rótulo del año base');
  ok(rec.includes(T.fmtPct(A.meta.crecimiento)), 'resumen: crecimiento');
  ok(rec.includes(T.fmtMoneda(rA.meta.metaAnual)), 'resumen: meta anual');
  ok(rec.includes(T.fmtPct(rA.meta.pctUtilidad)), 'resumen: % utilidad');
  ok(await f.locator('#recopWrap .sem-pill.sem-' + rA.meta.semPctUtilidad).count() >= 1, 'resumen: semáforo de utilidad');
  const ua = rA.tablero.ultimoAcumulado;
  ok(rec.includes(T.fmtPct(ua.cumplAcum)), 'resumen: cumplimiento acumulado');
  ok((await txt(f, '#retosSub')).includes('Abril'), 'retos medidos con abril (último mes con ventas)');
  const esperados = [0.5, 1, 1.1].filter(x => ventas[3] >= mm * x).length + (ventas.slice(3, 6).reduce((a, b) => a + (b || 0), 0) >= mm * 3 ? 1 : 0);
  igual(await f.locator('.reto.logrado').count(), esperados, 'retos logrados coherentes');
  igual(await f.inputValue('.reto >> nth=1 >> .reto-premio'), 'Cena del equipo', 'premio guardado se conserva');
  ok((await txt(f, '#bonoBox')).includes(pesos(Math.round(ventas[3] * 0.01))), 'bono 1 % de las ventas de abril');
  ok(await f.isVisible('#proyWrap'), 'proyección por año visible');
  const proy = await f.evaluate(() => Array.from(document.querySelectorAll('#proyBody tr')).map(tr => tr.cells[0].textContent.trim()));
  igual(JSON.stringify(proy), '["2027"]', 'proyección solo con 2027');
  await p.screenshot({ path: path.join(CAP, 'b-claro-1280.png'), fullPage: true });
  const guardado = await f.evaluate(() => JSON.parse(localStorage.getItem('metas_ips')));
  igual(JSON.stringify(guardado.find(m => m.id === 'meta_recaudo').anios), '{}', 'metas_ips no guarda las cifras de Recaudo');
  // Cambio en la Recopilación desde otra pestaña → Metas se recalcula
  const p2 = await ctx.newPage(); vigilar(p2);
  await p2.goto(URL0 + 'taller-metas.html?anio=2027&tab=tablero');
  await p2.waitForFunction(() => { const fr = document.getElementById('marco'); return fr && fr.contentDocument && fr.contentDocument.querySelector('.tm-hoja.active'); }, null, { timeout: 15000 });
  const f2 = p2.frame({ name: 'marco' });
  ok((await f2.textContent('#hoja-tablero')).includes('alimenta el módulo de'), 'nota de vínculo en el Tablero de la Recopilación');
  await f2.fill('[data-c="tablero.ventas.4"]', '61000000');
  await f.waitForTimeout(800);
  igual(await f.evaluate(() => document.querySelectorAll('#monthBody tr')[4].cells[2].textContent.trim()), pesos(61000000), 'al escribir en la Recopilación, Metas se actualiza');
  await p2.close();
  // Oscuro
  await f.evaluate(c => localStorage.setItem('apariencia_' + c, JSON.stringify({ tema: 'oscuro', letra: 'normal' })), CORREO);
  await p.reload();
  f = await esperarMetas(p);
  await ir2027(f);
  igual(await f.evaluate(() => document.documentElement.getAttribute('data-theme')), 'oscuro', 'tema oscuro activo');
  const fondo = await f.evaluate(() => getComputedStyle(document.getElementById('recopWrap')).backgroundColor);
  ok(!/253, 248, 240/.test(fondo), 'panel de la Recopilación oscuro en modo oscuro: ' + fondo);
  await p.screenshot({ path: path.join(CAP, 'b-oscuro-1280.png'), fullPage: true });
  await ctx.close();

  /* (c) Datos viejos con cifras fijas */
  console.log('c. Datos viejos con 163.444.708 en metas_ips');
  ctx = await contexto(navegador, null, { metas_ips: VIEJO, metas_premios: PREMIOS, metas_bono: BONO, metas_proy2027_cargada: '1', metas_proy20_cargada: '1' });
  ({ p, f } = await abrir(ctx));
  const limpio = await f.evaluate(() => JSON.parse(localStorage.getItem('metas_ips')));
  igual(JSON.stringify(limpio.find(m => m.id === 'meta_recaudo').anios), '{}', 'Recaudo queda sin las cifras viejas');
  ok(!JSON.stringify(limpio).includes('163444708') && !JSON.stringify(limpio).includes('217544906'), 'no queda 163.444.708 ni la proyección');
  igual(limpio.length, 1, 'metas_ips queda solo con Recaudo (todo en cero)');
  ok(!limpio.find(m => m.id === 'meta_pub'), 'otras metas guardadas se eliminan');
  igual(await f.locator('.meta-card:not(.add)').count(), 1, 'pantalla: solo Recaudo');
  igual(await txt(f, '#ibLogrado'), '$0', 'pantalla en cero');
  // Una meta creada después de la puesta en cero sí se conserva
  await f.evaluate(() => { const l = JSON.parse(localStorage.getItem('metas_ips')); l.push({ id: 'meta_nueva', nombre: 'Pacientes', tipo: 'numero', unidad: 'pacientes', color: '#6f93bd', anios: {} }); localStorage.setItem('metas_ips', JSON.stringify(l)); });
  await f.waitForTimeout(600);
  await p.reload(); f = await esperarMetas(p);
  igual(await f.evaluate(() => JSON.parse(localStorage.getItem('metas_ips')).length), 2, 'meta creada después de la puesta en cero se conserva');
  igual(await f.evaluate(() => localStorage.getItem('metas_premios')), PREMIOS, 'premios intactos');
  igual(await f.evaluate(() => localStorage.getItem('metas_bono')), BONO, 'bono intacto');
  igual(await f.evaluate(() => localStorage.getItem('metas_recaudo_vinculado')), '1', 'bandera de limpieza puesta');
  ok(!(await txt(f, 'main')).includes('163.444.708'), 'la pantalla no muestra la cifra fija');
  await ctx.close();

  /* (d) Solo lectura */
  console.log('d. Solo lectura');
  const usuarios = JSON.stringify([
    { id: 'u_owner', nombre: 'Dr. Leo', owner: true, rol: 'admin', espacio: 'ambos', permisos: { metas: true }, niveles: { metas: 'editar' } },
    { id: 'u_ver', nombre: 'Asistente', rol: 'asistente', espacio: 'ips', permisos: { metas: true, ajustes_ips: false }, niveles: { metas: 'ver' } }
  ]);
  ctx = await contexto(navegador, null, { taller_metas_2027: datosA, usuarios_sistema: usuarios }, 'u_ver', 'asistente');
  ({ p, f } = await abrir(ctx));
  ok(await f.isVisible('.aviso-lectura'), 'aviso de solo lectura');
  await ir2027(f);
  igual(await f.evaluate(() => document.querySelectorAll('#monthBody tr')[0].cells[1].textContent.trim()), pesos(rA.meta.metaMensual), 'solo lectura ve la meta vinculada');
  ok(await f.isVisible('#recopWrap a.recop-ir'), 'solo lectura ve el enlace a la Recopilación');
  await p.screenshot({ path: path.join(CAP, 'd-solo-lectura-1280.png') });
  await ctx.close();

  /* (e) Celular 390 */
  console.log('e. Celular 390');
  ctx = await contexto(navegador, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { taller_metas_2027: datosA });
  ({ p, f } = await abrir(ctx));
  await ir2027(f);
  const d = await desborde(f, p); ok(!d, 'celular sin desborde horizontal ' + d);
  await p.screenshot({ path: path.join(CAP, 'e-celular-390.png'), fullPage: true });
  await f.evaluate(() => document.getElementById('recopWrap').scrollIntoView());
  await p.screenshot({ path: path.join(CAP, 'e-celular-390-recop.png') });
  await ctx.close();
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
