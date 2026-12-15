import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara669");

function rodar(...args: string[]): string {
  return execFileSync(bin, args, { cwd: raiz, encoding: "utf-8" });
}

test("--version e demo", () => {
  assert.match(rodar("--version"), /ara669 1\.0\.0/);
  const demo = rodar("demo");
  assert.match(demo, /caixa única/);
  assert.match(demo, /duplicata/);
});

test("caixa e exportar no exemplo", () => {
  const exemplo = join(raiz, "exemplo", "reviews-exemplo.json");
  assert.match(rodar("caixa", exemplo), /Diego/);
  assert.match(rodar("exportar", exemplo, "--formato", "md"), /\| urgência \|/);
  assert.match(rodar("exportar", exemplo), /^urgencia;plataforma;/);
});

test("grafico sai em SVG", () => {
  assert.match(rodar("grafico"), /<svg/);
});
