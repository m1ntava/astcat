import http from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname } from "node:path";
const types = {
  html: "text/html",
  css: "text/css",
  js: "application/javascript",
  xml: "application/xml",
  txt: "text/plain",
  woff2: "font/woff2",
  svg: "image/svg+xml",
  avif: "image/avif",
  webp: "image/webp",
  jpg: "image/jpeg",
  mp4: "video/mp4",
};
const port = Number(process.argv[2] || 4173);
http
  .createServer((request, response) => {
    const path = new URL(request.url, "http://localhost").pathname;
    const file = path === "/" ? "index.html" : path.slice(1);
    const type = types[extname(file).slice(1)];
    const reject = () => response.writeHead(404).end();
    if (!type || !/^(media\/)?[\w.-]+$/.test(file)) return reject();
    const url = new URL("../" + file, import.meta.url);
    const stats = statSync(url, { throwIfNoEntry: false });
    if (!stats?.isFile()) return reject();
    const { size } = stats;
    const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const start = Number(range?.[1] || 0),
      end = Math.min(Number(range?.[2] || size - 1), size - 1);
    if (start > end)
      return response
        .writeHead(416, { "Content-Range": "bytes */" + size })
        .end();
    const headers = {
      "Content-Type": type,
      "Content-Length": end - start + 1,
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-cache",
    };
    if (range)
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === "HEAD") return response.end();
    createReadStream(url, { start, end }).pipe(response);
  })
  .listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
