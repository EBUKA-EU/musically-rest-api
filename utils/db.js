import Database from "better-sqlite3";

export const db = Database('./database/chinook.sqlite', {fileMustExist: true});