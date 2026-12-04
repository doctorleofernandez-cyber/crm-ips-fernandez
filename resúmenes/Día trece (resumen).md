# Día trece — 3 de diciembre de 2026

## 🗂️ Resumen rápido

Día muy largo y productivo: **38 cambios** subidos y publicados.

Lo más importante:
1. El sistema ahora se llama **"Sistema de Gestión Empresas Fernández"**. El menú principal tiene **dos filas, Clínica y Laboratorio**, y cada tarjeta abre su empresa sin mezclar.
2. **Supabase:** los datos quedan separados por módulo y los archivos se guardan en la nube. El código de las reglas se corrió con éxito ✅.
3. **Contabilidad:**
   - Calendario tributario con alarmas.
   - Estados financieros trimestrales que sube el contador.
4. **Facturación:**
   - Es **una sola pantalla igual para la clínica y el laboratorio**: proveedores, ventas, caja menor y reportes.
   - La caja menor registra las **entregas de dinero** del gerente o administrador.
5. **Seguridad:**
   - Botón "Empezar en blanco".
   - La sección de copias queda solo para el administrador principal, con clave.
   - Cada usuario escoge su propia clave.
6. **Fondo del menú principal** con fotos en dorado, para escoger.

---

## ✅ Lo que se hizo

### 1. Mañana: Facturación y Marketing
- Nuevo rol **"Asistente administrativa y de facturación"** en Ajustes → Usuarios. Registra facturas y pagos.
- Marketing:
  - **"Ver publicación"**: se pega el enlace de la publicación para comprobar que sí se publicó. Si falta, avisa, y el enlace sale en el Excel.
  - El laboratorio ya no tiene LinkedIn.
  - Las metas por canal y las metas comerciales del laboratorio **solo las cambia el administrador principal**.
  - **Congresos y cursos** con asistentes y diplomas, enlazados con Gestión Humana: el diploma queda en la carpeta del empleado.
  - La clínica tiene **Instagram principal e Instagram de respaldo**.
  - Logos reales de Instagram, YouTube, TikTok, Google Ads y WhatsApp Business en las tarjetas de canal. El administrador puede editar el nombre de cada canal.
- En el menú, **"Recopilación de datos para metas"** quedó antes que Metas.

### 2. Taller de Metas y sonido
- El **Taller de Metas 2027** quedó alineado con la plantilla de OdontoAsesores del 3 de diciembre. Se unió al sistema principal.
- La apariencia y el sonido pasaron a **Ajustes → Apariencia y sonido**. Quien no entra a Ajustes los sigue teniendo al pie del menú.
- Se arregló un error: **la nube ya no apaga el sonido** de cada aparato después de activarlo.

### 3. Supabase: datos separados y archivos en la nube
- Cada persona **solo ve y guarda los datos de los módulos que le asignó** el Dr. Leo, en las columnas "Ver" y "Editar" de Ajustes → Usuarios.
- **Archivos en la nube** en una carpeta privada:
  - documentos de Gestión Humana;
  - diplomas de Marketing;
  - archivos de Contabilidad;
  - soportes de la caja menor.
- El Dr. Leo corrió el código `supabase/archivos-contabilidad.sql` en Supabase: **"Success"** ✅.

### 4. Ajustes: seguridad y usuarios
- **"Empezar en blanco"**, solo para el dueño:
  - Vacía todo **menos Metas y Recopilación**.
  - Antes descarga una copia de seguridad automática.
  - Pide la clave de entrada y escribir BORRAR.
- **"Copia y datos de prueba"** solo la ve el **administrador principal de todo el sistema** y pide su clave para entrar.
- **Cada persona escoge su propia clave**:
  - Al crear el usuario se recomienda dejar la clave en blanco.
  - El botón **📋 Invitación** copia las instrucciones para enviárselas.
- Botón **📧 Cambio de clave**, y **Seguridad → Cambiar contraseña** ya funciona.
- ⚠️ **Los correos todavía no llegan a los empleados:** falta configurar el correo del sistema (SMTP). Quedó para mañana.

### 5. Menú principal por empresa
- **Dos filas:**
  - 🏥 **Clínica Fernández:** Clínica (antes "Metas"), Facturación, Contabilidad, Marketing y Gestión Humana.
  - 🦷 **Laboratorio Fernández:** Laboratorio, Facturación, Contabilidad, Marketing y Gestión Humana.
- Cada tarjeta abre **fija en su empresa**. Donde es de la clínica dice clínica, y donde es del laboratorio dice laboratorio.
- Nombre nuevo: **"Sistema de Gestión Empresas Fernández"**.
- La tarjeta **"Metas" ahora se llama "Clínica"**.

### 6. Contabilidad
- **Calendario tributario** mensual por empresa, con chips de colores por fecha.
- **Alarmas**:
  - Los días de aviso se pueden escoger (15, 7, 3, 1 y el mismo día).
  - El aviso sale en cualquier módulo y como notificación del aparato.
- **Estados financieros trimestrales**:
  - El contador sube resultados y balance general por empresa y trimestre, con las cifras principales.
  - El Dr. Leo los marca como revisados.
  - Hay alarma si el contador no los ha entregado. Fechas límite: 30 de abril, 31 de julio, 31 de octubre y 31 de marzo.

### 7. Años: mínimo 15 años
- Todos los selectores de año ofrecen **al menos 15 años hacia adelante**: Contabilidad, Facturación, Metas y Recopilación.

### 8. Fondo del menú principal
- Primero se puso un fondo animado de seda. **No le gustó.**
- Después se hicieron tres propuestas dibujadas (Mármol, Aurora y Art déco). **Tampoco le convencieron.**
- Ahora hay **tres fotos profesionales en dorado**, con un velo para leer bien. Se escogen con el botón **🎨 Fondo**:
  - **Seda champán** (la que aparece primero).
  - **Oro líquido.**
  - **Mármol crema y oro.**
- ⏳ **Falta que el Dr. Leo escoja una** para dejarla fija.

### 9. Facturación: una sola pantalla para las dos empresas
El Dr. Leo pidió que las dos facturaciones fueran **iguales**, para que el empleado no se confunda. Ahora es **una sola pantalla** y cada empresa guarda sus propios datos:
- **Arriba:**
  - Mensual o Anual, Año, Mes.
  - ↓ Descargar.
  - **+ Nueva Factura**, del tamaño de la de la clínica, que fue la que le gustó.
- **Nueva Factura** pregunta: **🏦 Caja mayor**, **💵 Caja menor** o **💰 Venta**.
- **Pestañas iguales:**
  1. **🧾 Facturas de proveedores.**
  2. **💰 Facturas de venta**, con 🏢 Empresa en las dos y 💲 Tarifas solo en el laboratorio:
     - líneas, descuento, IVA, pagos y abonos, saldo, impresión y correo;
     - en el laboratorio, además, "Trabajos terminados sin facturar".
  3. **💵 Caja menor.**
  4. **📊 Reportes.**
- La dirección vieja de Facturación del laboratorio lleva sola a la pantalla nueva.

### 10. Caja menor con entregas de dinero
Funciona como en la vida real:
1. El gerente o administrador **entrega dinero** con **＋ Entregar dinero**. Puede ser cada semana, cada mes o cuando se acaba, y anota cuánto, a quién y una nota.
2. El empleado **registra cada gasto** con su recibo.
3. El sistema muestra **lo entregado, lo gastado y lo disponible**.
4. El sistema **avisa** cuando:
   - queda poco dinero;
   - se acabó;
   - ya pasó la semana o el mes desde la última entrega.
5. **🔒 Cerrar período (cuadre):** descarga un Excel con entregas y gastos. **Lo que sobró pasa al período siguiente.**

**Quién puede entregar dinero**, configurar y cerrar períodos:
- El **Dr. Leo**.
- El **Administrador / gerente de la clínica** (en la caja de la clínica).
- El **Administrador / gerente del laboratorio** (en la caja del laboratorio).
- Quien tenga marcada la casilla **"💵 Caja menor — puede entregar dinero"** en Ajustes → Usuarios. Esa casilla **solo la cambia el Dr. Leo**.

**Los empleados solo registran gastos.**

---

## ⏳ Pendientes
1. **Mañana, 4 de diciembre: correo del sistema.**
   - Escoger el correo.
   - Crear la contraseña de aplicación.
   - Configurar SMTP en Supabase, con su dirección de inicio (Site URL) y las direcciones a las que puede volver el correo (Redirect URLs).
   - Así les llegan a los empleados los correos de "¿Olvidó su clave?" y "Cambio de clave".
2. **Escoger el fondo** del menú principal (Seda champán, Oro líquido o Mármol) y dejarlo fijo.
3. **Contabilidad:** agregar las facturas de proveedores del laboratorio y las facturas de venta de la clínica para que el contador las revise. Pregunta abierta al Dr. Leo.
4. Pendientes anteriores:
   - Asistente de IA con avatar en cada módulo.
   - Activar la clave de Gestión Humana.
   - Google Drive.
   - Dominio propio.
   - Revisión general con los agentes.
5. Ofrecido y no pedido todavía: llenar solas las fechas de la DIAN 2027 según el NIT.

## 💡 Recordatorios para el Dr. Leo
- Si no ve un cambio, presione **Cmd + Shift + R** en el computador o recargue en el iPhone, porque el navegador guarda copias viejas.
- Para pegar código en Supabase, **no lo copie de los mensajes**: use lo que queda copiado o el archivo abierto en TextEdit.
- Para que un gerente use la caja menor, además de su rol o la casilla 💵, debe tener **permiso de Facturación**.

---

## 🤖 Informes de agentes

### Agente web-fetch — Buscar fotos doradas de uso libre en Unsplash (3 dic, noche)
Se usó para encontrar las fotos del fondo del menú principal. Informe completo:

> I fetched all three Unsplash search pages (HTTP 200). Photos with the "For Unsplash+" badge or plus.unsplash.com URLs were excluded, along with the Getty/iStock items.
>
> Free-license picks (up to 10, preferring liquid and abstract gold):
>
> 1. https://unsplash.com/photos/abstract-wavy-pattern-in-gold-and-white-ym390qLewaI — Abstract wavy pattern in gold and white. Cream-and-gold. Photographer: Logan Voss. Base URL: https://images.unsplash.com/photo-1759178459554-c27da3a5ecc6
> 2. https://unsplash.com/photos/abstract-swirling-golden-liquid-texture-jaE2aADjLr4 — Swirling golden liquid texture. Photographer: Logan Voss. Base URL: https://images.unsplash.com/photo-1779232438803-d1cfb686efe0
> 3. https://unsplash.com/photos/abstract-golden-liquid-texture-with-swirling-patterns-I08mUy3zhqc — Golden liquid texture with swirling patterns. Photographer: Logan Voss. Base URL: https://images.unsplash.com/photo-1779259600941-b8724e087332
> 4. https://unsplash.com/photos/molten-gold-textured-surface-Ax6ggq8cSxw — Textured surface of molten gold with ripples and highlights. Photographer: Peter Olexa. Base URL: https://images.unsplash.com/photo-1594896733292-9a77b5809c63
> 5. https://unsplash.com/photos/abstract-swirling-golden-liquid-with-dark-accents-dkatLzW-B1E — Swirling golden liquid with dark accents. Photographer: Logan Voss. Base URL: https://images.unsplash.com/photo-1764438042238-3b2eec6aaee7
> 6. https://unsplash.com/photos/abstract-flowing-gold-ribbons-with-reflections-7jNsPNhb8cA — 3D render of flowing gold ribbons with reflective surfaces. Photographer: Robert Grant. Base URL: https://images.unsplash.com/photo-1795799663968-7d3bb1bed3c9
> 7. https://unsplash.com/photos/a-close-up-of-a-shiny-gold-cloth-gf8J35yRBe8 — Close-up of shiny gold cloth. Photographer: Tadej Blažič. Base URL: https://images.unsplash.com/photo-1707569590646-2a51751bb9ef
> 8. https://unsplash.com/photos/close-up-of-a-textured-golden-fabric-with-soft-folds-_BkDSrjoRZs — Textured golden fabric with soft folds. This is the closest to gold silk or satin. Photographer: Nataliya Melnychuk. Base URL: https://images.unsplash.com/photo-1777566131421-a2c0a4806fcf
> 9. https://unsplash.com/photos/a-textured-golden-fabric-with-a-floral-pattern-hMlZZBITc20 — Textured golden fabric with a floral pattern. Photographer: Bernd Dittrich. Base URL: https://images.unsplash.com/photo-1771074153149-6b32d0b420bc
> 10. https://unsplash.com/photos/a-soft-textured-background-with-a-warm-golden-hue-qL-u6QFvmjU — Soft textured background with a warm golden hue. Photographer: Logan Voss. Base URL: https://images.unsplash.com/photo-1771793334919-b652c3ab9a9e
>
> Other free candidates, not in the top 10: satin fabric by Susan Wilkinson (base https://images.unsplash.com/photo-1631663027473-3671aa7c4503; the description does not state the color); gold floral pattern on dark brown fabric by Smithsonian; gold ornate relief by Ivona Rož; white textile by FlyD.
>
> Caveats: orientation is not shown in the page source, so landscape could not be confirmed. Free status is inferred from the absence of the "For Unsplash+" badge and of plus.unsplash.com image URLs; confirm the Unsplash License on each photo page. The search pages only show the first results, so there may be more free matches.

**Qué se usó:** se eligieron tres fotos y se recortaron para pantalla ancha (carpeta `assets/fondos/`):
- Seda champán: satín de Susan Wilkinson.
- Oro líquido: de Logan Voss (n.º 5).
- Mármol crema y oro: de Logan Voss (n.º 1).

No se pudo abrir la página de licencia de cada foto para confirmarla una por una. Las tres son de la sección gratuita de Unsplash.

> Nota: los agentes que se usaron en la noche del 2 de diciembre (modo oscuro, módulo de Contabilidad, Taller de Metas y botones de Excel) corresponden al día doce.

---

## 📁 Archivos principales modificados hoy
- **Nuevos:**
  - `fac-ventas.js` (facturas de venta de las dos empresas).
  - `caja-menor.js` (caja menor de las dos empresas).
  - `assets/fondos/` (las tres fotos).
- **Cambiados:**
  - `facturacion.html`: ahora sirve para las dos empresas.
  - `facturacion-lab.html`: ahora solo lleva a la pantalla nueva.
  - `inicio.html`, `contabilidad.html`, `ajustes.html`, `sidebar.js`, `nube.js`, `marketing.html`, `gestion-humana.html`, `taller-calculos.js` y sus pruebas.
- **Base de datos:** `supabase/archivos-contabilidad.sql`.
