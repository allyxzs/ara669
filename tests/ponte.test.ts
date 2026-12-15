import { test } from "node:test";
import assert from "node:assert/strict";
import { caixaDemo, entradaDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import {
  ErroPonte, exportarCSV, exportarMarkdown, montarCaixa, normalizar, pontuarUrgencia,
} from "../src/ponte.ts";

test("normaliza escalas diferentes para 0–5", () => {
  assert.equal(normalizar(5, 5), 5);
  assert.equal(normalizar(9.2, 10), 4.6);
  assert.equal(normalizar(20, 100), 1);
  assert.equal(normalizar(0, 10), 0);
  assert.throws(() => normalizar(11, 10), ErroPonte);
  assert.throws(() => normalizar(3, 0), ErroPonte);
});

test("deduplica o mesmo review republicado em outra plataforma", () => {
  const caixa = caixaDemo();
  assert.equal(caixa.total_bruto, 9);
  assert.equal(caixa.duplicatas_removidas, 1);
  assert.equal(caixa.total, 8);
  const roberto = caixa.caixa.find((r) => r.autor === "Roberto");
  assert.equal(roberto?.duplicatas, 1);
  assert.equal(roberto?.data, "2026-12-05"); // fica a cópia original
});

test("caixa ordenada por urgência, crise primeiro", () => {
  const caixa = caixaDemo();
  for (let i = 1; i < caixa.caixa.length; i++) {
    assert.ok(caixa.caixa[i - 1].urgencia >= caixa.caixa[i].urgencia);
  }
  assert.ok(caixa.caixa[0].urgencia >= 70);
  const ultimo = caixa.caixa.at(-1);
  assert.equal(ultimo?.respondida, true);
});

test("urgência combina nota, resposta, idade e linguagem de crise", () => {
  const crise = pontuarUrgencia(1, 10, false, "péssimo, quero reembolso");
  const elogio = pontuarUrgencia(5, 1, true, "maravilhoso");
  assert.ok(crise.urgencia > 90);
  assert.ok(elogio.urgencia < 10);
  assert.ok(crise.motivos.some((m) => m.includes("crise")));
});

test("resumo por plataforma com média normalizada", () => {
  const caixa = caixaDemo();
  const booking = caixa.por_plataforma.find((p) => p.plataforma === "Booking");
  assert.equal(booking?.total, 2);
  assert.equal(booking?.escala_max, 10);
  assert.equal(booking?.media, 3.3); // (4.6 + 2.0) / 2
});

test("exporta CSV e Markdown", () => {
  const caixa = caixaDemo();
  const csv = exportarCSV(caixa);
  assert.ok(csv.startsWith("urgencia;plataforma;autor;"));
  assert.equal(csv.trim().split("\n").length, caixa.total + 1);
  const md = exportarMarkdown(caixa);
  assert.ok(md.includes("| urgência |"));
  assert.ok(md.includes("Roberto"));
});

test("validação honesta", () => {
  assert.throws(() => montarCaixa({ reviews: [] }), ErroPonte);
  assert.throws(
    () => montarCaixa({ reviews: [{ plataforma: "", autor: "A", nota: 3, data: "2026-12-01", texto: "x" }] }),
    ErroPonte,
  );
  assert.throws(
    () => montarCaixa({ reviews: [{ plataforma: "G", autor: "A", nota: 3, data: "01/12/2026", texto: "x" }] }),
    ErroPonte,
  );
});

test("demo e gráfico determinísticos", () => {
  assert.deepEqual(caixaDemo(), montarCaixa(entradaDemo()));
  assert.equal(gerarGrafico(), gerarGrafico());
  assert.ok(gerarGrafico().includes("Ponte de Reviews"));
});
