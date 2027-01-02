# Mis Finanzas uwu 🐷

App web instalable (PWA) para ordenar gastos, presupuesto, deudas y ahorro.
Funciona en el celular y guarda todo en el propio dispositivo.

- App: https://noemifagerstromlinck.github.io/finanzas-uwu/
- Repo: https://github.com/NoemiFagerstromLinck/finanzas-uwu

## Instalar en el celular
1. Abre la app en el celular.
2. **Android/Chrome**: menú ⋮ → *Instalar app*.
   **iPhone/Safari**: Compartir → *Agregar a pantalla de inicio*.
3. Abre la app desde el ícono y activa el recordatorio diario con la 🔔.

## Conectar tu correo (para leer pagos de BancoEstado) ✉️
Hay dos formas. La app las ofrece en **Pagos desde tu correo → Cambiar método de conexión**:

### Opción A — "Conectar con Google" (recomendada, un clic para cada usuario)
Usa **Google Identity Services + Gmail API** (permiso `gmail.readonly`). El token de acceso dura ~1 hora y no se guarda; la app consulta Gmail directo desde el navegador.

Configuración **una sola vez** (dueña del proyecto):
1. Crear un proyecto en https://console.cloud.google.com con una cuenta **personal** (no institucional/Workspace, para que permita usuarios de prueba externos).
2. En https://console.cloud.google.com/auth/overview completar "Comenzar": nombre de app, correo, público **Externo**.
3. En **Acceso a los datos** (https://console.cloud.google.com/auth/scopes) agregar el permiso `https://www.googleapis.com/auth/gmail.readonly`.
4. En **Público** (https://console.cloud.google.com/auth/audience) agregar los correos en **Usuarios de prueba** (hasta 100 mientras la app esté en modo prueba).
5. Habilitar la **Gmail API** en https://console.cloud.google.com/apis/library/gmail.googleapis.com.
6. En **Clientes** (https://console.cloud.google.com/auth/clients) crear un cliente **Aplicación web** con:
   - Origen JavaScript autorizado: `https://noemifagerstromlinck.github.io`
   - URI de redireccionamiento autorizado: `https://noemifagerstromlinck.github.io/finanzas-uwu/`
   Copiar el **ID de cliente** y ponerlo en `GOOGLE_CLIENT_ID` dentro de `index.html`. (El secreto del cliente NO se usa ni debe compartirse.)
7. Publicar la app y listo.

> Nota: para abrirla a cualquier persona sin lista de prueba, Google exige verificación de la app (permiso restringido de Gmail) con auditoría de seguridad. Para familia/amigos, el modo prueba con hasta 100 usuarios es suficiente.

### Opción B — Apps Script (sin Google Cloud, cada usuario pega su script)
Usa un pequeño script que vive en **tu propia cuenta de Google** y lee solo los correos de BancoEstado.

#### Paso a paso (5 minutos)
1. Entra a https://script.google.com con tu cuenta de Gmail y toca **Nuevo proyecto**.
2. Borra todo lo que aparece y pega el contenido de [`correo/Code.gs`](correo/Code.gs).
3. En la primera línea del código cambia `CAMBIA_ESTE_TOKEN` por una clave secreta larga (ej: `uwu-finanzas-2027-abc123`). Anótala.
4. Toca **Implementar** (arriba a la derecha) → **Nueva implementación**.
5. Elige tipo **Aplicación web** y completa:
   - Descripción: `Finanzas uwu`
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
6. Toca **Implementar**, autoriza tu cuenta de Google (si sale "Google no verificó esta aplicación", entra en *Configuración avanzada* → *Ir a proyecto (no seguro)*; es tu propio script).
7. Copia la **URL de la aplicación web** (termina en `/exec`).
8. En la app → **Pagos desde tu correo** → pega la URL y tu token → **Guardar conexión**.

### Cómo se usa
- En la app toca **Pagos desde tu correo**: aparecen los pagos detectados en los últimos 45 días con su **monto exacto**.
- **Automático solo si está claro:** si un pago calza clarito con un gasto fijo o especial de tu plan (mismo nombre en el asunto/comercio y un monto parecido al del plan; ej: Claro, Wom, Luz, Agua, Arriendo, Universidad, Suscripciones, CMR, Steam), la app lo anota con su monto real y deja el ítem **tachado como ✓ Pagado** en la pestaña Plan. Si hay dudas (un pago que puede ser de 2 cosas, un monto muy distinto o que solo se menciona en el cuerpo del correo), **no adivina**: lo deja en **Pagos por clasificar** para que tú elijas o lo dividas (ej: un pago de $139.400 que es agua + luz).
- **Pagos por clasificar:** si un pago no calza con un gasto fijo o especial del plan, la app NO adivina: lo deja en **Pagos por clasificar** (en Resumen y en la lista del correo). Tocas **Clasificar**, eliges el grupo (**Comida extra**, **Delivery y salidas**, **Entretención**, **Transporte extra**, **Salud y farmacia**, **Compras y hogar**, **Transferencias / envíos**, **Hormiguitas / varios**, o un sobre de tu plan) y le pones una **notita**. Al guardar, aparece en **"Del correo sin sobre"** agrupado por el grupo que tú elegiste.
- **Pago combinado (ej: agua + luz):** al clasificar o anotar un pago, activa **Dividir en 2 grupos**. Eliges el grupo 1, el grupo 2 y cuánto va al grupo 2; el resto queda en el grupo 1 (con una vista previa de ambos montos). Se guardan dos gastos con el mismo correo de origen.
- **Montos que se ajustan solos (con cuidado):** cuando un pago del correo calza con un gasto fijo del plan (o lo clasificas en ese grupo), el monto del plan se ajusta al valor real pagado en ese mes y se guarda como nueva referencia para los meses siguientes. Así, si Claro o Wom cambian de un mes a otro, el plan se va actualizando con cada pago (y el mes que ya pagaste conserva su monto real). Si el pago es mucho más alto que la referencia (más de 1,6 veces, como un pago de 2 meses o uno combinado), **no se adivina**: no se cambia el plan y el pago queda para clasificar. Los valores iniciales de Agua ($25.000) y Luz ($114.400 bimestral) ya están actualizados, y el Arriendo queda en $450.000 mensual.
- Toca **Anotar** en cualquier otro pago y se abre el formulario con el monto y la nota ya puestos; eliges el sobre y guardas.
- **Desglosar un grupo:** toca un sobre de **Tus sobres** (o una tarjeta de **Del correo sin sobre**, o un ítem del **Plan**) para ver en qué se fue la plata: lista cada pago con su nota, fecha y monto (ej: los dos pagos de Steam o todo lo de Comida extra), con total del mes y botón para anotar o borrar.
- **Marcar algo como listo:** en **Plan**, los ítems de gasto tienen un circulito **○** a la izquierda del ✎. Tócalo para marcarlo **✓ Listo** (por ejemplo "Juegos Steam" ya comprado). Vuelve a tocarlo para desmarcar.
- **Aviso de pagos nuevos:** en **Recordatorios** (la campana 🔔) puedes activar "Avisarme cuando llegan pagos nuevos". Cuando el correo traiga pagos nuevos, te llega una notificación con lo que se pagó ✓, los que faltan por clasificar 👀 y **cuánto te queda real** este mes.
- Los pagos ya anotados quedan marcados para no duplicarlos.
- **Descartar duplicados:** a veces un mismo pago llega en dos correos (ej: el aviso de BancoEstado y otro de Khipu). En la lista del correo toca **Descartar duplicado** (debajo del botón Anotar/Clasificar), o **Descartar duplicado** en la tarjeta de **Pagos por clasificar** en Resumen. Ese correo se guarda como descartado, no se anota y no vuelve a aparecer en Pendientes; si te equivocaste, en la lista del correo toca **Ver descartados → Restaurar**. Si dos pagos tienen el mismo monto y son de días cercanos, la app te pone *"¿posible duplicado?"* como pista.
- **Revisión sola:** mientras la app está abierta (y al volver a ella), revisa cada ~4 minutos si llegaron correos nuevos de BancoEstado y anota/agrupa lo que corresponda. El token de Google dura ~1 hora; al expirar se reconecta en silencio (sin pedirte cuenta de nuevo, si sigues con la sesión de Google en el navegador).
- El auto-tachado y las agrupaciones se guardan en el celular y no se repiten en cada consulta.

### Gastos fijos que se pagan cada cierto tiempo (ej: luz cada 2 meses)
- En **Plan** toca ✎ en un gasto fijo (por ejemplo **Luz**).
- En **¿Cada cuánto se paga?** elige *Cada 2 meses (uno sí, uno no)*, *Cada 3*, *Cada 4* o *Cada 6*.
- Elige **¿En qué mes te toca pagar?** (ej: Enero 2027) y el monto de la **cuenta completa** cuando toca (ej: $150.000).
- En los meses que sí toca aparece el gasto con la cuenta completa; en los que no toca **no aparece** en el plan ni en los sobres, y en **Plan** queda una sección **"Este mes no se paga"** con el aviso de cuándo te vuelve a tocar. En Resumen sale el aviso *"Este mes no pagas: 💡 Luz (te toca en Mar)"*.
- Por defecto **Luz** viene cada 2 meses desde enero 2027 (enero paga, febrero no, marzo paga…) y **Gas** cada 2 meses desde enero 2027 también (~$30.000 la cuenta; enero sí, febrero no, marzo sí, mayo sí…). El correo del gas se reconoce con Gasco, Metrogas, Abastible, Lipigas, Gasvalpo, etc. Puedes cambiar montos o frecuencia de cualquier fijo cuando quieras.
- Si llega un correo de pago de ese gasto en un mes que "no tocaba", la app igual lo detecta y lo anota (y en Plan aparece ✓ Pagado este mes).

### Ofertas del correo (BancoEstado)
- En **Resumen** hay una tarjeta **Ofertas del correo**. La app busca correos de BancoEstado de los últimos 30 días que hablen de ofertas, descuentos, cashback, promociones, convenios o bencina/combustible (Copec, Shell, etc.), sin confundirlos con avisos de pago/transferencia.
- Muestra cada oferta con su asunto, fecha, un resumen corto y **para qué gasto de tu plan te podría servir** (ej: si es de Copec/bencina te sugiere **Bencina**; también Comida, Pastillas, Gustos, Compras y hogar; si tienes una meta de gym también te la recuerda). Con **Ver correo** la abres directo en Gmail.
- Se actualizan solas cada un par de horas mientras usas la app (y con **Actualizar ofertas ahora**). Se guardan en el dispositivo.

### Metas y pendientes
- Nueva pestaña **🎯 Metas** en la barra de abajo. Sirve para anotar las cosas que quieres hacer o lograr (ej: entrar al gym, cambiar de arriendo, un viaje) con cuánto cuestan, cuánto tienes apartado y para cuándo.
- Vienen dos metas de ejemplo: **Gym para Mille y yo** (~$100.000 al mes) y **Arriendo nuevo (garantía + comisión)** (~$1.125.000 aprox). Puedes editarlas, cambiar montos/fechas o agregar las tuyas.
- Si le pones un mes objetivo, la app calcula cuánto apartar al mes para llegar; puedes ir abonando con **+ Abonar** y marcar **✓ Lograda**.

### Si no detecta bien los montos
- Ejecuta la función `probar` en el editor de Apps Script (arriba, botón **Ejecutar**) y revisa el registro (*Ejecuciones*) para ver qué correos encontró.
- Si tu correo de BancoEstado no viene de `bancoestado.cl` o cambia el formato, se ajusta el buscador/parser en `correo/Code.gs`.
- Cada vez que edites `Code.gs`, debes crear una **nueva implementación** (o *Implementar → Administrar implementaciones → editar → Nueva versión*) y usar la URL nueva si cambió.

### Seguridad
- El script solo lee correos que coincidan con BancoEstado; no envía ni borra nada.
- La URL + token son la "llave": no los compartas. Si se filtran, cambia el `TOKEN` en el script y vuelve a implementar.
- Tus gastos se guardan solo en tu dispositivo (localStorage); no hay servidor que los reciba.

## Desarrollo
Es HTML/CSS/JS puro, sin build:
- `index.html` — toda la app
- `manifest.webmanifest` — instalación como app
- `sw.js` — cache offline
- `correo/Code.gs` — script de Google Apps Script para leer Gmail

Para probar local: `npx serve .` o cualquier servidor estático.
