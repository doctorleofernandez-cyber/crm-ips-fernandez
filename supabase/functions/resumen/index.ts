// ════════ Resumen semanal por correo — Sistema de Gestión Empresas Fernández ════════
// Cada lunes a las 7:00 a. m. (hora de Colombia) le llega al CEO y al Gerente general (con copia al correo de cada módulo) un correo con
// cómo van las dos empresas, cada una por separado: ventas, compras, publicidad, resultado, cartera,
// pendientes de Contabilidad, impuestos, laboratorio, personal y directrices del CEO.
// Lo dispara pg_cron (supabase/resumen-semanal.sql) con la clave guardada en la tabla privada resumen_config.
// El dueño, el CEO o el gerente también lo pueden pedir a mano ("Enviar el resumen ahora" en el panel del CEO).
// Secretos: CORREO_CLAVE (contraseña de aplicación de Google) y opcional CORREO_USUARIO.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { CLAVES_MODULOS, modulosHtml, porModulo } from "./modulos.ts";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICIO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PUBLICA = "sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu";
const REMITENTE = Deno.env.get("CORREO_USUARIO") || "gerencia@drleofernandez.com";
const DUENO = "doctorleofernandez@gmail.com";
const SITIO = "https://empresasfernandez.co/";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-cron-clave", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const resp = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const srv = (ruta: string, init: RequestInit = {}) => fetch(URL_SB + ruta, { ...init, headers: { apikey: SERVICIO, Authorization: "Bearer " + SERVICIO, "Content-Type": "application/json", ...(init.headers || {}) } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
const plata = (v: number) => "$" + Math.round(v || 0).toLocaleString("es-CO");
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const fTxt = (f: string) => { const d = new Date(f + "T12:00:00"); return d.getDate() + " de " + MESES[d.getMonth()]; };
type Obj = Record<string, any>;
const arr = (v: any): Obj[] => (Array.isArray(v) ? v : v && Array.isArray(v.lista) ? v.lista : []).filter(Boolean);

// Fecha de hoy en Colombia (AAAA-MM-DD)
const hoyCO = () => new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10);
const sumarDias = (f: string, n: number) => new Date(new Date(f + "T12:00:00Z").getTime() + n * 86400000).toISOString().slice(0, 10);
const dias = (a: string, b: string) => Math.round((new Date(b + "T12:00:00Z").getTime() - new Date(a + "T12:00:00Z").getTime()) / 86400000);

function totalVenta(f: Obj) {
  const sub = (f.items || []).reduce((a: number, i: Obj) => a + (Number(i.cant) || 0) * (Number(i.precio) || 0), 0);
  const base = sub * (1 - (Number(f.descuento) || 0) / 100);
  return Math.round(base * (1 + (Number(f.iva) || 0) / 100));
}
const pagado = (f: Obj) => (f.pagos || []).reduce((a: number, p: Obj) => a + (Number(p.valor) || 0), 0);

async function leerDatos(): Promise<Obj> {
  const claves = ["fac_ventas_ips", "lab_facturas", "facturas_ips", "fac_proveedores_lab", "mkt_inversion", "lab_mkt_inversion", "con_auditoria", "con_impuestos",
    "lab_ordenes", "gh_empleados", "ceo_directrices", "usuarios_sistema", "audc_acciones", "correos_sistema", ...CLAVES_MODULOS];
  const r = await srv(`/rest/v1/datos?select=clave,valor&clave=in.(${claves.join(",")})`);
  const D: Obj = {}, filas = await r.json();
  if (!Array.isArray(filas)) throw new Error("datos: " + JSON.stringify(filas).slice(0, 200));
  for (const x of filas) { try { D[x.clave] = JSON.parse(x.valor); } catch (_) { /* dato dañado */ } }
  return D;
}

function calcular(D: Obj) {
  const H = hoyCO(), M = H.slice(0, 7);
  const dow = new Date(H + "T12:00:00Z").getUTCDay();             // 0 domingo … 1 lunes
  const finSem = sumarDias(H, -(dow === 0 ? 7 : dow)), iniSem = sumarDias(finSem, -6);   // lunes a domingo de la semana pasada
  const mesAnt = (() => { const d = new Date(M + "-15T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); })();
  const AUD = D.con_auditoria || {};
  const emp = (e: "ips" | "lab") => {
    const V = arr(D[e === "ips" ? "fac_ventas_ips" : "lab_facturas"]).filter((f) => f.estado !== "anulada");
    const P = arr(D[e === "ips" ? "facturas_ips" : "fac_proveedores_lab"]);
    const MK = arr(D[e === "ips" ? "mkt_inversion" : "lab_mkt_inversion"]);
    const enMes = (f: Obj, m: string) => String(f.fecha || "").slice(0, 7) === m;
    const enSem = (f: Obj) => f.fecha >= iniSem && f.fecha <= finSem;
    const ventasMes = V.filter((f) => enMes(f, M)).reduce((a, f) => a + totalVenta(f), 0);
    const ventasAnt = V.filter((f) => enMes(f, mesAnt)).reduce((a, f) => a + totalVenta(f), 0);
    const ventasSem = V.filter(enSem).reduce((a, f) => a + totalVenta(f), 0);
    let cartera = 0, carteraVenc = 0;
    V.forEach((f) => { const s = Math.max(0, totalVenta(f) - pagado(f)); cartera += s; if (s > 0 && f.vence && f.vence < H) carteraVenc += s; });
    const compras = P.filter((f) => enMes(f, M)).reduce((a, f) => a + (Number(f.valor) || 0), 0);
    const porPagarVenc = P.filter((f) => f.estado !== "pagado" && f.vencimiento && f.vencimiento < H).reduce((a, f) => a + (Number(f.valor) || 0), 0);
    const mkMes = MK.filter((x) => enMes(x, M)), pub = mkMes.reduce((a, x) => a + (Number(x.valor) || 0), 0);
    const pubSinFac = mkMes.filter((x) => !x.archivo).length;
    const canales: Record<string, number> = {}; mkMes.forEach((x) => { canales[x.canal || "otro"] = (canales[x.canal || "otro"] || 0) + (Number(x.valor) || 0); });
    // Facturas que Contabilidad aún no revisa (proveedores, ventas y las de Marketing)
    const claves = [...P.map((f) => e + ":" + f.id), ...V.map((f) => e + ":" + f.id), ...MK.map((x) => e + ":mk_" + x.id)];
    const sinRevisar = claves.filter((k) => !(AUD[k] && AUD[k].estado)).length;
    const devueltas = claves.filter((k) => AUD[k] && (AUD[k].estado === "observada" || AUD[k].estado === "rechazada")).length;
    return { ventasMes, ventasAnt, ventasSem, cartera, carteraVenc, compras, porPagarVenc, pub, pubSinFac, canales, resultado: ventasMes - compras - pub, sinRevisar, devueltas };
  };
  const IMP = arr(D.con_impuestos);
  const impVenc = IMP.filter((o) => o.estado === "pendiente" && o.fecha && o.fecha < H);
  const impProx = IMP.filter((o) => o.estado !== "pagada" && o.estado !== "presentada" && o.fecha && o.fecha >= H && dias(H, o.fecha) <= 15);
  const O = arr(D.lab_ordenes), enCurso = O.filter((o) => ["recibido", "diseno", "fabricacion"].includes(o.estado));
  const lab = { enCurso: enCurso.length, demorados: enCurso.filter((o) => o.fecha && dias(o.fecha, H) > 10).length, sinFacturar: O.filter((o) => (o.estado === "terminado" || o.estado === "entregado") && !o.facturaId).length, recibidosSem: O.filter((o) => o.fecha >= iniSem && o.fecha <= finSem).length };
  const E = arr(D.gh_empleados).filter((e) => e.estado !== "retirado");
  const gh = { ips: E.filter((e) => (e.espacio || "ips") === "ips").length, lab: E.filter((e) => e.espacio === "lab").length, contratos: E.filter((e) => e.fin && e.fin >= H && dias(H, e.fin) <= 45).length };
  const DIR = arr(D.ceo_directrices).filter((d) => d.estado !== "cumplida");
  const dir = { abiertas: DIR.length, vencidas: DIR.filter((d) => d.limite && d.limite < H).length };
  const planes = arr(D.audc_acciones).filter((a) => a.estado !== "cumplida"), planesVenc = planes.filter((a) => a.limite && a.limite < H).length;
  return { H, M, iniSem, finSem, ips: emp("ips"), lab: emp("lab"), impVenc, impProx, labProd: lab, gh, dir, planes: planes.length, planesVenc };
}

const CANAL: Record<string, string> = { meta: "Meta Ads", google: "Google Ads", tiktok: "TikTok Ads", youtube: "YouTube", influencer: "Influenciadores", agencia: "Agencia", foto: "Fotografía y video", web: "Página web y SEO", impresos: "Impresos", eventos: "Eventos y patrocinios", medios: "Radio, TV y prensa", otro: "Otro" };

// Tablas propias; si una no se puede leer, su parte no sale en el correo (el resto sí)
async function leerTabla(ruta: string): Promise<Obj[] | null> {
  try { const r = await srv("/rest/v1/" + ruta); const d = r.ok ? await r.json() : null; return Array.isArray(d) ? d : null; } catch (_) { return null; }
}
async function htmlModulos(D: Obj, R: ReturnType<typeof calcular>): Promise<string> {
  try {
    const [solicitudes, cuentas, directrices] = await Promise.all([
      leerTabla("solicitudes?select=estado,tipo,fisica_entregada&limit=1000&order=creado.desc"),
      leerTabla("cuentas_cobro?select=estado,valor&estado=in.(pendiente,aprobada)"),
      leerTabla("directrices?select=estado,limite,cumplido&limit=1000&order=creado.desc"),
    ]);
    return modulosHtml(porModulo(D, { solicitudes, cuentas, directrices }, R.H, R.iniSem, R.finSem));
  } catch (_) { return ""; }   // el resumen general sale aunque esta parte falle
}

function correoHtml(R: ReturnType<typeof calcular>, modulos = "") {
  const mesTxt = MESES[Number(R.M.slice(5, 7)) - 1];
  const fila = (k: string, v: string, rojo = false) => `<tr><td style="padding:6px 0;color:#6b675e;font-size:13px">${k}</td><td style="padding:6px 0;font-size:14px;text-align:right;font-weight:bold;color:${rojo ? "#a5372b" : "#2b2a26"}">${v}</td></tr>`;
  const vari = (a: number, b: number) => b > 0 ? ` <span style="font-size:11px;color:${a >= b ? "#2f7a2a" : "#a5372b"}">${a >= b ? "▲" : "▼"} ${Math.abs(Math.round((a - b) / b * 100))} %</span>` : "";
  const bloque = (titulo: string, x: ReturnType<typeof calcular>["ips"]) => {
    const can = Object.entries(x.canales).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${CANAL[k] || k} ${plata(v)}`).join(" · ");
    return `<div style="border:1px solid #ead9b0;border-radius:12px;padding:14px 16px;margin-top:14px">
<div style="font-size:16px;font-weight:bold;color:#6b5428;margin-bottom:6px">${titulo}</div><table style="width:100%;border-collapse:collapse">
${fila("Ventas de la semana pasada", plata(x.ventasSem))}
${fila(`Ventas de ${mesTxt} (hasta hoy)`, plata(x.ventasMes) + vari(x.ventasMes, x.ventasAnt))}
${fila("Compras a proveedores del mes", plata(x.compras))}
${fila("📣 Publicidad del mes", plata(x.pub) + (x.ventasMes && x.pub ? ` <span style="font-size:11px;color:#8a867c">(${Math.round(x.pub / x.ventasMes * 100)} % de las ventas)</span>` : ""))}
${fila("Resultado (ventas − compras − publicidad)", plata(x.resultado), x.resultado < 0)}
${fila("Cartera por cobrar", plata(x.cartera) + (x.carteraVenc ? ` <span style="font-size:11px;color:#a5372b">(${plata(x.carteraVenc)} vencida)</span>` : ""))}
${x.porPagarVenc ? fila("Facturas de proveedores vencidas sin pagar", plata(x.porPagarVenc), true) : ""}
</table>${can ? `<div style="font-size:12px;color:#8a867c;margin-top:6px">Publicidad por canal: ${esc(can)}</div>` : ""}</div>`;
  };
  const al: string[] = [];
  R.impVenc.forEach((o) => al.push(`⛔ <b>Impuesto vencido:</b> ${esc(o.impuesto)} · ${esc(o.periodo || "")} (${o.empresa === "lab" ? "Laboratorio" : "Clínica"}), venció el ${fTxt(o.fecha)}`));
  R.impProx.forEach((o) => al.push(`📅 <b>Impuesto por vencer:</b> ${esc(o.impuesto)} · ${esc(o.periodo || "")} (${o.empresa === "lab" ? "Laboratorio" : "Clínica"}), vence el ${fTxt(o.fecha)}`));
  const sr = R.ips.sinRevisar + R.lab.sinRevisar; if (sr) al.push(`🧾 <b>${sr} factura${sr > 1 ? "s" : ""} sin revisar</b> por Contabilidad`);
  const dv = R.ips.devueltas + R.lab.devueltas; if (dv) al.push(`↩️ <b>${dv} factura${dv > 1 ? "s" : ""} devuelta${dv > 1 ? "s" : ""}</b> por Contabilidad, por corregir`);
  const sf = R.ips.pubSinFac + R.lab.pubSinFac; if (sf) al.push(`📣 <b>${sf} pago${sf > 1 ? "s" : ""} de publicidad sin factura</b> adjunta`);
  if (R.labProd.demorados) al.push(`🦷 <b>${R.labProd.demorados} trabajo${R.labProd.demorados > 1 ? "s" : ""} del laboratorio</b> con más de 10 días sin terminar`);
  if (R.labProd.sinFacturar) al.push(`🦷 <b>${R.labProd.sinFacturar} trabajo${R.labProd.sinFacturar > 1 ? "s" : ""} terminado${R.labProd.sinFacturar > 1 ? "s" : ""} sin facturar</b>`);
  if (R.planesVenc) al.push(`🩺 <b>${R.planesVenc} plan${R.planesVenc > 1 ? "es" : ""} de mejoramiento vencido${R.planesVenc > 1 ? "s" : ""}</b> en Auditoría clínica`);
  if (R.gh.contratos) al.push(`🧑‍💼 <b>${R.gh.contratos} contrato${R.gh.contratos > 1 ? "s" : ""}</b> termina${R.gh.contratos > 1 ? "n" : ""} en los próximos 45 días`);
  if (R.dir.vencidas) al.push(`🧭 <b>${R.dir.vencidas} directriz${R.dir.vencidas > 1 ? "es" : ""} del CEO vencida${R.dir.vencidas > 1 ? "s" : ""}</b> sin cumplir`);
  return `<div style="background:#faf6ec;padding:28px 12px;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #ead9b0;border-radius:16px;overflow:hidden">
<div style="background:linear-gradient(135deg,#e8cf8f,#b49a62);padding:20px 24px;color:#fff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase">Sistema de Gestión Empresas Fernández</div>
<div style="font-size:21px;font-weight:bold;margin-top:4px">Resumen semanal de las empresas</div><div style="font-size:13px;margin-top:2px">Semana del ${fTxt(R.iniSem)} al ${fTxt(R.finSem)}</div></div>
<div style="padding:8px 24px 22px">
${bloque("🏥 IPS Fernández O&amp;M", R.ips)}
${bloque("🦷 Laboratorio Fernández", R.lab)}
<div style="border:1px solid #ead9b0;border-radius:12px;padding:14px 16px;margin-top:14px"><div style="font-size:16px;font-weight:bold;color:#6b5428;margin-bottom:6px">Operación</div><table style="width:100%;border-collapse:collapse">
${fila("Trabajos del laboratorio recibidos la semana pasada", String(R.labProd.recibidosSem))}${fila("Trabajos del laboratorio en curso", String(R.labProd.enCurso))}
${fila("Personal activo", `Clínica ${R.gh.ips} · Laboratorio ${R.gh.lab}`)}${fila("Directrices del CEO abiertas", String(R.dir.abiertas), R.dir.vencidas > 0)}${fila("Planes de mejoramiento abiertos", String(R.planes), R.planesVenc > 0)}</table></div>
${modulos}
<div style="font-size:16px;font-weight:bold;color:#6b5428;margin:18px 0 6px">⚠️ Lo que requiere atención</div>
${al.length ? al.map((t) => `<div style="font-size:13.5px;line-height:1.5;padding:7px 0;border-top:1px solid #f1e7cf">${t}</div>`).join("") : `<div style="font-size:13.5px;color:#2f7a2a">✔ Nada urgente esta semana.</div>`}
<div style="text-align:center;margin:22px 0 4px"><a href="${SITIO}ceo.html" style="background:#b49a62;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;font-size:14px;display:inline-block">Abrir el panel</a></div>
<div style="font-size:11.5px;color:#8a867c;text-align:center">Las cifras salen de lo registrado en el sistema hasta hoy. Ventas y compras: Facturación · Publicidad: Marketing.</div></div></div>
<div style="text-align:center;color:#a39a86;font-size:11px;margin-top:12px">Resumen automático de cada lunes · Sistema de Gestión Empresas Fernández</div></div>`;
}

// Copia: el correo propio de cada módulo (Ajustes → Correos del sistema), para que cada encargado vea cómo va
function copias(D: Obj, para: string[]): string[] {
  const c = (D.correos_sistema && typeof D.correos_sistema === "object") ? D.correos_sistema : {};
  const set = new Set<string>();
  for (const k of ["ips", "lab", "fac", "con", "mkt", "gh"]) { const v = String(c[k] || "").trim().toLowerCase(); if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) && !para.includes(v)) set.add(v); }
  return [...set];
}
async function destinatarios(D: Obj): Promise<string[]> {
  const set = new Set<string>();
  try { const l = await (await srv("/rest/v1/directores?select=email")).json(); if (Array.isArray(l)) for (const x of l) if (x.email) set.add(String(x.email).toLowerCase()); } catch (_) { /* sin tabla */ }
  arr(D.usuarios_sistema).forEach((u) => { if ((u.rol === "gerente" || u.rol === "ceo") && u.email && u.activo !== false) set.add(String(u.email).toLowerCase()); });
  set.add(DUENO);   // el CEO (Dr. Leo) siempre lo recibe en su correo (7 dic 2026)
  return [...set];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const cfg = (await (await srv("/rest/v1/resumen_config?id=eq.1&select=*")).json())?.[0] || {};
    const cron = req.headers.get("x-cron-clave");
    let cuerpo: Obj = {}; try { cuerpo = await req.json(); } catch (_) { /* sin cuerpo */ }
    let manual = false, quien = "";
    if (cron) {
      if (!cfg.clave || cron !== cfg.clave) return resp({ error: "clave" }, 401);
      if (cuerpo.vista) { const D0 = await leerDatos(); const p0 = await destinatarios(D0); const R0 = calcular(D0); return resp({ html: correoHtml(R0, await htmlModulos(D0, R0)), para: p0, copia: copias(D0, p0) }); }
      if (cfg.ultimo === hoyCO()) return resp({ ok: true, ya: true });
    } else {
      // A mano: solo el dueño, un CEO o el gerente general
      const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const u = await fetch(URL_SB + "/auth/v1/user", { headers: { apikey: PUBLICA, Authorization: "Bearer " + token } });
      if (!u.ok) return resp({ error: "sesion" }, 401);
      quien = String((await u.json()).email || "").toLowerCase();
      manual = true;
    }
    const D = await leerDatos();
    const para = await destinatarios(D);
    if (manual && quien !== DUENO && !para.includes(quien)) return resp({ error: "permiso" }, 403);
    const clave = Deno.env.get("CORREO_CLAVE");
    if (!clave) return resp({ error: "sin_clave", para }, 501);
    const R = calcular(D);
    const html = correoHtml(R, await htmlModulos(D, R));
    const texto = `Resumen semanal de las Empresas Fernández (${fTxt(R.iniSem)} al ${fTxt(R.finSem)})\n` +
      `IPS O&M: ventas del mes ${plata(R.ips.ventasMes)}, publicidad ${plata(R.ips.pub)}, resultado ${plata(R.ips.resultado)}\n` +
      `Laboratorio: ventas del mes ${plata(R.lab.ventasMes)}, publicidad ${plata(R.lab.pub)}, resultado ${plata(R.lab.resultado)}\n` +
      `Ver el panel: ${SITIO}ceo.html`;
    const cliente = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: REMITENTE, password: clave } } });
    const cc = copias(D, para);
    await cliente.send({ from: `Sistema de Gestión Empresas Fernández <${REMITENTE}>`, to: para, ...(cc.length ? { cc } : {}), subject: `Resumen semanal · ${fTxt(R.iniSem)} al ${fTxt(R.finSem)}`, content: texto, html });
    await cliente.close();
    if (!manual) await srv("/rest/v1/resumen_config?id=eq.1", { method: "PATCH", body: JSON.stringify({ ultimo: hoyCO() }) });
    return resp({ ok: true, para, copia: cc });
  } catch (e) {
    return resp({ error: "envio", detalle: String((e as Error)?.message || e).slice(0, 300) }, 502);
  }
});
