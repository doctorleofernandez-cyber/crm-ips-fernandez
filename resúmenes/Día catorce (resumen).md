# Día catorce — 6 de diciembre de 2026

## 🗂️ Resumen rápido

Hoy hubo **31 cambios**, todos subidos y publicados. Dos logros grandes:

1. **Correos del sistema funcionando.**
   - Los correos de bienvenida y de cambio de clave salen desde **gerencia@drleofernandez.com**, con el nombre **"Sistema de Gestión Empresas Fernández"**.
   - Tienen un diseño crema y dorado con el logo.
2. **Nació Leo IA ✨, su asistente administrativo.**
   - Funciona con la inteligencia artificial de Claude (Opus 5.5) y conversa por voz.
   - Está en todos los módulos (incluida Gestión Humana) y en el menú principal, y saluda a cada persona por su nombre según la hora.
   - Usted lo controla desde **Ajustes → 🧠 Leo IA**.

---

## ✅ Lo que se hizo

### 1. Correos automáticos (mañana)
- **De dónde salen:** se conectó el correo empresarial **gerencia@drleofernandez.com** (Google Workspace) con una contraseña de aplicación.
- **Plantillas en español con diseño cálido** (crema y dorado, con logo):
  - **Bienvenida:** "Bienvenido(a) al Sistema de Gestión Empresas Fernández".
  - **Cambio de clave:** "Cambio de clave – Sistema de Gestión Empresas Fernández".
- **Confirmación de correo encendida:** cada persona nueva recibe la bienvenida y activa su cuenta con un botón.
- **Enlaces vencidos:** si un enlace del correo ya se usó o venció, el sistema muestra un aviso claro en español.

### 2. Leo IA — el asistente con inteligencia artificial
**Cómo funciona por dentro**
- Una **función segura en Supabase** guarda la llave de Claude, que nunca queda en la página.
- Esa función lee **solo los datos que la persona tiene permiso de ver**.
- La cuenta de Claude es **"Empresas Fernández"**, con saldo cargado.

**Lo que hace**
- Responde preguntas con los datos del sistema, sin inventar cifras. Usa pesos colombianos y trata de "usted".
- **Consulta todos los módulos que la persona tiene autorizados**, no solo el que tiene abierto. **Gestión Humana queda siempre fuera.**
- Aparece en cada módulo y en el **menú principal**, donde funciona como asistente general.

**Personalidad**
- Es un **asistente administrativo**, en masculino ("estoy listo"), proactivo: avisa si ve algo vencido, atrasado o lejos de la meta.
- Sabe que se llama Leo **en honor a usted, su creador**.

**Voz**
- **Usted habla y él escucha:** botón 🎤 y escucha continua.
- **Él responde en voz alta**, se puede apagar con 🔊.
- Prefiere **voz de hombre**.

**Saludo**
- Al entrar dice *"Buenos días / Buenas tardes / Buenas noches, Dr. Leo. ¿En qué le puedo ayudar hoy?"*, con la hora de Colombia.
- **Lo dice en voz alta al tocar "Ingresar".**
- A cada empleado lo saluda por su nombre.

**Diseño**
- Círculo dorado con el logo, **estrellitas que salen flotando** y un brillo que late para invitar a hablar.
- Cuadro de conversación compacto, con negritas y viñetas.

**Ajustes → 🧠 Leo IA** (solo usted la ve)
- 📚 **Lo que debe saber:** su "memoria", una general y otra por módulo.
- 🚫 **Límites:** reglas que debe cumplir siempre.
- 🎛️ **Dónde aparece:** un interruptor por módulo y otro que dice **"Mostrarlo también a mi equipo"**. Este viene **apagado**, así que por ahora solo usted lo ve.

### 3. Menú principal
- El botón **🎨 Fondo** pasó a la **esquina izquierda**, y Leo IA quedó en la derecha.
- **Fondos:** se quedó **Seda champán**. Se quitaron Oro líquido y Mármol, y se agregó **Perlas sobre seda**, una foto realista creada con Canva.
- El título saluda según la hora: *"Buenas tardes, Dr. Leo Fernández 👋"*.

### 4. Voz natural (en preparación)
- Las voces del navegador suenan robóticas. Ya quedó conectado el código para dos voces naturales:
  - **Azure, "Gonzalo"**, hombre colombiano. **Es la recomendada:** gratis para el uso normal.
  - **ElevenLabs.** Se descartó por costosa.
- Mientras no esté la llave, Leo IA usa la voz del aparato.
- La voz de la app de Claude **no se puede usar** en otros sistemas: Claude solo produce texto.

---

## ⏳ Pendientes

1. **Voz de Gonzalo (Azure):**
   - Crear la cuenta en azure.microsoft.com con gerencia@drleofernandez.com.
   - Crear el servicio **Voz** con plan **Free F0** en la región **East US**.
   - En los **Secrets** de Supabase, guardar `AZURE_SPEECH_KEY` (la CLAVE 1) y `AZURE_SPEECH_REGION` = `eastus`.
2. **Leo IA ejecuta procesos (etapa 2), en construcción.** Usted pidió **todos los procesos**:
   - Laboratorio: crear trabajos, cambiar su estado y registrar salidas de inventario.
   - Facturación: registrar facturas y pagos.
   - Metas: anotar las ventas del mes.
   - Marketing: crear piezas y marcarlas como publicadas.
   - Contabilidad: auditar facturas.
   - **Reglas:** siempre pregunta antes de guardar, nunca borra y respeta los permisos de cada persona.
   - Ya está listo el mapa de cómo guarda cada módulo (informe abajo).
3. **Limpieza de seguridad:**
   - En Supabase → Account → Access Tokens, borrar las llaves temporales **"Claude Leo IA"** y **"Claude correos"**.
   - En Authentication → Users, borrar las cuentas de prueba `doctorleofernandez+…@gmail.com`: bienvenida, bienvenida2 a bienvenida6, prueba, equipo, activar y leoia.
4. **Cuando le guste Leo IA:** encender **"Mostrarlo también a mi equipo"** en Ajustes → 🧠 Leo IA.
5. **Opcional:**
   - Agregar Google al registro SPF de drleofernandez.com en Hostinger, para que los correos no caigan en spam.
   - Decidir si se sigue pagando el Workspace de ipsleofernandez.com.

---

## 📋 Informe del agente: mapa de datos por módulo (para la etapa 2 de Leo IA)

> Informe completo del agente de exploración, que revisó cómo guarda cada pantalla sus datos.

**Reglas que valen para todos los datos**
- **Un renglón por dato.** Cada dato es un renglón en la tabla `datos(clave, valor, actualizado, actualizado_por)` de Supabase, y `valor` es todo el JSON. Para agregar o cambiar un registro hay que leer la lista completa, cambiarla y escribirla completa de nuevo.
- **Cómo suben las páginas.** nube.js intercepta `localStorage.setItem` y sube el dato a Supabase con `{clave, valor, actualizado, actualizado_por}`.
- **Permisos.** El módulo se decide por el comienzo del nombre:

  | Comienza con | Módulo |
  |---|---|
  | `mkt_` / `lab_mkt_` | Marketing |
  | `con_` | Contabilidad |
  | `facturas_ips` / `lab_facturas` / `fac_` | Facturación |
  | otros `lab_` | Laboratorio |
  | `metas_` / `taller_` | Clínica |

  Facturación también puede escribir `lab_ordenes`, `lab_empresa` y `lab_precios`.
- **Fechas** en formato `"AAAA-MM-DD"`. Todos los módulos toman las fechas anteriores a 2027 como 2027-01-01.

### 1. Laboratorio — `lab_ordenes` (lista), en laboratorio.html
- **Crear:**
  - El id es `'o' + Date.now() + 3 letras al azar` y el trabajo se agrega al final de la lista.
  - Campos:
    - `proc`: el procedimiento, de `lab_procs` o de la lista base: carilla_feld, carilla_disi, corona_zirc, corona_disi, corona_feld, incrust_imp.
    - `unidades`, `fecha`, `ref`, `cliente`, `clienteEmail`, `obs`.
    - `odontologoId`, `disenadorId`, `tecnicoId`, `ceramistaId`: vacíos si no hay nadie asignado.
    - `estado`.
    - Opcionales: `envios` y `facturaId`.
- **Estados:** recibido, diseno, fabricacion, terminado, entregado. Cambiar el estado solo cambia `estado`; no se guarda fecha de entrega.

**Inventario — `lab_inventario` (materiales) y `lab_movimientos`, en inventario-lab.html**
- **Materiales:**
  - Campos: id `'m…'`, `nombre`, `cat`, `unidad`, `prov`, `provEmail`, `ubic`, `lote`, `obs`, `vence`, `stock`, `min`, `costo`.
  - Categorías (`cat`): disilicato, circonio, feldespato, impresion, maquillaje, modelos, fresas, otros.
- **Movimientos:**
  - Se guardan como `{id 'v…', fecha, matId, tipo: entrada|salida|ajuste, cant, nota, ordenId, quien}`.
  - El `stock` del material se cambia a mano:
    - entrada: suma.
    - salida: resta, sin bajar de 0.
    - ajuste: pone el conteo.
  - Nada recalcula el stock a partir de los movimientos, así que hay que guardar las dos listas juntas.

### 2. Facturación — facturacion.html y fac-ventas.js
**Facturas de proveedores** (`facturas_ips` para la clínica, `fac_proveedores_lab` para el laboratorio)
- Campos:
  - id `Date.now()` como texto, `numero`, `fecha`, `vencimiento`.
  - `proveedor`, y `paciente` con el mismo valor.
  - `documento`, `telefono`, `concepto`.
  - `valor` (guardado como texto) y `estado`.
- **Estados:** pendiente, pagado, vencido. Las nuevas van **al principio** de la lista.
- **Pagar:** `estado: 'pagado'`, sin fecha de pago.

**Facturas de venta** (`fac_ventas_ips` con números FV-, `lab_facturas` con números LAB-)
- **Crear:**
  - Se guarda `{id 'f…', estado: 'activa', pagos: [], numero, fecha, cliente, email, doc, vence (+30 días), descuento %, iva %, notas, items: [{desc, cant, precio, ordenId?}]}`, al final de la lista.
  - El número siguiente es el mayor que exista + 1, con 4 cifras (ej.: LAB-0007).
- **Laboratorio:** los trabajos incluidos reciben `facturaId`.
- **Totales y estado de pago no se guardan, se calculan:**
  - Total = subtotal − descuento + IVA.
  - Queda "pagada" cuando lo pagado alcanza el total.
- **Pagar:** se agrega `{fecha, valor, medio}` a `pagos`, sin pasar del saldo.
  - Medios: Transferencia, Efectivo, Tarjeta, Consignación, Otro.
- **Meses cerrados** en `con_cierres` bloquean los cambios.

### 3. Metas — taller-metas.html, `taller_metas_<AÑO>`
- **Ventas del mes:**
  - Se guardan en `tablero.ventas[0-11]`, como número o vacío.
  - Solo hay registro **mensual**: una venta del día se suma al total del mes.
- Hay que escribir el objeto completo o mezclarlo con el que existe.
- `metas_ips`:
  - La meta de Recaudo se calcula a partir de `taller_metas_*`.
  - **Nunca escribir los números del Recaudo en `metas_ips`.**

### 4. Marketing — marketing.html, `mkt_contenido` o `lab_mkt_contenido`
- **Crear:**
  - Se guarda `{id 'c'+Date.now(), titulo, canal, tipo, fecha, responsableId, estado, enlace}`, al final de la lista.
  - Canales de la clínica: instagram2, instagram, youtube, google_ads, tiktok, blogs, noticias.
  - Canales del laboratorio: instagram, whatsapp, visitas, eventos, correo.
- **Estados:** planeado, proceso, publicado. Publicar solo cambia `estado`.
- Las publicaciones sin enlace muestran "Falta el enlace".

### 5. Contabilidad — `con_auditoria`
- Es un mapa con llaves `'<ips|lab>:<id de la factura>'`.
- Cada llave guarda:
  - `estado`: aprobada, observada o rechazada.
  - `checks`: {soporte, datos, valores, retencion, fechas}.
  - `comentario`: obligatorio si no se aprueba.
  - `por`, `fecha`, `historial`.
- Los meses cerrados lo bloquean.

### Cuidados
1. **Gana la última escritura.** Una página abierta con una copia vieja puede borrar un registro nuevo al guardar. Por eso, después de que Leo IA guarde algo, hay que **recargar la pantalla del módulo**.
2. No hay contadores de id: se usan la fecha y letras al azar, con los mismos prefijos.
3. El stock no se recalcula: guardar inventario y movimientos juntos.
4. Los totales de venta se calculan, así que el pago va en `pagos` y no en un estado.
5. Al facturar trabajos del laboratorio, marcar `facturaId` en esos trabajos.
6. Datos derivados (`mkt_cursos` y el Recaudo): escribir su origen.
7. Nunca borrar `lab_ordenes` ni `lab_inventario`: escribir `[]`, para que no se llenen con datos de ejemplo.

---

## 🌇 Tarde: Leo IA ya trabaja (actualización)

- **Ejecuta procesos con confirmación.** Antes de guardar, muestra una tarjeta "📝 ¿Guardo esto? ✓ Sí, guardar / No". Lo que puede hacer:
  - Crear trabajos del laboratorio y cambiar su estado.
  - Registrar entradas, salidas y ajustes de inventario.
  - Registrar facturas de proveedor y marcarlas pagadas.
  - Crear facturas de venta con número automático y registrar pagos.
  - Anotar las ventas del mes en Metas.
  - Crear piezas de Marketing y marcarlas publicadas.
  - Auditar facturas.
  - **Redactar correos:** abre el correo ya escrito y la persona solo toca Enviar.
- **Reglas:**
  - Nunca borra nada.
  - Respeta los permisos de cada persona y los meses cerrados.
  - Recarga la pantalla después de guardar.
- **Conoce todo el sistema:** tiene cargada una guía de uso completa y explica paso a paso cómo hacer cualquier cosa.
- **Rol definido por el Dr. Leo:**
  - Solo habla del Sistema de Gestión.
  - Es experto en gerencia administrativa, auditoría en salud, marketing digital y análisis de datos.
  - Recomienda mejoras.
- **Plan de mejoramiento por profesión en su memoria:** 12 cargos, con competencias, formación, indicadores y metas a 30, 60 y 90 días.
- **También está en Gestión Humana:** solo lo usa quien tiene ese permiso, y trata los datos con discreción.
- **Encendido para todo el equipo.** Se puede apagar en Ajustes → 🧠 Leo IA.

**Pendientes que siguen:**
1. Crear la cuenta de Azure para la voz natural de Gonzalo.
2. Limpiar las llaves temporales y las cuentas de prueba.
3. Registrar a los empleados en Gestión Humana con su cargo, para que Leo IA arme planes personalizados.

---

## 🙋 Final del día: módulo Permisos e incapacidades (actualización)

- **Módulo nuevo para todos los usuarios**, sin dar permisos uno por uno.
  - Aparece en el menú lateral de cada persona como "🙋 Permisos e incapacidades".
  - El Dr. Leo lo tiene además como tarjeta en el menú principal (Clínica y Laboratorio).
- **El empleado:**
  - Pide permisos (por días u horas, remunerados o no), vacaciones, calamidad, luto u otros.
  - Reporta su incapacidad subiendo la foto o el PDF.
  - En "Mis solicitudes" ve solo las suyas, su estado y la respuesta. Puede cancelarlas mientras estén pendientes.
- **Regla del Dr. Leo:** subir la incapacidad **no reemplaza la física**. El aviso aparece fijo en el formulario y en el correo.
- **Gestión Humana y el Dr. Leo:**
  - Revisan todo en "✅ Por revisar" o desde el botón "📥 Solicitudes del equipo" de Gestión Humana, que muestra el número de pendientes.
  - Aprueban o rechazan (con motivo), ven la incapacidad y marcan "Recibí la incapacidad física". El filtro "Falta la física" muestra quién no la ha entregado.
  - Al aprobar por días, la ausencia queda anotada en Vacaciones y ausencias si el empleado está registrado con el mismo correo.
- **Seguridad, probada:**
  - Lista propia en la nube y carpeta privada para las incapacidades.
  - Nadie ve las de otros, nadie se aprueba a sí mismo y nadie sube archivos a carpetas ajenas.
- **Aviso por correo a Gestión Humana:**
  - Cada solicitud nueva envía un correo con los datos, la incapacidad adjunta y el botón "Revisar y responder".
  - Llega al correo configurado en Gestión Humana → Ajustes → "Correo de este módulo". Si está vacío, llega a gerencia@drleofernandez.com.
  - El envío ya está programado, pero falta la clave del correo para que salga.
- **Leo IA conoce el módulo** y explica cómo usarlo.

**Pendientes que siguen:**
1. **Encender el aviso por correo:**
   - Con la cuenta gerencia@drleofernandez.com, crear una contraseña de aplicación en myaccount.google.com/apppasswords.
   - Guardarla en Supabase como `CORREO_CLAVE`.
   - Escribir el correo de destino en Gestión Humana → Ajustes.
   - Luego decir "listo" para hacer la prueba.
2. **Borrar las llaves temporales** en supabase.com/dashboard/account/tokens: "Claude solicitudes", "Claude Leo IA" y "Claude correos".
3. **Registrar en Gestión Humana el correo y el cargo de cada empleado.**
4. **Avisar al equipo** del botón nuevo y de que la incapacidad física se sigue entregando.
5. **Crear la cuenta de Azure** para la voz natural de Leo IA.
6. **Borrar las cuentas de prueba** doctorleofernandez+…

---

## 🌙 Noche: CEO, directrices, profesionales y dominio propio (actualización)

Todo lo de esta parte quedó **subido y publicado**.

### Lo que se hizo
1. **Panel del CEO**
   - Panel interactivo con ventas, compras, **publicidad**, resultado, cartera, personal y alertas, para cada empresa o las dos juntas.
   - Botón para enviar ya el **resumen semanal por correo**, que además llega solo cada lunes a las 7 a. m. al CEO y al Gerente general.
   - Las empresas y el botón del resumen quedaron pegados a la fecha.
2. **Marketing → Inversión por canal** en las dos empresas, con su factura. Se registra en Contabilidad y alimenta las metas y la Recopilación de datos de cada empresa por separado.
3. **Metas y Recopilación de datos del laboratorio**, aparte de las de la clínica. Hay botones en el panel del laboratorio, una tarjeta en el Menú principal y enlaces en el menú.
4. **Leo IA en el panel del CEO.** El CEO y el Gerente general lo ven siempre, aunque se apague para el equipo.
5. **Estándares de la clínica:** todo el equipo los consulta; solo Gerencia clínica los modifica.
6. **Directrices y observaciones** (menú «Directrices y observaciones», para todos)
   - **Quién da directrices:** el dueño, el CEO, el Gerente general, el gerente en salud (administrador de la clínica / Gerencia clínica) y Gestión Humana.
   - **Observaciones:** cualquier usuario puede hacérsele una a cualquier otro.
   - **Temporizador:** fecha y hora límite con reloj de colores.
   - **Correo** con copia a quien se escoja.
   - **Alerta al entrar** mientras la persona tenga pendientes, con un número en el menú.
   - **Respuesta:** la persona la marca en proceso o cumplida y cuenta qué hizo.
   - **Eficiencia de respuesta por persona** para el CEO y el gerente: a tiempo, vencidas, tiempo de respuesta y tiempo de cumplimiento.
7. **Módulo Profesionales y especialistas** (cada empresa por separado)
   - **Cuentas de cobro:** cada profesional genera la suya.
     - Se calcula con el **reporte de Dentalink**, obligatorio en la clínica.
     - Se adjunta la **planilla de aportes a salud, pensión y ARL**.
     - El documento sale listo para imprimir o guardar en PDF, con el valor en letras.
   - **Cuentas recibidas:** usted, el CEO, el gerente, Contabilidad y Gestión Humana las revisan, comparan con lo calculado, aprueban, devuelven o marcan pagadas.
   - **Directorio:** odontólogos, médicos generales y especialistas, higienistas, técnicos y ceramistas.
   - **Producción, metas y honorarios:** en el laboratorio la producción se calcula sola.
   - **Dónde aparece:** Menú principal, menú de todos, tarjetas de empresas del CEO y del gerente, y «Cómo va cada área» del CEO.
   - **Reglamento interno:** acceso directo desde el módulo.
8. **Arreglos varios**
   - Los títulos largos del Menú principal ya no se salen del cuadro.
   - La alarma de Contabilidad sale solo donde corresponde.
   - Se corrigió el botón «Hable» de Leo IA.

### ⏳ Pendiente para mañana: dominio propio **empresasfernandez.co**
- El Dr. Leo lo **compra en Hostinger**, por unos US$35 al año de renovación (revisar años y renovación en el carrito).
- Si llega un correo de verificación del .co, hay que confirmarlo.
- **En Hostinger → DNS de empresasfernandez.co**
  - Borrar el A «@» y el CNAME «www» que vienen por defecto.
  - Crear 4 registros **A «@»** → 185.199.108.153, 185.199.109.153, 185.199.110.153 y 185.199.111.153.
  - Crear el **CNAME «www»** → doctorleofernandez-cyber.github.io.
- Cuando el Dr. diga **«listo»**, Claude comprueba el dominio, lo conecta con https, actualiza el inicio de sesión (Supabase) y los enlaces de los correos automáticos. La dirección actual sigue sirviendo mientras tanto.

### ⏳ Pendiente para mañana: mejorar la voz de Leo IA
- Hoy habla con la voz del teléfono o computador. La función ya está lista para una voz natural colombiana (Azure, plan gratuito F0, voz «Gonzalo»). Falta crear la cuenta gratuita de Azure y guardar su llave en Supabase.

### Otros pendientes del Dr. Leo
- Borrar las dos llaves temporales de Supabase **mañana, al terminar el dominio** (se dejan hasta entonces porque se necesitan).
- Crear los usuarios reales: CEO, Gerente general y profesionales.
- Revisar con el contador las declaraciones de la cuenta de cobro y las tarifas de retención.
