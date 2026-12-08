// Informes de Leo IA por correo (solo CEO, Dr. Leo y gerente general; pedido del Dr. Leo, 8 dic 2026).
// Nunca sale a direcciones sueltas: solo a quien lo pide, al CEO o a la gerente general registrados en el sistema.
type Obj = Record<string, any>;
export const DESTINOS_INFORME: Record<string, string> = { yo: "su correo", ceo: "el CEO", gerente: "la gerente general", ambos: "el CEO y la gerente general" };
const valido = (e: string) => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(e);

export function correosInforme(destino: string, yo: string, usuarios: unknown): string[] {
  const U: Obj[] = Array.isArray(usuarios) ? usuarios.filter((u) => u && u.activo !== false) : [];
  const de = (f: (u: Obj) => boolean) => U.filter(f).map((u) => String(u.email ?? "").trim().toLowerCase());
  const ceo = () => de((u) => !!u.owner || u.rol === "ceo"), ger = () => de((u) => u.rol === "gerente");
  const l = destino === "yo" ? [String(yo).trim().toLowerCase()] : destino === "ceo" ? ceo() : destino === "gerente" ? ger() : destino === "ambos" ? [...ceo(), ...ger()] : [];
  return [...new Set(l)].filter(valido);
}

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Obj)[c]);
const linea = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
export function mdAHtml(md: string): string {
  const L = md.split(/\r?\n/), out: string[] = [];
  const esLista = (t: string) => /^\s*([-*•]|\d+[.)])\s+/.test(t);
  for (let i = 0; i < L.length;) {
    const l = L[i], h = /^#{1,4}\s+(.*)$/.exec(l);
    if (/^\s*\|/.test(l)) {
      const f: string[] = [];
      while (i < L.length && /^\s*\|/.test(L[i])) f.push(L[i++]);
      out.push(`<table style="width:100%;border-collapse:collapse;margin:8px 0;font-size:13px">` + f.filter((x) => !/^[\s|:-]+$/.test(x)).map((x, k) => "<tr>" + x.trim().replace(/^\||\|$/g, "").split("|").map((c) =>
        `<td style="border:1px solid #eadcbf;padding:6px 8px;${k ? "" : "background:#f6efdc;color:#6b5428;font-weight:bold"}">${linea(c.trim())}</td>`).join("") + "</tr>").join("") + "</table>");
    } else if (h) {
      out.push(`<div style="font-size:17px;font-weight:bold;color:#6b5428;margin:20px 0 6px">${linea(h[1])}</div>`); i++;
    } else if (esLista(l)) {
      const it: string[] = [];
      while (i < L.length && esLista(L[i])) it.push(`<li>${linea(L[i++].replace(/^\s*([-*•]|\d+[.)])\s+/, ""))}</li>`);
      out.push(`<ul style="padding-left:20px;margin:6px 0">${it.join("")}</ul>`);
    } else {
      if (l.trim() && !/^\s*(---|\*\*\*)\s*$/.test(l)) out.push(`<p style="margin:8px 0">${linea(l)}</p>`);
      i++;
    }
  }
  return out.join("\n");
}

export function correoInforme(titulo: string, contenido: string): string {
  const fecha = new Date().toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "long", year: "numeric" });
  return `<div style="background:#faf6ec;padding:28px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:680px;margin:0 auto;background:#fff;border:1px solid #ead9b0;border-radius:16px;overflow:hidden">
<div style="background:#c5a767;background:linear-gradient(135deg,#e8cf8f,#b49a62);padding:20px 24px;color:#fff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase">Sistema de Gestión Empresas Fernández</div><div style="font-size:21px;font-weight:bold;margin-top:4px">${esc(titulo)}</div><div style="font-size:13px;margin-top:2px">${fecha}</div></div>
<div style="padding:10px 24px 22px;font-size:14px;line-height:1.6;color:#2b2a26">${mdAHtml(contenido)}<p style="color:#9a8a68;font-size:12px;margin-top:24px">Preparado por Leo IA. Cifras en pesos colombianos, según lo registrado en el sistema.</p></div></div></div>`;
}
