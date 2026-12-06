// ════════ Avisos por correo — Sistema de Gestión Empresas Fernández ════════
// Cuando un empleado envía una solicitud (permiso o incapacidad), le llega un correo a
// Gestión Humana: al correo configurado en Ajustes de Gestión Humana → "Correo de este módulo"
// (clave correos_sistema.gh); si no hay, al correo principal; si tampoco, a gerencia.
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
const TIPOS: Record<string, string> = { permiso: "Permiso", incapacidad: "Incapacidad médica", vacaciones: "Vacaciones", calamidad: "Calamidad doméstica", luto: "Licencia de luto", otro: "Otra solicitud" };
const fecha = (f: string) => new Date(f + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const u = await fetch(URL_SB + "/auth/v1/user", { headers: { apikey: PUBLICA, Authorization: "Bearer " + token } });
    if (!u.ok) return resp({ error: "sesion" }, 401);
    const email = String((await u.json()).email || "").toLowerCase();
    const { id } = await req.json();
    if (!/^[0-9a-f-]{36}$/i.test(String(id))) return resp({ error: "datos" }, 400);

    // La solicitud debe ser de quien llama, reciente y sin aviso previo
    const r = await srv(`/rest/v1/solicitudes?id=eq.${id}&select=*`);
    const s = (await r.json())[0];
    if (!s || s.email !== email) return resp({ error: "no_encontrada" }, 404);
    if (s.avisado) return resp({ ok: true, ya: true });
    if (Date.now() - new Date(s.creado).getTime() > 15 * 60 * 1000) return resp({ error: "vieja" }, 400);

    // ¿A qué correo? Ajustes de Gestión Humana → principal → gerencia
    let correos: Record<string, string> = {};
    try { const d = await (await srv("/rest/v1/datos?clave=eq.correos_sistema&select=valor")).json(); correos = JSON.parse(d[0]?.valor || "{}") || {}; } catch (_) { /* sin configurar */ }
    const para = (correos.gh || correos.principal || REMITENTE).trim();

    const clave = Deno.env.get("CORREO_CLAVE");
    if (!clave) return resp({ error: "sin_clave", para }, 501);

    // Adjuntar la incapacidad (si pesa menos de 8 MB)
    const adjuntos: { filename: string; content: Uint8Array; contentType: string; encoding: "binary" }[] = [];
    if (s.archivo) {
      const a = await fetch(URL_SB + "/storage/v1/object/authenticated/archivos/" + String(s.archivo).split("/").map(encodeURIComponent).join("/"), { headers: { apikey: SERVICIO, Authorization: "Bearer " + SERVICIO } });
      if (a.ok) {
        const b = new Uint8Array(await a.arrayBuffer());
        if (b.length < 8 * 1024 * 1024) adjuntos.push({ filename: s.archivo_nombre || "incapacidad", content: b, contentType: a.headers.get("content-type") || "application/octet-stream", encoding: "binary" });
      }
    }

    const tipo = TIPOS[s.tipo] || "Solicitud", empresa = s.empresa === "lab" ? "Laboratorio Fernández" : "Clínica Fernández";
    const dur = s.unidad === "horas" ? `${s.cantidad} hora(s)` : `${s.cantidad} día(s)`;
    const fechas = s.desde === s.hasta ? fecha(s.desde) : `${fecha(s.desde)} al ${fecha(s.hasta)}`;
    const fila = (k: string, v: string) => `<tr><td style="padding:7px 0;color:#9a8a68;font-size:13px;width:150px">${k}</td><td style="padding:7px 0;font-size:14px;color:#2b2a26">${v}</td></tr>`;
    const html = `<div style="background:#faf6ec;padding:28px 12px;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #ead9b0;border-radius:16px;overflow:hidden">
<div style="background:linear-gradient(135deg,#e8cf8f,#b49a62);padding:20px 24px;color:#fff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase">Sistema de Gestión Empresas Fernández</div>
<div style="font-size:21px;font-weight:bold;margin-top:4px">Nueva solicitud: ${esc(tipo)}</div></div>
<div style="padding:22px 24px"><p style="margin:0 0 14px;font-size:14px;color:#2b2a26"><b>${esc(s.nombre || email)}</b> envió una solicitud que espera su revisión.</p>
<table style="width:100%;border-collapse:collapse">${fila("Empleado", esc(s.nombre || "—") + "<br><span style='color:#8a867c;font-size:12px'>" + esc(email) + "</span>")}${fila("Empresa", empresa)}${fila("Tipo", esc(tipo))}${fila("Fechas", esc(fechas))}${fila("Duración", esc(dur) + (s.remunerado === "no" && s.tipo === "permiso" ? " · no remunerado" : ""))}${s.motivo ? fila("Motivo", esc(s.motivo)) : ""}${s.archivo ? fila("Incapacidad", adjuntos.length ? "Adjunta en este correo 📎" : "Subida al sistema (ver en el sistema)") : ""}</table>
${s.tipo === "incapacidad" ? `<div style="margin-top:14px;background:#fff6e0;border:1px solid #ecd59a;border-radius:10px;padding:10px 12px;font-size:13px;color:#7a5a14">📌 Recuerde: el empleado debe entregar la <b>incapacidad física original</b>. Márquela como recibida en el sistema cuando la entregue.</div>` : ""}
<div style="text-align:center;margin:22px 0 6px"><a href="${SITIO}solicitudes.html?vista=revisar" style="background:#b49a62;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;font-size:14px;display:inline-block">Revisar y responder</a></div></div></div>
<div style="text-align:center;color:#a39a86;font-size:11px;margin-top:12px">Aviso automático del Sistema de Gestión Empresas Fernández</div></div>`;
    const texto = `Nueva solicitud: ${tipo}\nEmpleado: ${s.nombre || ""} (${email})\nEmpresa: ${empresa}\nFechas: ${fechas}\nDuración: ${dur}\n${s.motivo ? "Motivo: " + s.motivo + "\n" : ""}${s.tipo === "incapacidad" ? "Recuerde: debe entregar la incapacidad física original.\n" : ""}Revisar: ${SITIO}solicitudes.html?vista=revisar`;

    const cliente = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: REMITENTE, password: clave } } });
    await cliente.send({ from: `Sistema de Gestión Empresas Fernández <${REMITENTE}>`, to: para, replyTo: email, subject: `${tipo} · ${s.nombre || email} · ${fechas}`, content: texto, html, attachments: adjuntos });
    await cliente.close();
    await srv(`/rest/v1/solicitudes?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ avisado: true }) });
    return resp({ ok: true, para });
  } catch (e) {
    return resp({ error: "envio", detalle: String((e as Error)?.message || e).slice(0, 300) }, 502);
  }
});
