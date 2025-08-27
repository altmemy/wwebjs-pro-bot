import { CommandDef } from '../types';

export const pingCommand: CommandDef = {
  name: 'ping',
  descriptionKey: 'commands.ping.description',
  usage: '/ping',
  async execute(ctx) {
    await ctx.message.reply(ctx.t('commands.ping.response'));
  },
};

