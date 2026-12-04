/* Pruebas de taller-calculos.js (Taller de Metas 2027).
   Correr desde la carpeta del proyecto:  node --test pruebas/
   Los valores "esperados de Excel" se obtuvieron recalculando una copia del
   libro original TALLER METAS 2027.xlsx con Microsoft Excel con los mismos
   juegos de datos (pruebas/taller-escenarios.mjs). */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { ESCENARIOS } from './taller-escenarios.mjs';
import { ESPERADO_EXCEL } from './taller-esperado-excel.mjs';

const require = createRequire(import.meta.url);
const T = require('../taller-calculos.js');
const X = T.TEXTOS;
const cerca = (a, b, msg) => {
  if (typeof b === 'number') { assert.equal(typeof a, 'number', (msg || '') + ` (esperaba número ${b}, salió ${JSON.stringify(a)})`); assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg || ''}: ${a} ≠ ${b}`); }
  else assert.equal(a, b, msg);
};
/* Base de las pruebas: estado inicial con el periodo del año (los casos se escribieron así).
   Los valores iniciales reales de la plantilla se comprueban aparte con T.estadoInicial(). */
const nuevo = () => { const e = T.estadoInicial(); e.datos.periodo = T.PERIODO_ANIO; return e; };
function conVentas(e, lista) { lista.forEach((v, i) => { e.datos.ventas2026[i] = v; }); return e; }
const ONCE = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110].map(x => x * 1e6);   // ene..nov

/* ════════ 1. Estado inicial, guardado y formatos ════════ */
describe('Estado inicial y normalización', () => {
  test('valores iniciales del libro', () => {
    const e = T.estadoInicial();
    assert.equal(e.version, 1);
    assert.equal(e.inicio.modo, 'Sí (tengo histórico)');
    assert.equal(e.inicio.unidades, 1); assert.equal(e.inicio.odontologos, 1);
    assert.equal(e.meta.utilidad, 0.2); assert.equal(e.tratamientos.tope, 0.85);
    assert.equal(e.datos.pct_datafono, 0.02);
    assert.equal(e.tablero.verde, 1); assert.equal(e.tablero.amarillo, 0.9);
    assert.equal(e.datos.periodo, 'Último trimestre (sep–nov 2026)');
    assert.equal(e.datos.tratamientos.length, 10); assert.equal(e.vendidos.length, 10); assert.equal(e.vendidos[0].length, 12);
  });
  test('normalizar completa campos que faltan y respeta un vacío escrito', () => {
    const e = T.normalizar({ meta: { utilidad: null, crecimiento: 0.1 }, datos: { ventas2026: [5, 'x'] }, basura: 1 });
    assert.equal(e.meta.utilidad, null);           // el usuario borró la utilidad: queda vacía
    assert.equal(e.meta.crecimiento, 0.1);
    assert.equal(e.datos.ventas2026[0], 5); assert.equal(e.datos.ventas2026[1], null);
    assert.equal(e.datos.ventas2026.length, 12);
    assert.equal(e.basura, undefined);
    assert.equal(e.tratamientos.tope, 0.85);
    assert.deepEqual(T.normalizar(null), T.estadoInicial());
  });
  test('libro vacío: nada calculado sale como 0 ni como error', () => {
    const r = T.calcular({});
    assert.equal(r.datos.promedio, null); assert.equal(r.datos.ventasAnio, null);
    assert.equal(r.meta.metaMensual, null); assert.equal(r.meta.pctUtilidad, null); assert.equal(r.meta.semPctUtilidad, null);
    assert.equal(r.meta.diagnostico, 'Completa tus datos');
    assert.equal(r.tratamientos.diagnostico, 'Completa horas abiertas y las horas de silla de tus tratamientos');
    assert.equal(r.tratamientos.cumplimiento, null); assert.equal(r.tratamientos.usoAgenda, null);
    r.tablero.filas.forEach(f => { assert.equal(f.cumplMes, null); assert.equal(f.semCumplMes, null); assert.equal(f.metaAcum, null); });
    assert.equal(r.comparativo.totales.real2027, null);
    r.revision.trimestres.forEach(q => { assert.equal(q.ventas, null); assert.equal(q.lectura, null); });
  });
});

describe('Formatos (como el libro, separadores de Colombia)', () => {
  test('moneda sin decimales y "-" para cero', () => {
    assert.equal(T.fmtMoneda(1234567.5), '$1.234.568');
    assert.equal(T.fmtMoneda(-2500), '-$2.500');
    assert.equal(T.fmtMoneda(0), '-');
    assert.equal(T.fmtMoneda(null), '');
    assert.equal(T.fmtMoneda('No aplica'), 'No aplica');
  });
  test('porcentaje con 1 decimal y coma', () => {
    assert.equal(T.fmtPct(0.15524), '15,5%');
    assert.equal(T.fmtPct(-0.0123), '-1,2%');
    assert.equal(T.fmtPct(0.12345), '12,3%');
    assert.equal(T.fmtPct(12.5), '1.250,0%');
    assert.equal(T.fmtPct(0), '-');
    assert.equal(T.fmtPct(null), '');
  });
  test('números, factor y TEXTO(x;"0%")', () => {
    assert.equal(T.fmtNumero(1234, 0), '1.234'); assert.equal(T.fmtNumero(17.25, 1), '17,3'); assert.equal(T.fmtNumero(0, 1), '-');
    assert.equal(T.fmtFactor(1.15), '1,15'); assert.equal(T.fmtFactor(0), '0,00');
    assert.equal(T.textoPct0(0.258), '26%'); assert.equal(T.textoPct0(0.125), '13%'); assert.equal(T.textoPct0(0), '0%'); assert.equal(T.textoPct0(-0.05), '-5%');
  });
  test('leer lo que escribe el usuario', () => {
    assert.equal(T.leerNumero('4.500.000'), 4500000);
    assert.equal(T.leerNumero('$ 4.500.000'), 4500000);
    assert.equal(T.leerNumero('4500000'), 4500000);
    assert.equal(T.leerNumero('1,5'), 1.5);
    assert.equal(T.leerNumero('1.5'), 1.5);
    assert.equal(T.leerNumero('1.500'), 1500);
    assert.equal(T.leerNumero('15', true), 0.15);
    assert.equal(T.leerNumero('15,5%', true), 0.155);
    assert.equal(T.leerNumero(''), null); assert.equal(T.leerNumero('abc'), null); assert.equal(T.leerNumero('12a'), null); assert.equal(T.leerNumero('1,2,3'), null);
    assert.equal(T.leerNumero('-3'), -3);
    assert.equal(T.textoEdicion(4500000), '4.500.000'); assert.equal(T.textoEdicion(0.155, true), '15,5'); assert.equal(T.textoEdicion(null), '');
  });
  test('REDONDEAR.MAS limpia el ruido binario como Excel', () => {
    assert.equal(T.redondearMas(0.1 * 3 * 10), 3);   // 3,0000000000000004 → 3
    assert.equal(T.redondearMas(60 * 1.15), 69);
    assert.equal(T.redondearMas(51.75), 52);
    assert.equal(T.redondearMas(3.0001), 4);
    assert.equal(T.redondearMas(-1.2), -2);
  });
});

/* ════════ 2. Mis datos ════════ */
describe('Mis datos', () => {
  test('promedio y ventas del año con diciembre vacío (promedio × 12)', () => {
    const r = T.calcular(conVentas(nuevo(), ONCE)).datos;
    cerca(r.promedio, 60e6); cerca(r.ventasAnio, 720e6);
  });
  test('con diciembre escrito: suma de los 12 meses y el promedio lo incluye', () => {
    const e = conVentas(nuevo(), ONCE); e.datos.ventas2026[11] = 120e6;
    const r = T.calcular(e).datos;
    cerca(r.promedio, 65e6); cerca(r.ventasAnio, 780e6);
  });
  test('meses sueltos: promedio de los que tienen dato', () => {
    const e = nuevo(); e.datos.ventas2026[0] = 10; e.datos.ventas2026[5] = 30;
    const r = T.calcular(e).datos; cerca(r.promedio, 20); cerca(r.ventasAnio, 240);
  });
  test('total de costos fijos incluye los 4 conceptos libres', () => {
    const e = nuevo(); e.datos.costos_fijos.arriendo = 100; e.datos.costos_fijos.salario = 50;
    e.datos.otros_fijos[0].valor = 7; e.datos.otros_fijos[3] = { nombre: 'X', valor: 3 };
    assert.equal(T.calcular(e).datos.totalCostosFijos, 160);
  });
  test('periodo año vs último trimestre', () => {
    const e = conVentas(nuevo(), ONCE); e.datos.costos_variables.materiales = 99e6; e.datos.costos_variables.otros = 1e6;
    let r = T.calcular(e).datos;
    cerca(r.ventasPeriodo, 660e6); cerca(r.pctCVCalculado, 100 / 660); cerca(r.pctCVUsado, 100 / 660);
    e.datos.periodo = T.PERIODO_TRIM;
    r = T.calcular(e).datos;
    cerca(r.ventasPeriodo, 300e6); cerca(r.pctCVCalculado, 100 / 300);
  });
  test('% calculado vacío si no hay ventas en el periodo (división por cero)', () => {
    const e = nuevo(); e.datos.costos_variables.materiales = 5;
    assert.equal(T.calcular(e).datos.pctCVCalculado, null);
  });
  test('modo empezando: % por categorías (valor Medio) + datáfono; sin categoría no entra', () => {
    const e = nuevo(); e.inicio.modo = T.MODO_NO; e.datos.pct_datafono = 0.05;
    e.datos.tratamientos[0] = { nombre: 'A', precio: 100, cantidad: 10, horas: 1, categoria: 'Resinas y operatoria' };   // 16%
    e.datos.tratamientos[1] = { nombre: 'B', precio: 1000, cantidad: 1, horas: 1, categoria: 'Implantes y rehabilitación sobre implantes' }; // 35%
    e.datos.tratamientos[2] = { nombre: 'C', precio: 500, cantidad: 4, horas: 1, categoria: '' };
    const r = T.calcular(e).datos;
    assert.deepEqual(r.pctCategoria.slice(0, 3), [0.16, 0.35, null]);
    cerca(r.pctCVUsado, (1000 * 0.16 + 1000 * 0.35) / 2000 + 0.05);
  });
  test('modo histórico: la categoría no da % y se usa el % calculado', () => {
    const e = conVentas(nuevo(), ONCE); e.datos.tratamientos[0].categoria = 'Endodoncia'; e.datos.costos_variables.materiales = 66e6;
    const r = T.calcular(e).datos;
    assert.equal(r.pctCategoria[0], null); cerca(r.pctCVUsado, 0.1);
  });
  test('modo empezando sin categorías: % vacío; datáfono vacío cuenta como 0', () => {
    const e = nuevo(); e.inicio.modo = T.MODO_NO;
    e.datos.tratamientos[0] = { nombre: 'A', precio: 100, cantidad: 10, horas: 1, categoria: '' };
    assert.equal(T.calcular(e).datos.pctCVUsado, null);
    e.datos.tratamientos[0].categoria = 'Endodoncia'; e.datos.pct_datafono = null;
    cerca(T.calcular(e).datos.pctCVUsado, 0.15);
  });
});

/* ════════ 3. Meta ════════ */
function metaBase() {
  const e = conVentas(nuevo(), ONCE);               // ventas año 720 M
  e.datos.costos_fijos.arriendo = 10e6;
  e.datos.costos_variables.materiales = 198e6;      // 30% de 660 M
  e.datos.dias_semana = 5;
  return e;
}
describe('Meta', () => {
  test('meta mensual, anual, semana y día', () => {
    const e = metaBase(); e.meta.crecimiento = 0.1;
    const m = T.calcular(e).meta;
    cerca(m.ventas2026, 720e6); cerca(m.metaMensual, 66e6); cerca(m.metaAnual, 792e6); cerca(m.metaSemana, 16.5e6); cerca(m.metaDia, 3.3e6);
  });
  test('sin crecimiento: meta vacía y diagnóstico "Completa tus datos"', () => {
    const m = T.calcular(metaBase()).meta;
    assert.equal(m.metaMensual, null); assert.equal(m.metaDia, null); assert.equal(m.pctUtilidad, null);
    assert.equal(m.diagnostico, X.diagCompleta);
  });
  test('crecimiento 0% es un dato (no vacío)', () => {
    const e = metaBase(); e.meta.crecimiento = 0;
    cerca(T.calcular(e).meta.metaMensual, 60e6);
  });
  test('meta por día vacía si días está vacío o en 0', () => {
    const e = metaBase(); e.meta.crecimiento = 0.1; e.datos.dias_semana = null;
    assert.equal(T.calcular(e).meta.metaDia, null);
    e.datos.dias_semana = 0; assert.equal(T.calcular(e).meta.metaDia, null);
  });
  test('Paso 2: margen, ventas mínimas, utilidad y diagnóstico OK (semáforo verde)', () => {
    const e = metaBase(); e.meta.crecimiento = 0.1;
    const m = T.calcular(e).meta;
    cerca(m.pctCV, 0.3); cerca(m.margen, 0.7); cerca(m.ventasMinimas, 10e6 / 0.5);
    cerca(m.utilidadMensual, 66e6 * 0.7 - 10e6); cerca(m.pctUtilidad, (66e6 * 0.7 - 10e6) / 66e6); cerca(m.utilidadAnual, (66e6 * 0.7 - 10e6) * 12);
    cerca(m.crecimientoMinimo, 0);                  // máx(0, 20M×12/720M − 1)
    assert.equal(m.diagnostico, 'Tu meta deja la utilidad que esperas');
    assert.equal(m.semPctUtilidad, 'verde');
  });
  test('No alcanza: sube el crecimiento al menos a X% (semáforo rojo)', () => {
    const e = metaBase(); e.datos.costos_fijos.arriendo = 40e6; e.meta.crecimiento = 0.05;
    const m = T.calcular(e).meta;
    cerca(m.ventasMinimas, 80e6); cerca(m.crecimientoMinimo, 80e6 * 12 / 720e6 - 1);
    assert.equal(m.diagnostico, 'No alcanza: sube el crecimiento al menos a 33% o revisa precios y costos');
    assert.equal(m.semPctUtilidad, 'rojo');
  });
  test('justo en la utilidad esperada (tolerancia 0,00001) cuenta como OK', () => {
    const e = metaBase(); e.datos.costos_fijos.arriendo = 66e6 * 0.5; e.meta.crecimiento = 0.1;   // utilidad exactamente 20%
    const m = T.calcular(e).meta;
    cerca(m.pctUtilidad, 0.2); assert.equal(m.diagnostico, X.diagOk); assert.equal(m.semPctUtilidad, 'verde');
  });
  test('utilidad esperada vacía: "Escribe la utilidad que esperas", sin ventas mínimas ni semáforo', () => {
    const e = metaBase(); e.meta.crecimiento = 0.1; e.meta.utilidad = null;
    const m = T.calcular(e).meta;
    assert.equal(m.ventasMinimas, null); assert.equal(m.diagnostico, X.diagUtilidad); assert.equal(m.semPctUtilidad, null);
  });
  test('margen ≤ utilidad: "No se logra" y diagnóstico "revisa precios y costos"', () => {
    const e = metaBase(); e.datos.costos_variables.materiales = 528e6; e.meta.crecimiento = 0.1;   // 80% → margen 20% = utilidad
    const m = T.calcular(e).meta;
    assert.equal(m.ventasMinimas, 'No se logra: costos variables muy altos');
    assert.equal(m.crecimientoMinimo, null);
    assert.equal(m.diagnostico, 'No alcanza: revisa precios y costos');
  });
  test('costos fijos en 0: ventas mínimas vacías', () => {
    const e = metaBase(); e.datos.costos_fijos.arriendo = null; e.meta.crecimiento = 0.1;
    assert.equal(T.calcular(e).meta.ventasMinimas, null);
  });
  test('crecimientos históricos y las cuatro lecturas', () => {
    const e = metaBase(); e.datos.ventas_2023 = 500e6; e.datos.ventas_2024 = 550e6; e.datos.ventas_2025 = 600e6;
    e.meta.crecimiento = 0.1;
    let m = T.calcular(e).meta;
    cerca(m.crecimientos[0], 0.1); cerca(m.crecimientos[1], 600 / 550 - 1); cerca(m.crecimientos[2], 0.2);
    cerca(m.crecimientoHistorico, (0.1 + 600 / 550 - 1 + 0.2) / 3);
    assert.equal(m.lectura, X.lecturaLinea);
    e.meta.crecimiento = 0.15; assert.equal(T.calcular(e).meta.lectura, X.lecturaEncima);
    e.meta.crecimiento = 0.35; assert.equal(T.calcular(e).meta.lectura, X.lecturaDoble);
    e.datos.ventas_2023 = 900e6; e.datos.ventas_2024 = 700e6; e.datos.ventas_2025 = 720e6;   // promedio ≤ 0
    e.meta.crecimiento = 0.125;
    assert.equal(T.calcular(e).meta.lectura, 'Tu consultorio no ha crecido: crecer 13% exige cambios concretos');
  });
  test('lectura vacía sin histórico o sin crecimiento; crecimiento solo con datos y denominador > 0', () => {
    const e = metaBase(); e.meta.crecimiento = 0.1;
    assert.equal(T.calcular(e).meta.lectura, null);
    e.datos.ventas_2024 = 100; e.datos.ventas_2023 = 0;
    const m = T.calcular(e).meta;
    assert.equal(m.crecimientos[0], null); assert.equal(m.crecimientoHistorico, null);
    e.datos.ventas_2025 = 600e6; e.meta.crecimiento = null;
    assert.equal(T.calcular(e).meta.lectura, null);
  });
  test('modo empezando: "No aplica", la meta son las ventas mínimas', () => {
    const e = metaBase(); e.inicio.modo = T.MODO_NO; e.meta.crecimiento = 0.5;
    e.datos.tratamientos[0] = { nombre: 'A', precio: 100, cantidad: 10, horas: 1, categoria: 'Resinas y operatoria' };
    e.datos.pct_datafono = 0.04;   // 16% + 4% = 20% → margen 80%
    const m = T.calcular(e).meta;
    assert.equal(m.ventas2026, 'No aplica'); assert.equal(m.crecimientoMinimo, 'No aplica');
    cerca(m.ventasMinimas, 10e6 / 0.6); cerca(m.metaMensual, 10e6 / 0.6);
    cerca(m.pctUtilidad, 0.2); assert.equal(m.diagnostico, X.diagOk);
    assert.deepEqual(m.crecimientos, [null, null, null]);
  });
  test('modo empezando con "No se logra": meta vacía', () => {
    const e = metaBase(); e.inicio.modo = T.MODO_NO;
    e.datos.tratamientos[0] = { nombre: 'A', precio: 100, cantidad: 10, horas: 1, categoria: 'Armonización facial' };
    e.datos.pct_datafono = 0.3;    // 85% → margen 15% < 20%
    const m = T.calcular(e).meta;
    assert.equal(m.ventasMinimas, X.noSeLogra); assert.equal(m.metaMensual, null);
    assert.equal(m.diagnostico, X.diagCompleta);
  });
});

/* ════════ 4. Tratamientos ════════ */
describe('Tratamientos', () => {
  function tratBase() {
    const e = metaBase(); e.meta.crecimiento = 0.1;   // meta 66 M; hoy 60 M → factor 1,1
    e.datos.horas_mes = 160; e.inicio.unidades = 2;
    e.datos.tratamientos[0] = { nombre: 'Resina', precio: 200000, cantidad: 25, horas: 1, categoria: '' };
    e.datos.tratamientos[1] = { nombre: 'Corona', precio: 1500000, cantidad: 7, horas: 2, categoria: '' };
    return e;
  }
  test('factor, meta al mes redondeada hacia arriba, meta por semana', () => {
    const t = T.calcular(tratBase()).tratamientos;
    cerca(t.vendesHoy, 60e6); cerca(t.factor, 1.1);
    assert.equal(t.filas[0].metaMes, 28);   // 27,5 → 28
    assert.equal(t.filas[1].metaMes, 8);    // 7,7 → 8
    cerca(t.filas[0].metaSemana, 7);
    cerca(t.filas[0].ventasHoy, 5e6);
  });
  test('tu cantidad vacía usa la meta; con valor la reemplaza', () => {
    const e = tratBase(); e.tratamientos.tu_cantidad[1] = 12;
    const t = T.calcular(e).tratamientos;
    assert.equal(t.filas[0].cantidadFinal, 28); assert.equal(t.filas[1].cantidadFinal, 12);
    cerca(t.filas[1].ventasFinal, 18e6); cerca(t.filas[1].horasMes, 24);
    assert.equal(t.totales.cantidadFinal, 40); cerca(t.totales.ventasFinal, 28 * 200000 + 18e6); cerca(t.totales.horasMes, 52);
    cerca(t.cumplimiento, (5.6e6 + 18e6) / 66e6); assert.equal(t.semCumplimiento, 'rojo');
    cerca(t.horasAbiertas, 320); cerca(t.usoAgenda, 52 / 320); assert.equal(t.semUsoAgenda, 'verde');
    assert.equal(t.diagnostico, X.agendaOk);
  });
  test('fila sin nombre no tiene cantidad final aunque tenga tu cantidad', () => {
    const e = tratBase(); e.datos.tratamientos[2] = { nombre: '', precio: 100, cantidad: 3, horas: 1, categoria: '' }; e.tratamientos.tu_cantidad[2] = 9;
    const f = T.calcular(e).tratamientos.filas[2];
    assert.equal(f.metaMes, 4); assert.equal(f.cantidadFinal, null); assert.equal(f.ventasFinal, null);
  });
  test('cumplimiento verde desde 100%; vacío si no hay ventas con tratamientos', () => {
    const e = tratBase(); e.tratamientos.tu_cantidad[1] = 50;
    assert.equal(T.calcular(e).tratamientos.semCumplimiento, 'verde');
    assert.equal(T.calcular(metaBase()).tratamientos.cumplimiento, null);
  });
  test('agenda: no alcanza, tope vacío y sin horas abiertas', () => {
    const e = tratBase(); e.datos.horas_mes = 20;
    let t = T.calcular(e).tratamientos;
    assert.equal(t.diagnostico, X.agendaNo); assert.equal(t.semUsoAgenda, 'rojo');
    e.tratamientos.tope = null; t = T.calcular(e).tratamientos;
    assert.equal(t.diagnostico, 'Define tu tope'); assert.equal(t.semUsoAgenda, 'rojo');   // como Excel: tope vacío = 0
    e.datos.horas_mes = null; t = T.calcular(e).tratamientos;
    assert.equal(t.horasAbiertas, 0); assert.equal(t.usoAgenda, null); assert.equal(t.diagnostico, X.agendaCompleta); assert.equal(t.semUsoAgenda, null);
  });
  test('justo en el tope cuenta como "alcanza"', () => {
    const e = tratBase(); e.tratamientos.tu_cantidad[0] = 0; e.tratamientos.tu_cantidad[1] = 136;   // 272 h de 320 = 85%
    const t = T.calcular(e).tratamientos; cerca(t.usoAgenda, 0.85); assert.equal(t.diagnostico, X.agendaOk);
  });
  test('rótulos cambian según el modo', () => {
    assert.deepEqual(T.calcular(nuevo()).tratamientos.rotulos, { vendesHoy: 'Lo que vendes hoy al mes', hoyAlMes: 'Hoy al mes', ventasHoy: 'Ventas hoy' });
    const e = nuevo(); e.inicio.modo = T.MODO_NO;
    assert.deepEqual(T.calcular(e).tratamientos.rotulos, { vendesHoy: 'Ventas de tus tratamientos al mes', hoyAlMes: 'Plan al mes', ventasHoy: 'Ventas del plan' });
  });
  test('modo empezando: lo que se vende hoy es el total de ventas del plan', () => {
    const e = tratBase(); e.inicio.modo = T.MODO_NO; e.datos.tratamientos[0].categoria = 'Resinas y operatoria';
    const t = T.calcular(e).tratamientos;
    cerca(t.vendesHoy, 5e6 + 10.5e6);
  });
});

/* ════════ 5. Tratamientos vendidos ════════ */
describe('Tratamientos vendidos', () => {
  test('totales y semáforos verde / amarillo / rojo, solo con meta > 0', () => {
    const e = metaBase(); e.meta.crecimiento = 0;   // factor 1
    e.datos.tratamientos[0] = { nombre: 'A', precio: 1, cantidad: 10, horas: 1, categoria: '' };
    e.datos.tratamientos[1] = { nombre: 'B', precio: 1, cantidad: null, horas: 1, categoria: '' };   // sin meta
    e.vendidos[0][0] = 10; e.vendidos[0][1] = 9; e.vendidos[0][2] = 8; e.vendidos[1][0] = 4;
    const v = T.calcular(e).vendidos;
    assert.equal(v.filas[0].metaAlMes, 10);
    assert.deepEqual(v.filas[0].semaforos.slice(0, 4), ['verde', 'amarillo', 'rojo', null]);
    assert.equal(v.filas[1].semaforos[0], null);
    assert.equal(v.filas[0].totalAnio, 27);
    assert.equal(v.totalMes[0], 14); assert.equal(v.metaTotal, 10); assert.equal(v.totalAnio, 31);
    assert.equal(v.semTotalMes[0], 'verde'); assert.equal(v.semTotalMes[2], 'rojo');
    assert.equal(v.semTotalMes[5], null);   // mes sin datos: no se pinta
  });
});

/* ════════ 6. Tablero ════════ */
describe('Tablero', () => {
  function tab() {
    const e = metaBase(); e.meta.crecimiento = 0;       // meta 60 M
    e.datos.horas_mes = 100; e.inicio.unidades = 2;
    e.datos.tratamientos[0] = { nombre: 'A', precio: 1, cantidad: 10, horas: 1, categoria: '' };
    e.tablero.ventas[0] = 60e6; e.tablero.ventas[1] = 54e6; e.tablero.ventas[2] = 30e6;
    e.tablero.horas[0] = 150;
    e.vendidos[0][0] = 12; e.vendidos[0][1] = 9;
    return e;
  }
  test('cumplimiento del mes y acumulado, meta acumulada solo en meses con ventas', () => {
    const f = T.calcular(tab()).tablero.filas;
    cerca(f[0].cumplMes, 1); assert.equal(f[0].semCumplMes, 'verde');
    cerca(f[1].cumplMes, 0.9); assert.equal(f[1].semCumplMes, 'amarillo');
    cerca(f[2].cumplMes, 0.5); assert.equal(f[2].semCumplMes, 'rojo');
    cerca(f[1].ventasAcum, 114e6); cerca(f[1].metaAcum, 120e6); cerca(f[1].cumplAcum, 0.95); assert.equal(f[1].semCumplAcum, 'amarillo');
    assert.equal(f[3].ventasAcum, null); assert.equal(f[3].metaAcum, null); assert.equal(f[3].cumplAcum, null);
  });
  test('tratamientos, ticket y ocupación', () => {
    const f = T.calcular(tab()).tablero.filas;
    assert.equal(f[0].tratVendidos, 12); assert.equal(f[0].metaTrat, 10); cerca(f[0].cumplTrat, 1.2); cerca(f[0].ticket, 5e6);
    assert.equal(f[2].tratVendidos, null); assert.equal(f[2].ticket, null);     // total 0 = vacío
    cerca(f[0].horasAbiertas, 200); cerca(f[0].ocupacion, 0.75); assert.equal(f[1].ocupacion, null);
  });
  test('semáforo de ocupación: verde hasta el tope de uso, rojo si lo pasa', () => {
    const e = tab();                                   // 200 h abiertas, tope 85%
    e.tablero.horas[0] = 160; e.tablero.horas[1] = 170; e.tablero.horas[2] = 180;   // 80%, 85%, 90%
    let f = T.calcular(e).tablero.filas;
    assert.equal(f[0].semOcupacion, 'verde'); assert.equal(f[1].semOcupacion, 'verde'); assert.equal(f[2].semOcupacion, 'rojo');
    assert.equal(f[3].semOcupacion, null);             // sin horas con paciente: sin color
    e.tratamientos.tope = null;                        // sin tope definido: sin color
    f = T.calcular(e).tablero.filas;
    assert.equal(f[0].semOcupacion, null); assert.equal(f[2].semOcupacion, null);
  });
  test('umbrales editables', () => {
    const e = tab(); e.tablero.verde = 0.9; e.tablero.amarillo = 0.5;
    const f = T.calcular(e).tablero.filas;
    assert.equal(f[1].semCumplMes, 'verde'); assert.equal(f[2].semCumplMes, 'amarillo');
  });
  test('gráfica: meta acumulada de los 12 meses y ventas acumuladas con huecos', () => {
    const g = T.calcular(tab()).tablero.grafica;
    cerca(g.metaAcumulada[11], 720e6); cerca(g.ventasAcumuladas[2], 144e6); assert.equal(g.ventasAcumuladas[3], null);
  });
  test('sin meta, nada de cumplimientos', () => {
    const e = tab(); e.meta.crecimiento = null;
    const f = T.calcular(e).tablero.filas;
    assert.equal(f[0].cumplMes, null); assert.equal(f[0].metaAcum, null); cerca(f[0].ventasAcum, 60e6);
  });
});

/* ════════ 7. 2026 vs 2027 ════════ */
describe('2026 vs 2027', () => {
  test('meses, diciembre con promedio y totales solo de meses registrados', () => {
    const e = metaBase(); e.meta.crecimiento = 0.1;    // meta 66 M
    e.tablero.ventas[0] = 11e6; e.tablero.ventas[1] = 18e6;
    const c = T.calcular(e).comparativo;
    cerca(c.filas[0].metaVs2026, 66 / 10 - 1);
    cerca(c.filas[0].realVs2026, 0.1); assert.equal(c.filas[0].semRealVs2026, 'verde');
    cerca(c.filas[1].realVs2026, -0.1); assert.equal(c.filas[1].semRealVs2026, 'rojo');
    cerca(c.filas[11].ventas2026, 60e6);              // diciembre vacío → promedio
    cerca(c.totales.ventas2026, 720e6); cerca(c.totales.meta2027, 792e6); cerca(c.totales.metaVs2026, 0.1);
    cerca(c.totales.real2027, 29e6); cerca(c.totales.realVs2026, 29 / 30 - 1); cerca(c.totales.realVsMeta, 29 / 132);
    assert.equal(c.totales.semRealVsMeta, 'rojo');
  });
  test('real frente a la meta: verde ≥100%, amarillo ≥90%', () => {
    const e = metaBase(); e.meta.crecimiento = 0;
    e.tablero.ventas[0] = 60e6; e.tablero.ventas[1] = 55e6;
    const f = T.calcular(e).comparativo.filas;
    assert.equal(f[0].semRealVsMeta, 'verde'); assert.equal(f[1].semRealVsMeta, 'amarillo');
  });
  test('modo empezando: diciembre 2026 vacío no usa promedio', () => {
    const e = metaBase(); e.inicio.modo = T.MODO_NO;
    assert.equal(T.calcular(e).comparativo.filas[11].ventas2026, null);
  });
  test('diciembre escrito se usa tal cual', () => {
    const e = metaBase(); e.datos.ventas2026[11] = 5;
    assert.equal(T.calcular(e).comparativo.filas[11].ventas2026, 5);
  });
});

/* ════════ 8. Revisión trimestral ════════ */
describe('Revisión trimestral', () => {
  function rev() {
    const e = metaBase(); e.meta.crecimiento = 0;   // meta 60 M, cf 10 M, plan 30%
    e.tablero.ventas[0] = 50e6; e.tablero.ventas[1] = 50e6; e.tablero.ventas[2] = 50e6;
    return e;
  }
  test('en línea con el plan (dentro de medio punto)', () => {
    const e = rev(); e.revision.costos_variables[0] = 45.6e6;   // 30,4%
    const q = T.calcular(e).revision.trimestres[0];
    cerca(q.ventas, 150e6); cerca(q.pctReal, 0.304); cerca(q.pctPlan, 0.3);
    assert.equal(q.lectura, 'En línea con el plan'); assert.equal(q.semLectura, 'verde');
    cerca(q.utilidadPctReal, (60e6 * (1 - 0.304) - 10e6) / 60e6);
    cerca(q.ventasMantener, 10e6 / (1 - 0.304 - 0.2));
  });
  test('subieron frente al plan', () => {
    const e = rev(); e.revision.costos_variables[0] = 60e6;     // 40%
    const q = T.calcular(e).revision.trimestres[0];
    assert.equal(q.lectura, 'Subieron frente al plan'); assert.equal(q.semLectura, 'rojo');
  });
  test('no se logra sin bajar costos', () => {
    const e = rev(); e.revision.costos_variables[0] = 125e6;
    assert.equal(T.calcular(e).revision.trimestres[0].ventasMantener, 'No se logra sin bajar costos o subir precios');
  });
  test('sin ventas o sin costos del trimestre: vacío', () => {
    const e = rev(); e.revision.costos_variables[1] = 10e6;
    const q = T.calcular(e).revision.trimestres;
    assert.equal(q[0].pctReal, null); assert.equal(q[0].lectura, null);
    assert.equal(q[1].ventas, null); assert.equal(q[1].pctReal, null);
  });
});

/* ════════ 9. Contra el Excel original ════════ */
describe('Coincide con el Excel original (copia recalculada con Microsoft Excel)', () => {
  for (const [k, esperado] of Object.entries(ESPERADO_EXCEL)) {
    test('escenario ' + k + ': ' + esperado.descripcion, () => {
      const r = T.calcular(ESCENARIOS[k]());
      for (const [ruta, valor] of Object.entries(esperado.valores)) {
        const real = ruta.split('.').reduce((o, p) => (o == null ? undefined : o[p]), r);
        cerca(real === null ? '' : real, valor, ruta);
      }
    });
  }
});

/* ════════ 10. Año modificable ════════ */
describe('Año modificable (año meta Y, año base Y−1)', () => {
  test('periodos según el año', () => {
    assert.deepEqual(T.periodos(2027), [T.PERIODO_TRIM, T.PERIODO_ANIO]);
    assert.deepEqual(T.periodos(2031), ['Último trimestre (sep–nov 2030)', 'Año (ene–nov 2030)']);
  });
  test('estado inicial de otro año: su periodo y su año', () => {
    const e = T.estadoInicial(2030);
    assert.equal(e.anio, 2030); assert.equal(e.datos.periodo, 'Último trimestre (sep–nov 2029)');
    assert.equal(T.estadoInicial().anio, 2027);
  });
  test('datos guardados de 2027 sin campo "anio" siguen funcionando igual', () => {
    const viejo = JSON.parse(JSON.stringify(ESCENARIOS.A())); delete viejo.anio;
    const r = T.calcular(viejo);
    assert.equal(r.anio, 2027); assert.equal(r.anioBase, 2026);
    cerca(r.meta.metaMensual, ESPERADO_EXCEL.A.valores['meta.metaMensual']);
  });
  test('los mismos datos en otro año dan los mismos resultados (la lógica no cambia)', () => {
    for (const k of Object.keys(ESCENARIOS)) {
      const a = T.calcular(ESCENARIOS[k](), 2027), b = T.calcular(ESCENARIOS[k](), 2032);
      assert.equal(b.anio, 2032); assert.equal(b.anioBase, 2031);
      cerca(b.meta.metaMensual === null ? '' : b.meta.metaMensual, a.meta.metaMensual === null ? '' : a.meta.metaMensual, k);
      cerca(b.datos.ventasPeriodo, a.datos.ventasPeriodo, k + ' periodo');
      assert.equal(b.meta.diagnostico, a.meta.diagnostico);
    }
  });
  test('el periodo guardado se adapta al año (año o trimestre)', () => {
    const e = ESCENARIOS.C();            // último trimestre
    const n = T.normalizar(e, 2029);
    assert.equal(n.datos.periodo, 'Último trimestre (sep–nov 2028)');
    cerca(T.calcular(e, 2029).datos.ventasPeriodo, T.calcular(e).datos.ventasPeriodo);
    assert.equal(T.normalizar(ESCENARIOS.A(), 2029).datos.periodo, 'Año (ene–nov 2028)');
  });
  test('traer datos del año anterior', () => {
    const prev = ESCENARIOS.A();          // 2027, con ventas del Tablero ene–abr
    const n = T.traerDelAnterior(prev, 2028);
    assert.equal(n.anio, 2028);
    assert.equal(n.inicio.unidades, 2); assert.equal(n.datos.horas_mes, 192); assert.equal(n.datos.dias_semana, 6);
    assert.deepEqual(n.datos.costos_fijos, prev.datos.costos_fijos);
    assert.deepEqual(n.datos.otros_fijos, prev.datos.otros_fijos);
    assert.deepEqual(n.datos.costos_variables, prev.datos.costos_variables);
    assert.deepEqual(n.datos.tratamientos, prev.datos.tratamientos);
    assert.equal(n.datos.periodo, 'Año (ene–nov 2027)');
    assert.deepEqual(n.datos.ventas2026.slice(0, 5), [47000000, 52500000, 58900000, 55000000, null]);
    assert.equal(n.datos.ventas_2023, 430000000); assert.equal(n.datos.ventas_2024, 470000000);
    cerca(n.datos.ventas_2025, ESPERADO_EXCEL.A.valores['datos.ventasAnio']);
    // Lo del año nuevo arranca limpio, con los valores iniciales del libro
    assert.equal(n.meta.crecimiento, null); assert.equal(n.meta.utilidad, 0.2); assert.equal(n.tratamientos.tope, 0.85);
    assert.deepEqual(n.tablero.ventas, Array(12).fill(null)); assert.deepEqual(n.tratamientos.tu_cantidad, Array(10).fill(null));
    assert.equal(n.vendidos[0][0], null);
    // y no cambia el año anterior
    assert.equal(prev.tablero.ventas[0], 47000000); assert.equal(prev.meta.crecimiento, 0.15);
  });
  test('traer de un año vacío no inventa datos', () => {
    const n = T.traerDelAnterior(null, 2030);
    assert.equal(n.datos.ventas2026[0], null); assert.equal(n.datos.ventas_2025, null); assert.equal(n.datos.horas_mes, null);
  });
});

/* ════════ 11. Año en curso (regla compartida con el módulo de Metas) ════════ */
describe('Año en curso por defecto', () => {
  test('enero–octubre: el año en curso; noviembre–diciembre: el siguiente', () => {
    assert.equal(T.anioEnCurso(new Date(2028, 0, 15)), 2028);
    assert.equal(T.anioEnCurso(new Date(2028, 9, 31)), 2028);
    assert.equal(T.anioEnCurso(new Date(2028, 10, 1)), 2029);
    assert.equal(T.anioEnCurso(new Date(2028, 11, 31)), 2029);
  });
  test('nunca antes del primer año del sistema (2027)', () => {
    assert.equal(T.anioEnCurso(new Date(2026, 5, 1)), 2027);
    assert.equal(T.anioEnCurso(new Date(2026, 11, 2)), 2027);
    assert.equal(T.ANIO_PRIMERO, 2027);
  });
  test('el selector llega hasta 5 años después del año en curso', () => {
    assert.equal(T.anioMaximo(new Date(2026, 11, 2)), 2041);
    assert.equal(T.anioMaximo(new Date(2030, 3, 1)), 2045);
    assert.equal(T.anioMaximo(new Date(2030, 11, 1)), 2045);
  });
});
