// servidor.ts — caixa de madeira servida só em 127.0.0.1:6690.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { caixaDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { ErroPonte, exportarCSV, exportarMarkdown, montarCaixa } from "./ponte.ts";
import type { Entrada } from "./ponte.ts";

export const PORTA_PADRAO = 6690;
export const VERSAO = "1.0.0";

function json(res: ServerResponse, status: number, corpo: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(corpo));
}

async function lerEntrada(req: IncomingMessage): Promise<Entrada> {
  const partes: Buffer[] = [];
  let tamanho = 0;
  for await (const parte of req) {
    tamanho += (parte as Buffer).length;
    if (tamanho > 2_000_000) throw new ErroPonte("corpo grande demais");
    partes.push(parte as Buffer);
  }
  const texto = Buffer.concat(partes).toString("utf-8");
  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new ErroPonte("JSON inválido");
  }
  if (Array.isArray(dados)) return { reviews: dados };
  return dados as Entrada;
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    try {
      if (req.method === "GET" && url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara669", porta: PORTA_PADRAO });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        json(res, 200, caixaDemo());
      } else if (req.method === "POST" && url.pathname === "/api/caixa") {
        json(res, 200, montarCaixa(await lerEntrada(req)));
      } else if (req.method === "POST" && url.pathname === "/api/exportar") {
        const caixa = montarCaixa(await lerEntrada(req));
        const formato = url.searchParams.get("formato") ?? "csv";
        if (formato === "csv") json(res, 200, { formato, conteudo: exportarCSV(caixa) });
        else if (formato === "md") json(res, 200, { formato, conteudo: exportarMarkdown(caixa) });
        else json(res, 400, { erro: `formato desconhecido: ${formato}` });
      } else if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(paginaHtml);
      } else {
        json(res, 404, { erro: "não encontrado" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 669 · Ponte de Reviews — caixa aberta em http://127.0.0.1:${porta} (só local)`);
  });
  return servidor;
}
