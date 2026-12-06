// ════════ Correo de una directriz — Sistema de Gestión Empresas Fernández ════════
// Cuando el dueño, el CEO o el gerente general da una directriz (tabla directrices, supabase/directrices.sql),
// le llega un correo a quien la recibe, con copia a los usuarios que se escogieron.
// Secretos: CORREO_CLAVE (contraseña de aplicación de Google) y opcional CORREO_USUARIO.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICIO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PUBLICA = "sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu";
const REMITENTE = Deno.env.get("CORREO_USUARIO") || "gerencia@drleofernandez.com";
const SITIO = "https://doctorleofernandez-cyber.github.io/crm-ips-fernandez/";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const resp = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const srv = (ruta: string, init: RequestInit = {}) => fetch(URL_SB + ruta, { ...init, headers: { apikey: SERVICIO, Authorization: "Bearer " + SERVICIO, "Content-Type": "application/json", ...(init.headers || {}) } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
const correoValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const ES_OBS = (d: { tipo?: string }) => d.tipo === "observacion";
const PRIO: Record<string, string> = { alta: "🔴 Alta", media: "🟡 Media", baja: "🟢 Baja" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const u = await fetch(URL_SB + "/auth/v1/user", { headers: { apikey: PUBLICA, Authorization: "Bearer " + token } });
    if (!u.ok) return resp({ error: "sesion" }, 401);
    const email = String((await u.json()).email || "").toLowerCase();
    const { id } = await req.json();
    if (!/^[0-9a-f-]{36}$/i.test(String(id))) return resp({ error: "datos" }, 400);

    const r = await srv(`/rest/v1/directrices?id=eq.${id}&select=*`);
    const d = (await r.json())?.[0];
    if (!d || String(d.de_email).toLowerCase() !== email) return resp({ error: "no_encontrada" }, 404);
    if (d.avisado) return resp({ ok: true, ya: true });
    if (Date.now() - new Date(d.creado).getTime() > 15 * 60 * 1000) return resp({ error: "vieja" }, 400);

    const clave = Deno.env.get("CORREO_CLAVE");
    if (!clave) return resp({ error: "sin_clave" }, 501);
    const para = String(d.para_email).trim();
    const copia = (d.copia || []).map((x: string) => String(x).trim()).filter((x: string) => correoValido(x) && x.toLowerCase() !== para.toLowerCase());
    if (!correoValido(para)) return resp({ error: "correo" }, 400);

    const limite = new Date(d.limite);
    const limTxt = limite.toLocaleString("es-CO", { timeZone: "America/Bogota", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });
    const fila = (k: string, v: string) => `<tr><td style="padding:7px 0;color:#9a8a68;font-size:13px;width:130px;vertical-align:top">${k}</td><td style="padding:7px 0;font-size:14px;color:#2b2a26">${v}</td></tr>`;
    const html = `<div style="background:#faf6ec;padding:28px 12px;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #ead9b0;border-radius:16px;overflow:hidden">
<div style="background:linear-gradient(135deg,#e8cf8f,#b49a62);padding:20px 24px;color:#fff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase">Sistema de Gestión Empresas Fernández</div>
<div style="font-size:21px;font-weight:bold;margin-top:4px">${ES_OBS(d) ? "Nueva observación para usted" : "Nueva directriz para usted"}</div></div>
<div style="padding:22px 24px"><p style="margin:0 0 6px;font-size:13px;color:#8a867c">Para: <b style="color:#2b2a26">${esc(d.para_nombre || para)}</b> · De: <b style="color:#2b2a26">${esc(d.de_nombre || email)}</b></p>
<div style="font-size:18px;font-weight:bold;color:#6b5428;margin:12px 0 8px">${esc(d.titulo)}</div>
${d.detalle ? `<p style="margin:0 0 14px;font-size:14px;line-height:1.55;color:#2b2a26;white-space:pre-wrap">${esc(d.detalle)}</p>` : ""}
<table style="width:100%;border-collapse:collapse">${fila("Prioridad", PRIO[d.prioridad] || esc(d.prioridad))}${d.area ? fila("Área", esc(d.area)) : ""}${fila("Fecha límite", `<b>${esc(limTxt)}</b>`)}${copia.length ? fila("Con copia a", esc(copia.join(", "))) : ""}</table>
<div style="margin-top:14px;background:#fff6e0;border:1px solid #ecd59a;border-radius:10px;padding:10px 12px;font-size:13px;color:#7a5a14">⏱ El sistema lleva el tiempo que queda. Entre a «Directrices y observaciones» para marcarla en proceso o cumplida y contar qué hizo.</div>
<div style="text-align:center;margin:22px 0 6px"><a href="${SITIO}directrices.html" style="background:#b49a62;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;font-size:14px;display:inline-block">Ver y responder</a></div></div></div>
<div style="text-align:center;color:#a39a86;font-size:11px;margin-top:12px">Aviso automático del Sistema de Gestión Empresas Fernández</div></div>`;
    const texto = `${ES_OBS(d) ? "Nueva observación" : "Nueva directriz"}: ${d.titulo}\nDe: ${d.de_nombre || email}\nPrioridad: ${d.prioridad}\nFecha límite: ${limTxt}\n${d.detalle ? "\n" + d.detalle + "\n" : ""}\nResponder: ${SITIO}directrices.html`;

    const cliente = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: REMITENTE, password: clave } } });
    await cliente.send({ from: `Sistema de Gestión Empresas Fernández <${REMITENTE}>`, to: para, cc: copia.length ? copia : undefined, replyTo: email, subject: `${ES_OBS(d) ? "Observación" : "Directriz"}: ${d.titulo} · vence ${limite.toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short" })}`, content: texto, html });
    await cliente.close();
    await srv(`/rest/v1/directrices?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ avisado: true }) });
    return resp({ ok: true, para, copia });
  } catch (e) {
    return resp({ error: "envio", detalle: String((e as Error)?.message || e).slice(0, 300) }, 502);
  }
});
