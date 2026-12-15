# HERFE

Tienda en línea estática de ropa y sandalias, desarrollada con HTML, CSS y JavaScript. Incluye catálogo, fichas de producto, carrito y envío de pedidos por correo.

El proyecto fue creado para **DISTRIBUIDORA HERFE SA DE CV** (marca comercial **HERFE**).

## Envío de pedidos con Resend y Cloudflare Workers

El navegador envía los datos del ticket al Worker en `workers/resend/worker.js`. El Worker llama a Resend con una API key almacenada como secreto en Cloudflare; la clave nunca se incluye en `script.js`.

### Configuración

1. Crea una cuenta en Resend. Para usar un dominio propio como remitente, agrega y verifica ese dominio en Resend.
2. Desde `workers/resend`, inicia sesión en Cloudflare y despliega:

   ```powershell
   npx wrangler login
   npx wrangler deploy
   ```

3. Configura la API key como secreto (no la pegues en archivos del sitio):

   ```powershell
   npx wrangler secret put RESEND_API_KEY
   ```

4. Copia la URL `workers.dev` que mostró el despliegue y pégala en `CONFIG_HERFE.resendEndpoint` en `script.js`.
5. Si la tienda se publica en otro dominio, agrega su origen exacto a `ALLOWED_ORIGINS` en `workers/resend/wrangler.toml` y vuelve a desplegar.
6. Para usar un remitente de dominio propio, cambia `RESEND_FROM` en `workers/resend/wrangler.toml` por una dirección de ese dominio verificado y vuelve a desplegar.

El remitente de prueba `onboarding@resend.dev` está sujeto a las restricciones de prueba de Resend y solo puede entregar al correo dueño de la cuenta. Para enviar pedidos a otros destinatarios, configura un dominio verificado. El destino predeterminado es `distribuidora.herfe@gmail.com`.

### Pruebas locales

```powershell
Copy-Item .dev.vars.example .dev.vars
npx wrangler dev
```

`.dev.vars` está excluido de Git. No compartas ni subas ese archivo ni la API key. El Worker permite por defecto el sitio de GitHub Pages del proyecto y `localhost:8080`; ajusta `ALLOWED_ORIGINS` si usas otro dominio o puerto.
