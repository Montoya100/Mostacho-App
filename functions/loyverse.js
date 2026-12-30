export async function onRequest(context) {
  const { request, env } = context;

  // Cabeceras CORS para que el navegador no bloquee la respuesta
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Content-Type": "application/json"
  };

  // Responder rápido a preflight CORS
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const url = new URL(request.url);
    // Ejemplo: si llamas a /loyverse?endpoint=receipts
    const endpoint = url.searchParams.get("endpoint") || "receipts";

    // Reenviar los demás parámetros de búsqueda
    url.searchParams.delete("endpoint");
    const targetUrl = `https://api.loyverse.com/v1.0/${endpoint}?${url.searchParams.toString()}`;

    const response = await fetch(targetUrl, {
      method: request.method,
      headers: {
        "Authorization": `Bearer ${env.LOYVERSE_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: request.method === "POST" ? await request.text() : undefined
    });

    const data = await response.text();
    return new Response(data, { status: response.status, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: corsHeaders
    });
  }
}
