import { axes } from "./data/questionnaire.js";

// Un perfil o las puntuaciones de una película: { intensity: 2, gore: -1, ... }
export type Profile = Record<string, number>;

export interface RankableMovie {
  id: number;
  scores: Record<string, number>;
}

export function emptyProfile(): Profile {
  return Object.fromEntries(axes.map((axis) => [axis, 0]));
}

// Suma los pesos de las opciones elegidas, eje por eje
export function buildProfile(chosenWeights: Record<string, number>[]): Profile {
  const profile = emptyProfile();
  for (const weights of chosenWeights) {
    for (const [axis, value] of Object.entries(weights)) {
      profile[axis] = (profile[axis] ?? 0) + value;
    }
  }
  return profile;
}

// 1 = misma dirección, 0 = sin relación, -1 = opuestos
export function cosineSimilarity(a: Profile, b: Record<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const axis of axes) {
    const x = a[axis] ?? 0;
    const y = b[axis] ?? 0;
    dot += x * y;
    normA += x * x;
    normB += y * y;
  }
  if (normA === 0 || normB === 0) return 0; // evita dividir entre cero
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Ordena las películas de más parecida a menos parecida al perfil
export function rankMovies<T extends RankableMovie>(
  profile: Profile,
  movies: T[]
): (T & { similarity: number })[] {
  return movies
    .map((movie) => ({ ...movie, similarity: cosineSimilarity(profile, movie.scores) }))
    .sort((a, b) => b.similarity - a.similarity);
}

export interface Recipes<T> {
  recommended: T | null;
  conservative: T | null;
  experimental: T | null;
}

// Cuántas candidatas siguientes (las más parecidas) se consideran para las otras dos recetas
const POOL_SIZE = 6;

// Recibe las películas YA ordenadas de más a menos parecida
export function pickRecipes<T extends RankableMovie>(ranked: T[]): Recipes<T> {
  const [recommended = null, ...rest] = ranked;
  const pool = rest.slice(0, POOL_SIZE);

  // "Osadía": intensidad + rareza. Lo más bajo es suave y conocido; lo más alto, extremo y de culto.
  const boldness = (movie: T) => (movie.scores.intensity ?? 0) + (movie.scores.obscurity ?? 0);
  const byBoldness = [...pool].sort((a, b) => boldness(a) - boldness(b));

  return {
    recommended,
    conservative: byBoldness[0] ?? null,
    experimental: byBoldness.length > 1 ? byBoldness[byBoldness.length - 1] : null,
  };
}

// Los ejes que más explican por qué una película encaja con el perfil
export function matchedAxes(
  profile: Profile,
  scores: Record<string, number>,
  limit = 2
): string[] {
  return axes
    .map((axis) => ({ axis, contribution: (profile[axis] ?? 0) * (scores[axis] ?? 0) }))
    .filter((item) => item.contribution > 0)
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, limit)
    .map((item) => item.axis);
}

export interface Filters {
  maxRuntime: number | null;
  maxGore: number | null;
}

export interface FilterableMovie extends RankableMovie {
  runtime: number | null;
}

// chosen: { codigo_pregunta: codigo_opcion }
export function filtersFromAnswers(chosen: Record<string, string>): Filters {
  const runtimeLimits: Record<string, number> = { under_90: 95, two_hours: 130 };
  const goreLimits: Record<string, number> = { severe: 0, mild: 1 };
  return {
    maxRuntime: runtimeLimits[chosen.duration ?? ""] ?? null,
    maxGore: goreLimits[chosen.blood_allergy ?? ""] ?? null,
  };
}

export function applyFilters<T extends FilterableMovie>(
  movies: T[],
  filters: Filters
): { movies: T[]; relaxedDuration: boolean } {
  // La sangre es un filtro duro
  const goreOk = movies.filter(
    (m) => filters.maxGore === null || (m.scores.gore ?? 0) <= filters.maxGore
  );
  const runtimeOk = goreOk.filter(
    (m) => filters.maxRuntime === null || m.runtime === null || m.runtime <= filters.maxRuntime
  );

  // La duración es una preferencia: si deja menos de 3 películas, la relajamos
  if (runtimeOk.length >= 3) return { movies: runtimeOk, relaxedDuration: false };
  return { movies: goreOk, relaxedDuration: filters.maxRuntime !== null };
}