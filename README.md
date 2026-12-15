<p align="center"><img src="assets/demo.gif" alt="Bilhetes de review sendo espetados na caixa de sugestões de madeira, do mais urgente ao mais tranquilo" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo do ARA 669" width="120"></p>

# ARA 669 · Ponte de Reviews

> **Reviews de todas as plataformas numa caixa única.**

Parte da família **ARA 6xx — Automação & Integrações**. Cada plataforma fala
uma língua: 5 estrelas aqui, 10 pontos ali, 100% acolá. A Ponte recebe os
reviews que **você exporta** de cada uma, **normaliza todas as escalas para
0–5**, funde o mesmo review republicado em outra plataforma e entrega uma
**caixa única ordenada por urgência** — o bilhete com carimbo vermelho
primeiro. Exporta CSV e Markdown para a sua planilha ou wiki.

**Privacidade primeiro:** nenhuma plataforma é consultada pela rede, nenhuma
credencial é pedida, nada sai da máquina. Quem traz os dados é você, em JSON.

## O que ela faz

- **Normalização de escalas** — `nota` + `escala_max` de cada plataforma
  viram 0–5 comparável (9,2/10 → 4,60; 20/100 → 1,00).
- **Deduplicação** — mesmo autor + mesmo texto (ignorando acento e
  pontuação) em plataformas diferentes vira um bilhete só, contando as
  cópias fundidas e mantendo a data original.
- **Urgência 0–100 com motivos** — nota baixa, sem resposta, dias
  aguardando e linguagem de crise ("reembolso", "procon", "nunca mais"…)
  somam pontos; cada bilhete explica por que está naquela posição.
- **Resumo por plataforma** com a escala original e a média normalizada.
- **Exportação** CSV (separador `;`, abre direto no Excel pt-BR) e Markdown.
- Validação honesta: nota fora da escala, plataforma/autor vazios ou data
  fora de `AAAA-MM-DD` viram erro claro.

## Demo conferida (offline, determinística)

```console
$ ./bin/ara669 demo
Ponte de Reviews — caixa única (referência 2026-12-15)
8 bilhetes de 9 reviews · 1 duplicata(s) fundida(s) · média normalizada 3.17/5

Por plataforma:
  AppStore         1 review(s) · escala 0–5 · média 4.00/5
  Booking          2 review(s) · escala 0–10 · média 3.30/5
  Google           2 review(s) · média 3.00/5
  Mercado Livre    1 review(s) · escala 0–5 · média 3.00/5
  pesquisa NPS     2 review(s) · escala 0–100 · média 2.88/5

Caixa por urgência (carimbo primeiro):
  [urgência 100] Diego (pesquisa NPS, 2026-12-01) 20/100 → 1.00/5
      nota muito baixa · sem resposta · 14 dias aguardando · linguagem de crise: nunca mais, vergonha
  [urgência 100] Roberto (Google, 2026-12-05) 1/5 → 1.00/5 · +1 cópia(s)
      nota muito baixa · sem resposta · 10 dias aguardando · linguagem de crise: pessimo, reembolso, descaso
  [urgência  64] Paula (Booking, 2026-12-08) 4/10 → 2.00/5
  ...
```

<p align="center"><img src="assets/print.png" alt="Caixa de sugestões de madeira com fenda, plaquinha de latão e bilhetes espetados com carimbo de urgência" width="760"></p>

<p align="center"><img src="assets/grafico.svg" alt="Gráfico gerado pelo próprio código: bilhetes mais urgentes dentro da caixa de madeira" width="640"></p>

## Como rodar

Requer Node 22+ (type stripping nativo; zero dependências).

```console
./bin/ara669 demo                                       # caixa fictícia, offline
./bin/ara669 caixa exemplo/reviews-exemplo.json
./bin/ara669 exportar exemplo/reviews-exemplo.json --formato md
./bin/ara669 grafico assets/grafico.svg                 # SVG determinístico
./bin/ara669 serve                                      # caixa em http://127.0.0.1:6690
./bin/ara669 --version
make check                                              # testes + diff do gráfico
```

### Formato de entrada

```json
{"referencia": "2026-12-15",
 "reviews": [
   {"plataforma": "Booking", "autor": "Kenji", "nota": 9.2, "escala_max": 10,
    "data": "2026-12-10", "texto": "Quarto limpo!", "respondida": false}]}
```

Também aceita uma lista pura de reviews. `escala_max` padrão é 5;
`referencia` padrão é a maior data dos reviews.

## API local (só `127.0.0.1:6690`)

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara669","porta":6690}` |
| `GET /api/demo` | caixa da demo em JSON |
| `POST /api/caixa` | caixa única do JSON enviado |
| `POST /api/exportar?formato=csv\|md` | `{formato, conteudo}` exportado |
| `GET /` | a caixa de madeira: fenda, plaquinha, bilhetes com carimbo e gavetinha de importação/exportação |

## Testes

```console
make test    # node --test tests/*.test.ts (núcleo, servidor, CLI)
make check   # + gráfico byte a byte, demo, exemplo e exportação
```

## Privacidade

Servidor apenas em `127.0.0.1`, sem rede externa, sem CDN, sem telemetria.
Os reviews nunca saem da máquina; nenhum login de plataforma é pedido.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
