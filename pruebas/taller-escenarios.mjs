/* Juegos de datos de ejemplo del Taller de Metas 2027 (clínica realista).
   Se usan en las pruebas unitarias y en la verificación contra el Excel original. */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const T = require('../taller-calculos.js');

const TRAT = [
  ['Valoración y profilaxis', 120000, 60, 0.75, 'Consulta, prevención y control'],
  ['Resina', 180000, 45, 1, 'Resinas y operatoria'],
  ['Endodoncia', 650000, 10, 1.5, 'Endodoncia'],
  ['Corona en zirconio', 1400000, 8, 2, 'Con laboratorio (coronas, incrustaciones, prótesis)'],
  ['Implante', 3800000, 3, 2.5, 'Implantes y rehabilitación sobre implantes'],
  ['Blanqueamiento', 700000, 6, 1.25, 'Estética sin laboratorio']
];

function base() {
  const e = T.estadoInicial();
  e.datos.periodo = T.PERIODO_ANIO;   // los escenarios se calcularon en Excel con el periodo del año
  e.inicio.unidades = 2; e.inicio.odontologos = 3;
  e.datos.horas_mes = 192; e.datos.dias_semana = 6;
  [38500000, 41200000, 45800000, 43100000, 47900000, 44600000, 39800000, 46300000, 48700000, 50200000, 52400000].forEach((v, i) => { e.datos.ventas2026[i] = v; });
  e.datos.ventas_2023 = 380000000; e.datos.ventas_2024 = 430000000; e.datos.ventas_2025 = 470000000;
  Object.assign(e.datos.costos_fijos, { arriendo: 4500000, nomina: 9800000, servicios: 850000, software: 320000, contador: 900000, administracion: 450000, creditos: 2100000, salario: 6000000, otros: 400000 });
  e.datos.otros_fijos[0] = { nombre: 'Publicidad', valor: 1200000 };
  e.datos.otros_fijos[1] = { nombre: 'Aseo', valor: 600000 };
  Object.assign(e.datos.costos_variables, { materiales: 38000000, laboratorio: 52000000, odontologos: 61000000, datafono: 7500000, otros: 3200000 });
  TRAT.forEach((t, i) => { e.datos.tratamientos[i] = { nombre: t[0], precio: t[1], cantidad: t[2], horas: t[3], categoria: t[4] }; });
  e.meta.crecimiento = 0.15;
  e.tratamientos.tu_cantidad[4] = 5;   // implantes: quiere crecer más
  const vend = [[66, 72, 75, 70], [50, 55, 47, 52], [11, 12, 13, null], [9, 10, 12, 8], [4, 5, 6, 3], [6, 7, 9, 5]];
  vend.forEach((f, i) => f.forEach((q, m) => { e.vendidos[i][m] = q; }));
  [47000000, 52500000, 58900000, 55000000].forEach((v, m) => { e.tablero.ventas[m] = v; });
  [290, 310, 335, 300].forEach((v, m) => { e.tablero.horas[m] = v; });
  e.revision.costos_variables[0] = 58000000;
  e.revision.costos_variables[1] = 20000000;
  return e;
}

/* A. La clínica con histórico (modo Sí, periodo año, diciembre vacío) */
export function escenarioA() { return base(); }

/* B. Consultorio que está empezando (modo No): la meta sale de las ventas mínimas */
export function escenarioB() {
  const e = base();
  e.inicio.modo = T.MODO_NO;
  e.meta.crecimiento = null;
  e.datos.pct_datafono = 0.04;
  e.datos.tratamientos[6] = { nombre: 'Control', precio: 80000, cantidad: 20, horas: 0.5, categoria: '' }; // sin categoría: no entra al %
  return e;
}

/* C. Periodo trimestre, diciembre escrito, crecimiento histórico negativo,
      utilidad exigente, tope vacío y umbrales cambiados */
export function escenarioC() {
  const e = base();
  e.datos.periodo = T.PERIODO_TRIM;
  e.datos.ventas2026[11] = 61000000;
  e.datos.ventas_2023 = 600000000; e.datos.ventas_2024 = 560000000; e.datos.ventas_2025 = 540000000;
  e.datos.costos_variables = { materiales: 12000000, laboratorio: 15500000, odontologos: 17800000, datafono: 2300000, otros: 900000 };
  e.meta.crecimiento = 0.08; e.meta.utilidad = 0.3;
  e.tratamientos.tope = null;
  e.tratamientos.tu_cantidad[0] = 80; e.tratamientos.tu_cantidad[2] = 14;
  e.tablero.verde = 0.95; e.tablero.amarillo = 0.8;
  e.tablero.ventas[11] = 70000000; e.tablero.horas[11] = 360;
  e.revision.costos_variables[3] = 21000000;
  return e;
}

/* D. Costos variables muy altos: margen ≤ utilidad esperada */
export function escenarioD() {
  const e = base();
  e.datos.costos_variables.laboratorio = 250000000;   // 84% de costos variables → margen 16%
  e.datos.costos_variables.odontologos = 120000000;
  return e;
}

export const ESCENARIOS = { A: escenarioA, B: escenarioB, C: escenarioC, D: escenarioD };
