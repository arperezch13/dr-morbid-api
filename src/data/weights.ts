import type { axes } from "./questionnaire.js";

export type AxisCode = (typeof axes)[number];
export type Weights = Partial<Record<AxisCode, number>>;

// Clave: "codigo_pregunta.codigo_opcion". Lo que no aparece vale 0.
// Escala de -3 a +3. Signo de cada eje:
//   intensity: + susto fuerte | gore: + mucha sangre | supernatural: + sobrenatural, - realista
//   psychological: + mental, - físico | pace: + frenético, - lento
//   tone: + divertido/camp, - serio | era: + moderno, - clásico | obscurity: + de culto, - popular
export const optionWeights: Record<string, Weights> = {
  "symptoms.chest_knot": { psychological: 2, pace: -1 },
  "symptoms.buzzing_head": { psychological: 2, intensity: 1 },
  "symptoms.strange_calm": { pace: -2, psychological: 1 },
  "symptoms.storm_craving": { intensity: 2, pace: 1 },

  "onset.hereditary": { supernatural: 1, era: -1 },
  "onset.eighties": { era: -2, tone: 1, gore: 1 },
  "onset.recent": { era: 2 },
  "onset.timeless": { supernatural: 1, psychological: 1 },

  "company.alone": { intensity: 1, psychological: 1 },
  "company.partner": { intensity: -1 },
  "company.friends": { tone: 2, pace: 1 },
  "company.fragile_friend": { intensity: -2, gore: -1 },

  "body_effect.racing_heart": { pace: 2, intensity: 1 },
  "body_effect.no_sleep": { psychological: 2, intensity: 1, pace: -1 },
  "body_effect.queasy": { gore: 2, psychological: -1 },
  "body_effect.chill": { supernatural: 1, intensity: 1, pace: -1 },

  "pain.vaccine": { intensity: -2, gore: -2 },
  "pain.sprain": { intensity: -1, gore: -1 },
  "pain.wisdom_tooth": { intensity: 1, gore: 1 },
  "pain.no_anesthesia": { intensity: 2, gore: 2 },

  "blood_allergy.severe": { gore: -3 },
  "blood_allergy.mild": { gore: -1 },
  "blood_allergy.none": { gore: 2 },
  "blood_allergy.donor": { gore: 3 },

  "abandoned_place.entity": { supernatural: 2 },
  "abandoned_place.intruder": { supernatural: -2, intensity: 1 },
  "abandoned_place.own_mind": { psychological: 2, supernatural: -1 },
  "abandoned_place.nothing": { tone: 1, intensity: -1 },

  // "duration" no puntúa ejes: será un filtro sobre la duración de la película

  "atmosphere.dark_silence": { pace: -2, psychological: 1, tone: -1 },
  "atmosphere.cozy": { tone: 2, intensity: -1 },
  "atmosphere.loud": { pace: 1, tone: 2 },
  "atmosphere.strange_place": { supernatural: 1, psychological: 1, obscurity: 1 },

  "treatment.conventional": { obscurity: -2 },
  "treatment.unconventional": { obscurity: 1 },
  "treatment.experimental": { obscurity: 2, intensity: 1 },
};