const ORIGENES_PREDETERMINADOS = [
  "https://distribuidoraherfe.com.mx",
  "https://www.distribuidoraherfe.com.mx",
  "https://jhonny8909.github.io",
  "http://localhost:8080",
  "http://127.0.0.1:8080"
];

function origenesPermitidos(env) {
  const configurados = (env.ALLOWED_ORIGINS || ORIGENES_PREDETERMINADOS.join(","))
    .split(",")
    .map(origen => origen.trim())
    .filter(Boolean);
  return new Set(configurados);
}

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Vary": "Origin"
  };
}

function json(datos, status, headers = {}) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
  });
}

function texto(valor, maxLength = 2000) {
  return String(valor == null ? "" : valor).trim().slice(0, maxLength);
}

function escaparHtml(valor) {
  return texto(valor)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function esCorreoValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const permitidos = origenesPermitidos(env);

    if (!origin || !permitidos.has(origin)) {
      return json({ error: "Origen no permitido" }, 403);
    }

    const headers = cors(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return json({ error: "Método no permitido" }, 405, headers);
    }

    if (!request.headers.get("Content-Type")?.toLowerCase().includes("multipart/form-data")) {
      return json({ error: "Formato del formulario no válido" }, 415, headers);
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > 25600) {
      return json({ error: "El formulario excede el tamaño permitido" }, 413, headers);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return json({ error: "No se pudieron leer los datos del formulario" }, 400, headers);
    }

    if (texto(form.get("_gotcha"))) {
      return json({ error: "Formulario rechazado" }, 400, headers);
    }

    const nombre = texto(form.get("nombre"), 120);
    const email = texto(form.get("email"), 254);
    const telefono = texto(form.get("telefono"), 40);
    const codigoPostal = texto(form.get("codigo_postal"), 20);
    const direccion = texto(form.get("direccion"), 1000);
    const ticket = texto(form.get("ticket"), 40).replace(/[^\w#-]/g, "");
    const fecha = texto(form.get("pedido_fecha"), 80);
    const total = texto(form.get("pedido_total"), 60);
    const resumen = texto(form.get("pedido_resumen"), 12000);

    if (!nombre || !email || !esCorreoValido(email) || !ticket || !resumen) {
      return json({ error: "El pedido está incompleto o contiene un correo no válido" }, 400, headers);
    }

    if (!env.RESEND_API_KEY) {
      return json({ error: "Falta configurar la API key de Resend en el Worker" }, 500, headers);
    }

    const from = env.RESEND_FROM || "HERFE <onboarding@resend.dev>";
    const destinatarios = (env.RESEND_TO || "distribuidora.herfe@gmail.com")
      .split(",")
      .map(destino => destino.trim())
      .filter(Boolean);

    if (destinatarios.length === 0) {
      return json({ error: "No hay un correo destinatario configurado" }, 500, headers);
    }

    const filas = [
      ["Ticket", ticket],
      ["Fecha", fecha],
      ["Total", total],
      ["Nombre", nombre],
      ["Correo", email],
      ["Teléfono", telefono],
      ["Código postal", codigoPostal],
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

    let respuesta;
    try {
      respuesta = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from,
          to: destinatarios,
          reply_to: email,
          subject: `Nuevo pedido HERFE ${ticket}`,
          html,
          text: textoPlano
        })
      });
    } catch (error) {
      console.error("No se pudo conectar con Resend:", error);
      return json({ error: "No se pudo conectar con el servicio de correo" }, 502, headers);
    }

    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      console.error("Resend rechazó el correo:", respuesta.status, datos.message || "Error sin detalle");
      return json({ error: "Resend rechazó el envío. Revisa la configuración del Worker y de Resend." }, 502, headers);
    }

    return json({ ok: true, id: datos.id }, 200, headers);
  }
};
