const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Serve your GeoDash Pro game from the "public" folder
app.use(express.static(path.join(__dirname, "public")));

// Built-in browser proxy: /proxy?url=https://example.com
app.get("/proxy", async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return res.status(400).send("Please enter a valid http:// or https:// URL.");
  }

  try {
    const parsed = new URL(targetUrl);
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9"
      },
      redirect: "follow"
    });

    const contentType = response.headers.get("content-type") || "text/html";
    res.setHeader("Content-Type", contentType);

    if (contentType.includes("text/html")) {
      let html = await response.text();
      const baseTag = `<base href="${parsed.origin}${parsed.pathname}">`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${baseTag}`);
      } else {
        html = `${baseTag}\n${html}`;
      }
      return res.send(html);
    }

    const arrayBuffer = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    res
      .status(502)
      .send(`<body style="background:#090910;color:#fff;font-family:sans-serif;padding:24px;">
        <h3>Could not load site</h3>
        <p>${err.message}</p>
      </body>`);
  }
});

app.listen(PORT, () => {
  console.log(`GeoDash Pro Web running on port ${PORT}`);
});
