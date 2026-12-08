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
- Se quitó del sistema (7 dic 2026). Ya no hay botón "Ambiente" ni música en ninguna pantalla.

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
- CEO y Gerente general aparecen en los Ajustes de TODAS las áreas y tienen acceso total a las dos empresas y todos sus módulos (incluidos Ajustes); no llevan casillas de permisos.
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

GUÍA DE PANTALLAS Y PESTAÑAS (complemento de la guía general)
Describe cada pantalla con los nombres de pestañas, botones y campos tal como aparecen. Lo que ya está explicado en la guía general se menciona en corto.

==================================================
ENTRADA AL SISTEMA (página de inicio de sesión; la ve todo el mundo antes de entrar)
==================================================
- Título: "Sistema de Gestión Empresas Fernández".
- Campos: "Correo" y "Clave" (con el ojito para ver lo escrito). Casilla "Mantener la sesión iniciada en este dispositivo".
- Botón "Ingresar al sistema". Enlaces "¿Primera vez? Crear mi clave" (aparece "Repita la clave" y el botón cambia a "Crear mi clave") y "¿Olvidó su clave?".
Pasos para entrar:
1. Escriba su Correo y su Clave.
2. Toque "Ingresar al sistema".
3. El Dr. Leo pasa al Menú principal; los demás entran directo a su módulo.

==================================================
MENÚ PRINCIPAL (dirección /inicio; solo lo ve el administrador principal, Dr. Leo, y quien tenga varios módulos)
==================================================
- Arriba a la izquierda: botón "🎨 Fondo" (ventana "Fondo del menú principal": Seda champán, Perlas sobre seda, Liso (sin fondo)).
- Título "Sistema de Gestión Empresas Fernández", saludo y frase del día. Si hay impuestos por vencer, sale un aviso que abre Contabilidad, pestaña Impuestos.
- Fila superior: tarjetas "CEO" (🏛️) y "Gerente general" (💼).
- Tarjeta de empresa "🏥 Clínica Fernández" (IPS Fernández O&M), módulos en lista: Clínica (recopilación de datos, metas, retos y bonos), Facturación, Contabilidad, Marketing, Gestión Humana, Gerencia clínica, Auditoría clínica, Profesionales y especialistas, Permisos e incapacidades.
- Tarjeta de empresa "🦷 Laboratorio Fernández" (Leo Fernández NU SAS): Laboratorio (trabajos, inventario y equipos), Metas del laboratorio, Facturación, Contabilidad, Marketing, Gestión Humana, Profesionales y especialistas, Permisos e incapacidades.
- Abajo: "→ Cerrar sesión".
Para entrar a un módulo: toque la tarjeta del módulo dentro de la empresa que corresponde; el módulo se abre ya fijado en esa empresa.

==================================================
MENÚ LATERAL COMÚN (en todos los módulos)
==================================================
Además de las páginas propias de cada módulo, el sistema agrega a todos los usuarios, al final del menú izquierdo:
- "🙋 Permisos e incapacidades" (abre la pantalla de solicitudes).
- "🎯 Directrices y observaciones" (con un número rojo si tiene pendientes).
- "👩‍⚕️ Profesionales y cuentas de cobro".
- "📘 Reglamento interno" (solo lectura).
- "📑 Estándares de la clínica" (solo en los módulos de la clínica; solo lectura).
Aviso de gerencia: si el gerente dejó observaciones para el módulo, arriba sale un recuadro amarillo "📌 Gerencia dejó N observación(es) para este módulo". Para responder:
1. Toque el recuadro amarillo. Se abre "📌 Observaciones de gerencia".
2. En cada observación escriba en la casilla "Qué se hizo para corregirlo".
3. Toque "En proceso" o "✓ Resuelta" (para Resuelta es obligatorio escribir qué se hizo).

==================================================
CEO (dirección /ceo; lo ven el Dr. Leo y quien tenga el rol CEO)
==================================================
Encabezado: "CEO · Por encima del gerente general · todos los permisos y modificaciones en las Empresas Fernández".
Botones de arriba: "💼 Panel del gerente general" (abre el panel del gerente), "🎯 Directriz u observación" y "＋ Directriz al gerente".
Menú izquierdo: Menú principal, CEO, Gerente general, Usuarios y permisos; sección IPS Fernández O&M (Gerencia clínica, Auditoría clínica, Metas, Facturación, Marketing, Gestión Humana, Ajustes de la clínica); sección Laboratorio Fernández (Panel del laboratorio, Recopilación de datos para metas, Metas, Inventario, Equipos y mantenimiento, Facturación, Marketing, Gestión Humana, Ajustes del laboratorio); sección Las dos empresas (Contabilidad, Reglamento interno).

- Pestaña "📈 Panel": tablero ejecutivo del mes. Arriba se escoge el mes y la empresa con los botones "Las dos empresas", "🏥 IPS O&M" o "🦷 Laboratorio". Tarjetas: Ventas facturadas, Compras a proveedores, 📣 Publicidad, Resultado del mes (ventas − compras − publicidad), Cartera por cobrar, Personal activo, Alertas graves. Debajo: gráfico "📊 Ventas y compras · últimos 6 meses" (pase el dedo por un mes para ver las cifras), "🚦 Cómo va cada área" (toque un área para entrar), "📣 Inversión en publicidad" (Invertido en el mes, Ventas por cada $1 de publicidad, Últimos 6 meses) y "⚠️ Lo más urgente" con el botón "Ver todo en el panel". Botón "📧 Enviar el resumen semanal ahora": manda ya el resumen que cada lunes a las 7 a. m. llega solo al CEO y al Gerente general.
- Pestaña "🏢 Empresas": dos tarjetas con encabezado dorado. IPS Fernández O&M: Gerencia clínica, Auditoría clínica, Metas, Facturación, Marketing, Gestión Humana, Profesionales y especialistas. Laboratorio Fernández: Panel del laboratorio, Recopilación de datos, Metas, Inventario, Equipos, Facturación, Marketing, Gestión Humana, Profesionales y especialistas. Toque un módulo para entrar.
- Pestaña "🏛️ Resumen": tarjetas Directrices abiertas, Observaciones del gerente sin resolver, Documentos sin visto bueno, Personas en el sistema; cuadros "💼 Gerente general" (quién es) y "🏛️ CEO".
- Pestaña "🧭 Directrices al gerente": tabla con Directriz, Área, Prioridad, Fecha límite y Estado (Pendiente, En proceso, Cumplida, Vencida).
  Para dar una directriz al gerente:
  1. Toque "＋ Directriz al gerente" (o "＋ Nueva directriz" dentro de la pestaña).
  2. Llene "Directriz", "Detalle", "Área" (Todas las empresas, Clínica, Auditoría clínica, Laboratorio, Facturación, Contabilidad, Marketing, Gestión Humana), "Prioridad" (Alta, Media, Baja), "Fecha límite" y "Estado".
  3. Toque "Guardar". La "Respuesta del gerente" aparece cuando él responde. Para borrarla, ábrala y toque "Eliminar".
- Pestaña "🎯 Directrices y observaciones": las de todo el equipo con la tabla de eficiencia por persona; botón "＋ Nueva" (ver DIRECTRICES Y OBSERVACIONES).
- Pestaña "✅ Aprobaciones": "Documentos que esperan visto bueno": estándares y reglamentos subidos por Auditoría clínica y Gestión Humana sin visto bueno. Columnas Documento, Dónde, Subido; botón "Revisar" lleva al módulo donde se da el "💼 Visto bueno".
- Pestaña "👥 Equipo y permisos": todas las personas con acceso, por jerarquía (Persona, Rol, Empresa, Acceso). Botón "⚙️ Usuarios y permisos" lleva a Ajustes, Usuarios para crear o cambiar.

==================================================
GERENTE GENERAL (dirección /gerente-general; lo ven el Dr. Leo, el CEO y el rol Gerente general)
==================================================
Encabezado: "Gerente general · Revisar, analizar, observar, corregir e informar".
Arriba: selector de mes, "📄 Informe gerencial", "🎯 Directriz u observación", "＋ Observación".
- Pestaña "🏢 Empresas": arriba, si el CEO dejó directrices, sale "🏛️ Directrices del CEO (N)" con el botón "Responder" en cada una (escriba qué hizo y márquela en proceso o cumplida). Debajo, las tarjetas de las dos empresas con sus módulos, igual que en el CEO.
- Pestaña "📊 Tablero": una tarjeta por empresa y módulo con indicadores del mes (por ejemplo Facturas sin revisar, Mes cerrado, Proveedores vencidos, Trabajos recibidos en el mes, En proceso, Terminados sin facturar, Planeado en el mes, Publicado, Atrasadas, Publicadas sin enlace, Personal activo, Ausentes hoy, Auditorías clínicas del mes, Calificación clínica promedio, Acciones de mejora abiertas). Cada tarjeta tiene semáforo y los botones "Entrar →" y "📌 Observar".
- Pestaña "⚠️ Alertas": "Alertas de todas las empresas", detectadas solas. Botón "📌 Observar" en cada alerta para convertirla en observación.
- Pestaña "📌 Observaciones y correcciones": lista filtrable por módulo y estado; botón "＋ Observación".
  Para dejar una observación a un módulo:
  1. Toque "＋ Observación" (o "📌 Observar" en una tarjeta o alerta).
  2. Llene "Para el módulo", "Prioridad" (🔴 Alta, 🟡 Media, ⚪ Baja), "Qué encontró / qué se debe corregir", "Detalle e instrucción", "Responsable", "Fecha límite" y "Estado" (Abierta, En proceso, Resuelta).
  3. Toque "Guardar". El módulo ve el aviso amarillo y escribe la "Respuesta del módulo". "Eliminar" la borra.
- Pestaña "🎯 Directrices y observaciones": igual que en el CEO, con eficiencia de cada persona.
- Pestaña "📄 Informe": "Informe gerencial" del mes escogido. Botones "📋 Copiar", "📧 Enviar por correo" (abre su aplicación de correo) y "↓ Descargar".

==================================================
CLÍNICA: RECOPILACIÓN DE DATOS PARA METAS (dirección /recopilacion-clinica; laboratorio: /recopilacion-laboratorio)
==================================================
Encabezado: "Recopilación de datos para metas · método del Taller OdontoAsesores". Arriba: indicador "✓ Guardado", "Año de la meta" y "↓ Descargar". Todo se guarda solo al escribir.
Si el año escogido está vacío, sale un aviso "AAAA todavía no tiene datos" y, si existe el año anterior, el botón "↥ Traer datos del año anterior" (trae unidades, horas, costos y tratamientos estrella, y usa las ventas del Tablero de ese año como año base).
Hojas (pestañas de arriba):
- "🧭 Inicio": cómo usar el taller y resumen. Cuadros "Cómo usar este libro", "Datos generales", "Convenciones", "Definiciones" y "Las hojas del taller".
- "📋 Mis datos": se llena primero. Secciones "A. Consultorio" (unidades, horas abiertas al mes por unidad, etc.), "B. Ventas" del año base, "C. Costos fijos mensuales", "D. Costos variables", "E. Tus 10 tratamientos estrella" y "Referencias: materiales y laboratorio como % del precio".
- "🎯 Meta": "Paso 1. ¿Cuánto debo vender?" (meta mensual) y "Paso 2. ¿Esa meta me deja la utilidad que espero?".
- "🦷 Tratamientos": "Tratamientos para llegar a la meta": tabla con Tratamiento, Precio, Horas de silla, Meta al mes, Meta por semana, Tu cantidad (opcional), Cantidad final, Ventas con esa cantidad, Horas de silla al mes; cuadros "¿Llego a la meta?" y "¿Mi agenda alcanza?".
- "🧾 Tratamientos vendidos": cuántos se hicieron de cada tratamiento cada mes (columnas por mes y Total año). Escriba la cantidad en la casilla del mes.
- "📊 Tablero": "Tablero de 5 indicadores". Cada mes escriba "Ventas del mes" (todo el dinero recibido) y las horas con paciente; lo demás se calcula: 1. Cumplimiento del mes, 2. Cumplimiento acumulado (el que manda), 3. Cumplimiento de tratamientos, 4. Ticket promedio, 5. Ocupación. Cuadro "Umbrales" ("Verde desde" y "Amarillo desde", editables). Gráfico "Ventas acumuladas frente a meta acumulada". Lo escrito aquí alimenta el módulo Metas.
- "📣 Marketing": "Marketing frente a las ventas". La inversión viene sola de Marketing, Inversión por canal. Cuadro "Meta de inversión": "Invertir como máximo" (% de las ventas; referencia 5 a 10 %). Tabla: Mes, Inversión en marketing, Tope de inversión, Ventas del mes, % de las ventas, Ventas por cada $1, Costo por tratamiento vendido.
- "📈 (año anterior) vs (año de la meta)": comparativo: Mes, Ventas del año anterior, Meta del año, La meta frente al año anterior, Ventas reales, Real frente al año anterior, Real frente a la meta.
- "🔍 Revisión": "Revisión mensual (30 minutos)": por mes, Fecha de revisión, Indicador en rojo, Causa, Acción, Responsable, Fecha límite. Y "Revisión trimestral de costos variables" (Trimestre, Ventas, Costos variables, % real, % de tu plan, Lectura, Utilidad con el % real, Ventas para mantener tu utilidad).
Con permiso "Solo ver", las casillas quedan bloqueadas.

==================================================
CLÍNICA: METAS (dirección /metas-clinica; laboratorio: /metas-laboratorio)
==================================================
Encabezado: "Módulo de Metas · Seguimiento de la meta con los datos de la Recopilación de datos para metas".
Arriba: selector de vista ("📅 Vista anual", "🗓️ Vista mensual", "📆 Vista semanal"), año, mes (en vista mensual o semanal) y "↓ Descargar".
Secciones de la pantalla (no hay pestañas; se baja con el dedo):
- Tarjetas: Meta del mes, Ventas del mes, Cumplimiento del año, Meses cumplidos y una tarjeta de Marketing que abre la hoja Marketing de la Recopilación.
- Banner "💰 Ingresos": logrado de la meta y cuánto falta.
- "Tus metas": tarjetas de cada meta con botones "✎" (Editar) y "🗑" (Eliminar; la meta de Recaudo no se puede eliminar).
  Para editar una meta: toque "✎", cambie "Nombre de la meta", "Tipo" (Número o Dinero), "Unidad", "Cómo programas la meta de este año" (Una meta para cada mes, o Un total del año con "Proyección": Pareja o Creciente), "Meta de cada mes" o "Meta total del año" y "Color"; toque "Guardar meta". En Recaudo solo se cambia nombre y color.
- "🎁 Retos con premio": cinco retos (50 % del mes, cumplir el mes, superar en 10 %, trimestre, año). Toque el texto del premio para cambiarlo; se guarda solo.
- "💰 Bono del equipo por cumplir la meta" (metas de dinero): "Porcentaje del recaudo", "Empleados" y "Cómo se entrega" (💵 Económico (dinero), 🎉 Salida o actividad del equipo, 🎁 Cada empleado elige). Muestra Recaudo del mes, Bono ganado o Bono si se cumple, Por empleado y Bonos ganados en el año. Desplegable "⚖️ Cómo entregarlo según la norma colombiana".
- "📈 Avance": gráfico; la lista de la derecha escoge qué meta ver.
- "✏️ Cargar avance": tabla Mes, Meta del mes, Logrado, Cumplimiento. Escriba lo logrado en el mes y se guarda solo (en Recaudo se llena desde el Tablero de la Recopilación).
- "📅 Proyección por año": Año, Meta del año, Meta mensual, Crecimiento, Logrado, Cumplimiento; toque un año para verlo.

==================================================
GERENCIA CLÍNICA (dirección /gerencia-clinica; permiso "Gerencia clínica": administrador o gerente de la clínica)
==================================================
Es la misma página de Auditoría clínica en modo gerencia. Encabezado "Gerencia clínica · Tablero de calidad de la IPS y estándares de habilitación, guías, seguridad del paciente y PAMEC". Menú izquierdo: Gerencia clínica, "📑 Subir estándares de gestión IPS O&M", Auditoría clínica, Ajustes. Botón de arriba "↓ Descargar".
- Pestaña "📊 Tablero": tarjetas Calificación promedio del año, Auditorías (del mes y del año), Acciones de mejora abiertas (y vencidas), Cumplimiento del plan, Profesionales (cuántos sin auditar). Tabla "Calificación por profesional" (Profesional, Rol, Última auditoría, Calificación con semáforo, Acciones abiertas): toque un profesional para ver su ficha. Tabla "Resultados por tipo de auditoría".
- Pestaña "📑 Estándares de gestión IPS O&M": biblioteca de documentos en Word de habilitación y calidad (Res. 3100 de 2019), organizados por estándar: Condición 1 Capacidad técnico-administrativa, Condición 2 Suficiencia patrimonial y financiera, Talento humano, Infraestructura, Dotación, Medicamentos dispositivos médicos e insumos, Procesos prioritarios, Historia clínica y registros, Interdependencia, Guías de práctica clínica y protocolos odontológicos, Seguridad del paciente, PAMEC calidad e indicadores, Bioseguridad esterilización y PGIRASA, Normas, Otros.
  Para subir un estándar:
  1. Toque "＋ Subir estándar (Word)".
  2. Escoja "Estándar", escriba "Nombre del documento", "Versión" y "Fecha de revisión", y adjunte el "Archivo en Word" (máximo 10 MB).
  3. Toque "Guardar". En cada documento: "Abrir", "Actualizar" (sube una versión nueva) y "💼 Visto bueno" (gerente). "Eliminar" dentro de Actualizar.
  Necesita internet para subir y abrir.

==================================================
AUDITORÍA CLÍNICA (dirección /auditoria-clinica; administrador de la clínica y rol Auditor(a) clínico editan)
==================================================
Encabezado "Auditoría clínica · Lista de chequeo, calificación de los profesionales de salud, auditorías y planes de mejoramiento". Botones de arriba: "↓ Descargar" y "＋ Nueva auditoría".
- Pestaña "📋 Llenar lista de chequeo": paso "1. Escoja al profesional que va a auditar" (lista, con "＋ Agregar profesional" y "🔗 Traer de Gestión Humana") y paso "2. Llene la lista de chequeo casilla por casilla" con el botón "📋 Llenar lista de chequeo". Debajo, "Criterios que se califican (historia clínica)" (⚠ = crítico).
  Para hacer una auditoría:
  1. Escoja el profesional y toque "📋 Llenar lista de chequeo" (o "＋ Nueva auditoría").
  2. Revise "Profesional", "Tipo de auditoría", "Fecha" y "N° de historia / ID del paciente en Dentalink" (nunca el nombre del paciente).
  3. En "Criterios" marque cada casilla Cumple, No cumple o No aplica, con observación si hace falta.
  4. En "Alertas automáticas encontradas en Dentalink" marque las que encontró.
  5. Escriba "Hallazgos generales de la historia". Abajo se ve la "Calificación" y el semáforo.
  6. Toque "Guardar auditoría". Los no cumplidos se vuelven acciones de mejora.
- Pestaña "👩‍⚕️ Profesionales": "Profesionales de salud". Botones "🔗 Traer de Gestión Humana" y "＋ Agregar profesional".
  Para agregar un profesional: "＋ Agregar profesional" → "Nombre completo", "Rol", "Especialidad" (si es especialista), "Registro profesional (RETHUS)", "Correo (el de su usuario)", "Estado" (Activo o Inactivo) → "Guardar".
  Ficha del profesional (tocar su nombre): historial de calificaciones, plan de mejora, formación sugerida, ausencias, permisos e incapacidades y estado de habilitación; botón "＋ Auditar".
- Pestaña "📝 Auditorías": "Auditorías realizadas"; toque una para verla.
- Pestaña "✅ Planes de mejoramiento" (con número de vencidas): filtros por profesional y estado (Abiertas, Vencidas, Pendientes, En curso, Cumplidas, Todas). Tabla Profesional, Hallazgo, Acción, Fecha límite, Estado.
  Para registrar o actualizar una acción: toque la fila (o el botón de nueva acción) → "Profesional", "Hallazgo (qué se debe mejorar)", "Acción de mejora", "Fecha límite", "Estado" (Pendiente, En curso, Cumplida), "Seguimiento y evidencia" → "Guardar". "Eliminar" la borra.
Las pestañas Tablero y Estándares están en Gerencia clínica; si se piden desde aquí, el sistema abre Gerencia clínica.

==================================================
ESTÁNDARES DE LA CLÍNICA (página de solo lectura; todo el equipo de la clínica, desde el menú "📑 Estándares de la clínica")
==================================================
- Título "📑 Estándares de la clínica". Enlace "← Volver".
- Muestra por estándar los documentos que publicó Gerencia clínica, con versión y fecha de revisión, y un botón para abrir cada uno. Si no hay, dice "Gerencia clínica todavía no ha publicado estándares".
- Solo se consultan; se cambian en Gerencia clínica. Necesita internet para abrir.

==================================================
LABORATORIO: PANEL DEL LABORATORIO (dirección /laboratorio)
==================================================
Menú izquierdo: Panel del laboratorio, Recopilación de datos para metas, Metas, Inventario, Equipos y mantenimiento, Ajustes.
Arriba: vista (📆 Semanal, 🗓️ Mensual, 📅 Anual), año, mes, "↓ Descargar", "🧭 Recopilación de datos", "📈 Metas del laboratorio", "📧 Correos", "👥 Equipo", "🎯 Procedimientos y metas", "＋ Nuevo trabajo".
Secciones: tarjetas Unidades terminadas, Cumplimiento, Procedimientos al día, Unidades en proceso; "Metas por procedimiento"; gráfico "📊 Unidades por procedimiento"; "👥 Producción por persona" (Persona, Papel, Listas, Pendientes, Total unidades, Avance); "📋 Trabajos del laboratorio" con filtro "Todos los procedimientos" y columnas Fecha, Referencia, Procedimiento, Unid., Odontólogo, Diseño digital, Técnico dental, Ceramista, Estado.
Ventanas: "Nuevo trabajo" (campos en la guía general), "Procedimientos y metas", "Correos del laboratorio" ("📧 Correo del laboratorio", "Copia (CC) — opcional, separe con comas"), "Enviar por correo" ("Tipo de mensaje", "Asunto", "Mensaje"), "Equipo del laboratorio".

==================================================
LABORATORIO: INVENTARIO (dirección /inventario-laboratorio)
==================================================
Arriba: "↓ Descargar", "🛒 Lista de compras", "📥 Registrar entrada / salida", "＋ Nuevo material".
Tarjetas: Materiales, Stock bajo o agotado, Por vencer (30 días) o vencidos, Valor del inventario.
- Sección "📦 Materiales": buscador "Buscar material, proveedor o lote" y filtro (Todos los estados, ⚠️ Stock bajo o agotado, ⏰ Por vencer o vencidos).
- Sección "🔄 Últimos movimientos".
Ventanas: "Nuevo material", "Entrada o salida", "Lista de compras" (pasos en la guía general).

==================================================
LABORATORIO: EQUIPOS Y MANTENIMIENTO (dirección /equipos-laboratorio)
==================================================
Arriba: "↓ Descargar", "🔧 Registrar mantenimiento", "＋ Nuevo equipo".
Tarjetas: Equipos, Mantenimiento al día, Próximos (30 días) o vencidos, Costo de mantenimiento.
- Sección "🔧 Equipos del laboratorio": buscador "Buscar equipo, marca, serie o ubicación" y filtro (Todos, ⚠️ Próximos o vencidos, ⛔ Fuera de servicio).
- Sección "📜 Historial de mantenimientos".
Ventanas: "Nuevo equipo" y "Registrar mantenimiento" (pasos en la guía general).

==================================================
FACTURACIÓN (direcciones /facturacion-clinica y /facturacion-laboratorio)
==================================================
Arriba: Mensual o Anual, año, mes, "↓ Descargar", "+ Nueva Factura". Tarjetas: Total Facturado, Pagado, Pendiente, Vencido.
- Pestaña "🧾 Facturas de proveedores": buscador "Buscar por proveedor, concepto o N° de factura", filtros Todas, Pagado, Pendiente, Vencido. Tabla: N° Factura, Proveedor, Fecha, Vencimiento, Concepto, Valor, Estado (incluye la revisión de Contabilidad), Verificada (revisión interna). Si Contabilidad devolvió facturas, sale un aviso arriba; al tocarlo muestra las que hay que corregir.
  Ventana "Nueva Factura": "¿Qué factura va a ingresar?" y campos N° Factura, Fecha, Proveedor, NIT / Documento, Teléfono del proveedor, Concepto, Valor (COP), Vencimiento, Categoría, Soporte (foto o PDF del recibo · opcional), Estado. Botón "Guardar Factura".
- Pestaña "💰 Facturas de venta": filtros Todas, Pagadas, Por cobrar, Vencidas. Botones "🏢 Empresa" (datos de las facturas: Razón social, NIT, Teléfono, Dirección, Ciudad, Correo, Datos para el pago) y, en el laboratorio, "💲 Tarifas" (precio por unidad de cada procedimiento; "Guardar tarifas") y la lista de trabajos terminados sin facturar con "🧾 Facturar".
  En cada venta: 🖨️ Imprimir / PDF, ✉️ Enviar por correo, Registrar pago, Editar, Eliminar. Ventana de pago: "Valor recibido (COP)", "Fecha", "Medio de pago" → "Registrar pago".
  Factura de venta: N° Factura, Fecha, Cliente, NIT / Documento, Correo, líneas con "＋ Agregar línea", Descuento (%), IVA (%), Vencimiento, Notas → "Guardar Factura".
- Pestaña "💵 Caja menor": tarjetas Dinero entregado, Gastado, Disponible en caja. Botones "＋ Registrar gasto", "＋ Entregar dinero" (solo quien entrega), "⚙ Responsable y entregas", "🔒 Cerrar período (cuadre)".
  Registrar gasto: "Fecha", "N° de recibo o factura", "Beneficiario (a quién se pagó)", "NIT o cédula", "Concepto", "Categoría", "Valor", "Soporte (foto o PDF del recibo · opcional)" → "Guardar gasto".
  Entregar dinero: "Fecha", "Valor entregado", "Quién recibe el dinero", "Nota" → "Guardar entrega".
  Responsable y entregas: "Responsable de la caja", "¿Cada cuánto entrega el dinero?", "Avisar cuando quede menos de ($)" → "Guardar".
  En la lista: ver soporte, editar, borrar y "Descargar el detalle".
- Pestaña "📊 Reportes": año del reporte; gráficos "Pagos a proveedores por mes", "Estado de las facturas" (Pagado, Pendiente, Vencido) y "Proveedores con más facturación".

==================================================
CONTABILIDAD (direcciones /contabilidad-clinica y /contabilidad-laboratorio)
==================================================
Arriba: año, mes, "↓ Descargar" y botones de empresa "🏥 Clínica (proveedores)" y "🦷 Laboratorio Fernández (ventas)".
Tarjetas: Por revisar (mes elegido), Aprobadas, Con observaciones, Rechazadas, Valor total del período.
- Pestaña "📥 Auditoría": buscador "Buscar por número, proveedor o cliente, NIT o concepto"; filtros Todas, Sin revisar, Aprobadas, Con observaciones, Rechazadas. Botón "Revisar" en cada factura (lista de chequeo, Retenciones y decisión; ver guía general).
- Pestaña "⚠️ Alertas": alertas automáticas; toque una para abrir la factura.
- Pestaña "🔒 Cierre de mes": resumen del mes, "Cerrar mes", "Reabrir mes" e "Historial de cierres".
- Pestaña "🧾 Retenciones": lo retenido del período por concepto (para el formulario 350 y el ICA de Bogotá). Botón "⚙ Parámetros de retención".
- Pestaña "📅 Impuestos": "NIT de cada empresa", "Alarmas", "🔔 Activar notificaciones en este aparato", "📋 Agregar obligaciones típicas del año", "＋ Agregar obligación" y el calendario del mes.
- Pestaña "📊 Estados financieros": trimestres con "Subir", "Cifras" y "Marcar revisado".
Menú izquierdo de Contabilidad: Auditoría de facturas, Alertas, Cierre de mes, Impuestos y Ajustes.

==================================================
MARKETING (direcciones /marketing-clinica y /marketing-laboratorio)
==================================================
Arriba: vista (Semanal, Mensual, Anual), "↓ Descargar", "🎯 Metas por canal", "＋ Nueva publicación".
Dos botones de sección: "📋 Contenido y publicaciones" y "💸 Inversión por canal".
- Sección "📋 Contenido y publicaciones": tarjetas Publicado, Cumplimiento, Canales al día, Pendientes (planeadas); "Cumplimiento por canal"; gráfico "📊 Publicaciones por canal"; "👥 Seguimiento por responsable" (Responsable, Publicadas, En proceso, Planeadas, Total, Cumplimiento); "📋 Parrilla de contenido" con filtro "Todos los canales" (Fecha, Título, Canal, Tipo, Responsable, Estado). Toque una fila para abrirla.
  Ventana "Nueva publicación": Título, Canal, Tipo, Fecha, Responsable, Estado, Enlace de la publicación y, en eventos, "🎓 Asistentes y diplomas" (Horas, Entidad / quién lo dictó).
  "🎯 Metas por canal": cuántas publicaciones por canal al mes (solo el administrador principal las cambia).
- Sección "💸 Inversión por canal": cuánto se invierte en publicidad por canal, con su factura. Selector de mes; tarjetas Invertido en el mes, Pagos del mes, Sin factura adjunta; barras "Por canal"; tabla Fecha, Canal, Proveedor · concepto, Valor, Factura, Contabilidad (⏳ Por revisar, ✔ Aprobada, ◐ Observada, ✕ Devuelta, 🔄 Corregida, en revisión).
  Para registrar una inversión:
  1. Toque "＋ Registrar inversión".
  2. Llene "Fecha del pago", "Canal" (Meta Ads, Google Ads, TikTok Ads, YouTube, Influenciadores, Agencia / community manager, Fotografía y video, Página web y SEO, Impresos y publicidad física, Eventos congresos y patrocinios, Radio TV y prensa, Otro), "Concepto", "Proveedor", "NIT / documento", "Número de factura", "Valor total (con IVA)", "Estado del pago" (Pagado o Pendiente de pago), "Vence (si está pendiente)" y adjunte "Factura (PDF, foto o Word)".
  3. Toque "Guardar". Pasa a Contabilidad para revisión y alimenta la hoja Marketing de la Recopilación.
  "🎯 Presupuesto por canal": valor mensual por canal → "Guardar".
- Solo en el laboratorio: "Metas comerciales del laboratorio" (Ventas del mes facturado, Cumplimiento de ventas, Clientes nuevos del mes, Ventas del año, Inversión en marketing del mes, Costo por cliente nuevo, Ventas por cada $1 de marketing; tabla por mes) y "📈 Proyección de ventas a 20 años". Botón "⚙ Base y crecimiento": "Venta mensual base", "Crecimiento anual (%)", "Meta de clientes nuevos al mes", "Tope de inversión en marketing (% de la meta del mes)".

==================================================
GESTIÓN HUMANA (direcciones /gestion-humana-clinica y /gestion-humana-laboratorio)
==================================================
Arriba: "↓ Descargar", "📅 Registrar ausencia", "＋ Nuevo empleado". Tarjetas: Empleados activos, Nómina mensual (salarios), Alertas pendientes, Cumpleaños este mes.
Pestañas:
- "👥 Empleados": buscador "Buscar nombre, cargo o documento" y filtro Activos, Retirados, Todos. Tabla Empleado, Cargo, Contrato, Salario, Vacaciones, Documentos. Botones de fila: carpeta y hoja de vida, registrar ausencia, editar, eliminar.
- "📁 Hojas de vida": "Hojas de vida y carpetas del personal"; toque un empleado ("Abrir carpeta"). Dentro: pestañas "📄 Documentos", "🧾 Hoja de vida", "📜 Historial". Botón "🧪 Ver un ejemplo".
- "⚠️ Alertas": "Alertas de gestión humana" (contratos por vencer, documentos faltantes, exámenes, etc.).
- "📅 Vacaciones y ausencias": "Vacaciones, incapacidades, permisos y licencias" (Empleado, Tipo, Desde, Hasta, Días, Notas). Tipos: Vacaciones, Incapacidad, Permiso, Licencia de maternidad, Licencia de paternidad, Licencia de luto, Calamidad doméstica, Otro. Los días se calculan solos (hábiles o calendario según el tipo).
- "🙋 Permisos": "Solicitudes de permiso" con "＋ Nueva solicitud"; columnas Empleado, Fecha, Duración, Motivo, Remunerado, Estado; botones Aprobar y Rechazar.
- "📥 Solicitudes del equipo": abre Permisos e incapacidades en "Por revisar".
- "📝 Novedades": novedades del mes con "✉️ Enviar al contador" y "＋ Nueva novedad" (Fecha, Empleado, Novedad, Cantidad, Valor, Detalle).
- "🏥 Habilitación (norma)" (solo la clínica): "Habilitación · estándar de Talento humano": cuadro por profesional y soporte (✔ al día, ⏰ por vencer, ⛔ vencido, ✗ falta). Botones "📚 Requisitos de la norma" ("＋ Agregar requisito", "Guardar requisitos", "Restaurar lista de base") y "＋ Subir soporte".
  Para subir un soporte: "＋ Subir soporte" (o toque la casilla del cuadro) → "Profesional", "Requisito", "Fecha de expedición", "Vence" (se calcula sola si tiene vigencia), "Nota", "Archivo (PDF o foto, máx. 10 MB)" → "Guardar soporte".
  "📜 Normas y documentos vigentes": "＋ Subir documento (Word)" → "Norma", "Versión o fecha de la norma", "Fecha de la última revisión", archivo → "Guardar".
  Gerente: "💼 Registrar revisión de gerencia" → "Concepto u observación del gerente" → "✔ Registrar revisión".
- "📑 Subir estándares de gestión" (clínica y laboratorio): documentos en Word por estándar (en el laboratorio: Talento humano, Infraestructura y áreas de trabajo, Equipos y mantenimiento, Materiales e insumos, entre otros). Botones "Abrir", "Actualizar", "💼 Visto bueno".
- "📘 Subir reglamento interno": "＋ Subir documento (Word)" → "Tipo de documento" (Reglamento interno de trabajo; Código de ética y buen gobierno; Comité de convivencia laboral y acoso laboral; Reglamento de higiene y seguridad industrial; Políticas internas; Otros documentos internos), "Nombre", "Versión", "Vigente desde", "Archivo en Word" → "Guardar". En cada documento: "Abrir", "Actualizar", "💼 Visto bueno".
- "🎓 Cursos y capacitaciones": "Cumplimiento de cursos obligatorios" con "📚 Catálogo de cursos" y "＋ Registrar curso"; "Historial de capacitaciones" (Fecha, Empleado, Curso, Horas, Entidad, Certificado, Vence).
- "🎂 Cumpleaños y aniversarios": próximos 60 días.
En el menú izquierdo además aparecen "🏥 Habilitación del personal" (clínica) y "📑 Subir estándares de gestión".

==================================================
PERMISOS E INCAPACIDADES (direcciones /permisos-incapacidades-clinica y /permisos-incapacidades-laboratorio; todos los usuarios)
==================================================
Título "🙋 Permisos e incapacidades", enlace "← Volver".
- Pestaña "➕ Nueva solicitud": campos "¿Qué necesita?" (🙋 Permiso, 🤒 Incapacidad médica, 🏖️ Vacaciones, ⚠️ Calamidad doméstica, 🕊️ Licencia de luto, 📌 Otro), "Empresa donde trabaja" (Clínica Fernández o Laboratorio Fernández), "Desde", "Hasta", "¿Por días u horas?", "Cantidad de días" (u horas), "¿Remunerado?", "Motivo" y, si es incapacidad, "Foto o PDF de la incapacidad". Botón "Enviar solicitud".
- Pestaña "📋 Mis solicitudes": las propias con estado y respuesta; "Cancelar solicitud" mientras esté pendiente.
- Pestaña "✅ Por revisar (Gestión Humana)" (solo Gestión Humana y dirección): "Solicitudes del equipo" con filtros de estado (Pendientes, Todas, Aprobadas, Rechazadas), empresa (Clínica y laboratorio, Clínica, Laboratorio) e incapacidades (Todas las incapacidades, Falta la física). Botones "📎 Ver incapacidad", "✓ Aprobar", "✕ Rechazar", casilla "Recibí la incapacidad física" y "🗑 Eliminar". Cada pendiente muestra el tiempo de respuesta.

==================================================
DIRECTRICES Y OBSERVACIONES (dirección /directrices-observaciones; todos los usuarios)
==================================================
Título "🎯 Mis directrices y observaciones", enlace "← Volver".
- Parte "Mis directrices y observaciones": las que le dieron a usted, con reloj (cuánto le queda o cuánto lleva vencida). Botones "🔄 En proceso" y "✔ Cumplida". Al marcar, escriba en "Cuente qué hizo (lo verá quien se la envió)" y toque "Guardar".
- Parte de abajo, según quién sea: "Lo que he enviado" (cualquier usuario), "Directrices y observaciones que he enviado" (gerente en salud o Gestión Humana) o "Directrices y observaciones de todo el equipo" (Dr. Leo, CEO, gerente general, con tabla de eficiencia). Filtros Abiertas, Vencidas, Cumplidas, Todas. En cada una enviada: "⏱ Cambiar plazo" ("Nueva fecha y hora límite"), "✔ Dar por cumplida", "Eliminar".
Para dar una directriz u observación:
1. Toque "＋ Nueva directriz u observación" (o "＋ Nueva observación" si solo puede observar).
2. Escoja "Para" (la persona) y "Tipo": 🎯 Directriz o 📌 Observación (la directriz la dan el Dr. Leo, el CEO, el gerente general, la gerencia clínica y los encargados de Gestión Humana, Contabilidad y Laboratorio).
3. Escriba el título ("Directriz" u "Observación") y el "Detalle (opcional)"; escoja "Área" y "Prioridad" (🔴 Alta, 🟡 Media, 🟢 Baja).
4. En "Fecha y hora límite para atenderla (temporizador)" escriba la fecha o toque un atajo: 2 horas, Hoy 6 p. m., 1 día, 3 días, 1 semana, 1 mes.
5. Opcional: "Con copia por correo a".
6. Toque "Enviar". Llega correo y alerta a la persona.

==================================================
PROFESIONALES Y ESPECIALISTAS (direcciones /profesionales-clinica y /profesionales-laboratorio; todos; algunas pestañas solo para dirección)
==================================================
Título "👩‍⚕️ Profesionales y especialistas", "← Volver". Barra: botones de empresa (IPS Fernández O&M o Laboratorio Fernández), selector de mes y "📘 Reglamento interno".
- Pestaña "🧾 Mis cuentas de cobro" (todos): botón "＋ Nueva cuenta de cobro".
  Pasos:
  1. Toque "＋ Nueva cuenta de cobro".
  2. Escoja "Mes que cobra" y escriba "Concepto".
  3. Adjunte "📎 Reporte de Dentalink" (clínica; en el laboratorio "Reporte de trabajos").
  4. En "Según el reporte, su base es" escoja: Lo recaudado (pagado por los pacientes), La producción (tratamientos realizados) o Valor fijo acordado. Escriba "Total de esa base en el reporte" y "Su porcentaje acordado"; el "Valor a cobrar" se calcula solo.
  5. Adjunte "📎 Planilla de aportes a salud, pensión y ARL (PILA) del mes" y, si quiere, "Valor pagado en la planilla (opcional)" y "✍️ Cuenta de cobro firmada (opcional)".
  6. Datos de pago: "Cédula o NIT", "Banco y tipo de cuenta", "Número de cuenta", "Teléfono", "Ciudad".
  7. Toque "Guardar y generar". Con "📄 Cuenta de cobro" se ve el documento listo y "Imprimir / guardar PDF". Mientras esté pendiente o devuelta: "✏️ Corregir".
- Pestaña "📥 Cuentas recibidas" (Contabilidad, Gestión Humana, gerente, CEO, Dr. Leo): cuentas del mes con "📊 Reporte", "📎 Planilla", "✍️ Firmada", "📄 Cuenta de cobro", y los botones "✔ Aprobar", "Devolver" (con motivo), "💵 Marcar pagada", "Eliminar". Botón "↓ Descargar".
- Pestaña "👩‍⚕️ Directorio": Nombre, Perfil, Especialidad, Registro / ReTHUS, Vinculación, Contacto. "＋ Agregar profesional" → "Nombre completo", "Documento (cédula)", "Perfil", "Especialidad", "Registro profesional / ReTHUS", "Vinculación" (Prestación de servicios o Nómina), "Correo", "Teléfono" → "Guardar". "Editar" y "Marcar inactivo".
- Pestaña "📊 Producción y honorarios": "Producción, metas y honorarios" del mes: Profesional, Forma de pago (% de lo recaudado, % de la producción, Valor por unidad, Valor fijo mensual), Producción o Recaudo, Meta, Cumplimiento, Honorarios. Se edita la forma de pago y la "Meta mensual de producción". Botón "↓ Descargar".

==================================================
REGLAMENTO INTERNO (dirección /reglamento-clinica y /reglamento-laboratorio; todos, solo lectura)
==================================================
Título "📘 Reglamento interno", "← Volver". Pestañas "🏥 IPS Fernández O&M" y "🦷 Laboratorio Fernández". Muestra los documentos publicados por Gestión Humana por tipo, con un botón para abrir cada uno. Se suben en Gestión Humana, "📘 Subir reglamento interno".

==================================================
AJUSTES (direcciones /ajustes-clinica, /ajustes-laboratorio, /ajustes-facturacion, /ajustes-contabilidad, /ajustes-marketing, /ajustes-gestion-humana)
==================================================
Arriba a la izquierda se ve el espacio (por ejemplo "🏥 IPS Fernández O&M"). En computador, las secciones están en la columna izquierda agrupadas en Clínica (o Empresa), Gestión Humana, Sistema, Herramientas y Cuenta; en el celular se escogen en "Sección de ajustes".
- "🏥 Perfil clínica" (en el laboratorio "🦷 Perfil de la empresa"; no aparece en Facturación, Contabilidad, Marketing ni Gestión Humana): tarjeta "🏥 Datos del consultorio" (o "Datos del laboratorio"): "Cambiar logo", "Nombre de la clínica", "NIT / RUT", "Teléfono principal", "Correo de contacto", "Sitio web", "Dirección", "Ciudad", "Departamento" → "✓ Guardar cambios". Tarjeta "📧 Correos del sistema": "Correo de este módulo" y "Correo principal del sistema" → "✓ Guardar correos". Tarjeta "📋 Información adicional": "Especialidad principal" y "Régimen" (Simplificado, Común / Responsable de IVA, Gran contribuyente) → "✓ Guardar".
- "🔑 Clave de acceso" (solo en Ajustes de Gestión Humana): "Clave de Gestión Humana" (ver guía general).
- "🎨 Apariencia y sonido": "🌗 Modo de color" (Claro, Oscuro, Sistema), "🔡 Tamaño de letra" (Pequeña, Normal, Grande, Muy grande), "🔊 Sonidos" (interruptor). Se guarda solo y es personal.
- "👥 Usuarios": "Equipo actual" con "+ Agregar nuevo usuario" y "🔑 Roles y permisos". El texto de arriba cambia por espacio (en Facturación: quién entra a Facturación de las dos empresas; en Contabilidad: el contador, auxiliares y consulta; en Marketing y Gestión Humana igual). En Facturación, Contabilidad, Marketing y Gestión Humana, Ajustes abre directo en Usuarios.
- "🔌 Integraciones" (no aparece en Facturación, Contabilidad, Marketing ni Gestión Humana): "DIAN / Facturación electrónica" con "Configurar" (todavía no funciona).
- "🔔 Notificaciones": "Factura vencida" y "Reporte semanal automático" → "✓ Guardar preferencias".
- "🧠 Leo IA" (solo el Dr. Leo): "📚 Lo que debe saber" ("Para todo el sistema" y "Solo para un módulo": Clínica — Metas, Laboratorio, Facturación, Contabilidad, Marketing, Gestión Humana), "🚫 Límites", "🎛️ Dónde aparece" (interruptor por módulo y "👥 Mostrarlo también a mi equipo") → "✓ Guardar Leo IA".
- "💾 Copia y datos de prueba" (solo administrador principal y solo en Ajustes de la Clínica o del Laboratorio; en los otros espacios avisa "Borrar y limpiar datos está en Ajustes de la Clínica o del Laboratorio"): pide la clave de entrada ("Su clave" → "Continuar"). Tarjetas "💾 Copia de seguridad" ("💾 Descargar copia de seguridad"), "🧹 Empezar en blanco (para datos reales)", y por módulo: "🧾 Facturación" (Cargar facturas, Limpiar facturación), "📒 Contabilidad" (Poner ejemplos, Quitar ejemplos), "🎯 Metas" (Limpiar metas), "🩺 Auditoría clínica" (Poner ejemplos, Quitar ejemplos), "📣 Marketing" (Cargar contenido, Limpiar marketing), "🦷 Laboratorio Fernández" (Poner ejemplos, Quitar ejemplos), "🧑‍💼 Gestión Humana" (Poner ejemplo, Quitar ejemplos), "🧹 Limpiar todo".
- "👤 Mi perfil": "Datos personales": Nombre, Apellido, Correo, Teléfono, Especialidad, Registro profesional → "✓ Actualizar perfil".
- "🔒 Seguridad": "Cambiar contraseña" (Contraseña actual, Nueva contraseña, Confirmar contraseña, "✓ Cambiar contraseña" o "📧 Prefiero que me llegue un correo"); "🛡️ Sesiones activas" con "Cerrar todas las otras sesiones"; "⚠️ Zona de peligro": "Limpiar todo" (borra los datos de este espacio, no el otro) y "Cerrar sesión".
Menú izquierdo de Ajustes según el espacio: Clínica (Recopilación de datos para metas, Metas, Gerencia clínica, Auditoría clínica); Laboratorio (Panel del laboratorio, Recopilación, Metas, Inventario, Equipos); Facturación, Marketing y Gestión Humana (accesos a la clínica y al laboratorio); Contabilidad (Auditoría de facturas, Alertas, Cierre de mes, Impuestos).

MARKETING POR FORMATO (clínica y laboratorio, cada una con sus metas)
- Al registrar una publicación en Instagram, TikTok o YouTube aparece la casilla "Formato": Instagram = Reels, Historias o Carruseles; TikTok = Post o Historias; YouTube = Videos o Shorts. YouTube y TikTok también están en el laboratorio.
- El cuadro "Redes sociales por formato" muestra, para el período escogido, lo publicado contra la meta de cada formato, con su barra y "Al día" o "Faltan N".
- Metas: botón "🎯 Metas por canal y formato" → en "📱 Metas por formato (al mes)", POR CADA CUENTA (en la clínica: Instagram principal e Instagram de respaldo por separado, con el nombre que se le haya puesto, p. ej. el @), se escribe cuántos Reels, Historias, Carruseles, Post, Videos y Shorts se quieren al mes → "Guardar metas". La meta de la semana y del año se calcula sola. Solo el Dr. Leo las cambia.
- La parrilla y el Excel muestran el formato de cada publicación.
- Calificación (arriba a la izquierda en Marketing de cada empresa): estrellas de 1 a 5 del período escogido. Equipo de marketing = mitad el cumplimiento de las metas por canal y por formato, mitad el promedio de los encargados. Cada encargado = 70 % lo que publicó de lo que tenía a su cargo (campo Responsable) + 30 % publicaciones con su enlace. Para que una persona aparezca, sus publicaciones deben tener Responsable.
- En Instagram, TikTok y YouTube la meta mensual del canal (arriba en "Metas por canal y formato" y en "Cumplimiento por canal") es la SUMA de sus formatos; esa casilla se llena sola y no se escribe a mano. En los demás canales (Google Ads, blogs, noticias, WhatsApp, visitas, eventos, correo) se escribe directamente.
- "Inversión por canal · Clínica" o "· Laboratorio": cada empresa tiene su propia inversión; el enlace del menú aparece debajo de la empresa abierta.

LEO IA SOLO AUDIO Y LLAMADO POR NOMBRE (7 dic 2026)
- Leo IA funciona solo con voz en todo el sistema: ya no existe el botón "Ver texto" (lo escrito no se muestra). Para aprobar acciones siguen apareciendo los botones.
- Se activa al llamarlo por su nombre: "Leo", "Oye Leo", "Hola Leo", "Leo IA" o "Hola doctor Leo" (también "buenas tardes doctor Leo"; "doctor Leo" solo, sin saludo, no lo activa). Si después del nombre viene la pregunta ("Leo, ¿cómo va la meta?") la responde de una vez. Funciona después de tocar la pantalla una vez al entrar y con el permiso del micrófono. El botón 👂 del cuadro lo apaga o lo enciende.

CEO Y GERENTE GENERAL CON LEO IA (7 dic 2026)
- Con el CEO, el gerente general y el Dr. Leo, Leo IA habla de todos los módulos desde cualquier pantalla.
- Navega por ellos: "Llévame a facturación del laboratorio", "Abre marketing de la clínica", "Vamos al panel del gerente" → abre el módulo de inmediato.
- Informes generales: "Hazme un informe general del mes" → arma un informe escrito con cifras reales (COP), comparación con metas y recomendaciones; en el cuadro aparece "📄 Abrir informe", que lo abre en otra pestaña con el botón "Imprimir o guardar en PDF".
- Los demás usuarios solo hablan del módulo donde están y no tienen estas dos funciones.

LEO IA SOLO VOZ, SIN CUADRO (7 dic 2026 — reemplaza lo anterior sobre el cuadro, "Ver texto" y el botón 👂)
- El cuadro de Leo IA ya no aparece nunca. Todo es por voz: se activa diciendo "Hola doctor Leo" (o "Leo", "Oye Leo", "Leo IA"), escucha, responde hablando y sigue atento 2 minutos; luego vuelve a esperar su nombre.
- Para confirmar lo que prepara (guardar, crear, cambiar): la persona responde "sí", "confírmalo", "hazlo"; para cancelar: "no" o "cancela". Siempre termina la propuesta preguntando en voz "¿Lo confirmo?".
- Para despedirse: "gracias", "eso es todo", "adiós".
- El botón redondo dorado cambia de color: verde = escuchando; dorado que late = pensando; dorado intenso = hablando; gris = en pausa; crema normal = esperando su nombre. Tocarlo una vez: Leo IA escucha de inmediato (sirve también en el iPhone, donde la activación por nombre puede fallar). Mantenerlo presionado un segundo: pausa o reanuda.
- Los informes aparecen como un aviso pequeño "📄 Abrir informe" encima del botón, con "📧 Enviármelo".
- INFORMES POR CORREO (CEO y gerente general, 8 dic 2026): de un módulo o de todos. "Leo, hazme un informe de Marketing", "envíame el informe general", "mándale a la gerente el informe de aseo". Leo IA lo prepara, pregunta si lo confirma y con "sí" lo envía. Solo llega a quien lo pide, al CEO o a la gerente general.
- Para callar a Leo IA mientras habla: decir "parar", "para", "pare", "silencio", "basta", "cállate" o "detente". Se calla de inmediato y queda escuchando la siguiente pregunta.

ASEO Y SERVICIOS GENERALES (aseo.html = clínica; aseo.html?esp=lab = laboratorio) — 7 dic 2026
- Está en el Menú principal (tarjeta "🧹 Aseo y servicios generales" en cada empresa) y en el menú lateral de todos.
- Pestaña "✅ Tareas de hoy": las tareas que tocan hoy según el horario, por hora; se toca el cuadrito al terminar y queda anotada con la hora y quién la hizo. Las que ya pasaron de hora salen en rojo.
- Pestaña "📝 Reporte del día": se anota cada cosa: 🛵 Mandado (a dónde fue y para qué), ➕ Tarea extra o 📌 Novedad, con la hora. Al final de la jornada: "Notas del día" (pendientes, insumos que faltan, daños) y "🔒 Cerrar el día y enviar el reporte". Después de las 4:30 p. m. aparece un aviso rojo si no se ha cerrado.
- Pestaña "🗓️ Horario e instrucciones": cada tarea tiene zona, instrucción y frecuencia: varias veces al día (por horas), una vez al día, ciertos días de la semana o un día del mes. Botón "＋ Nueva tarea" y "Editar". Si está vacío, "Cargar horario de ejemplo" (clínica: baños cada 3 horas, sala de espera, residuos por color, aseo terminal mensual; laboratorio: mesones, baños, pisos). Las tareas de aseo las programa la gerente general; el CEO y el Dr. Leo también pueden (pueden hacer cualquier cosa en el sistema).
- Pestaña "📊 Historial": último mes, por día: tareas hechas contra programadas, mandados, extras y si cerró el reporte; tocando un día se ve el detalle.
- Rol nuevo en Ajustes → Usuarios: "Servicios generales".
- Con Leo IA por voz: "Leo, anota que fui al banco a consignar", "terminé los baños de las diez", "cierra el reporte del día, falta jabón".
- Calificación del aseo: el gerente general revisa visualmente lo hecho y, en "📝 Reporte del día" (o tocando el día en "📊 Historial"), califica de 1 a 5 estrellas con su observación. La persona de servicios generales ve la calificación; en "Tareas de hoy" sale el promedio del mes, y en el historial la calificación de cada día. Por voz: "Leo, califica el aseo de hoy con 4 estrellas, faltaron los vidrios".
- Estrellas de servicios generales (arriba a la izquierda en Aseo, como en Marketing): nota del mes de 1 a 5 del equipo y de cada persona. Cada día vale mitad las tareas del horario cumplidas y mitad la calificación del gerente; si el reporte del día no se cerró, ese día pierde medio punto.
- En el panel principal del CEO y del gerente general aparece "🧹 Aseo y servicios generales" con el avance de hoy y del mes en la clínica y el laboratorio (tareas hechas, reporte cerrado, calificación, días sin reporte y días por calificar).

RESUMEN DE CAMBIOS DEL 7 DE DICIEMBRE DE 2026 (lo más reciente manda sobre lo anterior)
- USUARIOS: los controlan el CEO (y el Dr. Leo) y el GERENTE GENERAL: crear y cambiar usuarios, roles, permisos y claves en Ajustes → Usuarios. El gerente no puede cambiar al Dr. Leo ni al CEO, ni nombrar CEO o gerente general (eso solo lo hace el CEO).
- ASEO Y SERVICIOS GENERALES: módulo nuevo por empresa (Clínica / Laboratorio). Instrucciones y calificación: la gerente general (el CEO y el Dr. Leo también pueden). Rol "Servicios generales". Estrellas como en Marketing. Avance en los paneles del CEO y del gerente.
- DIRECTRICES: también las dan los encargados de Contabilidad y Laboratorio. Todas con temporizador. En el panel principal del CEO y del gerente: todas las directrices con área de origen y tiempos de respuesta.
- MARKETING: formatos por cuenta (Instagram principal / de respaldo / del laboratorio: Reels, Historias, Carruseles; TikTok: Post, Historias; YouTube: Videos, Shorts); la meta del canal es la suma de sus formatos; estrellas del equipo de marketing arriba a la izquierda; "Inversión por canal · Clínica / · Laboratorio" separada.
- MENÚ: "Ajustes" siempre de último; el menú del CEO trae todos los módulos de las dos empresas.
- LEO IA: solo voz (sin cuadro), se activa con "Hola doctor Leo" o tocando el botón; "parar" lo calla; nunca dice dólares (todo en pesos colombianos); el CEO y el gerente general hablan de todo, navegan por los módulos e informes generales; los demás, solo del módulo donde están.
- TRAFFICKER DE MARKETING (rol "Trafficker", nuevo 7 dic 2026): en Marketing, pestaña "📈 Campañas y métricas" (cada empresa la suya). Toca "＋ Subir métricas de una campaña": mes, canal (Meta Ads, Google Ads, TikTok, YouTube, LinkedIn, WhatsApp…), nombre, objetivo, inversión en pesos, alcance, impresiones, clics, resultados y su tipo, observaciones y mejoras que propone. El sistema calcula CTR, CPC, CPM y costo por resultado, y arma un resumen por canal. El encargado de marketing, el gerente y el CEO dejan comentario de revisión y marcan las mejoras como aplicadas. Por voz: "Leo, registra la campaña de diseño de sonrisa en Meta: invertimos 500 mil, 80 conversaciones; mejora: cambiar el gancho".
- En Marketing el rol antes llamado "Auxiliar de marketing" ahora se llama "Community manager" (edita la parrilla de contenido y las publicaciones).
- CÓMO PROGRAMA TAREAS LA GERENTE (aseo): entra a Aseo y servicios generales de la empresa → en "✅ Tareas de hoy" toca "＋ Programar tarea" (o en "🗓️ Horario e instrucciones" → "＋ Nueva tarea"). Escribe la zona, la instrucción, la frecuencia (varias veces al día, una vez al día, ciertos días de la semana, un día del mes, o "Solo un día (encargo puntual)" con su fecha) y "Para quién" (la persona de servicios generales). Guarda y la tarea le aparece a la encargada en su lista del día.

ASEO DE UNIDADES Y CUBÍCULOS (módulo nuevo, solo clínica; página unidades.html)
- Lo usan las auxiliares de odontología y las higienistas. Pestañas: "✅ Reporte de hoy", "📋 Protocolo", "📊 Historial", "🦷 Unidades y cubículos".
- Reportar: "＋ Reportar aseo" → escoger la unidad y el momento (Inicio de jornada, Entre pacientes, Cierre de jornada, Desinfección profunda semanal) → marcar los pasos del protocolo de la unidad y del cubículo ("Marcar todo" si hizo todo) → novedades → Guardar. Entre pacientes hay un botón rápido "＋ Entre pacientes" en cada unidad.
- La gerente general (y también el CEO y el Dr. Leo): crea, edita y borra las unidades y los pasos del protocolo (pestaña "📋 Protocolo": "＋ Agregar paso", "Editar", "Borrar") y califica de 1 a 5 estrellas después de revisar visualmente.
- En Aseo y servicios generales, la gerente también crea, edita y borra las tareas (en "Tareas de hoy" con "＋ Programar tarea" y el botón "Editar" de cada tarea, o en "Horario e instrucciones").
- Estrellas (arriba a la izquierda, como en Marketing): del equipo y de cada auxiliar o higienista. Cada día vale mitad el protocolo cumplido (inicio y cierre en cada unidad y pasos marcados) y mitad la nota de la gerente.
- Por voz: "Leo, terminé el inicio de jornada de la unidad 2", "anota entre pacientes en la unidad 1", "cierre de la unidad 3, faltó desinfectante". La gerente: "Leo, califica las unidades de hoy con 4 estrellas".
- EL CEO PUEDE TODO (7 dic 2026): el CEO (y el Dr. Leo) ve y hace cualquier cosa en cualquier módulo de las dos empresas, incluido el panel de la gerente general. En su panel (📈 Panel) tiene "🏢 Todo por empresa": una tarjeta por módulo de cada empresa con sus cifras y semáforo, que se filtra con "Las dos empresas / IPS O&M / Laboratorio" y lleva a cada módulo al tocarla.
`;
