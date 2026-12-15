import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  if (!endereco || typeof endereco === "string") throw new Error("sem endereço");
  base = `http://127.0.0.1:${endereco.port}`;
});

after(() => servidor.close());

test("health", async () => {
  const r = await fetch(base + "/api/health");
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara669", porta: 6690 });
});

test("demo", async () => {
  const caixa = await (await fetch(base + "/api/demo")).json();
  assert.equal(caixa.total, 8);
  assert.equal(caixa.duplicatas_removidas, 1);
});

test("POST /api/caixa normaliza e ordena", async () => {
  const r = await fetch(base + "/api/caixa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      referencia: "2026-12-15",
      reviews: [
        { plataforma: "Booking", autor: "Ana", nota: 10, escala_max: 10, data: "2026-12-14", texto: "ótimo", respondida: true },
        { plataforma: "Google", autor: "Bob", nota: 1, escala_max: 5, data: "2026-12-01", texto: "péssimo, reembolso já" },
      ],
    }),
  });
  assert.equal(r.status, 200);
  const caixa = await r.json();
  assert.equal(caixa.caixa[0].autor, "Bob");
  assert.equal(caixa.caixa[1].nota, 5);
});

test("POST /api/exportar csv e md", async () => {
  const corpo = JSON.stringify([
    { plataforma: "Google", autor: "Ana", nota: 4, data: "2026-12-14", texto: "bom" },
  ]);
  for (const formato of ["csv", "md"]) {
    const r = await fetch(base + "/api/exportar?formato=" + formato, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: corpo,
    });
    assert.equal(r.status, 200);
    const j = await r.json();
    assert.ok(j.conteudo.includes("Ana"));
  }
});

test("erros viram 400 e página abre", async () => {
  const ruim = await fetch(base + "/api/caixa", { method: "POST", body: "{quebrado" });
  assert.equal(ruim.status, 400);
  const pagina = await fetch(base + "/");
  assert.equal(pagina.status, 200);
  assert.ok((await pagina.text()).includes("Ponte de Reviews"));
  assert.equal((await fetch(base + "/nada")).status, 404);
});
