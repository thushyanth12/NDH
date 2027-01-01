import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? ".");
const port = Number(process.argv[3] ?? 4173);
const origin = `http://127.0.0.1:${port}`;
// Exercise the deployed script policy during local previews and browser tests.
const netlify = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8');
const policy = netlify.match(/^\s*Content-Security-Policy\s*=\s*"([^"]+)"/m)?.[1];
if (!policy) throw new Error('Missing Content-Security-Policy in netlify.toml');
// Opt in only for the local integration preview. Playwright's static server stays offline.
const contact = process.argv.includes("--contact")
  ? (await import("../netlify/functions/contact.mjs")).default
  : null;
if (contact && !process.env.NDH_CONTACT_SECRET && process.env.LOCALAPPDATA) {
  const config = path.join(process.env.LOCALAPPDATA, "NDH", "contact.env");
  try {
    process.loadEnvFile(config);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
]);

createServer(async (request, response) => {
  if (contact && request.url === "/.netlify/functions/contact") {
    if (request.headers.host !== new URL(origin).host || request.headers.origin !== origin) {
      response.writeHead(403).end();
      return;
    }
    if (request.method !== "POST") {
      response.writeHead(405).end();
      return;
    }
    try {
      const result = await contact(new Request(origin + request.url, {
        method: "POST", body: request, duplex: "half", headers: request.headers
      }));
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(await result.text());
    } catch {
      response.writeHead(500).end();
    }
    return;
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
    const pathname = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    const filePath = path.resolve(root, `.${pathname}`);

    if (!filePath.startsWith(root + path.sep) || pathname.split(/[\\/]/).some(part => part.startsWith("."))) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    const data = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": types.get(path.extname(filePath)) ?? "application/octet-stream",
      "Content-Security-Policy": policy
    });
    response.end(data);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}).listen(port, "127.0.0.1");
