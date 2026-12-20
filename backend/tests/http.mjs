import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
// Exercise Express and body parsers without opening a network connection.
export function dispatch(app, url, body, method = "GET", headers = {}) {
  return new Promise((resolve, reject) => {
    const socket = new Socket();
    Object.defineProperties(socket, {
      localPort: { value: 3001 },
      remoteAddress: { value: "127.0.0.1" },
    });
    const req = new IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = { host: "127.0.0.1:3001", ...headers };
    if (body != null) {
      req.headers["content-length"] = String(Buffer.byteLength(body));
      req.push(Buffer.from(body));
    }
    req.push(null);
    const res = new ServerResponse(req),
      chunks = [];
    res.write = (chunk) => {
      chunks.push(Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.from(chunk));
      resolve(
        new Response(res.statusCode === 204 ? null : Buffer.concat(chunks), {
          status: res.statusCode,
          headers: res.getHeaders(),
        }),
      );
      res.emit("finish");
      socket.destroy();
      return res;
    };
    res.on("error", reject);
    app(req, res);
  });
}
