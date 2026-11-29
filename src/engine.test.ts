import { describe, it, expect } from "vitest";
import { buildProfile, cosineSimilarity, rankMovies, pickRecipes, matchedAxes, filtersFromAnswers, applyFilters } from "./engine.js";

describe("buildProfile", () => {
  it("suma los pesos eje por eje", () => {
    const profile = buildProfile([
      { intensity: 2, gore: 1 },
      { intensity: 1, pace: -1 },
    ]);
    expect(profile.intensity).toBe(3);
    expect(profile.gore).toBe(1);
    expect(profile.pace).toBe(-1);
    expect(profile.tone).toBe(0);
  });
});

describe("cosineSimilarity", () => {
  it("vale 1 con la misma dirección aunque cambie la magnitud", () => {
    const profile = buildProfile([{ intensity: 2 }]);
    expect(cosineSimilarity(profile, { intensity: 3 })).toBeCloseTo(1);
  });

  it("vale -1 con direcciones opuestas", () => {
    const profile = buildProfile([{ gore: 2 }]);
    expect(cosineSimilarity(profile, { gore: -3 })).toBeCloseTo(-1);
  });

  it("vale 0 si el perfil está vacío", () => {
    expect(cosineSimilarity(buildProfile([]), { gore: 3 })).toBe(0);
  });
});

describe("rankMovies", () => {
  it("ordena de la más parecida a la menos parecida", () => {
    const profile = buildProfile([{ gore: 3, intensity: 2 }]);
    const ranked = rankMovies(profile, [
      { id: 1, scores: { gore: -2, intensity: -1 } },
      { id: 2, scores: { gore: 3, intensity: 2 } },
      { id: 3, scores: { gore: 1 } },
    ]);
    expect(ranked.map((m) => m.id)).toEqual([2, 3, 1]);
  });
});

describe("pickRecipes", () => {
  const ranked = [
    { id: 1, similarity: 0.9, scores: { intensity: 1, obscurity: 0 } },
    { id: 2, similarity: 0.8, scores: { intensity: 3, obscurity: 2 } }, // osadía 5
    { id: 3, similarity: 0.7, scores: { intensity: -1, obscurity: -3 } }, // osadía -4
    { id: 4, similarity: 0.6, scores: { intensity: 1, obscurity: 1 } }, // osadía 2
  ];

  it("elige la más parecida, la más suave y la más osada", () => {
    const recipes = pickRecipes(ranked);
    expect(recipes.recommended?.id).toBe(1);
    expect(recipes.conservative?.id).toBe(3);
    expect(recipes.experimental?.id).toBe(2);
  });

  it("con una sola película solo hay receta recomendada", () => {
    const recipes = pickRecipes(ranked.slice(0, 1));
    expect(recipes.recommended?.id).toBe(1);
    expect(recipes.conservative).toBeNull();
    expect(recipes.experimental).toBeNull();
  });

  it("con dos películas no hay receta experimental", () => {
    const recipes = pickRecipes(ranked.slice(0, 2));
    expect(recipes.conservative?.id).toBe(2);
    expect(recipes.experimental).toBeNull();
  });

  it("sin películas todo es null", () => {
    expect(pickRecipes([])).toEqual({ recommended: null, conservative: null, experimental: null });
  });
});

describe("matchedAxes", () => {
  it("devuelve los ejes que más aportan, ignorando los que no suman", () => {
    const profile = buildProfile([{ gore: 3, intensity: 2, pace: -2 }]);
    const scores = { gore: 2, intensity: 1, pace: -2, tone: 3 };
    // gore: 6, pace: 4, intensity: 2, tone: 0
    expect(matchedAxes(profile, scores)).toEqual(["gore", "pace"]);
  });
});

describe("filtersFromAnswers", () => {
  it("traduce las respuestas a límites", () => {
    expect(filtersFromAnswers({ duration: "under_90", blood_allergy: "severe" })).toEqual({
      maxRuntime: 95,
      maxGore: 0,
    });
  });

  it("no pone límites cuando la respuesta no restringe", () => {
    expect(filtersFromAnswers({ duration: "marathon", blood_allergy: "donor" })).toEqual({
      maxRuntime: null,
      maxGore: null,
    });
  });
});

describe("applyFilters", () => {
  const movies = [
    { id: 1, runtime: 80, scores: { gore: 0 } },
    { id: 2, runtime: 90, scores: { gore: 1 } },
    { id: 3, runtime: 100, scores: { gore: 3 } },
    { id: 4, runtime: 150, scores: { gore: -1 } },
    { id: 5, runtime: 85, scores: { gore: -2 } },
  ];

  it("el filtro de sangre es duro", () => {
    const result = applyFilters(movies, { maxRuntime: null, maxGore: 0 });
    expect(result.movies.map((m) => m.id)).toEqual([1, 4, 5]);
  });

  it("aplica la duración si quedan al menos 3 películas", () => {
    const result = applyFilters(movies, { maxRuntime: 95, maxGore: null });
    expect(result.movies.map((m) => m.id)).toEqual([1, 2, 5]);
    expect(result.relaxedDuration).toBe(false);
  });

  it("relaja la duración si deja menos de 3, pero nunca la sangre", () => {
    const result = applyFilters(movies, { maxRuntime: 85, maxGore: 0 });
    expect(result.movies.map((m) => m.id)).toEqual([1, 4, 5]);
    expect(result.relaxedDuration).toBe(true);
  });
});