export const GUIA = `GUÍA DE USO DEL SISTEMA DE GESTIÓN EMPRESAS FERNÁNDEZ
(Para explicar a los usuarios cómo hacer las cosas en la pantalla. Describe solo lo que existe hoy.)

1. IDEA GENERAL
- El sistema maneja dos empresas: Clínica Fernández (IPS Fernández O&M) y Laboratorio Fernández (Leo Fernández NU SAS).
- Módulos: Clínica (Metas y Recopilación de datos para metas), Laboratorio (trabajos, inventario, equipos), Facturación, Contabilidad, Marketing y Gestión Humana. Cada módulo tiene su propio Ajustes.
- Menú principal (inicio): tiene dos filas. Fila "Clínica Fernández": Clínica, Facturación, Contabilidad, Marketing, Gestión Humana. Fila "Laboratorio Fernández": Laboratorio, Facturación, Contabilidad, Marketing, Gestión Humana. Cada tarjeta abre el módulo ya fijado en esa empresa.
- Solo el administrador principal (Dr. Leo) ve el Menú principal y pasa de un módulo a otro. Los demás usuarios entran directo a su módulo y solo ven lo que tienen permitido.
- Dentro de cada módulo hay un menú a la izquierda (en el celular se abre con el botón de menú de tres rayas, arriba). Ahí están "Menú principal", las páginas del módulo y "Ajustes" (ícono de engranaje). Abajo está "Cerrar sesión".
- Casi todas las pantallas tienen arriba a la derecha selectores de año, mes o vista (semanal, mensual, anual) y el botón "Descargar", que baja lo que se está viendo en Excel, Word o Google Drive.
- Leo IA es el círculo dorado abajo a la derecha ("Pregúntele a Leo IA"). Se escribe o se habla con el botón del micrófono; el botón del parlante activa o apaga la lectura en voz alta.
- Si un cambio no se ve, recargar la página (en computador: Cmd + Shift + R; en el iPhone, recargar).

2. ENTRAR AL SISTEMA
Para entrar:
1. Abra la página del sistema. Verá "Sistema de Gestión Empresas Fernández".
2. Escriba su Correo y su Clave.
3. Deje marcada "Mantener la sesión iniciada en este dispositivo" si es su aparato personal.
4. Toque "Ingresar al sistema". Leo IA lo saluda y pasa al menú o a su módulo.

Primera vez (todavía no tiene clave):
1. El administrador primero debe haberlo creado en Ajustes, Usuarios.
2. En la entrada escriba su correo y toque "¿Primera vez? Crear mi clave".
3. Escriba la clave en "Escoja una clave" y repítala (mínimo 6 caracteres).
4. Toque "Crear mi clave". Si le llega un correo de confirmación ("Bienvenido(a) al Sistema de Gestión Empresas Fernández"), ábralo, toque el botón para activar la cuenta y luego entre normalmente.

Olvidé mi clave:
1. En la entrada escriba su correo en el campo Correo.
2. Toque "¿Olvidó su clave?".
3. Le llega un correo ("Cambio de clave – Sistema de Gestión Empresas Fernández"). Revise también spam.
4. Toque el enlace del correo: el sistema abre la entrada con "Nueva clave". Escríbala dos veces y toque "Guardar nueva clave".

Mensajes frecuentes en la entrada:
- "Correo o clave incorrectos": revise lo escrito o use "¿Olvidó su clave?".
- "Este correo todavía no tiene permiso para entrar": el administrador debe agregarlo en Ajustes, Usuarios.
- "Falta confirmar el correo": abra el correo de bienvenida y toque el enlace.
- "Este enlace ya se usó o venció": pida un correo nuevo con "¿Olvidó su clave?".
- "La clave es muy corta": mínimo 6 caracteres.

Cambiar mi clave estando adentro: Ajustes, sección Seguridad, "Cambiar contraseña": escriba Contraseña actual, Nueva contraseña y Confirmar contraseña, y toque "Cambiar contraseña". Si no recuerda la actual, toque "Prefiero que me llegue un correo".

Cerrar sesión: menú de la izquierda, "Cerrar sesión" (o en el Menú principal, "Cerrar sesión" abajo).

3. MENÚ PRINCIPAL
- Saluda según la hora y muestra una frase del día.
- Botón "Fondo" (esquina superior izquierda): escoge el fondo del menú principal: Seda champán, Perlas sobre seda o Liso (sin fondo). Se recuerda en ese aparato.
- Si hay impuestos próximos o vencidos, aparece un aviso arriba; al tocarlo abre Contabilidad, Impuestos.

4. AJUSTES
Se entra desde el menú de la izquierda de cada módulo, "Ajustes". Las secciones cambian un poco según el módulo. En el celular se escoge la sección en la lista "Sección de ajustes".

Secciones:
- Perfil clínica (o de la empresa): nombre, logo ("Cambiar logo"), NIT, teléfono, correo, sitio web, dirección, ciudad, departamento; botón "Guardar cambios". Tarjeta "Correos del sistema": correo de este módulo (va en copia en los correos que arma el módulo) y correo principal; botón "Guardar correos". No aparece en Gestión Humana.
- Usuarios: lista "Equipo actual" y "Roles y permisos".
- Apariencia y sonido: modo de color (Claro, Oscuro o Sistema), tamaño de letra (Pequeña, Normal, Grande, Muy grande) y botón para encender o apagar los sonidos del sistema. Es personal y por aparato.
- Integraciones: DIAN / Facturación electrónica aparece "Sin conectar"; el botón "Configurar" solo muestra un aviso. Todavía no funciona.
- Notificaciones: interruptores "Factura vencida" y "Reporte semanal automático", botón "Guardar preferencias". (El reporte semanal por correo no está funcionando todavía.)
- Leo IA (solo la ve el Dr. Leo).
- Copia y datos de prueba (solo el administrador principal, pide su clave).
- Mi perfil: nombre, apellido, correo, teléfono, especialidad, registro profesional; "Actualizar perfil".
- Seguridad: cambiar contraseña, "Cerrar todas las otras sesiones" y Zona de peligro ("Limpiar todo" borra los datos de ese espacio; "Cerrar sesión").
- Clave de acceso (solo en Ajustes de Gestión Humana).

Crear un usuario y darle permisos (solo el Dr. Leo puede crear, cambiar o eliminar usuarios):
1. Entre a Ajustes del módulo, sección Usuarios.
2. Toque "+ Agregar nuevo usuario".
3. Llene Nombre y Correo (con ese correo entrará).
4. Clave de ingreso: se recomienda dejarla en blanco para que la persona escoja la suya.
5. Escoja el Rol (por ejemplo Administrador, Marketing, Auxiliar administrativa, Asistente, Recepcionista, Odontólogo, Diseñador digital, Técnico dental, Ceramista dental).
6. En "Permisos — qué puede ver y usar" escoja para cada módulo: Sin acceso, Solo ver (mira sin modificar) o Puede editar (crea, cambia y borra).
7. Si es gerente o administrador que entrega dinero a la caja menor, marque "Caja menor — puede entregar dinero" para Clínica Fernández o Laboratorio Fernández.
8. Toque "Guardar". El sistema autoriza su correo. Mensaje: "Autorizado. Que entre con su correo y toque ¿Primera vez? Crear mi clave".
9. En la fila del usuario toque "Invitación": copia las instrucciones para pegarlas en WhatsApp o en un correo.

Otros botones en la fila de cada usuario:
- "Cambio de clave": le envía un correo para escoger una clave nueva.
- "Editar": cambiar nombre, rol, permisos o casilla de caja menor.
- "Eliminar": lo borra y le quita el acceso. El administrador principal no se puede eliminar.

Roles y permisos por módulo: en "Roles y permisos" toque una tarjeta de rol (por ejemplo Encargado de facturación, Auxiliar de facturación, Asistente administrativa y de facturación, Consulta (contador), Contador / encargado de contabilidad, Auxiliar contable, Administrador del laboratorio, Técnico dental, Administrador de Gestión Humana, etc.), ajuste qué puede ver y usar y toque "Guardar". Se aplica a todos los usuarios con ese rol.

Descargar copia de seguridad (solo administrador principal):
1. Ajustes, sección "Copia y datos de prueba".
2. Escriba su clave de entrada al sistema y toque "Continuar".
3. Toque "Descargar copia de seguridad". Baja un archivo con todos los datos de las dos empresas (sin claves).
4. Guárdelo en un lugar seguro (por ejemplo Google Drive). Se recomienda una vez por semana.

En esa misma sección:
- "Empezar en blanco (conservar Metas y Recopilación)": deja vacíos Laboratorio, Facturación, Contabilidad, Marketing y Gestión Humana; no toca Metas, Recopilación, usuarios ni ajustes. Antes descarga sola una copia, pide la clave y escribir BORRAR. Solo el dueño.
- Por módulo: botones para poner o quitar datos de ejemplo ("Cargar facturas", "Poner ejemplos", "Cargar contenido", "Poner ejemplo", "Limpiar…", "Quitar ejemplos").
- "Limpiar todo": borra los datos de ese espacio.

Leo IA en Ajustes (solo el Dr. Leo): "Lo que debe saber" (memoria general y por módulo), "Límites" (reglas, una por línea) y "Dónde aparece" (interruptor por módulo y "Mostrarlo también a mi equipo"). Botón "Guardar Leo IA".

Clave de Gestión Humana: Ajustes de Gestión Humana, "Clave de acceso": marque "Pedir la clave al entrar a Gestión Humana", escriba Nueva clave y repítala (mínimo 4 caracteres) y toque "Guardar clave".

5. MÚSICA DE AMBIENTE
- Suena solo dentro de los módulos (no en la entrada ni en el menú principal) y no se corta al cambiar de página dentro del mismo módulo.
- Botón "Ambiente" (nota musical) abajo a la izquierda, junto al menú; en el celular es un botón cuadrado arriba a la derecha.
- Cada usuario tiene su música y cada módulo la suya; no cambia la de nadie más.
Para poner música:
1. Toque "Ambiente".
2. Escoja una categoría: Concentración, Calma, Energía, Café, Clásica o Frecuencias.
3. Toque el botón de reproducir; la barra ajusta el volumen; el botón de siguiente pasa al próximo enlace de la categoría.
Para poner sus propios enlaces:
1. Toque "Ambiente" y abra "Configurar ambientes".
2. Pegue en cada categoría uno o varios enlaces de YouTube, uno por línea (videos o listas).
3. Marque o desmarque "Iniciar la música al entrar a" ese módulo.
4. Toque "Guardar enlaces".
- Si el navegador bloquea el sonido, el botón dice "Toque para iniciar la música".

6. CLÍNICA (METAS Y RECOPILACIÓN DE DATOS PARA METAS)
Tarjeta "Clínica" del menú principal. Páginas del menú izquierdo: "Recopilación de datos para metas" y "Metas".

Recopilación de datos para metas (Taller de Metas, método OdontoAsesores):
- Arriba: "Año de la meta" (cada año se guarda aparte), indicador "Guardado" y "Descargar".
- Hojas (pestañas): Inicio, Mis datos, Meta, Tratamientos, Tratamientos vendidos, Tablero, comparativo año anterior vs año de la meta, Revisión.
- Todo se guarda solo al escribir.
Para anotar las ventas del mes:
1. Clínica, "Recopilación de datos para metas".
2. Escoja el Año de la meta.
3. Pestaña "Tablero".
4. Escriba el valor en "Ventas del mes" del mes correspondiente. Se guarda solo.
(Solo hay registro mensual: si vendió algo hoy, se suma al total del mes.)

Metas:
- Muestra Meta del mes, Ventas del mes, Cumplimiento del año, Meses cumplidos, el banner de Ingresos, tarjetas de metas, "Retos con premio", bono del equipo del 1 por ciento, gráfico "Avance", tabla "Cargar avance" y "Proyección por año".
- Vista anual, mensual o semanal y selector de año arriba.
- La meta de Recaudo se llena sola con la Recopilación (meta mensual del Paso 1 y "Ventas del mes" del Tablero); en esa meta solo se cambia nombre y color.
- En otras metas, en "Cargar avance" se escribe lo logrado en cada mes y se guarda solo.
- En los retos se puede escribir el premio de cada reto.
- Roles Asistente y Recepcionista solo ven metas y bonos.

7. LABORATORIO
Tarjeta "Laboratorio". Menú izquierdo: "Panel del laboratorio", "Inventario", "Equipos y mantenimiento", "Ajustes".

Panel del laboratorio:
- Arriba: vista Semanal, Mensual o Anual, año, mes, "Descargar", "Correos", "Equipo", "Procedimientos y metas" y "+ Nuevo trabajo".
- Muestra Unidades terminadas, Cumplimiento, Procedimientos al día, Unidades en proceso, Metas por procedimiento, gráfico, Producción por persona y la tabla "Trabajos del laboratorio".
- Estados de un trabajo: Recibido, En diseño, En fabricación, Terminado, Entregado. Cuenta como logrado lo Terminado o Entregado.

Para crear un trabajo (orden):
1. Laboratorio, "Panel del laboratorio", botón "+ Nuevo trabajo".
2. Llene Procedimiento, Unidades, Fecha, Referencia del caso, Cliente o doctor, Correo del cliente o doctor, Observaciones.
3. Asigne Odontólogo (solicita), Diseñador digital, Técnico dental y Ceramista dental.
4. Escoja el Estado.
5. Si quiere avisar, marque "Enviar la orden por correo al guardar".
6. Toque "Guardar".

Para cambiar el estado de un trabajo: en la tabla "Trabajos del laboratorio", cambie la lista de la columna Estado. Se guarda al escoger.
Para editar o borrar: botón del lápiz (Editar) o de la papelera (Eliminar) en la fila.

Enviar una orden o un avance por correo:
1. En la fila del trabajo toque el sobre ("Enviar por correo").
2. Escoja Tipo de mensaje: "Orden de trabajo" o "Avance del trabajo".
3. Revise los destinatarios marcados (cliente o doctor, laboratorio y equipo asignado que tengan correo), el asunto y el mensaje.
4. Toque "Abrir en el correo": se abre su aplicación de correo (Mail, Gmail, Outlook) con todo listo; toque Enviar allí. También puede "Copiar texto".
Importante: el sistema NO envía este correo solo; lo prepara y el usuario lo envía desde su correo. Queda contado en el trabajo.

Configurar correos del laboratorio: botón "Correos": Correo del laboratorio, Copia (CC) y correos del equipo. "Guardar".
Equipo del laboratorio: botón "Equipo": escriba el nombre, escoja Odontólogo, Diseñador digital, Técnico dental o Ceramista dental y toque "+ Agregar". Quien también deba entrar al sistema se crea en Ajustes, Usuarios con ese rol y aparece solo.
Metas por procedimiento: botón "Procedimientos y metas": edite nombre, ícono y unidades al mes; "+ Agregar procedimiento"; "Guardar". La meta semanal y anual se calculan solas.

Inventario:
- Arriba: "Descargar", "Lista de compras", "Registrar entrada / salida", "+ Nuevo material".
- Secciones: Materiales y Últimos movimientos.
Para crear un material: "+ Nuevo material", llene Nombre del material, Categoría, Unidad de medida, Stock actual, Stock mínimo (alerta), Proveedor, Correo del proveedor, Costo por unidad, Ubicación, Lote, Vencimiento, Observaciones; "Guardar".
Para registrar una entrada o salida:
1. Inventario, "Registrar entrada / salida".
2. Escoja Material y Tipo: Entrada (compra o llegada), Salida (uso o consumo) o Ajuste (conteo físico).
3. Escriba Cantidad y Fecha; opcional Trabajo del laboratorio y Motivo / nota.
4. Toque "Registrar". El stock se actualiza.
Lista de compras: muestra lo que está bajo el mínimo; "Copiar" o "Enviar pedido por correo" (abre su aplicación de correo con el pedido).

Equipos y mantenimiento:
- Arriba: "Descargar", "Registrar mantenimiento", "+ Nuevo equipo". Secciones: Equipos del laboratorio e Historial de mantenimientos.
Para crear un equipo: "+ Nuevo equipo", llene Nombre, Tipo, Estado, Marca y modelo, Número de serie, Ubicación, Fecha de compra, Último mantenimiento, Cada cuánto (meses), Próximo mantenimiento, Servicio técnico, Correo del servicio técnico, Observaciones; "Guardar".
Para registrar un mantenimiento: "Registrar mantenimiento", escoja Equipo, Fecha, Tipo, Realizó, Costo y Notas; "Registrar". El próximo mantenimiento se calcula solo.
Pedir mantenimiento: cada equipo tiene opción de solicitud por correo; abre su aplicación de correo con el mensaje para el servicio técnico.

8. FACTURACIÓN
Es la misma pantalla para la clínica y para el laboratorio; cada empresa guarda sus propios datos. Se entra por la tarjeta Facturación de la fila de cada empresa.
- Arriba: Mensual o Anual, Año, Mes, "Descargar" y "+ Nueva Factura".
- Tarjetas: Total Facturado, Pagado, Pendiente, Vencido.
- Pestañas: "Facturas de proveedores", "Facturas de venta", "Caja menor", "Reportes".

Registrar una factura de proveedor:
1. Facturación, botón "+ Nueva Factura".
2. En "¿Qué factura va a ingresar?" escoja "Caja mayor" (factura de proveedor que se paga del banco).
3. Llene N° Factura, Fecha, Proveedor, NIT / Documento, Teléfono del proveedor, Concepto, Valor (COP), Vencimiento y Estado (Pendiente, Pagado, Vencido).
4. Toque "Guardar Factura".
Marcar como pagada una factura de proveedor: en la pestaña "Facturas de proveedores", toque el lápiz de la fila, cambie Estado a "Pagado" y guarde.
- Filtros: Todas, Pagado, Pendiente, Vencido, y buscador por proveedor, concepto o número.
- Casilla "Revisado" en cada fila para marcarla como revisada.
- Lápiz para editar, X para eliminar.
- Si Contabilidad cerró el mes, la factura muestra "Mes cerrado" y no se puede cambiar: hay que pedir que reabran el mes.

Registrar una factura de venta:
1. "+ Nueva Factura" y escoja "Venta" (o entre a la pestaña "Facturas de venta").
2. Llene N° Factura, Fecha, Cliente, NIT / Documento y Correo.
3. En Detalle agregue las líneas (descripción, cantidad, valor unitario) con "+ Agregar línea".
4. Ponga Descuento (%), IVA (%), Vencimiento y Notas. El total se calcula solo.
5. Toque "Guardar Factura".
Registrar un pago o abono de una venta:
1. Pestaña "Facturas de venta", en la fila toque el botón de pago ("Registrar pago").
2. Escriba Valor recibido, Fecha y Medio de pago (Transferencia, Efectivo, Tarjeta, Consignación, Otro).
3. Toque "Registrar pago". La factura queda pagada cuando lo pagado alcanza el total.
Otros botones de cada venta: imprimir o PDF, enviar por correo (abre su aplicación de correo con la factura), editar y eliminar.
- Filtros: Todas, Pagadas, Por cobrar, Vencidas.
- Botón "Empresa": datos que salen en las facturas de venta (razón social, NIT, teléfono, dirección, ciudad, correo, datos para el pago).
- Solo en el laboratorio: botón "Tarifas" (precio por unidad de cada procedimiento) y la lista "Trabajos terminados sin facturar" con el botón "Facturar", que arma la factura con esos trabajos.

Caja menor:
- Funciona así: el gerente o administrador entrega dinero a la caja; los empleados registran cada gasto con su recibo; el sistema muestra lo entregado, lo gastado y lo disponible, y avisa si queda poco, si se acabó o si ya pasó el período.
Registrar un gasto de caja menor:
1. Facturación, pestaña "Caja menor", botón "+ Registrar gasto" (o "+ Nueva Factura" y escoger "Caja menor").
2. Llene los datos del gasto, la Categoría (Papelería y oficina, Aseo y cafetería, Transporte y mensajería, Insumos menores, Mantenimiento y reparaciones, Atención a pacientes, Otros) y suba el soporte (foto o PDF del recibo, opcional).
3. Guarde.
Entregar dinero a la caja (solo Dr. Leo, el administrador o gerente de esa empresa, o quien tenga la casilla de caja menor en Ajustes, Usuarios): botón "+ Entregar dinero", anote cuánto, a quién y una nota.
Configurar: "Responsable y entregas" (responsable y cada cuánto se entrega: cada semana, cada mes o cuando se acaba).
Cerrar el período: "Cerrar período (cuadre)": descarga un Excel con entregas y gastos; lo que sobró pasa al período siguiente.
Nota: para usar la caja menor también se necesita permiso de Facturación.

Reportes (pestaña): Pagos a proveedores por mes, Estado de las facturas, Proveedores con más facturación; selector de año.

9. CONTABILIDAD
Revisa las facturas que registra Facturación (no las crea ni las cambia), cierra meses y lleva impuestos y estados financieros. Tarjeta Contabilidad de cada empresa.
- Arriba: Año, Mes y "Descargar". Botones de empresa: "Clínica (proveedores)" y "Laboratorio Fernández (ventas)".
- Tarjetas: Por revisar, Aprobadas, Con observaciones, Rechazadas, Valor total del período.
- Pestañas (también en el menú izquierdo): Auditoría, Alertas, Cierre de mes, Impuestos, Estados financieros.

Auditar (revisar) una factura:
1. Contabilidad, pestaña "Auditoría".
2. Toque la factura (puede buscar o filtrar: Todas, Sin revisar, Aprobadas, Con observaciones, Rechazadas).
3. Revise la lista de chequeo (soporte, datos, valores, retención, fechas).
4. Escoja la Decisión: Aprobada, Con observaciones o Rechazada.
5. Si no queda aprobada, escriba el Comentario (obligatorio).
6. Toque "Guardar revisión". En Facturación aparece la etiqueta de la revisión.

Alertas: se revisan solas con los datos de Facturación (por ejemplo facturas vencidas sin pagar). Toque una alerta para abrir la factura.

Cierre de mes:
1. Contabilidad, escoja Año y un Mes (no "Todo el año").
2. Pestaña "Cierre de mes": verá ventas facturadas, cobrado, por cobrar, compras, pagado y por pagar, y cuántas facturas faltan por revisar.
3. Toque "Cerrar mes". Si quedan facturas sin revisar, el sistema pregunta si quiere cerrar de todas formas.
4. Con el mes cerrado, en Facturación ya no se pueden editar ni borrar las facturas de ese mes.
5. Para corregir algo, quien tiene permiso toca "Reabrir mes". El "Historial de cierres" muestra quién cerró y las reaperturas.

Impuestos (calendario tributario):
- Aviso con enlace "Ver calendario de la DIAN": las fechas cambian cada año según el NIT; se toman del calendario oficial.
- "NIT de cada empresa": escriba el NIT si falta.
- "Alarmas": escoja cuántos días antes avisa (15, 7, 3, 1 o el mismo día). El aviso sale al entrar a cualquier módulo. Botón "Activar notificaciones en este aparato" para recibir notificación del teléfono o computador.
- "Calendario del mes" con flechas para cambiar de mes y colores: Vencida, Dentro de las alarmas, Pendiente, Presentada, Pagada.
Agregar una obligación:
1. Pestaña "Impuestos", botón "+ Agregar obligación".
2. Llene Empresa, Año, Impuesto u obligación (por ejemplo Retención en la fuente, IVA, Renta, Información exógena, ICA, ReteICA), Período, Fecha límite, Entidad, Estado (Pendiente, Presentada, Pagada), Valor pagado y Nota.
3. Toque "Guardar". Sin fecha queda como "Falta fecha".
Cargar las obligaciones típicas del año: botón "Agregar obligaciones típicas del año", escoja Empresa, Año, IVA (bimestral, cuatrimestral o no declara), ICA, Renta, Retención en la fuente e Información exógena, y toque "Agregar al calendario". Se crean sin fecha para que el contador complete las fechas.
Marcar una obligación como presentada o pagada: tóquela en el calendario o en la lista, cambie el Estado y guarde.

Estados financieros:
- Cada trimestre el contador sube el estado de resultados y el balance general de cada empresa.
1. Pestaña "Estados financieros", en el trimestre toque "Subir".
2. Escoja el Documento (estado de resultados, balance general, flujo de efectivo, cambios en el patrimonio, notas, certificación u otro) y el archivo (PDF, Excel, Word o imagen, máximo 10 MB). Toque "Subir".
3. Con "Cifras" el contador puede anotar las cifras principales y un comentario.
4. Cuando están los dos documentos principales, el trimestre queda entregado y el Dr. Leo toca "Marcar revisado".
- Hay alarma si el contador no ha entregado. Fechas límite: 30 de abril, 31 de julio, 31 de octubre y 31 de marzo.

10. MARKETING
Una pantalla por empresa (tarjeta Marketing de cada fila).
- Arriba: "Descargar", "Metas por canal" y "+ Nueva publicación".
- Muestra Cumplimiento por canal, gráfico Publicaciones por canal, Seguimiento por responsable y la Parrilla de contenido.
- Canales de la clínica: Instagram principal, Instagram de respaldo, YouTube, Google Ads, TikTok, Blogs, Noticias. Canales del laboratorio: Instagram, WhatsApp, visitas, eventos, correo.
- En el laboratorio además: "Metas comerciales del laboratorio" y "Proyección de ventas a 20 años", con el botón "Base y crecimiento".
- Las metas por canal y las metas comerciales del laboratorio solo las cambia el administrador principal.

Crear una publicación:
1. Marketing, "+ Nueva publicación".
2. Llene Título, Canal, Tipo (Video, Anuncio, Post, Blog, Noticia, Visita comercial, Evento / congreso, Correo / boletín), Fecha, Responsable y Estado (Planeado, En proceso, Publicado).
3. Cuando se publique, pegue el "Enlace de la publicación" (así se comprueba que sí se hizo; si falta, el sistema avisa "Falta el enlace").
4. Toque "Guardar".
Marcar como publicada: abra la publicación en la parrilla, cambie Estado a "Publicado", pegue el enlace y guarde.
Congresos y cursos: en una publicación tipo evento aparece "Asistentes y diplomas": marque quién asistió, suba su diploma (PDF o foto), Horas y Entidad. El diploma queda en Gestión Humana, en Cursos y capacitaciones y en la carpeta del empleado.

11. GESTIÓN HUMANA
Una pantalla por empresa. Puede pedir una clave aparte si está activada en sus Ajustes; en ese caso aparece "Cerrar Gestión humana" en el menú. Es información delicada: Leo IA no consulta estos datos salvo que la persona tenga ese permiso, y los trata con discreción.
- Arriba: "Descargar", "Registrar ausencia", "+ Nuevo empleado".
- Pestañas: Empleados, Hojas de vida, Alertas, Vacaciones y ausencias, Permisos, Novedades, Cursos y capacitaciones, Cumpleaños y aniversarios.

Crear un empleado:
1. Gestión Humana, "+ Nuevo empleado".
2. Datos personales: nombre completo, tipo y número de documento, nacimiento, teléfono, correo, dirección, contacto de emergencia.
3. Contrato: cargo, área, tipo de contrato, fecha de ingreso, fin del contrato, salario, estado, fecha de retiro, días de vacaciones ya tomados.
4. Seguridad social y pago: EPS, pensiones, ARL, caja de compensación, cuenta para el pago, exámenes ocupacionales.
5. Documentos en la carpeta y observaciones. Toque "Guardar".
Carpeta del empleado (pestaña Hojas de vida): pestañas Documentos (subir archivos con "Subir" y marcar entregados), Hoja de vida e Historial; botón "Imprimir hoja de vida". "Ver un ejemplo" muestra un empleado de ejemplo.
Registrar vacaciones, incapacidad o licencia: "Registrar ausencia", escoja Empleado, Tipo, Desde, Hasta, Días y Notas; "Registrar".
Solicitud de permiso: pestaña Permisos, "+ Nueva solicitud": Empleado, Fecha, Hasta, Unidad (horas o días), Cantidad, Motivo, Remunerado y Detalle; "Registrar solicitud". Quien tenga permiso la aprueba o rechaza con los botones de chulo o equis en la fila.
Novedades de nómina: pestaña Novedades, "+ Nueva novedad": Empleado, Tipo, Fecha, Cantidad, Valor y Detalle; "Guardar". El botón "Enviar al contador" abre su aplicación de correo con las novedades del mes.
Cursos: pestaña Cursos y capacitaciones, "+ Registrar curso": empleados, curso, fecha, horas, entidad, vence y si tiene certificado; "Guardar". "Catálogo de cursos" define los cursos obligatorios; se ve el cumplimiento.

12. CORREOS: QUÉ ENVÍA EL SISTEMA SOLO Y QUÉ NO
- Envía solo (desde gerencia@drleofernandez.com, como "Sistema de Gestión Empresas Fernández"): el correo de bienvenida para activar la cuenta y el correo de cambio de clave (por "¿Olvidó su clave?", por "Prefiero que me llegue un correo" en Seguridad o por el botón "Cambio de clave" en Ajustes, Usuarios). Si no llega, revisar spam.
- Prepara pero NO envía solo (abre la aplicación de correo del usuario con todo escrito, y el usuario toca Enviar): órdenes y avances de trabajos del laboratorio, pedido de materiales (Lista de compras), solicitud de mantenimiento de equipos, facturas de venta, novedades de nómina al contador.
- El correo del módulo configurado en Ajustes, "Correos del sistema", va en copia en esos mensajes.
- No existe todavía: facturación electrónica DIAN ni reporte semanal automático por correo.

13. PROBLEMAS COMUNES
- No veo un módulo o un botón: su usuario no tiene permiso; el Dr. Leo lo cambia en Ajustes, Usuarios.
- Veo los datos pero no puedo cambiarlos: tiene permiso "Solo ver".
- No puedo editar una factura: el mes está cerrado por Contabilidad; pedir "Reabrir mes".
- No veo un cambio reciente: recargar la página.
- La música no suena: tocar el botón "Ambiente" o revisar que haya enlaces en la categoría.


PERMISOS E INCAPACIDADES (módulo para TODOS los usuarios)
- Está en el menú lateral de cada persona ("🙋 Permisos e incapacidades") y, para el Dr. Leo, como tarjeta en el menú principal (Clínica y Laboratorio).
- Para pedir un permiso o vacaciones: Permisos e incapacidades → "➕ Nueva solicitud" → escoja qué necesita (permiso, vacaciones, calamidad, luto u otro), la empresa, las fechas, días u horas, si es remunerado y el motivo → "Enviar solicitud".
- Para reportar una incapacidad: "➕ Nueva solicitud" → "Incapacidad médica" → fechas → adjunte la foto o el PDF → "Enviar solicitud". IMPORTANTE: subirla no reemplaza el documento físico; la incapacidad original se entrega a Gestión Humana.
- En "📋 Mis solicitudes" cada persona ve solo las suyas, su estado (pendiente, aprobada, rechazada) y la respuesta; mientras esté pendiente la puede cancelar.
- Gestión Humana y el Dr. Leo revisan en "✅ Por revisar" (o desde Gestión Humana → "📥 Solicitudes del equipo"): Aprobar, Rechazar (con motivo), ver la incapacidad y marcar "Recibí la incapacidad física". El filtro "Falta la física" muestra quién no la ha entregado. Al aprobar una solicitud por días, queda anotada en Gestión Humana → Vacaciones y ausencias si el empleado está registrado con el mismo correo.


FACTURACIÓN ↔ CONTABILIDAD (flujo de revisión de facturas)
- Paso 1, Facturación: registra cada factura de proveedor. En la columna Estado aparece "⏳ Por revisar en Contabilidad" hasta que Contabilidad la revise. La casilla "Verificada" es solo la revisión interna de Facturación.
- Paso 2, Contabilidad → Auditoría de facturas: arriba sale "📥 N facturas de Facturación esperando su revisión" (de todos los meses); al tocarlo muestra todas las pendientes. "Revisar" abre la lista de chequeo y la decisión: Aprobada, Con observaciones o Rechazada (el comentario es obligatorio si no se aprueba).
- Paso 3, Facturación: las devueltas muestran "◐ Contabilidad: observada" o "✕ rechazada" con el comentario, y un aviso arriba "Contabilidad devolvió N facturas". Se corrige la factura (editarla la marca sola como corregida) o se toca "✔ Ya corregí".
- Paso 4, Contabilidad: la factura vuelve a la bandeja como "🔁 Corregida · revisar de nuevo" y cuenta en "Por revisar". Cuando todo el mes está aprobado, se cierra el mes en "Cierre de mes" (con el mes cerrado, Facturación ya no puede cambiar esas facturas).


RETENCIONES (Contabilidad)
- Al revisar una factura de proveedor en Contabilidad → Auditoría → "Revisar", la sección "🧮 Retenciones" calcula retención en la fuente, ReteIVA y ReteICA, y el valor a pagar al proveedor.
- Se escribe la base (valor antes de IVA) y el IVA; los botones "El valor incluye IVA 19 %", "5 %" o "Sin IVA" lo separan solos. Se escoge el concepto (compras, servicios, honorarios, salud, arrendamientos, etc.).
- Ficha del proveedor según su RUT (casilla 53): tipo de persona, si declara renta (05), si es autorretenedor (15: no se le practica retención en la fuente), responsable de IVA (48), gran contribuyente (13) y si opera en Bogotá. Se recuerda para sus próximas facturas.
- ReteIVA: 15 % del IVA, solo si la empresa es agente retenedor de IVA. ReteICA: solo si el proveedor opera en Bogotá, con la tarifa por mil de su actividad.
- Bases mínimas en UVT: si la base no las alcanza, no hay retención. Los parámetros (UVT de cada año, si la empresa es agente retenedor, tabla de tarifas) se cambian en "⚙ Parámetros de retención"; los valores por defecto son del Decreto 572 de 2025 y la UVT 2026 ($52.374) y el contador debe verificarlos.
- La pestaña "🧾 Retenciones" suma lo retenido del período por concepto, para la declaración de retención en la fuente (Formulario 350) y la de ICA de Bogotá; también sale en "Descargar Excel". En Facturación, cada factura liquidada muestra el valor a pagar neto de retenciones.


AUDITORÍA CLÍNICA Y GERENCIA EN SALUD (Clínica → 🩺 Auditoría clínica)
- Califica a los profesionales de salud: odontólogos generales, especialistas (ortodoncia, endodoncia, periodoncia, rehabilitación oral, cirugía, odontopediatría, implantología, estética, patología, radiología), higienistas orales y auxiliares en salud oral.
- Pestaña "Profesionales": "🔗 Traer de Gestión Humana" toma al personal de la clínica según su cargo; también se agregan a mano. Conviene poner el correo de su usuario para ver sus permisos e incapacidades.
- "＋ Nueva auditoría": se escoge el profesional y el tipo (Historia clínica según Res. 1995/1999; Adherencia a guías y protocolos; Bioseguridad; Seguridad del paciente; Humanización; Criterios de la especialidad). Cada criterio: Cumple, Parcial, No cumple o N/A. La calificación es el % de cumplimiento; semáforo: 90 % o más excelente, 80–89 bueno, 70–79 aceptable, menos de 70 crítico.
- La auditoría de Historia clínica usa la lista de chequeo de la IPS (42 criterios en secciones A. Identificación, B. Anamnesis, C. Examen y diagnóstico, D. Plan de tratamiento, E. Consentimiento informado, F. Evoluciones, G. Prescripción, H. Seguridad del paciente, I. Coherencia global), más la sección J de la especialidad del profesional (ortodoncia, endodoncia, periodoncia, cirugía e implantes, rehabilitación y estética, odontopediatría, u odontología general e higiene). Cada casilla: Cumple, No cumple o No aplica, con observación. Calificación = cumple ÷ (cumple + no cumple). Semáforo: verde 90 % o más, amarillo 75–89 %, rojo menos de 75 % o cualquier criterio crítico incumplido (los 7 de consentimiento informado). También se marcan las alertas automáticas de Dentalink encontradas. Los críticos incumplidos generan acciones de mejora a 8 días; los demás a 30 días. Se anota el ID del paciente en Dentalink, nunca el nombre.
- Al guardar, los criterios no cumplidos o parciales se vuelven acciones del plan de mejoramiento (límite a 30 días), y la auditoría queda anotada como novedad "🩺 Auditoría clínica" en la hoja de vida del empleado en Gestión Humana.
- "Planes de mejoramiento": acciones con estado pendiente, en curso, cumplida o vencida, y su seguimiento (ciclo PHVA del PAMEC).
- La ficha de cada profesional muestra su historial de calificaciones, su plan, la formación sugerida para su rol, sus ausencias de Gestión Humana y sus permisos e incapacidades.
- Permisos: el administrador de la clínica y el rol "Auditor(a) clínico" lo editan (Ajustes → Usuarios).

HABILITACIÓN · TALENTO HUMANO (Gestión Humana de la clínica → 🏥 Habilitación (norma))
- El encargado del módulo de Gestión Humana sube por cada profesional de salud (odontólogo, especialista, higienista, auxiliar; se reconoce por el cargo) los soportes que exige la norma: título (convalidado si es del exterior), ReTHUS o tarjeta profesional, título de especialización, verificación de autenticidad del título, soporte vital básico (24 meses), protección radiológica (Res. 482/2018, 48 meses), atención a víctimas de violencia sexual (si aplica), carné de vacunación, bioseguridad y residuos (anual), inducción en seguridad del paciente (anual), examen ocupacional (anual) y póliza de responsabilidad civil (si es independiente). Cada soporte lleva archivo, fecha de expedición y vencimiento; avisa 30 días antes.
- "📚 Requisitos de la norma" permite actualizar la lista cuando cambie la norma (basada en la Res. 3100 de 2019; verificar con el asesor de habilitación).
- "📜 Normas y documentos vigentes": biblioteca con la versión actualizada de normas y documentos internos; se marca "revisar" si pasan 12 meses sin revisión.
- El gerente (o el Dr. Leo) revisa y registra "👔 Revisión de gerencia" con su concepto. Gerencia alerta si hay soportes vencidos o faltantes y si la revisión tiene más de un mes. La ficha del profesional en Auditoría clínica muestra su estado de habilitación.

- Permisos e incapacidades tiene contador de tiempo de respuesta: cada solicitud pendiente muestra cuánto lleva esperando y cuánto le queda (plazo: incapacidades 24 horas; permisos, vacaciones y demás 48 horas). Las respondidas muestran en cuánto tiempo y si fue a tiempo. Gestión Humana ve el tiempo promedio y el % respondido a tiempo; Gerencia alerta las vencidas.
- Gestión Humana tiene también "📑 Subir estándares de gestión" (documentos en Word por estándar, en la clínica y en el laboratorio) y "📘 Subir reglamento interno" (reglamento interno de trabajo, código de ética, convivencia laboral, higiene y seguridad, políticas), con Abrir, Actualizar (guarda versiones) y visto bueno del gerente.

PANEL DE GERENCIA (Menú principal → 👔 Panel de gerencia)
- Lo ven el Dr. Leo y quien tenga el rol "Gerente general" (Ajustes de la Clínica → Usuarios → rol Gerente general). El gerente entra a TODAS las empresas y módulos (Clínica, Laboratorio, Facturación, Contabilidad, Marketing, Gestión Humana) y puede corregir dentro de ellos; los Ajustes solo los ve.
- Tablero: tarjetas por empresa y módulo con indicadores del mes escogido (compras, por pagar, vencidas, cartera, facturas sin revisar por Contabilidad, retenciones, cierre del mes, trabajos del laboratorio demorados o sin facturar, publicaciones atrasadas, personal, contratos por vencer, solicitudes e incapacidades sin entregar en físico, calificación clínica). Cada tarjeta tiene un semáforo, "Entrar →" y "📌 Observar".
- Alertas: el sistema las detecta solo; cualquiera se puede convertir en observación.
- Observaciones y correcciones: instrucciones de gerencia a un módulo (prioridad, responsable, fecha límite). El equipo del módulo ve un aviso amarillo "📌 Gerencia dejó N observaciones", responde qué hizo y la marca "En proceso" o "Resuelta". Se guardan en ger_observaciones.
- Informe: informe gerencial del mes para copiar, enviar por correo o descargar en Excel (indicadores, alertas y observaciones).

DIRECCIONES DEL SISTEMA (qué escribir en el navegador)
- El sistema está en https://empresasfernandez.co. Cada pantalla tiene su dirección con el nombre del módulo y la empresa, por ejemplo: empresasfernandez.co/inicio (Menú principal), /ceo, /gerente-general, /gerencia-clinica, /auditoria-clinica, /metas-clinica, /metas-laboratorio, /recopilacion-clinica, /recopilacion-laboratorio, /laboratorio, /inventario-laboratorio, /equipos-laboratorio, /facturacion-clinica, /facturacion-laboratorio, /contabilidad-clinica, /contabilidad-laboratorio, /marketing-clinica, /marketing-laboratorio, /gestion-humana-clinica, /gestion-humana-laboratorio, /profesionales-clinica, /profesionales-laboratorio, /permisos-incapacidades-clinica, /permisos-incapacidades-laboratorio, /reglamento-clinica, /reglamento-laboratorio, /directrices-observaciones, /ajustes-clinica, /ajustes-laboratorio, /ajustes-facturacion, /ajustes-contabilidad, /ajustes-marketing, /ajustes-gestion-humana.
- Se pueden enviar a alguien: si esa persona tiene permiso, se le abre esa pantalla después de entrar.
- La primera vez en un aparato hay que iniciar sesión; para tener el ícono en el celular: en el iPhone, Safari → Compartir → "Agregar a inicio".

CLAVES (actualizado)
- Todas las casillas de clave tienen un ojito 👁 a la derecha: al tocarlo se ve lo escrito para revisarlo; al tocarlo otra vez se oculta.
- Cambiar MI clave: Ajustes → Seguridad → "Contraseña actual", "Nueva contraseña" y "Confirmar contraseña" → "Cambiar contraseña". Si no recuerda la actual: "📧 Prefiero que me llegue un correo".
- El Dr. Leo cambia la clave de OTRA persona: Ajustes → Usuarios → "Editar" en la persona → escriba la clave nueva en "Clave de ingreso" → aparecen "Repita la clave nueva" y "Su clave (Dr. Leo) para autorizar el cambio" → "Guardar". La clave cambia de verdad y a la persona le llega un correo con su clave nueva (se le recomienda cambiarla al entrar). La clave anterior del usuario no se pide.
- Usuario nuevo sin clave: al guardarlo le llega solo un correo de bienvenida con las instrucciones ("¿Primera vez? Crear mi clave"). El botón "📋 Invitación" copia esas instrucciones para WhatsApp.
- "📧 Cambio de clave" en la fila del usuario le manda el enlace para que escoja él mismo una clave nueva (vence en 1 hora).
- Los correos salen desde gerencia@drleofernandez.com. Si no llegan: revisar spam y promociones.

ROLES Y PERMISOS (Ajustes → Usuarios → "Roles y permisos")
- Muestra una tarjeta por cada rol del espacio abierto (en Ajustes de la clínica: CEO, Gerente general, Administrador de la clínica, Auditor clínico, Asistente, Recepcionista, odontólogos, higienista, auxiliares, médicos, enfermería, otro profesional de salud; en el laboratorio: administrador, odontólogo, diseñador digital, técnico dental, ceramista; en Facturación, Contabilidad, Marketing y Gestión Humana: encargado, auxiliar y consulta).
- Tocar una tarjeta abre los permisos por módulo de ese rol (Sin acceso, Solo ver, Puede editar) y se aplican a todas las personas con ese rol. Solo el Dr. Leo los cambia. Solo el administrador principal nombra un CEO.

MÓDULO CEO (Menú principal → 👑 CEO, dirección /ceo)
- El CEO está por encima del gerente general y tiene todos los permisos de todas las empresas. Lo nombra solo el Dr. Leo (Ajustes de la clínica → Usuarios → rol CEO).
- Arriba: la fecha y, a su lado, las pestañas de empresa (Clínica, Laboratorio o las dos) y "Resumen". Tiene las tarjetas "Empresas" (cada empresa con sus módulos en lista, incluido "👩‍⚕️ Profesionales y especialistas"), "Cómo va cada área", alertas, la pestaña "🎯 Directrices y observaciones" y el botón "🎯 Directriz u observación". Leo IA está siempre disponible para el CEO.

PANEL DEL GERENTE GENERAL (dirección /gerente-general) — además de lo ya descrito en PANEL DE GERENCIA
- Tiene también el botón "🎯 Directriz u observación", la pestaña "🎯 Directrices y observaciones" con la eficiencia de cada persona y, en Empresas, "👩‍⚕️ Profesionales y especialistas". Leo IA siempre disponible.

DIRECTRICES Y OBSERVACIONES (menú lateral → "🎯 Directrices y observaciones", dirección /directrices-observaciones)
- Directriz: instrucción con fecha límite. La pueden dar el Dr. Leo, el CEO, el gerente general, el gerente en salud (administrador de la clínica) y el encargado de Gestión Humana, a CUALQUIER usuario.
- Observación: cualquier usuario la puede dejar a cualquier otro usuario, también con fecha límite.
- Para dar una: botón "🎯 Directriz u observación" (en el panel del CEO o del gerente) o "＋ Nueva" en la página → escoja la persona, si es directriz u observación, título, detalle, área, prioridad (alta, media, baja), fecha y hora límite y, si quiere, "Con copia a" otros usuarios → "Enviar". A la persona le llega un correo (con copia a los escogidos) y una alerta al entrar al sistema.
- Quien la recibe: la ve en "Mis directrices y observaciones" con un temporizador (cuánto le queda o cuánto lleva vencida). Toca "En proceso" o "Cumplida" y escribe qué hizo. El menú muestra un número con las pendientes.
- Quien la dio la ve en "Lo que he enviado"; el CEO y el gerente ven las de todo el equipo y la tabla de eficiencia: recibidas, cumplidas, % a tiempo (semáforo), vencidas sin cumplir, cuánto tarda en responder y en cumplir.

PROFESIONALES Y CUENTAS DE COBRO (menú lateral → "👩‍⚕️ Profesionales y cuentas de cobro"; direcciones /profesionales-clinica y /profesionales-laboratorio)
- Para los profesionales y especialistas que trabajan por prestación de servicios en cada empresa (clínica o laboratorio).
- Pestaña "🧾 Mis cuentas de cobro": "＋ Nueva cuenta de cobro" → empresa, mes, concepto. En la clínica es obligatorio subir el reporte de Dentalink que soporta lo que se cobra; se escribe la base (producción o recaudo) y el porcentaje y el valor se calcula solo. Se sube la planilla PILA pagada (salud, pensión, ARL) con su valor, y opcionalmente la cuenta firmada. Datos de pago: banco, cuenta, teléfono, ciudad → "Enviar". "Ver documento" arma la cuenta de cobro lista para imprimir con el valor en letras.
- Mientras esté pendiente o si la rechazan, el profesional la puede corregir.
- Pestaña "📥 Cuentas recibidas" (Contabilidad, Gestión Humana, gerente, CEO y Dr. Leo): revisan cada cuenta; el sistema compara el valor con los honorarios calculados y avisa si falta el reporte o la planilla. Pueden Aprobar, Rechazar (con motivo) y luego marcar "Pagada".
- Pestaña "👩‍⚕️ Directorio": los profesionales de cada empresa (clínica: los de Auditoría clínica; laboratorio: usuarios y técnicos) con su ficha.
- Pestaña "📊 Producción y honorarios": forma de pago de cada profesional (porcentaje del recaudo, porcentaje de la producción, por unidad o fijo), producción y recaudo del mes y el honorario calculado. En el laboratorio la producción se calcula sola con las órdenes y la lista de precios.
- Botón "📘 Reglamento interno": los profesionales también pueden leer el reglamento interno.
- Las declaraciones del documento de la cuenta de cobro y las retenciones deben ser revisadas por el contador.

GERENCIA CLÍNICA (Clínica → "Gerencia clínica", dirección /gerencia-clinica)
- Tablero de calidad de la IPS y estándares de habilitación, guías, seguridad del paciente y PAMEC. La edita quien tiene el permiso "Gerencia clínica" (administrador o gerente de la clínica).

LABORATORIO: METAS Y RECOPILACIÓN
- En el Panel del laboratorio están los botones "🧭 Recopilación de datos" y "📈 Metas del laboratorio" (direcciones /recopilacion-laboratorio y /metas-laboratorio), además de "Procedimientos y metas" y "+ Nuevo trabajo".

LEO IA (actualizado)
- Al entrar, Leo IA saluda solo en voz; lo escrito se ve únicamente al tocar el círculo dorado.
- La voz natural es "Gonzalo" (hombre colombiano, Microsoft Azure). Si suena robótica, la voz natural no está disponible y se usa la del aparato.
- Leo IA puede HACER, con autorización (botón "Sí, guardar"): dar directrices u observaciones a cualquier usuario (con correo y alerta), responder las directrices propias (en proceso o cumplida), pedir permisos, vacaciones, calamidad, luto u otro (avisa a Gestión Humana), además de los procesos de laboratorio, inventario, facturación, pagos, metas, marketing, auditoría de facturas y preparar correos. No puede: reportar incapacidades ni crear cuentas de cobro (requieren adjuntar archivos), ni borrar nada.
- El Dr. Leo le enseña cosas en Ajustes → "🧠 Leo IA" (memoria general y por módulo, límites e interruptores).
`;
