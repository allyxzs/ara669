// grafico.ts — SVG determinístico: a caixa de madeira com bilhetes
// ordenados por urgência (carimbo vermelho nos mais urgentes).
import { caixaDemo } from "./demo.ts";
import type { Caixa } from "./ponte.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(caixa: Caixa = caixaDemo()): string {
  const linhas: string[] = [];
  linhas.push('<svg xmlns="http://www.w3.org/2000/svg" width="720" height="440" viewBox="0 0 720 440">');
  linhas.push('<rect width="720" height="440" fill="#e8dcc4"/>');
  // caixa de madeira
  linhas.push('<rect x="70" y="60" width="580" height="330" rx="10" fill="#8a5a33" stroke="#5b3a22" stroke-width="8"/>');
  for (let y = 110; y < 390; y += 46) {
    linhas.push(`<line x1="78" y1="${y}" x2="642" y2="${y}" stroke="#6f4525" stroke-width="3"/>`);
  }
  // fenda
  linhas.push('<rect x="230" y="92" width="260" height="16" rx="8" fill="#2e1c0e"/>');
  linhas.push('<text x="360" y="150" text-anchor="middle" font-family="Georgia,serif" font-size="27" fill="#f7ead2">Ponte de Reviews</text>');
  linhas.push(`<text x="360" y="176" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#e8dcc0">${caixa.total} bilhetes na caixa · ${caixa.duplicatas_removidas} duplicata(s) removida(s) · média ${caixa.media.toFixed(2)}/5</text>`);
  // bilhetes mais urgentes
  caixa.caixa.slice(0, 4).forEach((r, i) => {
    const y = 196 + i * 46;
    const cor = r.urgencia >= 70 ? "#a33327" : r.urgencia >= 40 ? "#b07a1e" : "#4a6b4f";
    linhas.push(`<rect x="120" y="${y}" width="480" height="38" fill="#fffaf0" stroke="#cbb27f"/>`);
    linhas.push(`<text x="136" y="${y + 25}" font-family="Georgia,serif" font-size="16" fill="#3d2a18">${esc(r.autor)} · ${esc(r.plataforma)} · nota ${r.nota.toFixed(2)}/5</text>`);
    linhas.push(`<text x="584" y="${y + 26}" text-anchor="end" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="${cor}">urgência ${r.urgencia}</text>`);
  });
  linhas.push('<text x="360" y="424" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#7a5c3e">ARA 669 · escalas normalizadas, tudo local</text>');
  linhas.push("</svg>");
  return linhas.join("\n") + "\n";
}
