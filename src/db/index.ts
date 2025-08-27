import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';

const DB_DIR = path.resolve(process.cwd(), 'storage');
const DB_PATH = path.join(DB_DIR, 'bot.db');

export function getDb() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  return db;
}

