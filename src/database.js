import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const directory = dirname(fileURLToPath(import.meta.url));
const dataDirectory = resolve(directory, "../data");
mkdirSync(dataDirectory, { recursive: true });

const database = new Database(resolve(dataDirectory, "preferences.db"));
database.pragma("journal_mode = WAL");
database.exec(`
  CREATE TABLE IF NOT EXISTS user_model_personalities (
    user_id TEXT PRIMARY KEY,
    style TEXT NOT NULL,
    verbosity TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )
`);

export const getUserPersonality = (userId) =>
  database
    .prepare("SELECT style, verbosity FROM user_model_personalities WHERE user_id = ?")
    .get(userId) ?? null;

export const setUserPersonality = (userId, style, verbosity) =>
  database
    .prepare(`
      INSERT INTO user_model_personalities (user_id, style, verbosity, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        style = excluded.style,
        verbosity = excluded.verbosity,
        updated_at = excluded.updated_at
    `)
    .run(userId, style, verbosity, Date.now()).changes;

export const resetUserPersonality = (userId) =>
  database
    .prepare("DELETE FROM user_model_personalities WHERE user_id = ?")
    .run(userId).changes;
