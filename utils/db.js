import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

// DB_PATH lets the tests use a temporary copy instead of the real database
const dbPath = process.env.DB_PATH || fileURLToPath(new URL('../database/chinook.sqlite', import.meta.url));

export const db = Database(dbPath, {fileMustExist: true});
