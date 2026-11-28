import type { Weights } from "./weights.js";

export interface CatalogMovie {
  tmdbId: number;
  title: string; // solo como etiqueta para nosotros; los títulos reales vienen de TMDB
  year: number; // el importador comprueba que coincide con TMDB, para detectar ids erróneos
  scores: Weights; // -3 a +3. Lo que no aparece vale 0.
}

// Puntuaciones editoriales. Mismos ejes y signos que en weights.ts:
//   intensity: + susto fuerte | gore: + mucha sangre | supernatural: + sobrenatural, - realista
//   psychological: + mental, - físico | pace: + frenético, - lento
//   tone: + divertido/camp, - serio | era: + moderno, - clásico | obscurity: + de culto, - popular
export const catalog: CatalogMovie[] = [
  { tmdbId: 948, title: "Halloween", year: 1978,
    scores: { intensity: 1, gore: -1, supernatural: -1, psychological: -1, pace: -1, tone: -1, era: -2, obscurity: -2 } },
  { tmdbId: 30497, title: "The Texas Chain Saw Massacre", year: 1974,
    scores: { intensity: 3, gore: 1, supernatural: -3, psychological: -1, pace: 2, tone: -3, era: -3, obscurity: -1 } },
  { tmdbId: 9552, title: "The Exorcist", year: 1973,
    scores: { intensity: 3, gore: 1, supernatural: 3, psychological: 1, pace: -1, tone: -3, era: -3, obscurity: -3 } },
  { tmdbId: 694, title: "The Shining", year: 1980,
    scores: { intensity: 2, gore: 1, supernatural: 2, psychological: 3, pace: -2, tone: -2, era: -2, obscurity: -3 } },
  {tmdbId: 765, title: "Evil Dead II", year: 1987,
    scores: { intensity: 2, gore: 3, supernatural: 3, psychological: -2, pace: 3, tone: 3, era: -2, obscurity: -1 } },
  { tmdbId: 4232, title: "Scream", year: 1996,
    scores: { intensity: 1, gore: 1, supernatural: -3, psychological: -1, pace: 2, tone: 2, era: -1, obscurity: -3 } },
  { tmdbId: 8329, title: "[REC]", year: 2007,
    scores: { intensity: 3, gore: 2, supernatural: 2, psychological: -2, pace: 3, tone: -2, obscurity: 0 } },
  { tmdbId: 138843, title: "The Conjuring", year: 2013,
    scores: { intensity: 2, gore: -2, supernatural: 3, pace: 1, tone: -2, era: 1, obscurity: -3 } },
  { tmdbId: 270303, title: "It Follows", year: 2015,
    scores: { intensity: 2, gore: -1, supernatural: 3, psychological: 2, pace: -2, tone: -2, era: 1, obscurity: 1 } },
  { tmdbId: 419430, title: "Get Out", year: 2017,
    scores: { intensity: 1, gore: -1, supernatural: -1, psychological: 2, era: 2, obscurity: -2 } },
  { tmdbId: 493922, title: "Hereditary", year: 2018,
    scores: { intensity: 3, gore: 1, supernatural: 2, psychological: 3, pace: -3, tone: -3, era: 2, obscurity: 0 } },
  { tmdbId: 530385, title: "Midsommar", year: 2019,
    scores: { intensity: 2, gore: 2, psychological: 3, pace: -3, tone: -1, era: 2, obscurity: 0 } },
];