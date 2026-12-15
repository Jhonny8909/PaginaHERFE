// ============================================================
// HERFE · Cloudflare Worker para enviar pedidos con Resend
// ------------------------------------------------------------
// Modo prueba (sin dominio propio):
//  1) Crea la cuenta de Resend con el correo distribuidora.herfe@gmail.com.
//  2) Instala wrangler:  npm install -g wrangler
//  3) Inicia sesión:     wrangler login
//  4) Desde esta carpeta: wrangler deploy
//  5) Guarda la API key: wrangler secret put RESEND_API_KEY
//  6) Copia la URL que te da wrangler (https://herfe-resend.TU-SUBDOMINIO.workers.dev)
//     y pégala en script.js -> CONFIG_HERFE.resendEndpoint
//  7) Cambia en script.js -> CONFIG_HERFE.proveedorCorreo = "resend"
//
// En modo prueba el remitente es onboarding@resend.dev y Resend solo entrega
// al correo dueño de la cuenta. Al verificar un dominio se puede cambiar
// RESEND_FROM (ej. "HERFE <pedidos@tudominio.com>") y ya envía a cualquiera.
// ============================================================

const ORIGENES_PERMITIDOS = [
  "https://jhonny8909.github.io",
  "http://localhost:8080",
  "http://127.0.0.1:8080"
];

function cors(origin) {
  const permitido = ORIGENES_PERMITIDOS.includes(origin)
    ? origin
    : ORIGENES_PERMITIDOS[0];

  return {
    "Access-Control-Allow-Origin": permitido,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Vary": "Origin"
  };
}

function json(datos, status, headers) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
  });
}

function texto(valor) {
  return String(valor == null ? "" : valor).trim();
}

function escaparHtml(valor) {
  return texto(valor)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return json({ error: "Método no permitido" }, 405, headers);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return json({ error: "Datos del formulario inválidos" }, 400, headers);
    }

    if (texto(form.get("_gotcha"))) {
      return json({ ok: true }, 200, headers);
    }

    const nombre = texto(form.get("nombre"));
    const email = texto(form.get("email"));
    const telefono = texto(form.get("telefono"));
    const cp = texto(form.get("codigo_postal"));
    const direccion = texto(form.get("direccion"));
    const ticket = texto(form.get("ticket"));
    const fecha = texto(form.get("pedido_fecha"));
    const total = texto(form.get("pedido_total"));
    const resumen = texto(form.get("pedido_resumen"));

    if (!nombre || !email || !resumen) {
      return json({ error: "El pedido está incompleto" }, 400, headers);
    }

    if (!env.RESEND_API_KEY) {
      return json({ error: "Falta configurar RESEND_API_KEY en el Worker" }, 500, headers);
    }

    const from = env.RESEND_FROM || "HERFE <onboarding@resend.dev>";
    const to = (env.RESEND_TO || "distribuidora.herfe@gmail.com")
      .split(",")
      .map(destino => destino.trim())
      .filter(Boolean);

    const filas = [
      ["Ticket", ticket],
      ["Fecha", fecha],
      ["Total", total],
      ["Nombre", nombre],
      ["Correo", email],
      ["Teléfono", telefono],
      ["Código postal", cp],
      ["Dirección", direccion]
    ].filter(([, valor]) => valor);

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#141413">
        <h2 style="margin:0 0 4px">Nuevo pedido HERFE</h2>
        <p style="margin:0 0 20px;color:#666">${escaparHtml(ticket)} · ${escaparHtml(fecha)}</p>
        <table style="border-collapse:collapse;width:100%;margin-bottom:20px">
          ${filas.map(([etiqueta, valor]) => `
            <tr>
              <td style="padding:6px 12px;background:#f5f3ee;border:1px solid #e7e0d3;font-weight:600;width:150px">${escaparHtml(etiqueta)}</td>
              <td style="padding:6px 12px;border:1px solid #e7e0d3">${escaparHtml(valor)}</td>
            </tr>`).join("")}
        </table>
        <h3 style="margin:0 0 8px">Resumen del pedido</h3>
        <pre style="white-space:pre-wrap;background:#f5f3ee;border:1px solid #e7e0d3;border-radius:8px;padding:12px;font-family:inherit">${escaparHtml(resumen)}</pre>
        <p style="margin-top:20px;font-weight:600">Total: ${escaparHtml(total)}</p>
      </div>`;

    const textoPlano = [
      `Nuevo pedido HERFE ${ticket} (${fecha})`,
      "",
      ...filas.slice(3).map(([etiqueta, valor]) => `${etiqueta}: ${valor}`),
      "",
      "Resumen:",
      resumen,
      "",
      `Total: ${total}`
    ].join("\n");

    const respuesta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: email,
        subject: `Nuevo pedido ${ticket}`.trim(),
        html,
        text: textoPlano
      })
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
      return json(
        { error: datos.message || "Resend rechazó el envío", detalle: datos },
        502,
        headers
      );
    }

    return json({ ok: true, id: datos.id }, 200, headers);
  }
};
