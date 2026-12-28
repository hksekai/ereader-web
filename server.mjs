import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const root = process.cwd();
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const normalizedPath = pathname === "/ereader" ? "/ereader/" : pathname;
  const relativePath = normalizedPath === "/"
    ? "/index.html"
    : normalizedPath.startsWith("/ereader/")
      ? decodeURIComponent(normalizedPath.slice("/ereader".length) || "/")
      : decodeURIComponent(normalizedPath);
  const requestedPath = relativePath === "/" ? "/index.html" : relativePath;
  const filePath = resolve(root, `.${requestedPath}`);

  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": types[extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(content);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
  }
}).listen(process.env.PORT || 4173, "0.0.0.0", () => {
  console.log(`Paper concept ready at http://localhost:${process.env.PORT || 4173}`);
});
