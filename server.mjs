import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";

const openBrowser = process.platform === "win32" && process.argv.includes("--open");
const voiceId = process.env.ELEVENLABS_VOICE_ID;
const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceEnabled = Boolean(apiKey && /^[A-Za-z0-9_-]+$/.test(voiceId ?? ""));
const host = openBrowser || voiceEnabled ? "127.0.0.1" : "0.0.0.0";
const port = Number(process.env.PORT ?? 8080);

const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/style.css", ["style.css", "text/css; charset=utf-8"]],
  ["/app.mjs", ["app.mjs", "text/javascript; charset=utf-8"]],
  ["/parser.mjs", ["parser.mjs", "text/javascript; charset=utf-8"]],
  ["/tamil-voice.mjs", ["tamil-voice.mjs", "text/javascript; charset=utf-8"]],
]);

createServer(async (request, response) => {
  if (request.url === "/voice" && request.method === "POST") {
    await speak(request, response);
    return;
  }
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const asset = assets.get(request.url.split("?")[0]);
  if (!asset) {
    response.writeHead(404).end("Page not found");
    return;
  }

  const [file, contentType] = asset;
  try {
    const content = await readFile(new URL(`./public/${file}`, import.meta.url));
    response.writeHead(200, { "Content-Type": contentType, "X-Content-Type-Options": "nosniff" });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch {
    response.writeHead(500).end("Unable to load the app");
  }
}).listen(port, host, function () {
  const url = `http://127.0.0.1:${this.address().port}/`;
  console.log(`StockMatch · ${url}`);
  if (openBrowser) {
    execFile("rundll32.exe", ["url.dll,FileProtocolHandler", url], error => {
      if (error) console.log(`Open this address in Chrome: ${url}`);
    });
  }
});

async function speak(request, response) {
  if (!voiceEnabled) return response.writeHead(503).end("StockMatch audio is not configured");
  if (request.headers.origin !== `http://${request.headers.host}` ||
      !/^application\/json(?:;|$)/i.test(request.headers["content-type"] ?? "")) {
    return response.writeHead(403).end();
  }
  let body = "";
  request.setEncoding("utf8");
  try {
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 4000) return response.writeHead(413).end();
    }
    const { text } = JSON.parse(body);
    if (typeof text !== "string" || !text.trim() || text.length > 1200) {
      return response.writeHead(400).end();
    }
    const voiceResponse = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ text, model_id: "eleven_v3" }),
      signal: AbortSignal.timeout(10000),
    });
    if (!voiceResponse.ok) return response.writeHead(502).end("Voice synthesis unavailable");
    response.writeHead(200, { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" });
    response.end(Buffer.from(await voiceResponse.arrayBuffer()));
  } catch {
    if (!response.headersSent) response.writeHead(502);
    response.end();
  }
}
