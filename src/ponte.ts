// ponte.ts — núcleo do ARA 669 · Ponte de Reviews.
//
// Reviews de várias plataformas chegam em escalas diferentes (5 estrelas,
// 10 pontos, 100%, 👍/👎...). A ponte normaliza tudo para 0–5, deduplica
// o mesmo review republicado, ordena a caixa única por urgência e exporta
// CSV/Markdown. Tudo local: quem traz os dados é o usuário, em JSON;
// nenhuma plataforma é consultada pela rede e nenhuma credencial é pedida.

export interface ReviewBruta {
  id?: string;
  plataforma: string;
  autor: string;
  nota: number;
  escala_max?: number; // padrão 5
  data: string; // AAAA-MM-DD
  texto: string;
  respondida?: boolean;
}

export interface Entrada {
  reviews: ReviewBruta[];
  referencia?: string; // data de referência p/ idade (padrão: maior data)
}

export interface Review {
  id: string;
  plataforma: string;
  autor: string;
  nota_original: number;
  escala_max: number;
  nota: number; // normalizada 0–5
  data: string;
  idade_dias: number;
  texto: string;
  respondida: boolean;
  urgencia: number; // 0–100
  motivos: string[];
  duplicatas: number; // quantas cópias foram fundidas nesta
}

export interface ResumoPlataforma {
  plataforma: string;
  total: number;
  media: number;
  escala_max: number;
}

export interface Caixa {
  total_bruto: number;
  total: number;
  duplicatas_removidas: number;
  media: number;
  referencia: string;
  por_plataforma: ResumoPlataforma[];
  caixa: Review[]; // ordenada por urgência (maior primeiro)
}

export class ErroPonte extends Error {}

const PALAVRAS_URGENTES = [
  "pessimo", "horrivel", "nunca mais", "reembolso", "procon", "processo",
  "vergonha", "absurdo", "enganacao", "golpe", "fraude", "descaso",
];

export function semAcento(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function arredonda(x: number): number {
  return Math.round(x * 100) / 100;
}

/** Normaliza uma nota de qualquer escala para 0–5. */
export function normalizar(nota: number, escalaMax: number): number {
  if (!(escalaMax > 0)) throw new ErroPonte(`escala_max inválida: ${escalaMax}`);
  if (nota < 0 || nota > escalaMax) {
    throw new ErroPonte(`nota ${nota} fora da escala 0..${escalaMax}`);
  }
  return arredonda((nota / escalaMax) * 5);
}

function diasEntre(a: string, b: string): number {
  const da = Date.parse(a + "T00:00:00Z");
  const db = Date.parse(b + "T00:00:00Z");
  if (Number.isNaN(da) || Number.isNaN(db)) {
    throw new ErroPonte(`data inválida (use AAAA-MM-DD): ${a} / ${b}`);
  }
  return Math.round((db - da) / 86400000);
}

/** Chave de duplicata: mesmo autor + mesmo texto (normalizados). */
export function chaveDuplicata(r: ReviewBruta): string {
  const autor = semAcento(r.autor).replace(/\s+/g, " ").trim();
  const texto = semAcento(r.texto).replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  return autor + "|" + texto;
}

export function pontuarUrgencia(
  nota: number,
  idadeDias: number,
  respondida: boolean,
  texto: string,
): { urgencia: number; motivos: string[] } {
  let pontos = 0;
  const motivos: string[] = [];
  if (nota <= 1.5) { pontos += 45; motivos.push("nota muito baixa"); }
  else if (nota <= 2.5) { pontos += 32; motivos.push("nota baixa"); }
  else if (nota <= 3.5) { pontos += 16; motivos.push("nota mediana"); }
  else { pontos += 4; }
  if (!respondida) { pontos += 25; motivos.push("sem resposta"); }
  if (idadeDias >= 7 && !respondida) {
    pontos += Math.min(18, idadeDias);
    motivos.push(`${idadeDias} dias aguardando`);
  }
  const t = semAcento(texto);
  const achadas = PALAVRAS_URGENTES.filter((p) => t.includes(p));
  if (achadas.length > 0) {
    pontos += Math.min(20, achadas.length * 10);
    motivos.push("linguagem de crise: " + achadas.join(", "));
  }
  return { urgencia: Math.min(100, pontos), motivos };
}

export function montarCaixa(entrada: Entrada): Caixa {
  if (!entrada || !Array.isArray(entrada.reviews) || entrada.reviews.length === 0) {
    throw new ErroPonte("nenhum review na entrada");
  }
  const referencia =
    entrada.referencia ??
    entrada.reviews.map((r) => r.data).sort().at(-1) ??
    "";
  const unicos = new Map<string, Review>();
  let duplicatas = 0;

  entrada.reviews.forEach((bruta, i) => {
    if (!bruta.plataforma) throw new ErroPonte(`review ${i + 1}: plataforma vazia`);
    if (!bruta.autor) throw new ErroPonte(`review ${i + 1}: autor vazio`);
    const escala = bruta.escala_max ?? 5;
    const nota = normalizar(bruta.nota, escala);
    const idade = Math.max(0, diasEntre(bruta.data, referencia));
    const chave = chaveDuplicata(bruta);
    const existente = unicos.get(chave);
    if (existente) {
      duplicatas++;
      existente.duplicatas++;
      // fica a cópia mais antiga (a original); respondida em qualquer uma conta
      if (bruta.data < existente.data) {
        existente.data = bruta.data;
        existente.idade_dias = idade;
        existente.plataforma = bruta.plataforma;
      }
      existente.respondida = existente.respondida || !!bruta.respondida;
      const u = pontuarUrgencia(existente.nota, existente.idade_dias, existente.respondida, existente.texto);
      existente.urgencia = u.urgencia;
      existente.motivos = u.motivos;
      return;
    }
    const { urgencia, motivos } = pontuarUrgencia(nota, idade, !!bruta.respondida, bruta.texto);
    unicos.set(chave, {
      id: bruta.id ?? `r${i + 1}`,
      plataforma: bruta.plataforma,
      autor: bruta.autor,
      nota_original: bruta.nota,
      escala_max: escala,
      nota,
      data: bruta.data,
      idade_dias: idade,
      texto: bruta.texto,
      respondida: !!bruta.respondida,
      urgencia,
      motivos,
      duplicatas: 0,
    });
  });

  const caixa = [...unicos.values()].sort(
    (a, b) => b.urgencia - a.urgencia || a.data.localeCompare(b.data) || a.id.localeCompare(b.id),
  );
  const porPlat = new Map<string, { n: number; soma: number; escala: number }>();
  for (const r of caixa) {
    const p = porPlat.get(r.plataforma) ?? { n: 0, soma: 0, escala: r.escala_max };
    p.n++;
    p.soma += r.nota;
    porPlat.set(r.plataforma, p);
  }
  const media = caixa.length ? arredonda(caixa.reduce((s, r) => s + r.nota, 0) / caixa.length) : 0;
  return {
    total_bruto: entrada.reviews.length,
    total: caixa.length,
    duplicatas_removidas: duplicatas,
    media,
    referencia,
    por_plataforma: [...porPlat.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([plataforma, p]) => ({
        plataforma,
        total: p.n,
        media: arredonda(p.soma / p.n),
        escala_max: p.escala,
      })),
    caixa,
  };
}

function csvCampo(s: string): string {
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function exportarCSV(caixa: Caixa): string {
  const linhas = ["urgencia;plataforma;autor;nota_0a5;nota_original;escala;data;respondida;texto"];
  for (const r of caixa.caixa) {
    linhas.push(
      [r.urgencia, r.plataforma, r.autor, r.nota, r.nota_original, r.escala_max,
       r.data, r.respondida ? "sim" : "nao", r.texto]
        .map((v) => csvCampo(String(v)))
        .join(";"),
    );
  }
  return linhas.join("\n") + "\n";
}

export function exportarMarkdown(caixa: Caixa): string {
  const linhas = [
    `# Caixa única de reviews — referência ${caixa.referencia}`,
    "",
    `${caixa.total} reviews (${caixa.duplicatas_removidas} duplicatas removidas) · média normalizada ${caixa.media.toFixed(2)}/5`,
    "",
    "| urgência | plataforma | autor | nota | data | respondida |",
    "|---:|---|---|---:|---|---|",
  ];
  for (const r of caixa.caixa) {
    linhas.push(
      `| ${r.urgencia} | ${r.plataforma} | ${r.autor} | ${r.nota.toFixed(2)} | ${r.data} | ${r.respondida ? "sim" : "não"} |`,
    );
  }
  return linhas.join("\n") + "\n";
}
