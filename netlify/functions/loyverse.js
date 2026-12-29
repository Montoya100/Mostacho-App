exports.handler = async function (event) {
  const token = "13d9288fbc264fb88a8112094407486a";
  const minStr = event.queryStringParameters?.created_at_min || new Date(Date.now() - 86400000).toISOString().split(".")[0] + "Z";
  const url = `https://api.loyverse.com/v1.0/receipts?created_at_min=${encodeURIComponent(minStr)}&limit=250`;

  try {
    const resp = await fetch(url, {
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      }
    });
    const text = await resp.text();
    return {
      statusCode: resp.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: text
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: err.message })
    };
  }
};

