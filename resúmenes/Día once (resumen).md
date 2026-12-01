# Resumen de trabajo — Sistema de gestión Dr. Leo Fernández
**Fecha:** 1 de diciembre de 2026 · **Sesión 11 (Día once)**

---

## 🗂️ Resumen rápido

Hoy el sistema cambió de forma: **se eliminó el CRM Comercial** y quedó organizado en **5 módulos independientes**, cada uno con su encargado, sus usuarios, sus roles y su propia música de ambiente. Dentro hay **dos empresas**: la IPS y el laboratorio.

| Tarjeta en el inicio | Empresa(s) | Qué contiene |
|---|---|---|
| 🏥 **Clínica Dental** | IPS Fernández O&M | Metas de recaudo, retos con premio y bono del 1 % |
| 🦷 **Laboratorio Dental** | Leo Fernández NU SAS | Trabajos y metas por procedimiento, inventario, equipos y mantenimiento |
| 🧾 **Facturación** | Las dos | Facturas de la clínica, reportes, y facturación del laboratorio |
| 📣 **Marketing** | Las dos | Contenido, metas y proyecciones a 20 años |
| 🧑‍💼 **Gestión Humana** | Las dos | Empleados, contratos, vacaciones, permisos, novedades, cursos y hojas de vida |

Hoy se hicieron **47 cambios**, todos subidos y publicados en GitHub Pages.
Enlace: https://doctorleofernandez-cyber.github.io/crm-ips-fernandez/?v=105

---

## 🧹 Bloque 1 — Adiós al CRM Comercial
- Se eliminó el módulo CRM y **todo lo asociado** a él: contactos, citas, chat, pipeline, permisos y textos.
- Las tarjetas del inicio quedaron **centradas** y parejas.

## 🎯 Bloque 2 — Metas de la clínica
- La **meta de Recaudo 2027** sale del PDF de proyección: +10 %, **$163.444.708 al mes**, y todo es editable.
- La **proyección cubre 20 años (2027–2046)** con crecimiento anual del 10 %. El 2026 ya no aparece.
- Los **datos base de 2026** se guardaron como referencia, solo en Metas.
- **Retos con premio (bonos)**, editables y con celebración.
- **Bono del equipo del 1 %** al cumplir la meta, en dinero o en salidas, con la guía legal colombiana.

## 🎉 Bloque 3 — Sistema interactivo y divertido
- Hay **sonidos en todas las cajas**, celebraciones, cifras que suben contando, tarjetas que se levantan al tocarlas y una frase del día.
- **Música de ambiente con YouTube:**
  - Cada módulo tiene su música, y cada usuario elige la suya.
  - Solo suena dentro de los módulos, no en el inicio.
  - **No se corta** al pasar de un menú a otro dentro del mismo módulo.
  - Se pueden poner **varios enlaces por categoría**, con un botón ⏭ para pasar al siguiente.
  - Hay una categoría nueva: **Frecuencias**.

## 🦷 Bloque 4 — Laboratorio Dental (módulo nuevo)
- **Metas por procedimiento:**
  - carillas en feldespato y en disilicato de litio;
  - coronas en circonio, disilicato y feldespato;
  - incrustaciones impresas.
- Los **técnicos y procedimientos** se pueden agregar y editar.
- El equipo tiene cuatro roles: **odontólogos, diseñadores digitales, técnicos dentales y ceramistas dentales**.
- **Órdenes de trabajo:**
  - llevan cliente o doctor y observaciones;
  - las órdenes y los avances se **envían por correo**.
- **Inventario de materiales:** stock, mínimos, vencimientos, movimientos y lista de compras.
- **Equipos y mantenimiento:** último y próximo mantenimiento, historial, alertas y solicitud por correo.
- La marca **Leo Fernández NU SAS** aparece solo en el laboratorio.
- "Procedimientos al día" ahora se cuenta sobre el total de procedimientos registrados.
- En Ajustes se pueden **poner o quitar los ejemplos** del laboratorio.

## 🔐 Bloque 5 — Usuarios, roles y Ajustes por módulo
- Cada rol tiene uno de tres niveles: **sin acceso, solo ver o puede editar**. Cada usuario tiene **su clave**.
- **Cada módulo tiene sus propios Ajustes**, con su administrador, sus usuarios y sus roles:
  - **Clínica:** administrador, asistente, recepcionista.
  - **Laboratorio:** administrador, odontólogo, diseñador, técnico, ceramista.
  - **Facturación:** encargado, auxiliar, consulta (contador).
  - **Marketing:** encargado, auxiliar, consulta.
  - **Gestión Humana:** administrador, auxiliar, consulta.
- **Solo el administrador principal** (el Dr. Leo) ve el "Menú principal" y puede pasar de un módulo a otro. Los demás usuarios entran directo a su módulo.

## 🧑‍💼 Bloque 6 — Gestión Humana (módulo nuevo)
- Maneja **empleados, contratos, vacaciones, ausencias, alertas y cumpleaños**.
- También **permisos con aprobación, novedades de nómina y cursos** con seguimiento de cumplimiento.
- Cada empleado tiene una **carpeta** con su **hoja de vida**, sus documentos subidos y un historial imprimible. Hay un ejemplo con hoja de vida generada.
- Tiene su **propia clave de acceso**, que por ahora está **pausada** mientras se termina el sistema. Se activa en Ajustes de Gestión Humana → Clave de acceso.

## 📣🧾 Bloque 7 — Marketing y Facturación como módulos aparte
- **Marketing** maneja las dos empresas. El laboratorio tiene canales para odontólogos, metas comerciales y proyección a 20 años. Solo entra el encargado de marketing.
- **Facturación** también maneja las dos empresas:
  - Clínica Dental, con sus reportes;
  - Laboratorio Dental.
- La antigua "Auxiliar administrativa" pasó a ser **Auxiliar de facturación**.
- Cuando se limpia un módulo, ya no se borran las facturas de otro.

---

## ⏳ Pendientes
1. **Facturación vs. Reportes de la clínica.** Queda abierta la pregunta: ¿unirlos en pestañas, o solo corregir los textos ("Ingresos mensuales" → "Pagos a proveedores") y la etiqueta 2026? Hay que esperar su decisión.
2. **Activar la clave de Gestión Humana** cuando el sistema esté terminado.
3. **El gran paso: Supabase.** Datos compartidos entre todos los equipos y un login real. Hoy todo se guarda en cada dispositivo por separado.

## 🤖 Informes de agentes
En esta sesión no se usaron agentes. Todas las pruebas se hicieron directamente en computador y en tamaño iPhone.
