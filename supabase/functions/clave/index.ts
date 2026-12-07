// ════════ Claves de los usuarios — Sistema de Gestión Empresas Fernández ════════
// accion "cambiar":   el dueño pone una clave nueva a un usuario (crea la cuenta si no existe) y le avisa al correo.
// accion "invitar":   el dueño le manda al usuario el correo de bienvenida con las instrucciones para entrar.
// accion "recuperar": cualquiera (desde la entrada o desde Ajustes) pide el enlace para escoger una clave nueva;
//                     solo se envía si el correo está autorizado en el sistema.
// Los correos salen desde gerencia@drleofernandez.com (secreto CORREO_CLAVE), no desde el correo limitado de Supabase.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICIO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PUBLICA = "sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu";
const REMITENTE = Deno.env.get("CORREO_USUARIO") || "gerencia@drleofernandez.com";
const SITIO = "https://empresasfernandez.co/";
const DUENO = "doctorleofernandez@gmail.com";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const resp = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const srv = (ruta: string, init: RequestInit = {}) => fetch(URL_SB + ruta, { ...init, headers: { apikey: SERVICIO, Authorization: "Bearer " + SERVICIO, "Content-Type": "application/json", ...(init.headers || {}) } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
const correoValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function esDueno(token: string) {
  if (!token) return false;
  const r = await fetch(URL_SB + "/rest/v1/rpc/es_dueno", { method: "POST", headers: { apikey: PUBLICA, Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: "{}" });
  return r.ok && (await r.json()) === true;
}
async function esGerente(token: string) {
  if (!token) return false;
  const r = await fetch(URL_SB + "/rest/v1/rpc/es_gerente_general", { method: "POST", headers: { apikey: PUBLICA, Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: "{}" });
  return r.ok && (await r.json()) === true;
}
async function autorizado(email: string) {
  if (email === DUENO) return true;
  const r = await srv(`/rest/v1/permitidos?email=eq.${encodeURIComponent(email)}&select=email,nombre`);
  const a = await r.json();
  if (Array.isArray(a) && a.length) return a[0];
  const d = await srv(`/rest/v1/directores?email=eq.${encodeURIComponent(email)}&select=email`);
  const b = await d.json();
  return Array.isArray(b) && b.length ? b[0] : false;
}
async function buscarUsuario(email: string) {
  for (let page = 1; page <= 20; page++) {
    const r = await srv(`/auth/v1/admin/users?page=${page}&per_page=200`);
    const users = (await r.json()).users || [];
    const u = users.find((x: { email?: string }) => String(x.email || "").toLowerCase() === email);
    if (u) return u;
    if (users.length < 200) return null;
  }
  return null;
}

function plantilla(titulo: string, cuerpo: string, boton?: { txt: string; url: string }) {
  return `<div style="background:#faf6ec;padding:28px 12px;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #ead9b0;border-radius:16px;overflow:hidden">
<div style="background:linear-gradient(135deg,#e8cf8f,#b49a62);padding:20px 24px;color:#fff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase">Sistema de Gestión Empresas Fernández</div>
<div style="font-size:21px;font-weight:bold;margin-top:4px">${titulo}</div></div>
<div style="padding:22px 24px;font-size:14px;line-height:1.6;color:#2b2a26">${cuerpo}
${boton ? `<div style="text-align:center;margin:22px 0 6px"><a href="${boton.url}" style="background:#b49a62;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold;font-size:14px;display:inline-block">${boton.txt}</a></div>` : ""}
</div></div><div style="text-align:center;color:#a39a86;font-size:11px;margin-top:12px">Aviso automático del Sistema de Gestión Empresas Fernández</div></div>`;
}
async function enviar(para: string, asunto: string, html: string, texto: string) {
  const clave = Deno.env.get("CORREO_CLAVE");
  if (!clave) throw new Error("sin_clave_correo");
  const c = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: REMITENTE, password: clave } } });
  await c.send({ from: `Sistema de Gestión Empresas Fernández <${REMITENTE}>`, to: para, subject: asunto, content: texto, html });
  await c.close();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const b = await req.json();
    const accion = String(b.accion || "");
    const email = String(b.email || "").trim().toLowerCase();
    const nombre = String(b.nombre || "").trim();
    if (!correoValido(email)) return resp({ error: "correo" }, 400);
    const primer = esc((nombre || "").split(" ")[0]);

    if (accion === "recuperar") {
      const a = await autorizado(email);
      if (!a) return resp({ ok: true });                       // no se dice si existe o no
      const u = await buscarUsuario(email);
      if (!u) return resp({ ok: true, sinCuenta: true });
      const g = await srv("/auth/v1/admin/generate_link", { method: "POST", body: JSON.stringify({ type: "recovery", email, redirect_to: SITIO + "index.html" }) });
      const gl = await g.json();
      const link = gl.action_link || gl.properties?.action_link;
      if (!link) return resp({ error: "enlace", detalle: JSON.stringify(gl).slice(0, 200) }, 502);
      const html = plantilla("Escoja una clave nueva", `<p>Hola${primer ? " " + primer : ""}, recibimos una solicitud para cambiar la clave de <b>${esc(email)}</b>.</p><p>Toque el botón y escriba su clave nueva. El enlace sirve una sola vez y vence en 1 hora.</p><p style="color:#8a867c;font-size:12px">Si usted no lo pidió, ignore este correo: su clave sigue igual.</p>`, { txt: "Escoger mi clave nueva", url: link });
      await enviar(email, "Cambio de clave — Sistema de Gestión Empresas Fernández", html, `Para escoger una clave nueva abra este enlace (sirve una vez, vence en 1 hora):\n${link}`);
      return resp({ ok: true });
    }

    // Lo demás lo hacen el CEO (y el Dr. Leo) y el gerente general (7 dic 2026)
    const dueno = await esDueno(token);
    if (!dueno && !(await esGerente(token))) return resp({ error: "permiso" }, 403);
    // El gerente general no cambia la clave del Dr. Leo ni la del CEO
    if (!dueno && accion === "cambiar") {
      const d = await srv(`/rest/v1/directores?email=eq.${encodeURIComponent(email)}&select=email`);
      const dj = await d.json();
      if (Array.isArray(dj) && dj.length) return resp({ error: "permiso" }, 403);
    }

    if (accion === "cambiar") {
      const clave = String(b.clave || "");
      if (clave.length < 6) return resp({ error: "corta" }, 400);
      if (email === DUENO) return resp({ error: "dueno" }, 400);   // la del Dr. Leo solo la cambia él mismo
      const u = await buscarUsuario(email);
      let r;
      if (u) r = await srv(`/auth/v1/admin/users/${u.id}`, { method: "PUT", body: JSON.stringify({ password: clave, email_confirm: true }) });
      else r = await srv(`/auth/v1/admin/users`, { method: "POST", body: JSON.stringify({ email, password: clave, email_confirm: true }) });
      if (!r.ok) return resp({ error: "auth", detalle: (await r.text()).slice(0, 200) }, 502);
      let aviso = true;
      if (b.avisar !== false) {
        try {
          const html = plantilla(u ? "Su clave fue cambiada" : "Ya tiene acceso al sistema",
            `<p>Hola${primer ? " " + primer : ""}, el administrador ${u ? "le asignó una clave nueva" : "le creó su acceso"} al Sistema de Gestión Empresas Fernández.</p>
<table style="border-collapse:collapse;margin:8px 0"><tr><td style="padding:4px 12px 4px 0;color:#9a8a68">Correo</td><td><b>${esc(email)}</b></td></tr><tr><td style="padding:4px 12px 4px 0;color:#9a8a68">Clave</td><td><b style="font-family:monospace;font-size:15px">${esc(clave)}</b></td></tr></table>
<p>Por seguridad, cuando entre puede cambiarla en <b>Ajustes → Seguridad</b>. No comparta este correo.</p>`, { txt: "Entrar al sistema", url: SITIO });
          await enviar(email, u ? "Su clave nueva — Sistema de Gestión Empresas Fernández" : "Su acceso — Sistema de Gestión Empresas Fernández", html, `Correo: ${email}\nClave: ${clave}\nEntrar: ${SITIO}`);
        } catch (_) { aviso = false; }
      }
      return resp({ ok: true, creada: !u, aviso });
    }

    if (accion === "invitar") {
      const u = await buscarUsuario(email);
      const html = plantilla("Bienvenido al sistema", `<p>Hola${primer ? " " + primer : ""}, ya tiene acceso al <b>Sistema de Gestión Empresas Fernández</b>.</p>
<ol style="padding-left:18px"><li>Entre a <a href="${SITIO}" style="color:#8a6a2a">empresasfernandez.co</a></li><li>Escriba su correo: <b>${esc(email)}</b></li>
${u ? "<li>Entre con su clave. Si no la recuerda, toque «¿Olvidó su clave?».</li>" : "<li>Toque «¿Primera vez? Crear mi clave» y escoja su propia clave (mínimo 6 caracteres).</li>"}</ol>`, { txt: "Entrar al sistema", url: SITIO });
      await enviar(email, "Bienvenido — Sistema de Gestión Empresas Fernández", html, `Ya tiene acceso. Entre a ${SITIO} con su correo ${email}.`);
      return resp({ ok: true });
    }
    return resp({ error: "accion" }, 400);
  } catch (e) {
    return resp({ error: "fallo", detalle: String((e as Error)?.message || e).slice(0, 300) }, 502);
  }
});
