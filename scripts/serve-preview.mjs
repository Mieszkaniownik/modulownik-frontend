import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer, request as httpRequest } from "node:http";
import path from "node:path";

const PORT = Number(process.env.PORT ?? 5173);
const RAW_BASE = process.env.FRONTEND_BASE ?? "/";
const BASE = RAW_BASE === "/" ? "" : RAW_BASE.replace(/\/+$/, "/");
const BACKEND = new URL(
  process.env.BACKEND_INTERNAL ?? "http://localhost:3000",
);
const DIST = path.join(process.cwd(), "dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".map": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function stripPrefix(url) {
  if (BASE && url.startsWith(BASE)) {
    return `/${url.slice(BASE.length).replace(/^\/+/, "")}`;
  }
  return url;
}

function serveFile(res, filePath) {
  res.writeHead(200, {
    "Content-Type": MIME[path.extname(filePath)] ?? "application/octet-stream",
  });
  createReadStream(filePath).pipe(res);
}

const server = createServer((req, res) => {
  const url = stripPrefix(req.url ?? "/");

  if (url.startsWith("/api")) {
    const proxyReq = httpRequest(
      {
        host: BACKEND.hostname,
        port: BACKEND.port || 80,
        path: url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );
    proxyReq.on("error", () => {
      res.writeHead(502);
      res.end("Bad gateway");
    });
    req.pipe(proxyReq);
    return;
  }

  const pathname = decodeURIComponent(url.split("?")[0]);
  const filePath = path.normalize(path.join(DIST, pathname));

  if (!filePath.startsWith(DIST)) {
    res.writeHead(403);
    res.end();
    return;
  }

  if (existsSync(filePath) && statSync(filePath).isFile()) {
    serveFile(res, filePath);
    return;
  }

  serveFile(res, path.join(DIST, "index.html"));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Modułownik preview on :${String(PORT)} (base=${BASE || "/"}, backend=${BACKEND.origin})`,
  );
});
