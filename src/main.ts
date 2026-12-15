// main.ts — CLI do ARA 669 · Ponte de Reviews.
//
//   bin/ara669 demo
//   bin/ara669 caixa <reviews.json>
//   bin/ara669 exportar <reviews.json> [--formato csv|md]
//   bin/ara669 grafico [arquivo.svg]
//   bin/ara669 serve
//   bin/ara669 --version
import { readFileSync, writeFileSync } from "node:fs";
import { caixaDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { exportarCSV, exportarMarkdown, montarCaixa } from "./ponte.ts";
import type { Caixa, Entrada } from "./ponte.ts";
import { servir, VERSAO } from "./servidor.ts";

function imprimir(caixa: Caixa): void {
  console.log(`Ponte de Reviews — caixa única (referência ${caixa.referencia})`);
  console.log(
    `${caixa.total} bilhetes de ${caixa.total_bruto} reviews · ${caixa.duplicatas_removidas} duplicata(s) fundida(s) · média normalizada ${caixa.media.toFixed(2)}/5\n`,
  );
  console.log("Por plataforma:");
  for (const p of caixa.por_plataforma) {
    console.log(`  ${p.plataforma.padEnd(16)} ${p.total} review(s) · escala 0–${p.escala_max} · média ${p.media.toFixed(2)}/5`);
  }
  console.log("\nCaixa por urgência (carimbo primeiro):");
  for (const r of caixa.caixa) {
    console.log(
      `  [urgência ${String(r.urgencia).padStart(3)}] ${r.autor} (${r.plataforma}, ${r.data}) ` +
        `${r.nota_original}/${r.escala_max} → ${r.nota.toFixed(2)}/5${r.respondida ? " · respondida" : ""}` +
        `${r.duplicatas ? ` · +${r.duplicatas} cópia(s)` : ""}`,
    );
    if (r.motivos.length) console.log(`      ${r.motivos.join(" · ")}`);
    console.log(`      “${r.texto}”`);
  }
}

function lerArquivo(caminho: string): Entrada {
  const dados: unknown = JSON.parse(readFileSync(caminho, "utf-8"));
  if (Array.isArray(dados)) return { reviews: dados };
  return dados as Entrada;
}

const [cmd = "demo", ...resto] = process.argv.slice(2);
try {
  switch (cmd) {
    case "--version":
    case "versao":
    case "-v":
      console.log("ara669", VERSAO);
      break;
    case "demo":
      imprimir(caixaDemo());
      break;
    case "caixa": {
      if (!resto[0]) throw new Error("uso: ara669 caixa <reviews.json>");
      imprimir(montarCaixa(lerArquivo(resto[0])));
      break;
    }
    case "exportar": {
      if (!resto[0]) throw new Error("uso: ara669 exportar <reviews.json> [--formato csv|md]");
      const caixa = montarCaixa(lerArquivo(resto[0]));
      const idx = resto.indexOf("--formato");
      const formato = idx >= 0 ? resto[idx + 1] : "csv";
      if (formato === "csv") process.stdout.write(exportarCSV(caixa));
      else if (formato === "md") process.stdout.write(exportarMarkdown(caixa));
      else throw new Error(`formato desconhecido: ${formato}`);
      break;
    }
    case "grafico": {
      const svg = gerarGrafico();
      if (resto[0]) {
        writeFileSync(resto[0], svg);
        console.log("gráfico escrito em", resto[0]);
      } else process.stdout.write(svg);
      break;
    }
    case "serve":
      servir();
      break;
    case "help":
    case "--help":
    case "-h":
      console.log("ARA 669 · Ponte de Reviews");
      console.log("uso: ara669 [demo|caixa <json>|exportar <json> [--formato csv|md]|grafico [saida.svg]|serve|--version]");
      console.log("serve: caixa de madeira em http://127.0.0.1:6690 (só local)");
      break;
    default:
      throw new Error(`comando desconhecido: ${cmd} (tente help)`);
  }
} catch (e) {
  console.error("erro:", e instanceof Error ? e.message : String(e));
  process.exit(1);
}
