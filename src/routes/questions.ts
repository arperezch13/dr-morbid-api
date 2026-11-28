import { Router } from "express";
import { z } from "zod";
import type { RowDataPacket } from "mysql2";
import { pool } from "../db.js";

// Validamos el parámetro ?lang=. Si no viene, usamos "es".
const querySchema = z.object({
lang: z.enum(["es", "en"]).default("es"),
});

// Tipos de las filas que devuelve MySQL
interface QuestionRow extends RowDataPacket {
code: string;
position: number;
text: string;
}
interface OptionRow extends RowDataPacket {
question_code: string;
code: string;
text: string;
}

export const questionsRouter = Router();

questionsRouter.get("/", async (req, res) => {
const parsed = querySchema.safeParse(req.query);
if (!parsed.success) {
    res.status(400).json({ error: "Invalid lang. Use 'es' or 'en'." });
    return;
}
const { lang } = parsed.data;

try {
    const [questionRows] = await pool.query<QuestionRow[]>(
    `SELECT q.code, q.position, qt.text
    FROM questions q
    JOIN question_translations qt ON qt.question_id = q.id
    WHERE qt.locale = ?
    ORDER BY q.position`,
    [lang]
    );

    const [optionRows] = await pool.query<OptionRow[]>(
    `SELECT q.code AS question_code, o.code, ot.text
    FROM options o
    JOIN questions q ON q.id = o.question_id
    JOIN option_translations ot ON ot.option_id = o.id
    WHERE ot.locale = ?
    ORDER BY q.position, o.position`,
    [lang]
    );

    // Juntamos cada pregunta con sus opciones
    const questions = questionRows.map((q) => ({
    code: q.code,
    position: q.position,
    text: q.text,
    options: optionRows
        .filter((o) => o.question_code === q.code)
        .map((o) => ({ code: o.code, text: o.text })),
    }));

    res.json({ lang, questions });
} catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load questions." });
}
});