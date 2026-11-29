import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import type { RowDataPacket } from "mysql2";
import {
applyFilters,
buildProfile,
filtersFromAnswers,
matchedAxes,
pickRecipes,
rankMovies,
} from "../engine.js";

// El cuerpo (body) de la petición debe parecerse a { "locale": "es" }
const createSessionSchema = z.object({
locale: z.enum(["es", "en"]).default("es"),
});

export const sessionsRouter = Router();

sessionsRouter.post("/", async (req, res) => {
const parsed = createSessionSchema.safeParse(req.body ?? {});
if (!parsed.success) {
    res.status(400).json({ error: "Invalid locale. Use 'es' or 'en'." });
    return;
}
const { locale } = parsed.data;

const id = randomUUID();

try {
    await pool.query("INSERT INTO sessions (id, locale) VALUES (?, ?)", [id, locale]);
    res.status(201).json({ id, locale });
} catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not create session." });
}
});

const idSchema = z.string().uuid();
const answerSchema = z.object({
question: z.string().min(1),
option: z.string().min(1),
});

sessionsRouter.post("/:id/answers", async (req, res) => {
const id = idSchema.safeParse(req.params.id);
const body = answerSchema.safeParse(req.body);
if (!id.success || !body.success) {
    res.status(400).json({ error: "Invalid session id or body." });
    return;
}

try {
    // 1) ¿Existe la sesión?
    const [sessionRows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM sessions WHERE id = ?",
    [id.data]
    );
    if (sessionRows.length === 0) {
    res.status(404).json({ error: "Session not found." });
    return;
    }

    // 2) ¿Existe esa opción Y pertenece a esa pregunta?
    const [optionRows] = await pool.query<RowDataPacket[]>(
    `SELECT q.id AS question_id, o.id AS option_id
    FROM options o
    JOIN questions q ON q.id = o.question_id
    WHERE q.code = ? AND o.code = ?`,
    [body.data.question, body.data.option]
    );
    if (optionRows.length === 0) {
    res.status(400).json({ error: "Unknown question/option combination." });
    return;
    }
    const { question_id, option_id } = optionRows[0];

    // 3) Guardar. Si ya había respuesta a esa pregunta, se actualiza.
    await pool.query(
    `INSERT INTO answers (session_id, question_id, option_id)
    VALUES (?, ?, ?) AS new_row
    ON DUPLICATE KEY UPDATE option_id = new_row.option_id, answered_at = CURRENT_TIMESTAMP`,
    [id.data, question_id, option_id]
    );

    res.json({ question: body.data.question, option: body.data.option });
} catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not save answer." });
}
});

interface AnswerWeightRow extends RowDataPacket {
  question_code: string;
  option_code: string;
  axis: string | null;
  weight: number | null;
}
interface MovieRow extends RowDataPacket {
  id: number;
  release_year: number | null;
  runtime_minutes: number | null;
  poster_path: string | null;
  title: string;
  overview: string | null;
}
interface ScoreRow extends RowDataPacket {
  movie_id: number;
  axis: string;
  score: number;
}
interface CountRow extends RowDataPacket {
  total: number;
}

sessionsRouter.get("/:id/recommendations", async (req, res) => {
  const id = idSchema.safeParse(req.params.id);
  if (!id.success) {
    res.status(400).json({ error: "Invalid session id." });
    return;
  }

  try {
    // 1) La sesión y su idioma
    const [sessionRows] = await pool.query<(RowDataPacket & { locale: string })[]>(
      "SELECT locale FROM sessions WHERE id = ?",
      [id.data]
    );
    if (sessionRows.length === 0) {
      res.status(404).json({ error: "Session not found." });
      return;
    }
    const locale = sessionRows[0].locale;

    // 2) Las respuestas con sus pesos. LEFT JOIN: la opción de duración no tiene pesos
    //    y con un JOIN normal desaparecería del resultado.
    const [answerRows] = await pool.query<AnswerWeightRow[]>(
      `SELECT q.code AS question_code, o.code AS option_code, a.code AS axis, w.weight
       FROM answers ans
       JOIN questions q ON q.id = ans.question_id
       JOIN options o ON o.id = ans.option_id
       LEFT JOIN option_axis_weights w ON w.option_id = o.id
       LEFT JOIN axes a ON a.id = w.axis_id
       WHERE ans.session_id = ?`,
      [id.data]
    );

    const chosen: Record<string, string> = {};
    const weightsByQuestion = new Map<string, Record<string, number>>();
    for (const row of answerRows) {
      chosen[row.question_code] = row.option_code;
      const weights = weightsByQuestion.get(row.question_code) ?? {};
      if (row.axis !== null && row.weight !== null) weights[row.axis] = row.weight;
      weightsByQuestion.set(row.question_code, weights);
    }

    // 3) Solo recomendamos cuando se han respondido todas las preguntas
    const [countRows] = await pool.query<CountRow[]>("SELECT COUNT(*) AS total FROM questions");
    const total = countRows[0].total;
    if (weightsByQuestion.size < total) {
      res.status(409).json({
        error: "Session is incomplete. Answer all questions first.",
        answered: weightsByQuestion.size,
        total,
      });
      return;
    }

    // 4) Las películas, en el idioma de la sesión, con sus puntuaciones
    const [movieRows] = await pool.query<MovieRow[]>(
      `SELECT m.id, m.release_year, m.runtime_minutes, m.poster_path, mt.title, mt.overview
       FROM movies m
       JOIN movie_translations mt ON mt.movie_id = m.id AND mt.locale = ?`,
      [locale]
    );
    const [scoreRows] = await pool.query<ScoreRow[]>(
      `SELECT s.movie_id, a.code AS axis, s.score
       FROM movie_axis_scores s
       JOIN axes a ON a.id = s.axis_id`
    );
    const scoresByMovie = new Map<number, Record<string, number>>();
    for (const row of scoreRows) {
      const scores = scoresByMovie.get(row.movie_id) ?? {};
      scores[row.axis] = row.score;
      scoresByMovie.set(row.movie_id, scores);
    }

    const candidates = movieRows.map((m) => ({
      id: m.id,
      title: m.title,
      overview: m.overview,
      year: m.release_year,
      runtime: m.runtime_minutes,
      posterPath: m.poster_path,
      scores: scoresByMovie.get(m.id) ?? {},
    }));

    // 5) El motor: perfil, filtros, ranking y las tres recetas
    const profile = buildProfile([...weightsByQuestion.values()]);
    const { movies: allowed, relaxedDuration } = applyFilters(
      candidates,
      filtersFromAnswers(chosen)
    );
    const recipes = pickRecipes(rankMovies(profile, allowed));

    type Ranked = (typeof candidates)[number] & { similarity: number };
    const present = (movie: Ranked | null) =>
      movie === null
        ? null
        : {
            id: movie.id,
            title: movie.title,
            overview: movie.overview,
            year: movie.year,
            runtime: movie.runtime,
            posterUrl: movie.posterPath
              ? `https://image.tmdb.org/t/p/w500${movie.posterPath}`
              : null,
            similarity: Math.round(movie.similarity * 1000) / 1000,
            matchedAxes: matchedAxes(profile, movie.scores),
          };

    res.json({
      locale,
      relaxedDuration,
      recipes: {
        recommended: present(recipes.recommended),
        conservative: present(recipes.conservative),
        experimental: present(recipes.experimental),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not build recommendations." });
  }
});