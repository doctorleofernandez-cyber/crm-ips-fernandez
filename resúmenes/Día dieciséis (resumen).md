# Día dieciséis — 10 de diciembre de 2026

## 🗂️ Resumen rápido

Hoy se subieron y publicaron **41 cambios** en empresasfernandez.co.

Lo más importante:
1. **Usuarios y permisos** quedan solo en los módulos del **CEO** y del **Gerente general**, con todo el equipo junto.
2. **Directrices, observaciones y tareas:**
   - Solo las envían el CEO y el gerente general.
   - Cada módulo las ve al final de su página, con su temporizador.
3. **Correos de acceso arreglados.** Se apagó en Supabase la confirmación de correo, que no llegaba. Los correos de acceso y de cambio de clave salen desde gerencia@drleofernandez.com; se comprobó que llegan.
4. **Facturación:**
   - Se ve la factura adjunta y se le suben firmas en caja mayor y caja menor.
   - La ventana de "Nueva factura" ya no se sale de la pantalla.
5. **Marketing:** pestaña **Correcciones**. Usted envía un PDF con indicaciones, con temporizador, y el encargado corrige. El panel del CEO muestra si ya se corrigió.
6. **Mi perfil y clave:** cada usuario sube su foto, cambia su clave y escoge su apariencia y sonidos.
7. **Clínica y Laboratorio siempre separados.** Ninguna página tiene pestañas para pasar de una empresa a la otra.

---

## ✅ Lo que se hizo

### Marketing
- Pestaña **"Correcciones"**:
  - El Dr. Leo, el CEO o el gerente general suben un PDF con lo que hay que corregir.
  - Lleva **fecha y hora límite**, con temporizador.
  - El encargado marca "corregida" y adjunta la entrega.
  - Quien la envió la aprueba o la devuelve.
- El **panel del CEO** muestra las correcciones: por revisar, por corregir y vencidas.

### Rol nuevo: Asistente administrativa
- Sirve para las dos empresas y trabaja en **Facturación**.
- Aparece también en los Ajustes de la clínica y del laboratorio.

### Facturación
- Cada factura tiene un **📎 adjunto con vista previa** y **dos firmas**: quien recibe y quien autoriza. Se firma con una foto o en la pantalla con el dedo o el mouse.
- Esto funciona en caja mayor y en caja menor.
- La ventana de **nueva factura** se desplaza por dentro y los botones de guardar quedan fijos abajo.
- Factura de ejemplo para probar en el Escritorio: "Factura de prueba 0001.pdf".

### Usuarios y permisos
- Solo están en los módulos del **CEO** y del **Gerente general**:
  - un botón **"👥 Usuarios y permisos"** arriba en el panel;
  - el enlace cerca del principio del menú.
- La lista muestra **todo el equipo** de todos los módulos y de las dos empresas.
- Se quitaron de los Ajustes de cada módulo.
- **"🔒 puede entrar" o "⏳ falta crear su clave"** se consulta en la nube, así que ya no se equivoca.
- Botones por persona:
  - **"📧 Enviar acceso"** para quien no tiene clave, con la invitación por correo;
  - **"📧 Cambio de clave"** para quien ya la tiene.

### Correos y entrada al sistema
- **Causa:** Supabase pedía confirmar el correo y ese correo no llegaba.
- El Dr. **apagó "Confirm email"** en Supabase y se comprobó que quedó apagado. Los empleados nuevos crean su clave y entran de una vez.
- Los correos de activación y de cambio de clave salen desde **gerencia@drleofernandez.com**. Se mandó un correo de prueba al Dr. y llegó.

### Directrices, observaciones y tareas
- **Solo las envían** el CEO, el gerente general y el Dr. Leo. Los demás las ven y responden "en proceso" o "cumplida".
- Se pueden enviar a **un módulo completo** (por ejemplo, "🏢 Facturación") o a una persona. El área se pone sola.
- El **cuadro con temporizador** va al final de la página en estos módulos:
  - Facturación, Gestión Humana, Marketing, Contabilidad, Laboratorio y Clínica (en Metas);
  - Aseo y servicios generales;
  - Aseo de unidades y cubículos.
- Las reglas de la nube se corrieron en Supabase y se verificaron (archivo `supabase/directrices-solo-direccion.sql`).

### Mi perfil y clave
- Cada usuario sube su **foto** y **cambia su clave**. Si la olvidó, la recupera por correo.
- La ventana también tiene **apariencia** (claro u oscuro, tamaño de letra) y **sonidos** (sistema y teclas).
- Está como **renglón del menú lateral** ("👤 Mi perfil y clave").
- Se quitaron del pie del menú los botones "Apariencia", "Sonidos" y el botón redondo ⌨️ del teclado.

### Menús
- **Aseo y servicios generales** y **Aseo de unidades** no aparecen en Marketing, Facturación ni Contabilidad.
- **Las páginas de aseo tienen su propio menú lateral**, y cada aseo va aparte con su propio menú:
  - Menú principal, Permisos e incapacidades, Mis directrices, Reglamento interno y Mi perfil;
  - en la clínica, también Estándares de la clínica.
- **"← Volver"** regresa al módulo desde donde se abrió la página, no al Menú principal. Aplica en Permisos, Directrices, Reglamento, Estándares y Profesionales.
- **Reglamento interno:**
  - lo ve todo el equipo, incluidas las higienistas;
  - cada empresa ve solo el suyo, sin pestañas.
- **Aseo de unidades y cubículos** queda **solo en la Clínica**. Se intentó en el Laboratorio y el Dr. decidió quitarlo.
- **Arreglo:** la página de unidades dejó de cargar un momento por un error del código. Se corrigió y no se perdieron datos.

---

## 📌 Decisiones del Dr. Leo
- La **Clínica y el Laboratorio van siempre aparte**. Solo los paneles del CEO y del gerente general los resumen juntos.
- Usuarios y directrices los controlan el **CEO y el gerente general**.
- El Dr. prefiere los accesos en el **menú lateral izquierdo**, no como botones sueltos.

## ⏳ Pendientes / para revisar
- Probar con un empleado real:
  - crear su clave;
  - el botón "📧 Enviar acceso";
  - ver sus directrices con temporizador en su módulo.
- Gestión Humana todavía tiene los enlaces de aseo en su menú. Se le preguntó al Dr. si quitarlos; no ha respondido.
- La llave temporal de Supabase "Claude 7 dic" sigue vigente. Sugerir revocarla cuando el Dr. dé por terminada la etapa.

## 🤖 Informes de agentes
Hoy no se usaron agentes. Todo el trabajo se hizo directamente en la sesión.
