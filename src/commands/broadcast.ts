import { CommandDef } from '../types';
import { sendBroadcast } from '../services/broadcastService';

function normalizeAdmin(id: string): string {
  const trimmed = id.trim();
  if (/@c\.us$/.test(trimmed)) return trimmed;
  if (/^\d+$/.test(trimmed)) return `${trimmed}@c.us`;
  return trimmed;
}

const admins = (process.env.ADMINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map(normalizeAdmin);

export const broadcastCommand: CommandDef = {
  name: 'broadcast',
  descriptionKey: 'commands.broadcast.description',
  usage: '/broadcast <message>',
  async execute(ctx) {
    const sender = ctx.message.fromMe
      ? (await ctx.message.getContact()).id._serialized
      : ctx.message.author || ctx.message.from;

    if (!ctx.message.fromMe && !admins.includes(sender)) {
      await ctx.message.reply(ctx.t('commands.broadcast.not_allowed'));
      return;
    }

    const text = ctx.message.body.replace(/^\S+\s*/, '').trim();
    if (!text) {
      await ctx.message.reply(ctx.t('commands.broadcast.missing_arg'));
      return;
    }

    const { sent, total } = await sendBroadcast(ctx.client, text);
    await ctx.message.reply(ctx.t('commands.broadcast.done', { sent, total }));
  },
};
