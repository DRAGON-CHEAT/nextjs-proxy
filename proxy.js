export default async function handler(req, res) {
  try {
    const target = req.query.url;
    if (!target) return res.status(400).send("Missing url");

    let headers = {
      "User-Agent": req.headers["user-agent"] || "Mozilla/5.0",
      "Referer": "https://cast-x.site/",
      "Origin": "https://cast-x.site/",
      "Connection": "Keep-Alive",
      "Accept-Encoding": "identity"
    };

    const response = await fetch(target, { method: "GET", headers });
    let contentType = response.headers.get("content-type") || "";
    let buffer = await response.arrayBuffer();

    if (contentType.includes("application/vnd.apple.mpegurl")) {
      let text = Buffer.from(buffer).toString("utf-8");
      text = text.replace(
        /(http[s]?:\/\/[^\s,]+)/g,
        (match) =>
          `/api/proxy?url=${encodeURIComponent(match)}`
      );
      res.setHeader("content-type", contentType);
      return res.status(200).send(text);
    }

    res.setHeader("content-type", contentType);
    res.status(response.status).send(Buffer.from(buffer));
  } catch (err) {
    res.status(500).send("Proxy error: " + err);
  }
}
