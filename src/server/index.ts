// src/server/index.ts
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { routeRequestSchema, routeResponseSchema } from "../types/api";
import chooseBestModelForPrompt from "../chooseBestModelForPrompt";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/route", async (req, res) => {
  const parsed = routeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
    return;
  }

  try {
    const { prompt } = parsed.data;
    const model = await chooseBestModelForPrompt(prompt);
    const payload = { model, response: "stubbed response" };
    const valid = routeResponseSchema.parse(payload);
    res.json(valid);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

if (process.env.NODE_ENV === "production") {
  const clientDir = path.resolve(__dirname, "../../dist");
  app.use(express.static(clientDir));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDir, "index.html"));
  });
}

const port = Number(process.env.PORT) || 8080;
app.listen(port);
