import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const databaseUrl = process.env.DATABASE_URL ?? "./data/flashflow.db";
const resolvedPath = path.resolve(process.cwd(), databaseUrl);

fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

export const db = new Database(resolvedPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS flashcards (
    id TEXT PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT NOT NULL,
    owner TEXT,
    created_at TEXT NOT NULL
  )
`);

// Ensure owner column exists for older databases
try {
  db.exec(`ALTER TABLE flashcards ADD COLUMN owner TEXT`);
} catch {
  // ignore if column already exists
}

