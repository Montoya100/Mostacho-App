exports.handler = async (event) => {
  const token = process.env.LOYVERSE_TOKEN;
  if (!token) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Falta LOYVERSE_TOKEN en Netlify" }),
    };
  }

  const createdAtMin = event.queryStringParameters?.created_at_min || "";
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  let receipts = [];
  let cursor = null;

  try {
    do {
      const url = new URL("https://api.loyverse.com/v1.0/receipts");
      url.searchParams.set("limit", "250");
      if (createdAtMin) url.searchParams.set("created_at_min", createdAtMin);
      if (cursor) url.searchParams.set("cursor", cursor);

      const res = await fetch(url.toString(), { headers });
      if (!res.ok) break;
      const data = await res.json();
      receipts = receipts.concat(data.receipts || []);
      cursor = data.cursor || null;
    } while (cursor);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
      body: JSON.stringify({ receipts }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message }),
    };
  }
};
