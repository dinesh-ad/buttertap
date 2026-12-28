// Serves a folder of plain files on localhost, as a static host does: / is index.html, and a missing file is a 404.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

/** Start serving the folder; resolves to { server, origin }. Port 0 takes a free one. */
export async function serve(folder, { port = 0, headers = {} } = {}) {
  const root = resolve(folder);
  const server = createServer((request, response) => {
    try {
      const { pathname } = new URL(request.url, "http://localhost");
      const path = join(root, decodeURIComponent(pathname.replace(/\/$/, "/index.html")));
      if (!path.startsWith(root + sep)) throw new Error("outside the folder");
      const body = readFileSync(path);
      const type = TYPES[extname(path)] ?? "application/octet-stream";
      response.writeHead(200, { ...headers, "content-type": type }).end(body);
    } catch {
      response.writeHead(404, headers).end();
    }
  });
  await new Promise((started, failed) => {
    server.once("error", failed);
    server.listen(port, "localhost", started);
  });
  return { server, origin: `http://localhost:${server.address().port}` };
}

if (import.meta.main) {
  const { origin } = await serve(process.argv[2], { port: 4173 });
  process.stdout.write(`The gallery is at ${origin}\n`);
}
