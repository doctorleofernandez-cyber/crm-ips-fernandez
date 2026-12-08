// ════════ Leo IA — procesos que puede ejecutar ════════
// Claude NO guarda nada directamente: cada herramienta solo PREPARA el cambio (lo valida contra
// los datos actuales y arma las operaciones). La página le muestra a la persona "¿Guardo? Sí/No"
// y, si confirma, aplica las operaciones por el mismo camino que usan las pantallas (localStorage
// → nube), así las reglas de permisos de Supabase se siguen cumpliendo.
// Formas de los datos: ver resúmenes/Día catorce (resumen).md (mapa por módulo).

import type Anthropic from "npm:@anthropic-ai/sdk";

export type Op =
  | { clave: string; op: "agregar"; obj: Record<string, unknown>; inicio?: boolean }
  | { clave: string; op: "actualizar"; id: string; campos: Record<string, unknown> }
  | { clave: string; op: "sumar"; id: string; campo: string; delta: number; minimo?: number }
  | { clave: string; op: "empujar"; id: string; campo: string; valor: unknown }
  | { clave: string; op: "ruta"; ruta: (string | number)[]; valor?: number; sumar?: number }
  | { clave: string; op: "auditar"; llave: string; estado: string; comentario: string }
  | { clave: "_tabla"; op: "tabla"; tabla: "directrices" | "solicitudes"; metodo: "POST" | "PATCH"; id?: string; fila: Record<string, unknown>; aviso?: "directriz" | "avisos" };

export type Propuesta = { resumen: string; acciones: Op[]; correo?: { para: string; asunto: string; cuerpo: string }; envio?: { destino: string; titulo: string; contenido: string } };
type Res = Propuesta | { error: string };
type Datos = (clave: string) => unknown;

const EMP = { type: "string", enum: ["ips", "lab"], description: "ips = Clínica (IPS Fernández O&M); lab = Laboratorio (Leo Fernández NU SAS)" } as const;
const FECHA = { type: "string", description: "Fecha AAAA-MM-DD. Si no la dicen, omítela y se usa hoy." } as const;

export const HERRAMIENTAS: Anthropic.Beta.BetaTool[] = [
  {
    name: "unidades_reportar",
    description: "Aseo de unidades odontológicas y cubículos (solo clínica): la auxiliar de odontología o la higienista reporta el aseo de una unidad en un momento: inicio (inicio de jornada), entre (entre pacientes), cierre (cierre de jornada) o profunda (desinfección profunda semanal). Si dice que hizo todo el protocolo, completo=true; si faltó algo, completo=false y anótalo en novedades.",
    input_schema: { type: "object", properties: { unidad: { type: "string", description: "Nombre de la unidad tal como está en unidades_lista (ej.: Unidad 2)" }, momento: { type: "string", enum: ["inicio", "entre", "cierre", "profunda"] }, completo: { type: "boolean" }, novedades: { type: "string" } }, required: ["unidad", "momento"] },
  },
  {
    name: "unidades_calificar",
    description: "Aseo de unidades y cubículos: la gerente general (o el CEO / el Dr. Leo) califica de 1 a 5 estrellas el día después de revisar visualmente, con su observación.",
    input_schema: { type: "object", properties: { estrellas: { type: "integer", minimum: 1, maximum: 5 }, comentario: { type: "string" }, fecha: FECHA }, required: ["estrellas"] },
  },
  {
    name: "aseo_anotar",
    description: "Aseo y servicios generales: anota en el reporte del día algo que hizo la persona de servicios generales: un mandado (a dónde fue y para qué), una tarea extra de aseo o una novedad.",
    input_schema: { type: "object", properties: { empresa: EMP, tipo: { type: "string", enum: ["mandado", "extra", "otro"] }, texto: { type: "string" }, hora: { type: "string", description: "HH:MM (24 h). Si no la dicen, omítela y se usa la hora actual." } }, required: ["empresa", "tipo", "texto"] },
  },
  {
    name: "aseo_sugerir_compra",
    description: "Aseo y servicios generales o Aseo de unidades: sugiere comprar un insumo de aseo que se acabó o se está acabando (jabón, desinfectante, guantes, traperos, líquido para pisos…). Queda por revisar para la gerente general. lugar: 'ips' o 'lab' para Aseo y servicios generales; 'unidades' para las unidades odontológicas de la clínica.",
    input_schema: { type: "object", properties: { lugar: { type: "string", enum: ["ips", "lab", "unidades"] }, item: { type: "string" }, cantidad: { type: "string" }, urgencia: { type: "string", enum: ["normal", "urgente", "agotado"], description: "normal = se está acabando; urgente = esta semana; agotado = ya se acabó" }, nota: { type: "string" } }, required: ["lugar", "item"] },
  },
  {
    name: "aseo_registrar_ingreso",
    description: "Registra el INGRESO (llegada) de suministros de aseo con su fecha de ingreso: traperos, escobas, líquidos para pisos, etc. Si corresponde a una compra aprobada, pasa compra_id (id en aseo_compras_<empresa> o unidades_compras); si no, item.",
    input_schema: { type: "object", properties: { lugar: { type: "string", enum: ["ips", "lab", "unidades"] }, compra_id: { type: "string" }, item: { type: "string" }, cantidad: { type: "string" }, fecha_ingreso: { type: "string", description: "AAAA-MM-DD; si no la dicen, hoy." }, nota: { type: "string" } }, required: ["lugar"] },
  },
  {
    name: "aseo_marcar_tarea",
    description: "Aseo: marca como hecha una tarea del horario de hoy (usa el id de la tarea en aseo_tareas_<empresa> y, si tiene varias horas, el turno HH:MM).",
    input_schema: { type: "object", properties: { empresa: EMP, tarea_id: { type: "string" }, turno: { type: "string", description: "Hora del turno (HH:MM) si la tarea es varias veces al día." } }, required: ["empresa", "tarea_id"] },
  },
  {
    name: "aseo_cerrar_dia",
    description: "Aseo: cierra el reporte del final del día de servicios generales, con notas (pendientes, insumos que faltan, daños).",
    input_schema: { type: "object", properties: { empresa: EMP, notas: { type: "string" } }, required: ["empresa"] },
  },
  {
    name: "aseo_calificar",
    description: "Aseo: el gerente general (o el CEO / el Dr. Leo) califica de 1 a 5 estrellas el aseo de un día después de revisarlo visualmente, con su observación.",
    input_schema: { type: "object", properties: { empresa: EMP, estrellas: { type: "integer", minimum: 1, maximum: 5 }, comentario: { type: "string" }, fecha: FECHA }, required: ["empresa", "estrellas"] },
  },
  {
    name: "aseo_crear_tarea",
    description: "Aseo: agrega una instrucción al horario de aseo (SOLO el gerente general, el CEO o el Dr. Leo dan las instrucciones de aseo). frecuencia: hora (varias horas al día), dia, semana (dias 1=lunes…7=domingo) o mes (dia_mes).",
    input_schema: { type: "object", properties: { empresa: EMP, zona: { type: "string" }, instruccion: { type: "string" }, frecuencia: { type: "string", enum: ["hora", "dia", "semana", "mes"] }, horas: { type: "array", items: { type: "string" } }, dias: { type: "array", items: { type: "integer" } }, dia_mes: { type: "integer" } }, required: ["empresa", "zona", "instruccion", "frecuencia"] },
  },
  {
    name: "lab_crear_trabajo",
    description: "Prepara un trabajo (orden) nuevo del laboratorio. Queda en estado 'recibido'. Pide los datos que falten (cliente y procedimiento) antes de llamarla.",
    input_schema: {
      type: "object",
      properties: {
        cliente: { type: "string", description: "Odontólogo o clínica que envía el trabajo" },
        procedimiento: { type: "string", description: "id del procedimiento (de lab_procs o: carilla_feld, carilla_disi, corona_zirc, corona_disi, corona_feld, incrust_imp)" },
        unidades: { type: "integer", minimum: 1 },
        fecha: FECHA,
        referencia: { type: "string", description: "Paciente o referencia del caso" },
        observaciones: { type: "string" },
        correo_cliente: { type: "string" },
      },
      required: ["cliente", "procedimiento", "unidades"],
    },
  },
  {
    name: "lab_cambiar_estado",
    description: "Prepara el cambio de estado de un trabajo del laboratorio existente (usa su id de los datos).",
    input_schema: {
      type: "object",
      properties: {
        trabajo_id: { type: "string" },
        estado: { type: "string", enum: ["recibido", "diseno", "fabricacion", "terminado", "entregado"] },
      },
      required: ["trabajo_id", "estado"],
    },
  },
  {
    name: "inventario_movimiento",
    description: "Prepara una entrada, salida (consumo) o ajuste de un material del inventario del laboratorio. En 'ajuste', cantidad es el conteo real.",
    input_schema: {
      type: "object",
      properties: {
        material_id: { type: "string" },
        tipo: { type: "string", enum: ["entrada", "salida", "ajuste"] },
        cantidad: { type: "number", minimum: 0 },
        nota: { type: "string" },
        trabajo_id: { type: "string", description: "Trabajo del laboratorio relacionado, si lo hay" },
      },
      required: ["material_id", "tipo", "cantidad"],
    },
  },
  {
    name: "compra_registrar",
    description: "Prepara el registro de una factura de PROVEEDOR (compra o gasto) de la clínica o del laboratorio.",
    input_schema: {
      type: "object",
      properties: {
        empresa: EMP,
        proveedor: { type: "string" },
        numero: { type: "string", description: "Número de la factura del proveedor" },
        concepto: { type: "string" },
        valor: { type: "number", minimum: 0, description: "Valor total en pesos" },
        fecha: FECHA,
        vencimiento: { type: "string", description: "AAAA-MM-DD, opcional" },
        estado: { type: "string", enum: ["pendiente", "pagado"] },
      },
      required: ["empresa", "proveedor", "numero", "concepto", "valor"],
    },
  },
  {
    name: "compra_marcar_pagada",
    description: "Prepara marcar como pagada una factura de proveedor existente.",
    input_schema: { type: "object", properties: { empresa: EMP, factura_id: { type: "string" } }, required: ["empresa", "factura_id"] },
  },
  {
    name: "venta_crear",
    description: "Prepara una factura de VENTA nueva (clínica: FV-; laboratorio: LAB-). El número se asigna solo. En el laboratorio, cada ítem puede llevar el trabajo que factura.",
    input_schema: {
      type: "object",
      properties: {
        empresa: EMP,
        cliente: { type: "string" },
        items: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            properties: { descripcion: { type: "string" }, cantidad: { type: "number", minimum: 0 }, precio: { type: "number", minimum: 0 }, trabajo_id: { type: "string" } },
            required: ["descripcion", "cantidad", "precio"],
          },
        },
        fecha: FECHA,
        correo: { type: "string" },
        documento: { type: "string", description: "Cédula o NIT del cliente" },
        descuento: { type: "number", minimum: 0, maximum: 100, description: "% de descuento" },
        iva: { type: "number", minimum: 0, maximum: 100, description: "% de IVA" },
        notas: { type: "string" },
      },
      required: ["empresa", "cliente", "items"],
    },
  },
  {
    name: "venta_registrar_pago",
    description: "Prepara un pago (abono o pago total) a una factura de venta existente. No puede pasar del saldo.",
    input_schema: {
      type: "object",
      properties: {
        empresa: EMP,
        factura_id: { type: "string" },
        valor: { type: "number", minimum: 1 },
        medio: { type: "string", enum: ["Transferencia", "Efectivo", "Tarjeta", "Consignación", "Otro"] },
        fecha: FECHA,
      },
      required: ["empresa", "factura_id", "valor", "medio"],
    },
  },
  {
    name: "metas_ventas_mes",
    description: "Prepara anotar las ventas de un mes en la Recopilación de datos para metas de la clínica. 'sumar' agrega al total que ya hay (por ejemplo, las ventas de un día); 'reemplazar' pone el total del mes.",
    input_schema: {
      type: "object",
      properties: {
        anio: { type: "integer" },
        mes: { type: "integer", minimum: 1, maximum: 12 },
        valor: { type: "number", minimum: 0 },
        modo: { type: "string", enum: ["sumar", "reemplazar"] },
      },
      required: ["anio", "mes", "valor", "modo"],
    },
  },
  {
    name: "marketing_metricas_campana",
    description: "Marketing (trafficker): registra las métricas de una campaña por canal con sus observaciones y mejoras propuestas. Valores de dinero en pesos colombianos.",
    input_schema: { type: "object", properties: {
      empresa: EMP, campana: { type: "string" }, canal: { type: "string", enum: ["meta", "instagram", "facebook", "google", "tiktok", "youtube", "linkedin", "whatsapp", "correo", "otro"] },
      mes: { type: "string", description: "AAAA-MM; si no lo dicen, el mes actual" }, objetivo: { type: "string" },
      inversion: { type: "number" }, alcance: { type: "number" }, impresiones: { type: "number" }, clics: { type: "number" }, resultados: { type: "number" },
      tipoResultado: { type: "string", enum: ["Conversaciones de WhatsApp", "Leads / formularios", "Citas agendadas", "Ventas", "Visitas a la web", "Seguidores", "Reproducciones"] },
      observaciones: { type: "string" }, mejoras: { type: "string" } }, required: ["empresa", "campana", "canal"] },
  },
  {
    name: "marketing_crear_pieza",
    description: "Prepara una pieza nueva en la parrilla de contenido. Canales clínica: instagram2, instagram, youtube, google_ads, tiktok, blogs, noticias. Canales laboratorio: instagram, whatsapp, visitas, eventos, correo, youtube, tiktok. En Instagram, TikTok y YouTube indica el formato: Instagram = reel, historia, carrusel; TikTok = post_tt, historia_tt; YouTube = video_yt, short_yt.",
    input_schema: {
      type: "object",
      properties: {
        empresa: EMP,
        titulo: { type: "string" },
        canal: { type: "string" },
        tipo: { type: "string", enum: ["video", "anuncio", "post", "blog", "noticia", "visita", "evento", "correo"] },
        fecha: FECHA,
        estado: { type: "string", enum: ["planeado", "proceso", "publicado"] },
        formato: { type: "string", enum: ["reel", "historia", "carrusel", "post_tt", "historia_tt", "video_yt", "short_yt"], description: "Solo para Instagram, TikTok o YouTube." },
      },
      required: ["empresa", "titulo", "canal", "tipo"],
    },
  },
  {
    name: "marketing_cambiar_estado",
    description: "Prepara el cambio de estado de una pieza de contenido existente (por ejemplo, marcarla publicada con su enlace).",
    input_schema: {
      type: "object",
      properties: {
        empresa: EMP,
        pieza_id: { type: "string" },
        estado: { type: "string", enum: ["planeado", "proceso", "publicado"] },
        enlace: { type: "string", description: "Enlace de la publicación, si lo dan" },
      },
      required: ["empresa", "pieza_id", "estado"],
    },
  },
  {
    name: "preparar_correo",
    description: "Prepara un correo para que la persona lo envíe: se abre su programa de correo con el destinatario, asunto y texto ya escritos (ella solo toca Enviar). Úsalo para recordatorios a proveedores, avisos a clientes, cobros, envío de información, etc.",
    input_schema: {
      type: "object",
      properties: {
        para: { type: "string", description: "Correo(s) del destinatario, separados por coma. Si no lo sabes, pregúntalo o búscalo en los datos." },
        asunto: { type: "string" },
        cuerpo: { type: "string", description: "Texto completo del correo, cordial y en español de Colombia, firmado por la empresa que corresponda." },
      },
      required: ["para", "asunto", "cuerpo"],
    },
  },
  {
    name: "contabilidad_auditar",
    description: "Prepara la auditoría de una factura (de proveedor o de venta): aprobada, observada o rechazada. Si no es aprobada, el comentario es obligatorio.",
    input_schema: {
      type: "object",
      properties: {
        empresa: EMP,
        factura_id: { type: "string" },
        estado: { type: "string", enum: ["aprobada", "observada", "rechazada"] },
        comentario: { type: "string" },
      },
      required: ["empresa", "factura_id", "estado"],
    },
  },
  {
    name: "directriz_crear",
    description: "Prepara una DIRECTRIZ (instrucción con fecha límite; solo la pueden dar el Dr. Leo, el CEO, el gerente general, el gerente en salud (gerencia clínica) y los encargados de Gestión Humana, Contabilidad y Laboratorio) o una OBSERVACIÓN (cualquier usuario a cualquier otro) para un usuario del sistema. Al confirmar, a la persona le llega un correo (con copia a quien se escoja) y una alerta en el sistema. Busca el correo del destinatario en usuarios_sistema; si hay varias personas con ese nombre, pregunta cuál.",
    input_schema: {
      type: "object",
      properties: {
        tipo: { type: "string", enum: ["directriz", "observacion"] },
        para_email: { type: "string", description: "Correo del usuario que la recibe (de usuarios_sistema)." },
        titulo: { type: "string", description: "Qué debe hacer, corto." },
        detalle: { type: "string" },
        area: { type: "string", description: "Módulo o área (opcional), por ejemplo Facturación." },
        prioridad: { type: "string", enum: ["alta", "media", "baja"] },
        limite: { type: "string", description: "Fecha y hora límite AAAA-MM-DDTHH:MM (hora de Colombia). Si solo dan el día, usa las 18:00. Si no la dicen, pregúntala." },
        copia: { type: "array", items: { type: "string" }, description: "Correos de usuarios en copia (opcional)." },
      },
      required: ["tipo", "para_email", "titulo", "prioridad", "limite"],
    },
  },
  {
    name: "directriz_responder",
    description: "Prepara la respuesta de quien RECIBIÓ una directriz u observación: marcarla en proceso o cumplida y contar qué hizo. Usa el id exacto de <directrices>.",
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string" },
        estado: { type: "string", enum: ["proceso", "cumplida"] },
        respuesta: { type: "string", description: "Qué hizo o cómo va." },
      },
      required: ["id", "estado", "respuesta"],
    },
  },
  {
    name: "solicitud_crear",
    description: "Prepara una solicitud de permiso, vacaciones, calamidad doméstica, licencia de luto u otro para la persona que pregunta (va a Gestión Humana, que la aprueba). Las INCAPACIDADES no: necesitan adjuntar la foto o PDF; explica que se hacen en Permisos e incapacidades → Nueva solicitud.",
    input_schema: {
      type: "object",
      properties: {
        tipo: { type: "string", enum: ["permiso", "vacaciones", "calamidad", "luto", "otro"] },
        empresa: EMP,
        desde: FECHA,
        hasta: FECHA,
        unidad: { type: "string", enum: ["dias", "horas"] },
        cantidad: { type: "number", description: "Número de días u horas." },
        motivo: { type: "string" },
        remunerado: { type: "string", enum: ["si", "no"], description: "Si no lo dicen, pregunta; por defecto si." },
      },
      required: ["tipo", "empresa", "desde", "hasta", "unidad", "cantidad", "motivo"],
    },
  },
];

// ── Ayudas ──
const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
const esFecha = (f: unknown) => typeof f === "string" && /^\d{4}-\d{2}-\d{2}$/.test(f);
const rnd = () => Math.random().toString(36).slice(2, 5);
const pesos = (n: number) => "$" + Math.round(n).toLocaleString("es-CO");
const txt = (v: unknown, max = 500) => String(v ?? "").trim().slice(0, max);
const horaAhora = () => new Date().toLocaleTimeString("en-GB", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit" });
const quienSoy = (d: Datos) => { try { const y = d("__yo") as { nombre?: string; email?: string } | undefined; return String(y?.nombre || y?.email || ""); } catch { return ""; } };
const lista = (d: Datos, c: string) => { const v = d(c); return Array.isArray(v) ? (v as Record<string, unknown>[]) : []; };
const buscar = (d: Datos, c: string, id: unknown) => lista(d, c).find((x) => String(x.id) === String(id));
function mesCerrado(d: Datos, emp: string, fecha: string) {
  const c = d("con_cierres") as Record<string, { cerrado?: boolean }> | undefined;
  return !!c?.[`${emp}:${fecha.slice(0, 7)}`]?.cerrado;
}
const NOMBRE_EMP: Record<string, string> = { ips: "la clínica", lab: "el laboratorio" };
const ESTADOS_LAB: Record<string, string> = { recibido: "Recibido", diseno: "En diseño", fabricacion: "En fabricación", terminado: "Terminado", entregado: "Entregado" };
const PROCS_BASE: Record<string, string> = {
  carilla_feld: "Carillas en feldespato", carilla_disi: "Carillas en disilicato", corona_zirc: "Coronas en circonio",
  corona_disi: "Coronas en disilicato", corona_feld: "Coronas en feldespato", incrust_imp: "Incrustaciones impresas",
};
const CANALES: Record<string, string[]> = {
  ips: ["instagram2", "instagram", "youtube", "google_ads", "tiktok", "blogs", "noticias"],
  lab: ["instagram", "whatsapp", "visitas", "eventos", "correo", "youtube", "tiktok"],
};
function totalVenta(f: Record<string, unknown>) {
  const items = Array.isArray(f.items) ? (f.items as { cant?: number; precio?: number }[]) : [];
  const sub = items.reduce((s, i) => s + (Number(i.cant) || 0) * (Number(i.precio) || 0), 0);
  const desc = sub * (Number(f.descuento) || 0) / 100;
  return Math.round(sub - desc + (sub - desc) * (Number(f.iva) || 0) / 100);
}

// ── Preparar cada proceso ──
// deno-lint-ignore no-explicit-any
export function preparar(nombre: string, e: any, d: Datos): Res {
  switch (nombre) {
    case "unidades_reportar": {
      const U = ((d("unidades_lista") as any[] | undefined) ?? []).filter((u) => u.activa !== false);
      const norm = (t: string) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
      const u = U.find((x) => norm(x.nombre) === norm(e.unidad)) || U.find((x) => norm(x.nombre).includes(norm(e.unidad)) || norm(e.unidad).includes(norm(x.nombre)));
      if (!u) return { error: `No encuentro esa unidad. Unidades: ${U.map((x) => x.nombre).join(", ") || "ninguna (la gerente debe crearlas)"}` };
      const P = (d("unidades_protocolo") as any)?.[e.momento];
      const nu = Array.isArray(P?.unidad) ? P.unidad.length : ({ inicio: 5, entre: 5, cierre: 5, profunda: 4 } as Record<string, number>)[e.momento];
      const nc = Array.isArray(P?.cubiculo) ? P.cubiculo.length : ({ inicio: 4, entre: 3, cierre: 5, profunda: 4 } as Record<string, number>)[e.momento];
      const todos = Array.from({ length: nu }, (_, i) => "unidad" + i).concat(Array.from({ length: nc }, (_, i) => "cubiculo" + i));
      const hechos = e.completo === false ? todos.slice(0, Math.max(1, todos.length - 2)) : todos;
      const obj = { id: "u" + Date.now().toString(36), fecha: hoy(), hora: horaAhora(), unidad: u.id, momento: e.momento, hechos, total: todos.length, obs: txt(e.novedades, 800), por: quienSoy(d), rol: "", creado: new Date().toISOString() };
      const MN: Record<string, string> = { inicio: "inicio de jornada", entre: "entre pacientes", cierre: "cierre de jornada", profunda: "desinfección profunda" };
      return { resumen: `Reportar aseo de ${u.nombre} (${MN[e.momento]})${e.completo === false ? ", incompleto" : ", protocolo completo"}${obj.obs ? ": " + obj.obs : ""}.`, acciones: [{ clave: "unidades_reg", op: "agregar", obj }] };
    }
    case "unidades_calificar": {
      const fecha = esFecha(e.fecha) ? e.fecha : hoy();
      const n = Math.min(5, Math.max(1, Math.round(Number(e.estrellas) || 0)));
      const obj = { id: "q" + Date.now().toString(36), fecha, estrellas: n, comentario: txt(e.comentario, 800), por: quienSoy(d), hora: horaAhora(), creado: new Date().toISOString() };
      const ya = (d("unidades_calif") as any[] | undefined)?.find((q) => q.fecha === fecha);
      return { resumen: `Calificar el aseo de unidades y cubículos del ${fecha} con ${n} de 5 estrellas${obj.comentario ? ": " + obj.comentario : ""}.`, acciones: ya ? [{ clave: "unidades_calif", op: "actualizar", id: String(ya.id), campos: { estrellas: n, comentario: obj.comentario, por: obj.por, hora: obj.hora } }] : [{ clave: "unidades_calif", op: "agregar", obj }] };
    }
    case "aseo_anotar": {
      const hora = /^\d{2}:\d{2}$/.test(String(e.hora ?? "")) ? e.hora : horaAhora();
      const obj = { id: "a" + Date.now().toString(36), fecha: hoy(), hora, tipo: e.tipo, texto: txt(e.texto, 500), por: quienSoy(d), creado: new Date().toISOString() };
      if (!obj.texto) return { error: "Falta qué hizo." };
      return { resumen: `Anotar en el reporte de aseo de ${NOMBRE_EMP[e.empresa]} (${hora}): ${({ mandado: "mandado", extra: "tarea extra", otro: "novedad" } as Record<string, string>)[e.tipo]} — ${obj.texto}.`, acciones: [{ clave: "aseo_registro_" + e.empresa, op: "agregar", obj }] };
    }
    case "aseo_sugerir_compra": {
      const clave = e.lugar === "unidades" ? "unidades_compras" : "aseo_compras_" + (e.lugar === "lab" ? "lab" : "ips");
      const item = txt(e.item, 200); if (!item) return { error: "Falta qué insumo hace falta." };
      const urg = ["normal", "urgente", "agotado"].includes(e.urgencia) ? e.urgencia : "normal";
      const obj = { id: "c" + Date.now().toString(36), fecha: hoy(), hora: horaAhora(), creado: new Date().toISOString(), item, cantidad: txt(e.cantidad, 120), urgencia: urg, nota: txt(e.nota, 400), por: quienSoy(d), estado: "pendiente" };
      const lugar = e.lugar === "unidades" ? "las unidades de la clínica" : NOMBRE_EMP[e.lugar === "lab" ? "lab" : "ips"];
      return { resumen: `Sugerir la compra de ${item}${obj.cantidad ? " (" + obj.cantidad + ")" : ""} para el aseo de ${lugar}${urg !== "normal" ? " — " + (urg === "agotado" ? "ya se acabó" : "urgente") : ""}. La gerente general la revisa.`, acciones: [{ clave, op: "agregar", obj }] };
    }
    case "aseo_registrar_ingreso": {
      const clave = e.lugar === "unidades" ? "unidades_compras" : "aseo_compras_" + (e.lugar === "lab" ? "lab" : "ips");
      const fecha = esFecha(e.fecha_ingreso) ? e.fecha_ingreso : hoy();
      const campos = { estado: "comprada", fechaIngreso: fecha, cantIngreso: txt(e.cantidad, 120), recibio: quienSoy(d) };
      if (e.compra_id) {
        const c = (d(clave) as any[] | undefined)?.find((x) => String(x.id) === String(e.compra_id));
        if (!c) return { error: "No encontré esa compra en la lista de insumos." };
        return { resumen: `Registrar que ingresó ${c.item}${campos.cantIngreso ? " (" + campos.cantIngreso + ")" : ""} el ${fecha}.`, acciones: [{ clave, op: "actualizar", id: String(c.id), campos }] };
      }
      const item = txt(e.item, 200); if (!item) return { error: "Falta qué suministro ingresó." };
      const obj = { id: "c" + Date.now().toString(36), fecha, creado: new Date().toISOString(), item, urgencia: "normal", por: quienSoy(d), origen: "ingreso", nota: txt(e.nota, 400), ...campos };
      return { resumen: `Registrar el ingreso de ${item}${campos.cantIngreso ? " (" + campos.cantIngreso + ")" : ""} el ${fecha}.`, acciones: [{ clave, op: "agregar", obj }] };
    }
    case "aseo_marcar_tarea": {
      const t = (d("aseo_tareas_" + e.empresa) as any[] | undefined)?.find((x) => String(x.id) === String(e.tarea_id));
      if (!t) return { error: "No encontré esa tarea en el horario de aseo." };
      const turno = /^\d{2}:\d{2}$/.test(String(e.turno ?? "")) ? e.turno : ((t.horas || [])[0] ?? "");
      const obj = { id: "a" + Date.now().toString(36), fecha: hoy(), hora: horaAhora(), tipo: "tarea", texto: `${t.zona}: ${t.instruccion}`, tareaId: String(t.id), turno, por: quienSoy(d), creado: new Date().toISOString() };
      return { resumen: `Marcar como hecha la tarea de aseo "${t.zona}"${turno ? " (turno " + turno + ")" : ""}.`, acciones: [{ clave: "aseo_registro_" + e.empresa, op: "agregar", obj }] };
    }
    case "aseo_cerrar_dia": {
      if ((d("aseo_cierre_" + e.empresa) as any[] | undefined)?.some((c) => c.fecha === hoy())) return { error: "El reporte de hoy ya está cerrado." };
      const obj = { id: "a" + Date.now().toString(36), fecha: hoy(), hora: horaAhora(), notas: txt(e.notas, 1000), por: quienSoy(d), creado: new Date().toISOString() };
      return { resumen: `Cerrar el reporte de aseo de hoy de ${NOMBRE_EMP[e.empresa]}${obj.notas ? " con la nota: " + obj.notas : ""}.`, acciones: [{ clave: "aseo_cierre_" + e.empresa, op: "agregar", obj }] };
    }
    case "aseo_calificar": {
      const fecha = esFecha(e.fecha) ? e.fecha : hoy();
      const n = Math.min(5, Math.max(1, Math.round(Number(e.estrellas) || 0)));
      const obj = { id: "a" + Date.now().toString(36), fecha, estrellas: n, comentario: txt(e.comentario, 800), por: quienSoy(d), hora: horaAhora(), creado: new Date().toISOString() };
      const ya = (d("aseo_calif_" + e.empresa) as any[] | undefined)?.find((q) => q.fecha === fecha);
      return { resumen: `Calificar el aseo de ${NOMBRE_EMP[e.empresa]} del ${fecha} con ${n} de 5 estrellas${obj.comentario ? ": " + obj.comentario : ""}.`, acciones: ya ? [{ clave: "aseo_calif_" + e.empresa, op: "actualizar", id: String(ya.id), campos: { estrellas: n, comentario: obj.comentario, por: obj.por, hora: obj.hora } }] : [{ clave: "aseo_calif_" + e.empresa, op: "agregar", obj }] };
    }
    case "aseo_crear_tarea": {
      const horas = (Array.isArray(e.horas) ? e.horas : []).map((h: unknown) => String(h).trim()).filter((h: string) => /^\d{1,2}:\d{2}$/.test(h)).map((h: string) => h.padStart(5, "0"));
      const dias = (Array.isArray(e.dias) ? e.dias : []).map(Number).filter((n: number) => n >= 1 && n <= 7);
      if (e.frecuencia === "hora" && !horas.length) return { error: "Faltan las horas (por ejemplo 07:00, 12:00)." };
      if (e.frecuencia === "semana" && !dias.length) return { error: "Faltan los días de la semana." };
      const obj = { id: "a" + Date.now().toString(36), zona: txt(e.zona, 120), instruccion: txt(e.instruccion, 600), frecuencia: e.frecuencia, horas, dias: e.frecuencia === "mes" ? [] : dias, diaMes: e.frecuencia === "mes" ? Math.min(31, Math.max(1, Number(e.dia_mes) || 1)) : null, activa: true, creado: new Date().toISOString(), por: quienSoy(d) };
      return { resumen: `Agregar al horario de aseo de ${NOMBRE_EMP[e.empresa]}: ${obj.zona} — ${obj.instruccion} (${e.frecuencia}${horas.length ? " " + horas.join(", ") : ""}).`, acciones: [{ clave: "aseo_tareas_" + e.empresa, op: "agregar", obj }] };
    }
    case "lab_crear_trabajo": {
      const procs = lista(d, "lab_procs");
      const nombres: Record<string, string> = { ...PROCS_BASE };
      for (const p of procs) if (p.id) nombres[String(p.id)] = String(p.label ?? p.corto ?? p.id);
      if (!nombres[e.procedimiento]) return { error: `Procedimiento desconocido. Opciones: ${Object.entries(nombres).map(([k, v]) => `${k} (${v})`).join(", ")}` };
      const fecha = esFecha(e.fecha) ? e.fecha : hoy();
      const obj = {
        id: "o" + Date.now() + rnd(), proc: e.procedimiento, unidades: Math.max(1, Math.round(Number(e.unidades) || 1)), fecha,
        ref: txt(e.referencia), cliente: txt(e.cliente, 120), clienteEmail: txt(e.correo_cliente, 120), obs: txt(e.observaciones),
        odontologoId: "", disenadorId: "", tecnicoId: "", ceramistaId: "", estado: "recibido",
      };
      return { resumen: `Crear trabajo del laboratorio: ${obj.unidades} × ${nombres[obj.proc]} para ${obj.cliente}${obj.ref ? ` (${obj.ref})` : ""}, fecha ${fecha}.`, acciones: [{ clave: "lab_ordenes", op: "agregar", obj }] };
    }
    case "lab_cambiar_estado": {
      const o = buscar(d, "lab_ordenes", e.trabajo_id);
      if (!o) return { error: "No encontré ese trabajo en el laboratorio." };
      if (!ESTADOS_LAB[e.estado]) return { error: "Estado no válido." };
      return { resumen: `Cambiar el trabajo de ${o.cliente ?? "—"}${o.ref ? ` (${o.ref})` : ""} de "${ESTADOS_LAB[String(o.estado)] ?? o.estado}" a "${ESTADOS_LAB[e.estado]}".`, acciones: [{ clave: "lab_ordenes", op: "actualizar", id: String(o.id), campos: { estado: e.estado } }] };
    }
    case "inventario_movimiento": {
      const m = buscar(d, "lab_inventario", e.material_id);
      if (!m) return { error: "No encontré ese material en el inventario." };
      const cant = Number(e.cantidad) || 0, antes = Number(m.stock) || 0;
      if (!["entrada", "salida", "ajuste"].includes(e.tipo)) return { error: "Tipo no válido." };
      if (e.tipo !== "ajuste" && cant <= 0) return { error: "La cantidad debe ser mayor que cero." };
      const despues = e.tipo === "entrada" ? antes + cant : e.tipo === "salida" ? Math.max(0, antes - cant) : cant;
      const mov = { id: "v" + Date.now() + rnd(), fecha: hoy(), matId: String(m.id), tipo: e.tipo, cant, nota: txt(e.nota), ordenId: txt(e.trabajo_id, 60), quien: "__USUARIO__" };
      const stockOp: Op = e.tipo === "ajuste"
        ? { clave: "lab_inventario", op: "actualizar", id: String(m.id), campos: { stock: cant } }
        : { clave: "lab_inventario", op: "sumar", id: String(m.id), campo: "stock", delta: e.tipo === "entrada" ? cant : -cant, minimo: 0 };
      const verbo = e.tipo === "entrada" ? "Entrada de" : e.tipo === "salida" ? "Salida de" : "Ajuste a";
      return { resumen: `${verbo} ${cant} ${m.unidad ?? ""} de ${m.nombre}. Existencias: ${antes} → ${despues}.`, acciones: [stockOp, { clave: "lab_movimientos", op: "agregar", obj: mov }] };
    }
    case "compra_registrar": {
      const clave = e.empresa === "lab" ? "fac_proveedores_lab" : "facturas_ips";
      const fecha = esFecha(e.fecha) ? e.fecha : hoy();
      if (mesCerrado(d, e.empresa, fecha)) return { error: `El mes ${fecha.slice(0, 7)} ya está cerrado en Contabilidad.` };
      const obj = {
        id: Date.now().toString(), numero: txt(e.numero, 60), fecha, vencimiento: esFecha(e.vencimiento) ? e.vencimiento : "",
        proveedor: txt(e.proveedor, 120), paciente: txt(e.proveedor, 120), documento: "", telefono: "", concepto: txt(e.concepto),
        valor: String(Math.round(Number(e.valor) || 0)), estado: e.estado === "pagado" ? "pagado" : "pendiente",
      };
      return { resumen: `Registrar factura de proveedor de ${NOMBRE_EMP[e.empresa]}: ${obj.proveedor}, N.º ${obj.numero}, ${pesos(Number(obj.valor))} (${obj.concepto}), ${obj.estado}.`, acciones: [{ clave, op: "agregar", obj, inicio: true }] };
    }
    case "compra_marcar_pagada": {
      const clave = e.empresa === "lab" ? "fac_proveedores_lab" : "facturas_ips";
      const f = buscar(d, clave, e.factura_id);
      if (!f) return { error: "No encontré esa factura de proveedor." };
      if (f.estado === "pagado") return { error: "Esa factura ya está pagada." };
      return { resumen: `Marcar como pagada la factura N.º ${f.numero} de ${f.proveedor} por ${pesos(Number(f.valor) || 0)}.`, acciones: [{ clave, op: "actualizar", id: String(f.id), campos: { estado: "pagado" } }] };
    }
    case "venta_crear": {
      const clave = e.empresa === "lab" ? "lab_facturas" : "fac_ventas_ips", pref = e.empresa === "lab" ? "LAB-" : "FV-";
      const fecha = esFecha(e.fecha) ? e.fecha : hoy();
      if (mesCerrado(d, e.empresa, fecha)) return { error: `El mes ${fecha.slice(0, 7)} ya está cerrado en Contabilidad.` };
      const existentes = lista(d, clave);
      const sig = existentes.reduce((mx, f) => Math.max(mx, Number(String(f.numero ?? "").replace(/\D/g, "")) || 0), 0) + 1;
      const vence = new Date(fecha + "T12:00:00Z"); vence.setUTCDate(vence.getUTCDate() + 30);
      // deno-lint-ignore no-explicit-any
      const items = (Array.isArray(e.items) ? e.items : []).slice(0, 50).map((i: any) => {
        const it: Record<string, unknown> = { desc: txt(i.descripcion, 200), cant: Number(i.cantidad) || 0, precio: Math.round(Number(i.precio) || 0) };
        if (e.empresa === "lab" && i.trabajo_id) it.ordenId = txt(i.trabajo_id, 60);
        return it;
      });
      if (!items.length) return { error: "La factura necesita al menos un ítem." };
      for (const it of items) if (it.ordenId && !buscar(d, "lab_ordenes", it.ordenId)) return { error: `No encontré el trabajo ${it.ordenId}.` };
      const obj: Record<string, unknown> = {
        id: "f" + Date.now() + rnd(), estado: "activa", pagos: [], numero: pref + String(sig).padStart(4, "0"), fecha,
        cliente: txt(e.cliente, 120), email: txt(e.correo, 120), doc: txt(e.documento, 40), vence: vence.toISOString().slice(0, 10),
        descuento: Number(e.descuento) || 0, iva: Number(e.iva) || 0, notas: txt(e.notas), items,
      };
      const acciones: Op[] = [{ clave, op: "agregar", obj }];
      for (const it of items) if (it.ordenId) acciones.push({ clave: "lab_ordenes", op: "actualizar", id: String(it.ordenId), campos: { facturaId: obj.id } });
      return { resumen: `Crear factura de venta ${obj.numero} de ${NOMBRE_EMP[e.empresa]} a ${obj.cliente} por ${pesos(totalVenta(obj))} (${items.length} ítem${items.length > 1 ? "s" : ""}), vence ${obj.vence}.`, acciones };
    }
    case "venta_registrar_pago": {
      const clave = e.empresa === "lab" ? "lab_facturas" : "fac_ventas_ips";
      const f = buscar(d, clave, e.factura_id);
      if (!f) return { error: "No encontré esa factura de venta." };
      const fecha = esFecha(e.fecha) ? e.fecha : hoy();
      if (mesCerrado(d, e.empresa, fecha)) return { error: `El mes ${fecha.slice(0, 7)} ya está cerrado en Contabilidad.` };
      const pagado = (Array.isArray(f.pagos) ? (f.pagos as { valor?: number }[]) : []).reduce((s, p) => s + (Number(p.valor) || 0), 0);
      const saldo = totalVenta(f) - pagado, valor = Math.round(Number(e.valor) || 0);
      if (saldo <= 0) return { error: "Esa factura ya está pagada por completo." };
      if (valor > saldo) return { error: `El pago (${pesos(valor)}) es mayor que el saldo (${pesos(saldo)}).` };
      return { resumen: `Registrar pago de ${pesos(valor)} (${e.medio}) a la factura ${f.numero} de ${f.cliente}. Saldo: ${pesos(saldo)} → ${pesos(saldo - valor)}.`, acciones: [{ clave, op: "empujar", id: String(f.id), campo: "pagos", valor: { fecha, valor, medio: e.medio } }] };
    }
    case "metas_ventas_mes": {
      const clave = `taller_metas_${Math.round(Number(e.anio))}`, m = Math.round(Number(e.mes));
      const est = d(clave) as { tablero?: { ventas?: (number | null)[] } } | undefined;
      if (!est?.tablero) return { error: `Todavía no existe la Recopilación de datos de ${e.anio}. Hay que abrirla una vez en la Clínica para crearla.` };
      const antes = Number(est.tablero.ventas?.[m - 1]) || 0, valor = Math.round(Number(e.valor) || 0);
      const despues = e.modo === "sumar" ? antes + valor : valor;
      const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][m - 1];
      return {
        resumen: `${e.modo === "sumar" ? `Sumar ${pesos(valor)} a` : "Poner"} las ventas de ${MES} de ${e.anio}${e.modo === "sumar" ? "" : ` en ${pesos(valor)}`}: ${pesos(antes)} → ${pesos(despues)}.`,
        acciones: [e.modo === "sumar" ? { clave, op: "ruta", ruta: ["tablero", "ventas", m - 1], sumar: valor } : { clave, op: "ruta", ruta: ["tablero", "ventas", m - 1], valor }],
      };
    }
    case "marketing_metricas_campana": {
      const clave = e.empresa === "lab" ? "lab_mkt_campanas" : "mkt_campanas";
      const mes = typeof e.mes === "string" && /^\d{4}-\d{2}$/.test(e.mes) && e.mes >= "2026-12" ? e.mes : hoy().slice(0, 7);
      const n = (v: unknown) => Math.max(0, Math.round(Number(v) || 0));
      const obj = { id: "cp" + Date.now().toString(36), mes, canal: e.canal, campana: txt(e.campana, 200), objetivo: txt(e.objetivo, 200), inversion: n(e.inversion), alcance: n(e.alcance), impresiones: n(e.impresiones), clics: n(e.clics), resultados: n(e.resultados),
        tipoResultado: e.tipoResultado || "Conversaciones de WhatsApp", observaciones: txt(e.observaciones, 1500), mejoras: txt(e.mejoras, 1500), mejoraEstado: "propuesta", por: quienSoy(d), creado: new Date().toISOString() };
      return { resumen: `Registrar métricas de la campaña "${obj.campana}" (${obj.canal}, ${mes}) de ${NOMBRE_EMP[e.empresa]}: inversión ${obj.inversion.toLocaleString("es-CO")} pesos, ${obj.resultados} ${obj.tipoResultado.toLowerCase()}.`, acciones: [{ clave, op: "agregar", obj }] };
    }
    case "marketing_crear_pieza": {
      const clave = e.empresa === "lab" ? "lab_mkt_contenido" : "mkt_contenido";
      if (!CANALES[e.empresa]?.includes(e.canal)) return { error: `Canal no válido para ${NOMBRE_EMP[e.empresa]}. Opciones: ${CANALES[e.empresa]?.join(", ")}` };
      const fecha = esFecha(e.fecha) ? e.fecha : hoy();
      const red = /^instagram/.test(e.canal) ? "instagram" : (e.canal === "tiktok" || e.canal === "youtube" ? e.canal : "");
      const FMT: Record<string, string[]> = { instagram: ["reel", "historia", "carrusel"], tiktok: ["post_tt", "historia_tt"], youtube: ["video_yt", "short_yt"] };
      if (red && !FMT[red].includes(e.formato)) return { error: `Falta el formato para ${red}: ${FMT[red].join(", ")}. Pregúntalo.` };
      const obj = { id: "c" + Date.now(), titulo: txt(e.titulo, 200), canal: e.canal, tipo: e.tipo, fecha, responsableId: "", estado: e.estado ?? "planeado", enlace: "", formato: red ? e.formato : "" };
      return { resumen: `Crear pieza de marketing de ${NOMBRE_EMP[e.empresa]}: "${obj.titulo}" (${obj.tipo} en ${obj.canal}) para el ${fecha}, estado ${obj.estado}.`, acciones: [{ clave, op: "agregar", obj }] };
    }
    case "marketing_cambiar_estado": {
      const clave = e.empresa === "lab" ? "lab_mkt_contenido" : "mkt_contenido";
      const p = buscar(d, clave, e.pieza_id);
      if (!p) return { error: "No encontré esa pieza de contenido." };
      const campos: Record<string, unknown> = { estado: e.estado };
      const enlace = txt(e.enlace, 500);
      if (enlace && /^https?:\/\//i.test(enlace)) campos.enlace = enlace;
      return { resumen: `Cambiar la pieza "${p.titulo}" a "${e.estado}"${campos.enlace ? " con su enlace" : ""}.`, acciones: [{ clave, op: "actualizar", id: String(p.id), campos }] };
    }
    case "preparar_correo": {
      const para = txt(e.para, 300).split(/[,;\s]+/).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
      if (!para.length) return { error: "Falta un correo válido del destinatario." };
      return { resumen: `Enviar correo a ${para.join(", ")} — Asunto: "${txt(e.asunto, 200)}".`, acciones: [], correo: { para: para.join(","), asunto: txt(e.asunto, 200), cuerpo: txt(e.cuerpo, 6000) } };
    }
    case "contabilidad_auditar": {
      const f = buscar(d, e.empresa === "lab" ? "fac_proveedores_lab" : "facturas_ips", e.factura_id) ?? buscar(d, e.empresa === "lab" ? "lab_facturas" : "fac_ventas_ips", e.factura_id);
      if (!f) return { error: "No encontré esa factura." };
      if (e.estado !== "aprobada" && !txt(e.comentario)) return { error: "Para observar o rechazar una factura hace falta un comentario: pregúntale el motivo." };
      if (f.fecha && mesCerrado(d, e.empresa, String(f.fecha))) return { error: "Ese mes ya está cerrado en Contabilidad." };
      return { resumen: `Marcar como "${e.estado}" la factura N.º ${f.numero} (${f.proveedor ?? f.cliente ?? ""})${txt(e.comentario) ? `: ${txt(e.comentario)}` : ""}.`, acciones: [{ clave: "con_auditoria", op: "auditar", llave: `${e.empresa}:${f.id}`, estado: e.estado, comentario: txt(e.comentario) }] };
    }
    case "directriz_crear": {
      const yo = (d("__yo") ?? {}) as { email?: string; nombre?: string };
      const us = lista(d, "usuarios_sistema");
      const para = txt(e.para_email, 120).toLowerCase();
      const pu = us.find((u) => String(u.email ?? "").toLowerCase().trim() === para);
      if (!pu) return { error: "Ese correo no es de un usuario del sistema. Busca el correo correcto en usuarios_sistema o pregunta a quién va." };
      if (para === String(yo.email ?? "").toLowerCase()) return { error: "No se puede dar una directriz u observación a uno mismo." };
      const m = String(e.limite ?? "").match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2}))?/);
      if (!m) return { error: "Falta la fecha límite (AAAA-MM-DD y hora): pregúntala." };
      const limite = new Date(`${m[1]}T${m[2] ?? "18"}:${m[3] ?? "00"}:00-05:00`);
      if (isNaN(limite.getTime()) || limite.getTime() < Date.now()) return { error: "La fecha límite ya pasó: pide una fecha futura." };
      const copia = (Array.isArray(e.copia) ? e.copia : []).map((x: unknown) => txt(x, 120).toLowerCase()).filter((x: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x) && x !== para).slice(0, 10);
      const tipo = e.tipo === "directriz" ? "directriz" : "observacion";
      const titulo = txt(e.titulo, 200); if (!titulo) return { error: "Falta el título." };
      const prioridad = ["alta", "media", "baja"].includes(e.prioridad) ? e.prioridad : "media";
      const fila = { de_email: yo.email, de_nombre: yo.nombre ?? "", para_email: para, para_nombre: String(pu.nombre ?? ""), titulo, detalle: txt(e.detalle, 3000), area: txt(e.area, 80), prioridad, limite: limite.toISOString(), copia, tipo };
      const limTxt = limite.toLocaleString("es-CO", { timeZone: "America/Bogota", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
      return { resumen: `${tipo === "directriz" ? "Directriz" : "Observación"} para ${pu.nombre ?? para}: "${titulo}" · prioridad ${prioridad} · vence ${limTxt}${copia.length ? ` · con copia a ${copia.join(", ")}` : ""} — le llegará un correo y una alerta.`, acciones: [{ clave: "_tabla", op: "tabla", tabla: "directrices", metodo: "POST", fila, aviso: "directriz" }] };
    }
    case "directriz_responder": {
      const yo = (d("__yo") ?? {}) as { email?: string };
      const l = lista(d, "__directrices");
      const x = l.find((r) => String(r.id) === String(e.id));
      if (!x) return { error: "No encontré esa directriz." };
      if (String(x.para_email ?? "").toLowerCase() !== String(yo.email ?? "").toLowerCase()) return { error: "Solo quien recibió la directriz puede responderla." };
      const estado = e.estado === "cumplida" ? "cumplida" : "proceso";
      const respuesta = txt(e.respuesta, 2000); if (!respuesta) return { error: "Falta contar qué hizo." };
      return { resumen: `Marcar "${x.titulo}" como ${estado === "cumplida" ? "cumplida" : "en proceso"}: ${respuesta}`, acciones: [{ clave: "_tabla", op: "tabla", tabla: "directrices", metodo: "PATCH", id: String(x.id), fila: { estado, respuesta, visto: new Date().toISOString() } }] };
    }
    case "solicitud_crear": {
      const yo = (d("__yo") ?? {}) as { nombre?: string };
      const TIPOS: Record<string, string> = { permiso: "Permiso", vacaciones: "Vacaciones", calamidad: "Calamidad doméstica", luto: "Licencia de luto", otro: "Otro" };
      if (!TIPOS[e.tipo]) return { error: "Las incapacidades se reportan en Permisos e incapacidades → Nueva solicitud, adjuntando la foto o el PDF." };
      const desde = esFecha(e.desde) ? e.desde : hoy(), hasta = esFecha(e.hasta) ? e.hasta : desde;
      if (hasta < desde) return { error: "La fecha final no puede ser antes de la inicial." };
      const unidad = e.unidad === "horas" ? "horas" : "dias", cantidad = Math.max(0, Number(e.cantidad) || 0);
      if (!cantidad) return { error: "Falta cuántos días u horas." };
      const motivo = txt(e.motivo, 1000); if (!motivo) return { error: "Falta el motivo." };
      const fila = { nombre: yo.nombre ?? "", empresa: e.empresa === "lab" ? "lab" : "ips", tipo: e.tipo, desde, hasta, unidad, cantidad, motivo, remunerado: e.remunerado === "no" ? "no" : "si" };
      return { resumen: `Solicitud de ${TIPOS[e.tipo].toLowerCase()} (${fila.empresa === "lab" ? "Laboratorio" : "Clínica"}) del ${desde} al ${hasta}: ${cantidad} ${unidad === "horas" ? "hora(s)" : "día(s)"}, ${fila.remunerado === "si" ? "remunerado" : "no remunerado"} · ${motivo}. Se le avisa a Gestión Humana.`, acciones: [{ clave: "_tabla", op: "tabla", tabla: "solicitudes", metodo: "POST", fila, aviso: "avisos" }] };
    }
  }
  return { error: "Proceso desconocido." };
}
