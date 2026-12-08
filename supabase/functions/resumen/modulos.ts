// Resumen semanal: cómo va cada módulo de las dos empresas (lo usa index.ts).
// Pedido del Dr. Leo (8 dic 2026): el reporte semanal de cualquier módulo llega al CEO y a la gerente general.
// Funciones puras, sin conexión: reciben los datos ya leídos.
type Obj = Record<string, any>;
export type Tablas = { solicitudes: Obj[] | null; cuentas: Obj[] | null; directrices: Obj[] | null };
export type Fila = [string, string, boolean?];              // [texto, valor, ¿en rojo?]
export type Bloque = { titulo: string; filas: Fila[] };

export const CLAVES_MODULOS = [
  "mkt_contenido", "lab_mkt_contenido", "mkt_campanas", "lab_mkt_campanas",
  "lab_inventario", "lab_equipos", "fac_caja_ips", "fac_caja_lab", "gh_ausencias", "audc_auditorias",
  "aseo_cierre_ips", "aseo_cierre_lab", "aseo_calif_ips", "aseo_calif_lab", "aseo_compras_ips", "aseo_compras_lab",
  "unidades_lista", "unidades_reg", "unidades_calif", "unidades_compras",
];

const lista = (v: any): Obj[] => (Array.isArray(v) ? v : []).filter((x) => x && typeof x === "object");
const plata = (v: number) => "$" + Math.round(v || 0).toLocaleString("es-CO");
const suma = (l: Obj[]) => l.reduce((a, x) => a + (Number(x.valor) || 0), 0);
const prom = (l: Obj[]) => l.length ? (l.reduce((a, x) => a + (Number(x.estrellas) || 0), 0) / l.length).toFixed(1).replace(".", ",") + " de 5 ★" : "sin calificar";

export function porModulo(D: Obj, T: Tablas, H: string, ini: string, fin: string): Bloque[] {
  const enSem = (f: any) => { const x = String(f || "").slice(0, 10); return x >= ini && x <= fin; };
  const n = (l: Obj[]) => String(l.length);
  const B: Bloque[] = [];

  for (const [e, nom] of [["ips", "Clínica"], ["lab", "Laboratorio"]]) {
    const C = lista(D[e === "ips" ? "mkt_contenido" : "lab_mkt_contenido"]), K = lista(D[e === "ips" ? "mkt_campanas" : "lab_mkt_campanas"]);
    const atras = C.filter((p) => p.estado !== "publicado" && p.fecha && p.fecha < H), mej = K.filter((x) => x.mejoras && x.mejoraEstado !== "aplicada");
    B.push({ titulo: `📣 Marketing · ${nom}`, filas: [
      ["Piezas publicadas en la semana", n(C.filter((p) => p.estado === "publicado" && enSem(p.fecha)))],
      ["Piezas atrasadas sin publicar", n(atras), atras.length > 0],
      ["Mejoras de campañas por aplicar", n(mej)],
    ] });
  }

  const caja: Fila[] = [];
  for (const [e, nom] of [["ips", "Clínica"], ["lab", "Laboratorio"]]) {
    const c: Obj = D["fac_caja_" + e] || {}, disp = suma(lista(c.entregas)) - suma(lista(c.gastos));
    caja.push([`Caja menor ${nom}: disponible`, plata(disp), disp < 0]);
    caja.push([`Caja menor ${nom}: gastado en la semana`, plata(suma(lista(c.gastos).filter((g) => enSem(g.fecha))))]);
  }
  B.push({ titulo: "🧾 Facturación", filas: caja });

  const bajos = lista(D.lab_inventario).filter((m) => Number(m.min) > 0 && (Number(m.stock) || 0) <= Number(m.min));
  const mant = lista(D.lab_equipos).filter((x) => x.proximo && x.proximo < H);
  B.push({ titulo: "🦷 Laboratorio", filas: [["Materiales en el mínimo o por debajo", n(bajos), bajos.length > 0], ["Equipos con mantenimiento vencido", n(mant), mant.length > 0]] });

  const gh: Fila[] = [["Personas ausentes hoy", n(lista(D.gh_ausencias).filter((a) => a.desde <= H && a.hasta >= H))]];
  if (T.solicitudes) {
    const pend = T.solicitudes.filter((s) => s.estado === "pendiente"), fis = T.solicitudes.filter((s) => s.tipo === "incapacidad" && s.estado !== "rechazada" && !s.fisica_entregada);
    gh.push(["Permisos e incapacidades por responder", n(pend), pend.length > 0], ["Incapacidades sin entregar en físico", n(fis), fis.length > 0]);
  }
  B.push({ titulo: "🧑‍💼 Gestión Humana", filas: gh });

  B.push({ titulo: "🩺 Auditoría clínica", filas: [["Auditorías hechas en la semana", n(lista(D.audc_auditorias).filter((a) => enSem(a.fecha)))]] });

  for (const [e, nom] of [["ips", "Clínica"], ["lab", "Laboratorio"]]) {
    const comp = lista(D["aseo_compras_" + e]).filter((x) => x.estado === "pendiente");
    B.push({ titulo: `🧹 Aseo y servicios generales · ${nom}`, filas: [
      ["Días con reporte cerrado", n(lista(D["aseo_cierre_" + e]).filter((x) => enSem(x.fecha)))],
      ["Calificación de la semana", prom(lista(D["aseo_calif_" + e]).filter((x) => enSem(x.fecha)))],
      ["Compras de insumos por aprobar", n(comp), comp.length > 0],
    ] });
  }
  const uc = lista(D.unidades_compras).filter((x) => x.estado === "pendiente");
  B.push({ titulo: "🪥 Aseo de unidades y cubículos", filas: [
    ["Unidades activas", n(lista(D.unidades_lista).filter((u) => u.activa !== false))],
    ["Reportes de la semana", n(lista(D.unidades_reg).filter((r) => enSem(r.fecha)))],
    ["Calificación de la semana", prom(lista(D.unidades_calif).filter((x) => enSem(x.fecha)))],
    ["Compras de insumos por aprobar", n(uc), uc.length > 0],
  ] });

  if (T.cuentas) {
    const rev = T.cuentas.filter((c) => c.estado === "pendiente"), pag = T.cuentas.filter((c) => c.estado === "aprobada");
    B.push({ titulo: "👩‍⚕️ Profesionales y cuentas de cobro", filas: [["Cuentas por revisar", n(rev), rev.length > 0], ["Cuentas aprobadas por pagar", pag.length ? `${pag.length} · ${plata(suma(pag))}` : "0"]] });
  }
  if (T.directrices) {
    const ab = T.directrices.filter((d) => d.estado !== "cumplida"), ven = ab.filter((d) => d.limite && new Date(d.limite).getTime() < Date.now());
    B.push({ titulo: "🎯 Directrices y observaciones", filas: [["Abiertas", n(ab)], ["Vencidas sin cumplir", n(ven), ven.length > 0], ["Cumplidas en la semana", n(T.directrices.filter((d) => d.estado === "cumplida" && enSem(d.cumplido)))]] });
  }
  return B;
}

export function modulosHtml(B: Bloque[]): string {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Obj)[c]);
  return `<div style="font-size:16px;font-weight:bold;color:#6b5428;margin:18px 0 0">📋 Cómo va cada módulo</div>` + B.map((b) =>
    `<div style="border:1px solid #ead9b0;border-radius:12px;padding:12px 16px;margin-top:10px"><div style="font-size:14.5px;font-weight:bold;color:#6b5428;margin-bottom:4px">${esc(b.titulo)}</div><table style="width:100%;border-collapse:collapse">` +
    b.filas.map(([k, v, rojo]) => `<tr><td style="padding:5px 0;color:#6b675e;font-size:13px">${esc(k)}</td><td style="padding:5px 0;font-size:14px;text-align:right;font-weight:bold;color:${rojo ? "#a5372b" : "#2b2a26"}">${esc(v)}</td></tr>`).join("") + `</table></div>`).join("");
}
