import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";

const conn = await mysql.createConnection({
host: process.env.DB_HOST,
port: Number(process.env.DB_PORT),
user: process.env.DB_USER,
password: process.env.DB_PASSWORD,
database: process.env.DB_NAME,
  multipleStatements: true, // permite varios CREATE TABLE por archivo
});

await conn.query(`
CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
`);

const [rows] = await conn.query("SELECT name FROM schema_migrations");
const applied = new Set((rows as { name: string }[]).map((r) => r.name));

const dir = path.join(process.cwd(), "migrations");
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

for (const file of files) {
if (applied.has(file)) continue;
const sql = await readFile(path.join(dir, file), "utf8");
await conn.query(sql);
await conn.query("INSERT INTO schema_migrations (name) VALUES (?)", [file]);
console.log(`Aplicada: ${file}`);
}

console.log("Migraciones al día.");
await conn.end();