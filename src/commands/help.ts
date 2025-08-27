import { CommandDef } from '../types';

export const helpCommand: CommandDef = {
  name: 'help',
  descriptionKey: 'commands.help.description',
  usage: '/help',
  async execute(ctx) {
    const lines: string[] = [];
    lines.push(ctx.t('commands.help.title', { bot: ctx.t('app.name') }));
    lines.push('');
    for (const cmd of ['help', 'ping', 'lang', 'optin', 'optout', 'broadcast']) {
      if (cmd === 'help') {
        lines.push(`• /help — ${ctx.t('commands.help.description')}`);
      } else if (cmd === 'ping') {
        lines.push(`• /ping — ${ctx.t('commands.ping.description')}`);
      } else if (cmd === 'lang') {
        lines.push(`• /lang en|ar — ${ctx.t('commands.lang.description')}`);
      } else if (cmd === 'optin') {
        lines.push(`• /optin — ${ctx.t('commands.optin.description')}`);
      } else if (cmd === 'optout') {
        lines.push(`• /optout — ${ctx.t('commands.optout.description')}`);
      } else if (cmd === 'broadcast') {
        lines.push(`• /broadcast <msg> — ${ctx.t('commands.broadcast.description')}`);
      }
    }
    await ctx.message.reply(lines.join('\n'));
  },
};
