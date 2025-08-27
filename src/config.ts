import dotenv from 'dotenv';
dotenv.config();

export const config = {
  botName: process.env.BOT_NAME || 'Pro WhatsApp Bot',
  prefix: process.env.CMD_PREFIX || '/',
  defaultLang: (process.env.DEFAULT_LANG || 'en').toLowerCase() as 'en' | 'ar',
  clientId: process.env.WWEBJS_CLIENT_ID || 'bot',
  logLevel: process.env.LOG_LEVEL || 'info',
  puppeteerExecutablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
  admins: (process.env.ADMINS || '').split(',').filter(Boolean).map(a => a.trim().includes('@') ? a.trim() : `${a.trim()}@c.us`),
};

