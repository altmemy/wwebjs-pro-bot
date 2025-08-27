import { CommandDef } from '../types';
import { UserRepo } from '../repositories/userRepo';

export const optOutCommand: CommandDef = {
  name: 'optout',
  descriptionKey: 'commands.optout.description',
  usage: '/optout',
  async execute(ctx) {
    const contact = await ctx.message.getContact();
    UserRepo.upsert({ id: contact.id._serialized });
    UserRepo.setOpt(contact.id._serialized, false);
    await ctx.message.reply(ctx.t('commands.optout.ok'));
  },
};

