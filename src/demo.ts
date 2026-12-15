// demo.ts — caixa fictícia determinística e offline (data fixa).
import { montarCaixa } from "./ponte.ts";
import type { Caixa, Entrada } from "./ponte.ts";

export function entradaDemo(): Entrada {
  return {
    referencia: "2026-12-15",
    reviews: [
      { id: "g1", plataforma: "Google", autor: "Marina", nota: 5, escala_max: 5, data: "2026-12-12", texto: "Atendimento impecável, voltarei!", respondida: true },
      { id: "g2", plataforma: "Google", autor: "Roberto", nota: 1, escala_max: 5, data: "2026-12-05", texto: "Péssimo, descaso total. Quero reembolso." },
      { id: "b1", plataforma: "Booking", autor: "Kenji", nota: 9.2, escala_max: 10, data: "2026-12-10", texto: "Quarto limpo e café da manhã excelente." },
      { id: "b2", plataforma: "Booking", autor: "Paula", nota: 4, escala_max: 10, data: "2026-12-08", texto: "Barulho a noite toda, ninguém resolveu." },
      { id: "t1", plataforma: "TripAdvisor", autor: "Roberto", nota: 1, escala_max: 5, data: "2026-12-06", texto: "Pessimo, descaso total. Quero reembolso!" },
      { id: "a1", plataforma: "AppStore", autor: "Lúcia", nota: 4, escala_max: 5, data: "2026-12-13", texto: "App rápido, só falta modo escuro." },
      { id: "s1", plataforma: "pesquisa NPS", autor: "Diego", nota: 20, escala_max: 100, data: "2026-12-01", texto: "Nunca mais compro aqui, vergonha." },
      { id: "s2", plataforma: "pesquisa NPS", autor: "Ana", nota: 95, escala_max: 100, data: "2026-12-14", texto: "Melhor compra do ano.", respondida: true },
      { id: "m1", plataforma: "Mercado Livre", autor: "Seu Jorge", nota: 3, escala_max: 5, data: "2026-12-11", texto: "Produto ok, entrega demorou." },
    ],
  };
}

export function caixaDemo(): Caixa {
  return montarCaixa(entradaDemo());
}
