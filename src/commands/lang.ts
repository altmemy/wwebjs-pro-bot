import { CommandDef, LanguageCode } from '../types';
import { LanguageService } from '../services/languageService';

export const langCommand: CommandDef = {
  name: 'lang',
  descriptionKey: 'commands.lang.description',
  usage: '/lang en|ar',
  async execute(ctx) {
    const parts = ctx.message.body.trim().split(/\s+/);
    const lang = parts[1]?.toLowerCase() as LanguageCode | undefined;
    if (!lang) {
      await ctx.message.reply(ctx.t('commands.lang.missing_arg'));
      return;
    }
    if (!['en', 'ar'].includes(lang)) {
      await ctx.message.reply(ctx.t('commands.lang.unsupported'));
      return;
    }
    LanguageService.set(ctx.message.from, lang);
    if (lang === 'en') await ctx.message.reply(ctx.t('commands.lang.set_en'));
    else await ctx.message.reply(ctx.t('commands.lang.set_ar'));
  },
};

