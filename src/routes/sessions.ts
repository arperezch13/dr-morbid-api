import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import type { RowDataPacket } from "mysql2";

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