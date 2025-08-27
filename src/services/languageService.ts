import fs from 'fs';
import path from 'path';
import { LanguageCode } from '../types';
import { config } from '../config';

type LangMap = Record<string, LanguageCode>;

const STORAGE_DIR = path.resolve(process.cwd(), 'storage');
const PREFS_FILE = path.join(STORAGE_DIR, 'lang-prefs.json');

function ensureStorage() {
  if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true });
  if (!fs.existsSync(PREFS_FILE)) fs.writeFileSync(PREFS_FILE, JSON.stringify({}, null, 2));
}

export class LanguageService {
  private static cache: LangMap | null = null;

  static get(chatId: string): LanguageCode {
    ensureStorage();
    if (!this.cache) {
      const raw = fs.readFileSync(PREFS_FILE, 'utf-8');
      this.cache = raw ? (JSON.parse(raw) as LangMap) : {};
    }
    const map = this.cache as LangMap;
    return (map[chatId] as LanguageCode) || config.defaultLang;
  }

  static set(chatId: string, lang: LanguageCode) {
    ensureStorage();
    if (!this.cache) this.cache = {};
    this.cache[chatId] = lang;
    fs.writeFileSync(PREFS_FILE, JSON.stringify(this.cache, null, 2));
  }
}
