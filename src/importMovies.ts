import "dotenv/config";
import mysql from "mysql2/promise";
import type { RowDataPacket } from "mysql2";
import { catalog, type CatalogMovie } from "./data/catalog.js";
import { getMovie, type TmdbMovie } from "./tmdb.js";

interface IdRow extends RowDataPacket {
  id: number;
}
interface AxisRow extends IdRow {
  code: string;
}

// 1) Pedimos todo a TMDB ANTES de tocar la base de datos
const fetched: { entry: CatalogMovie; es: TmdbMovie; en: TmdbMovie }[] = [];

for (const entry of catalog) {
  const [es, en] = await Promise.all([
    getMovie(entry.tmdbId, "es-ES"),
    getMovie(entry.tmdbId, "en-US"),
  ]);

  const year = Number(en.release_date.slice(0, 4));
  if (year !== entry.year) {
    throw new Error(
      `El id ${entry.tmdbId} (${entry.title}) es de ${year} en TMDB, no de ${entry.year}`
    );
  }

  console.log(`OK  ${entry.tmdbId}  ${es.title} / ${en.title} (${year})`);
  fetched.push({ entry, es, en });
}

// 2) Ahora sí, escribimos todo en una sola transacción
const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

await conn.beginTransaction();
try {
  const [axisRows] = await conn.query<AxisRow[]>("SELECT id, code FROM axes");
  const axisIds = new Map(axisRows.map((r) => [r.code, r.id]));

  for (const { entry, es, en } of fetched) {
    await conn.query(
      `INSERT INTO movies (tmdb_id, release_year, runtime_minutes, poster_path)
       VALUES (?, ?, ?, ?) AS new_row
       ON DUPLICATE KEY UPDATE
         release_year = new_row.release_year,
         runtime_minutes = new_row.runtime_minutes,
         poster_path = new_row.poster_path`,
      [entry.tmdbId, entry.year, en.runtime || null, en.poster_path]
    );
    const [rows] = await conn.query<IdRow[]>("SELECT id FROM movies WHERE tmdb_id = ?", [
      entry.tmdbId,
    ]);
    const movieId = rows[0].id;

    // Si TMDB no tiene sinopsis en español, usamos la inglesa
    const translations = [
      ["es", es.title, es.overview || en.overview],
      ["en", en.title, en.overview],
    ] as const;
    for (const [locale, title, overview] of translations) {
      await conn.query(
        `INSERT INTO movie_translations (movie_id, locale, title, overview)
         VALUES (?, ?, ?, ?) AS new_row
         ON DUPLICATE KEY UPDATE title = new_row.title, overview = new_row.overview`,
        [movieId, locale, title, overview]
      );
    }

    // Puntuaciones: borramos las de esta película y reinsertamos desde el catálogo
    await conn.query("DELETE FROM movie_axis_scores WHERE movie_id = ?", [movieId]);
    for (const [axisCode, score] of Object.entries(entry.scores)) {
      if (score === undefined) continue;
      const axisId = axisIds.get(axisCode);
      if (axisId === undefined) throw new Error(`Eje desconocido: ${axisCode}`);
      await conn.query(
        "INSERT INTO movie_axis_scores (movie_id, axis_id, score) VALUES (?, ?, ?)",
        [movieId, axisId, score]
      );
    }
  }

  await conn.commit();
  console.log(`Importadas ${fetched.length} películas.`);
} catch (error) {
  await conn.rollback();
  console.error("Importación fallida, cambios deshechos.", error);
  process.exitCode = 1;
} finally {
  await conn.end();
}