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
La app no se conecta sola a Gmail: usa un pequeño script que vive en **tu propia cuenta de Google** y lee solo los correos de BancoEstado. A ti te pide permiso una vez y listo.

### Paso a paso (5 minutos)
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
- Toca **Anotar** en el pago que corresponda y se abre el formulario con el monto y la nota ya puestos; eliges el sobre y guardas.
- Los pagos ya anotados quedan marcados para no duplicarlos.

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
