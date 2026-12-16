import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import http from "node:http";
import https from "node:https";
import { checkPublishedFrontend } from "../../scripts/check-published-frontend.mjs";

// Smoke HTTP: o jogo é solo e as antigas rotas de presença foram retiradas.
// Dois modos: produção (padrão; só faz sentido DEPOIS do deploy) e servidor local do PR
//   SMOKE_API=http://127.0.0.1:8787 SMOKE_ORIGIN=http://localhost:5173 SMOKE_SKIP_FRONTEND=1
const origin = process.env.SMOKE_ORIGIN ?? "https://rpg.analysepro.com";
const api = process.env.SMOKE_API ?? "https://api-rpg.analysepro.com";
const skipFrontend = process.env.SMOKE_SKIP_FRONTEND === "1";
const endpoint = "wss://api-rpg.analysepro.com/ws"; // valor publicado em VITE_MULTIPLAYER_URL (nome histórico)
let failures = 0;

async function check(label, fn) {
  try {
    await fn();
    console.log("PASS:", label);
  } catch (error) {
    failures++;
    console.error("FAIL:", label, error instanceof Error ? error.message : error);
  }
}
async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000), cache: "no-store" });
  assert.equal(res.status, 200, url + " returned HTTP " + res.status);
  return await res.text();
}
if (!skipFrontend) await check("frontend Angular publicado em " + origin, async () => {
  const result = await checkPublishedFrontend({ origin, endpoint, get });
  console.log("  homepage:", result.homepage);
  console.log("  jogo:", result.game);
  console.log("  bundles publicados:", result.bundles);
});
await check("health público da VPS", async () => {
  const health = JSON.parse(await get(api + "/health"));
  assert.equal(health.status, "ok");
  if (process.env.EXPECTED_SHA) assert.equal(health.revision, process.env.EXPECTED_SHA);
});
await check("rotas antigas de presença não são servidas", async () => {
  for (const [path, method] of [["/presence", "GET"], ["/presence/heartbeat", "POST"]]) {
    const res = await fetch(api + path, { method, signal: AbortSignal.timeout(10_000), cache: "no-store" });
    assert.equal(res.status, 404);
  }
});
/** Pede um upgrade de WebSocket de verdade. Um GET simples em /ws já dá 404 no servidor antigo, então não prova nada. */
function tryWebSocketUpgrade(base) {
  return new Promise((resolve, reject) => {
    const url = new URL("/ws?room=origins", base);
    const client = url.protocol === "https:" ? https : http;
    const req = client.request(url, { timeout: 10_000, headers: { Origin: origin, Connection: "Upgrade", Upgrade: "websocket",
      "Sec-WebSocket-Key": randomBytes(16).toString("base64"), "Sec-WebSocket-Version": "13" } });
    req.on("upgrade", (res, socket) => { socket.destroy(); resolve({ upgraded: true, status: res.statusCode }); });
    req.on("response", res => { res.resume(); resolve({ upgraded: false, status: res.statusCode }); });
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end();
  });
}
await check("o servidor não aceita mais upgrade de WebSocket", async () => {
  const result = await tryWebSocketUpgrade(api);
  assert.equal(result.upgraded, false, "o servidor ainda aceita WebSocket (HTTP " + result.status + ")");
  assert.ok(result.status === 404 || result.status === 426, "resposta inesperada: HTTP " + result.status);
});
if (failures) {
  console.error("Smoke público falhou em", failures, "verificação(ões).");
  process.exitCode = 1;
} else {
  console.log("Smoke público aprovado: frontend, HTTPS e ausência das rotas de presença.");
}
