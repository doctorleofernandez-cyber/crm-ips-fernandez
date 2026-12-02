# ¿Para qué sirve Supabase en el Sistema de Gestión Fernández?

*Explicación para el Dr. Leo · 2 de diciembre de 2026*

---

## En una frase

**Supabase es el "cuaderno central en la nube" del sistema.** Todos los datos quedan guardados en un solo lugar seguro. Así todos los aparatos de la clínica ven la misma información y solo entran las personas autorizadas.

---

## ¿Cómo funcionaba antes?

Antes, cada aparato tenía **su propio cuaderno suelto**:

- Lo que se anotaba en el computador de recepción **solo existía en ese computador**.
- Lo que usted veía en su iPhone era **otra copia distinta**.
- Si se borraba el navegador, se dañaba el aparato o se cambiaba de celular, **los datos se perdían**.
- La entrada al sistema era una protección "blanda": quien supiera un poco de computadores podía saltársela.

## ¿Cómo funciona ahora con Supabase?

Ahora hay **un solo cuaderno central** y todos los aparatos leen y escriben en él:

| Antes (sin Supabase) | Ahora (con Supabase) |
|---|---|
| Cada aparato con sus propios datos | Todos ven **los mismos datos** |
| Si se dañaba el aparato, se perdía todo | Los datos quedan **respaldados en la nube** |
| Entrada con protección blanda | Entrada con **correo y clave reales**, verificados por Supabase |
| Cualquiera con el enlace podía intentar ver datos | **Solo los correos autorizados** pueden ver o guardar datos |

---

## Los 4 beneficios principales

### 1. Datos compartidos entre aparatos
Si recepción registra algo en el computador, usted lo ve en su iPhone. Por ejemplo: una meta, un pago, un trabajo de laboratorio o un dato de facturación. Todo el equipo trabaja sobre la misma información.

### 2. Respaldo y seguridad de la información
Los datos ya no dependen de un solo aparato. Si se pierde un celular o se daña un computador, la información sigue en la nube. Basta con entrar desde otro aparato.

### 3. Entrada real con correo y clave
Cada persona entra con **su propio correo y su propia clave**. Supabase revisa que sean correctos. Las claves no las ve nadie, ni siquiera quien construyó el sistema.

### 4. Solo entra quien usted autoriza
Aunque alguien cree una cuenta, **no ve ningún dato** hasta que usted autorice su correo. Solo usted, como dueño, puede dar o quitar ese permiso.

---

## ¿Qué pasa si se va el internet?

El sistema **sigue funcionando** con lo último que se guardó en ese aparato. Cuando vuelve la conexión, los cambios se suben solos a la nube.

---

## Lo que ya está listo ✅

- La base de datos en Supabase, con sus reglas de seguridad.
- La entrada con correo y clave, con las opciones **"¿Primera vez? Crear mi clave"** y **"¿Olvidó su clave?"**.
- Todas las páginas guardan y leen de la nube.
- El sistema está **publicado** en: https://doctorleofernandez-cyber.github.io/crm-ips-fernandez/

## Lo que falta ⏳

- **Dar acceso al equipo:** conectar **Ajustes → Usuarios** con la nube. Así usted podrá crear el correo y la clave de cada persona y autorizarla desde ahí. **Mientras tanto, solo usted puede entrar.**
- **Activar la clave de Gestión Humana**, que estaba pausada.

---

## Recomendaciones importantes

1. **La primera vez entre desde el aparato que tenga sus datos buenos.** En esa primera entrada, sus datos se suben a la nube.
2. **Guarde su clave en un lugar seguro.** Si la olvida, use "¿Olvidó su clave?" y le llegará un correo para escoger una nueva.
3. **No comparta su clave.** Cada persona del equipo debe tener la suya. Así se sabe quién hizo cada cambio.

---

## Datos técnicos (para un técnico, si algún día lo necesita)

- Proyecto de Supabase: `wqgzgauhwlneozeoiflt`
- Tablas: `datos` (la información del sistema) y `permitidos` (los correos autorizados)
- Archivo de la base de datos: `supabase/esquema.sql`
- Archivo que conecta las páginas con la nube: `nube.js`
