import express from "express";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
res.json({ status: "ok", name: "dr-morbid-api" });
});

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => {
console.log(`Dr. Morbid API escuchando en http://localhost:${PORT}`);
});