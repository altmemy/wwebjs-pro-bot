import fs from 'fs';
import path from 'path';
import i18next, { TFunction } from 'i18next';
import Backend from 'i18next-fs-backend';
import { LanguageService } from '../services/languageService';
import { LanguageCode } from '../types';
import { config } from '../config';

const LOCALES_DIR = path.resolve(process.cwd(), 'locales');

let initialized = false;

export async function initI18n() {
  if (initialized) return;
  // Ensure locales exist
  if (!fs.existsSync(LOCALES_DIR)) throw new Error(`Locales directory missing at ${LOCALES_DIR}`);

  await i18next
    .use(Backend)
    .init({
      lng: config.defaultLang,
      fallbackLng: 'en',
      supportedLngs: ['en', 'ar'],
      initImmediate: false,
      backend: {
        loadPath: path.join(LOCALES_DIR, '{{lng}}/common.json'),
      },
      interpolation: { escapeValue: false },
      returnEmptyString: false,
    });
  initialized = true;
}

export function getTranslator(chatId?: string): { lang: LanguageCode; t: TFunction } {
  const lang = chatId ? LanguageService.get(chatId) : config.defaultLang;
  const t = i18next.getFixedT(lang);
  return { lang, t };
}
