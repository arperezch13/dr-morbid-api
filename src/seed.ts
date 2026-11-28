import "dotenv/config";
import mysql from "mysql2/promise";
import { axes, questions } from "./data/questionnaire.js";
import { optionWeights } from "./data/weights.js";

const conn = await mysql.createConnection({
host: process.env.DB_HOST,
port: Number(process.env.DB_PORT),
user: process.env.DB_USER,
password: process.env.DB_PASSWORD,
database: process.env.DB_NAME,
});

// Tras un upsert no sabemos con seguridad el id de la fila, así que lo buscamos por su code
async function findId(sql: string, params: unknown[]): Promise<number> {
const [rows] = await conn.query(sql, params);
return (rows as { id: number }[])[0].id;
}

await conn.beginTransaction();
try {
  // Ejes: guardamos "code -> id" para usarlo al insertar los pesos
const axisIds = new Map<string, number>();
for (const code of axes) {
    await conn.query(
    "INSERT INTO axes (code) VALUES (?) ON DUPLICATE KEY UPDATE code = code",
    [code]
    );
    axisIds.set(code, await findId("SELECT id FROM axes WHERE code = ?", [code]));
}

const usedWeightKeys = new Set<string>();

for (const [i, q] of questions.entries()) {
    await conn.query(
    "INSERT INTO questions (code, position) VALUES (?, ?) AS new_row ON DUPLICATE KEY UPDATE position = new_row.position",
    [q.code, i + 1]
    );
    const questionId = await findId("SELECT id FROM questions WHERE code = ?", [q.code]);

    for (const [locale, text] of Object.entries(q.text)) {
    await conn.query(
        "INSERT INTO question_translations (question_id, locale, text) VALUES (?, ?, ?) AS new_row ON DUPLICATE KEY UPDATE text = new_row.text",
        [questionId, locale, text]
    );
    }

    for (const [j, o] of q.options.entries()) {
    await conn.query(
        "INSERT INTO options (question_id, code, position) VALUES (?, ?, ?) AS new_row ON DUPLICATE KEY UPDATE position = new_row.position",
        [questionId, o.code, j + 1]
    );
    const optionId = await findId(
        "SELECT id FROM options WHERE question_id = ? AND code = ?",
        [questionId, o.code]
    );

    for (const [locale, text] of Object.entries(o.text)) {
        await conn.query(
        "INSERT INTO option_translations (option_id, locale, text) VALUES (?, ?, ?) AS new_row ON DUPLICATE KEY UPDATE text = new_row.text",
        [optionId, locale, text]
        );
    }

      // Pesos: borramos los de esta opción y los reinsertamos desde el archivo
    const key = `${q.code}.${o.code}`;
    usedWeightKeys.add(key);
    await conn.query("DELETE FROM option_axis_weights WHERE option_id = ?", [optionId]);
    for (const [axisCode, weight] of Object.entries(optionWeights[key] ?? {})) {
        const axisId = axisIds.get(axisCode);
        if (axisId === undefined) throw new Error(`Eje desconocido: ${axisCode}`);
        await conn.query(
        "INSERT INTO option_axis_weights (option_id, axis_id, weight) VALUES (?, ?, ?)",
        [optionId, axisId, weight]
        );
    }
    }
}

  // Si hay una clave en weights.ts que no coincide con ninguna opción, es un error de escritura
const unknownKeys = Object.keys(optionWeights).filter((k) => !usedWeightKeys.has(k));
if (unknownKeys.length > 0) {
    throw new Error(`Pesos para opciones inexistentes: ${unknownKeys.join(", ")}`);
}

await conn.commit();
console.log("Seed aplicado.");
} catch (error) {
await conn.rollback();
console.error("Seed fallido, cambios deshechos.", error);
process.exitCode = 1;
} finally {
await conn.end();
}