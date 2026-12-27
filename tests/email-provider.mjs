import { createServer } from "node:http";

let last = null;
createServer(async (request, response) => {
  const reply = (status, value) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(value));
  };
  if (request.method === "GET" && request.url === "/last") return reply(200, last);
  if (request.method !== "POST" || request.url !== "/emails") return reply(404, {});
  let body = "";
  for await (const chunk of request) body += chunk;
  const message = JSON.parse(body);
  if (message.text.includes("Reject this message")) return reply(502, { error: "Simulated provider failure" });
  last = { ...message, hasIdempotencyKey: /^portfolio-[a-f0-9]{64}$/.test(request.headers["idempotency-key"] ?? "") };
  reply(200, { id: "local-provider-fixture" });
}).listen(3211, "127.0.0.1");
