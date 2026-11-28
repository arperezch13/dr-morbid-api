import "dotenv/config";
import express from "express";
import { pool } from "./db.js";
import { questionsRouter } from "./routes/questions.js";
import { sessionsRouter } from "./routes/sessions.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
res.json({ status: "ok", name: "dr-morbid-api" });
});

app.get("/health/db", async (_req, res) => {
try {
    await pool.query("SELECT 1");
    res.json({ db: "ok" });
} catch (error) {
    console.error(error);
    res.status(503).json({ db: "error" });
}
});

app.use("/questions", questionsRouter);

app.use("/sessions", sessionsRouter);

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => {
console.log(`Dr. Morbid API escuchando en http://localhost:${PORT}`);
});