import "dotenv/config";
import cors from "cors";
import express from "express";
import { flashcardsRouter } from "./routes/flashcards-routes.js";
import "./db.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_request, response) => {
  return response.json({ status: "ok" });
});

app.use(flashcardsRouter);

