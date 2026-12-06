// ════════ Leo IA — asistente del Sistema de Gestión Empresas Fernández ════════
// Función segura de Supabase (Edge Function). La página le manda la pregunta y el
// módulo; aquí se revisa quién es el usuario, se leen SOLO los datos que las reglas
// de Supabase le dejan ver (con su propio token) y se le pregunta a Claude.
// La llave de Claude (ANTHROPIC_API_KEY) vive en los "Secrets" de Supabase, nunca en la página.
// Etapa 1: solo responde preguntas. No guarda ni borra nada.

import Anthropic from "npm:@anthropic-ai/sdk";

const URL_SB = Deno.env.get("SUPABASE_URL") ?? "https://wqgzgauhwlneozeoiflt.supabase.co";
const CLAVE_PUBLICA = "sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu";
const MODELO = "claude-opus-5-5";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Módulos donde vive Leo IA (Gestión Humana queda fuera: datos personales del equipo)
const MODULOS: Record<string, string> = {
  todo: "Menú principal: todas las empresas (clínica, laboratorio, facturación, contabilidad y marketing)",
  ips: "Clínica — Metas (IPS Fernández Odontología y Medicina)",
  lab: "Laboratorio (Leo Fernández NU SAS): trabajos, inventario y equipos",
  fac: "Facturación de la clínica y del laboratorio: ventas, proveedores y caja menor",
  con: "Contabilidad: auditoría de facturas, cierres de mes e impuestos",
  mkt: "Marketing: parrilla de contenido, metas por canal y cursos",
};

// Igual que public.modulo_de() y public.lectores_extra() en supabase/separar-datos.sql
function moduloDe(c: string): string {
  if (/^lab_mkt_/.test(c) || /^mkt_/.test(c)) return "mkt";
  if (/^gh_/.test(c)) return "gh";
  if (/^con_/.test(c)) return "con";
  if (c === "facturas_ips" || c === "lab_facturas" || /^fac_/.test(c)) return "fac";
  if (/^lab_/.test(c)) return "lab";
  if (/^metas_/.test(c) || /^taller_/.test(c)) return "ips";
  return "otro";
}
const LECTORES_EXTRA: Record<string, string[]> = {
  lab_facturas: ["con", "mkt"], facturas_ips: ["con"], fac_caja_ips: ["con"], fac_caja_lab: ["con"],
  fac_proveedores_lab: ["con"], fac_ventas_ips: ["con"], fac_empresa_ips: ["con"],
  con_auditoria: ["fac"], con_cierres: ["fac"], lab_ordenes: ["fac", "mkt"], lab_procs: ["fac"],
  lab_empresa: ["fac", "con"], lab_precios: ["fac"],
};
const tocaAlModulo = (c: string, m: string) =>
  m === "todo" ? ["ips", "lab", "fac", "con", "mkt"].includes(moduloDe(c)) : moduloDe(c) === m || (LECTORES_EXTRA[c] ?? []).includes(m);

const LIMITE_DATOS = 600_000; // caracteres de datos que se le pasan a Claude

function responder(cuerpo: unknown, estado = 200) {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, "Content-Type": "application/json" } });
}

async function sb(ruta: string, token: string) {
  const r = await fetch(URL_SB + ruta, { headers: { apikey: CLAVE_PUBLICA, Authorization: token } });
  return r.ok ? r.json() : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return responder({ error: "metodo" }, 405);

  // 1) ¿Quién pregunta? (el token de su sesión)
  const token = req.headers.get("Authorization") ?? "";
  const usuario = token.startsWith("Bearer ") ? await sb("/auth/v1/user", token) : null;
  if (!usuario?.email) return responder({ error: "sesion" }, 401);

  // 2) ¿Qué pregunta y desde qué módulo?
  let entrada: { modulo?: string; mensajes?: { rol: string; texto: string }[] };
  try { entrada = await req.json(); } catch { return responder({ error: "formato" }, 400); }
  const modulo = String(entrada.modulo ?? "");
  if (!MODULOS[modulo]) return responder({ error: "modulo" }, 400);
  const mensajes: Anthropic.Beta.BetaMessageParam[] = (entrada.mensajes ?? [])
    .filter((m) => (m.rol === "usuario" || m.rol === "asistente") && typeof m.texto === "string" && m.texto.trim())
    .slice(-20)
    .map((m) => ({ role: m.rol === "usuario" ? "user" : "assistant", content: m.texto.slice(0, 8000) }));
  if (!mensajes.length || mensajes[mensajes.length - 1].role !== "user") return responder({ error: "pregunta" }, 400);
  while (mensajes.length && mensajes[0].role !== "user") mensajes.shift();

  // 3) Datos del módulo: se leen con el token del usuario, así las reglas de
  //    Supabase solo devuelven lo que esa persona tiene permiso de ver.
  const filas: { clave: string; valor: string }[] = (await sb("/rest/v1/datos?select=clave,valor", token)) ?? [];
  // Nombre de quien pregunta (de Ajustes → Usuarios), para tratarlo por su nombre
  let nombre = "";
  try {
    const us = JSON.parse(filas.find((f) => f.clave === "usuarios_sistema")?.valor ?? "[]");
    const yo = Array.isArray(us) ? us.find((u: { email?: string }) => String(u.email ?? "").toLowerCase().trim() === String(usuario.email).toLowerCase()) : null;
    nombre = String(yo?.nombre ?? "").trim().split(/\s+/)[0] ?? "";
  } catch { /* sin nombre */ }
  let datos = "", recortado = false;
  for (const f of filas.filter((f) => tocaAlModulo(f.clave, modulo)).sort((a, b) => a.clave.localeCompare(b.clave))) {
    const bloque = `<dato clave="${f.clave}">\n${f.valor}\n</dato>\n`;
    if (datos.length + bloque.length > LIMITE_DATOS) { recortado = true; continue; }
    datos += bloque;
  }
  const hoy = new Date().toLocaleDateString("es-CO", { timeZone: "America/Bogota", weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const sistema = `Eres Leo IA, el asistente del Sistema de Gestión Empresas Fernández (empresas del Dr. Leo Fernández en Colombia). Estás dentro del módulo: ${MODULOS[modulo]}.

Cómo trabajas:
- Respondes en español de Colombia, con trato de "usted", claro, cálido y breve. Llama a la persona por su nombre (viene al inicio de cada pregunta) de forma natural, sin repetirlo en cada frase. Si es el Dr. Leo Fernández, dile "doctor" o "Dr. Leo". La mayoría de quienes te usan no son técnicos: nada de jerga, nombres de campos ni JSON.
- Respondes solo con base en los datos del módulo que aparecen abajo. Si algo no está en los datos, dilo con sinceridad; nunca inventes cifras, nombres ni fechas.
- Las cifras de dinero van en pesos colombianos con puntos de miles (ej.: $1.250.000). Cuando hagas cuentas, muestra el resultado y, si ayuda, cómo lo obtuviste en una línea.
- Por ahora solo consultas: no puedes guardar, cambiar ni borrar nada. Si te piden hacerlo, explica qué pasos seguir en el sistema.
- No das diagnósticos clínicos ni manejas historias clínicas.
- Tus respuestas muchas veces se escuchan en voz alta: empieza con la respuesta directa en una o dos frases, como si hablaras; agrega detalle solo si hace falta. Evita tablas salvo que te las pidan.`;

  const contexto = `Datos actuales del módulo (los que este usuario tiene permiso de ver)${recortado ? " — son muchos; se muestran solo parte" : ""}:\n${datos || "(Todavía no hay datos guardados en este módulo.)"}`;

  // 4) Pregunta a Claude
  const llave = Deno.env.get("ANTHROPIC_API_KEY");
  if (!llave) return responder({ error: "llave" }, 500);
  const claude = new Anthropic({ apiKey: llave });
  try {
    const r = await claude.beta.messages.create({
      model: MODELO,
      max_tokens: 16000,
      output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        { type: "text", text: sistema },
        { type: "text", text: contexto, cache_control: { type: "ephemeral" } },
      ],
      messages: [
        ...mensajes.slice(0, -1),
        { role: "user", content: `(Hoy es ${hoy}. Pregunta de ${nombre ? nombre + " — " : ""}${usuario.email}.)\n\n${mensajes[mensajes.length - 1].content}` },
      ],
    });
    if (r.stop_reason === "refusal") return responder({ texto: "Disculpe, esa pregunta no la puedo responder. ¿Me la plantea de otra forma?" });
    const texto = r.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    return responder({ texto: texto || "No encontré qué responder. ¿Me da más detalles?" });
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.RateLimitError) return responder({ error: "ocupado" }, 429);
    if (e instanceof Anthropic.AuthenticationError) return responder({ error: "llave" }, 500);
    if (e instanceof Anthropic.APIError && /credit balance/i.test(e.message)) return responder({ error: "saldo" }, 402);
    const detalle = e instanceof Anthropic.APIError ? `${e.status} ${e.message}`.slice(0, 300) : String(e).slice(0, 300);
    return responder({ error: "claude", detalle }, 502);
  }
});
