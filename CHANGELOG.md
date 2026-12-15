# Changelog

## 1.0.0 — 2026-12-15

- Lançamento do ARA 669 — Ponte de Reviews (TypeScript no Node 22+, zero
  dependências), família 6xx de Automação & Integrações.
- Normalização de escalas diferentes (5, 10, 100…) para 0–5 comparável,
  com a nota e a escala originais preservadas em cada bilhete.
- Deduplicação do mesmo review republicado em outra plataforma (autor +
  texto normalizados), contando cópias fundidas e mantendo a data original.
- Caixa única ordenada por urgência 0–100 com motivos legíveis: nota,
  falta de resposta, dias aguardando e linguagem de crise.
- Resumo por plataforma e exportação CSV (`;`) e Markdown.
- Nenhuma plataforma é consultada pela rede e nenhuma credencial é pedida:
  quem traz os dados é o usuário, em JSON.
- UI-caixa de sugestões de madeira em `127.0.0.1:6690`: tábuas com veios,
  fenda, plaquinha de latão, bilhetes espetados com carimbo de urgência e
  gavetinha de importação/exportação.
- CLI `demo`, `caixa`, `exportar`, `grafico`, `serve`, `--version` e
  `help`; gráfico SVG gerado pelo próprio código, determinístico.
