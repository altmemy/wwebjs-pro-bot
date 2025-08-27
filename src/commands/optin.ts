import { CommandDef } from '../types';
import { UserRepo } from '../repositories/userRepo';

export const optInCommand: CommandDef = {
  name: 'optin',
  descriptionKey: 'commands.optin.description',
  usage: '/optin',
  async execute(ctx) {
    const contact = await ctx.message.getContact();
    UserRepo.upsert({ id: contact.id._serialized });
    UserRepo.setOpt(contact.id._serialized, true);
    await ctx.message.reply(ctx.t('commands.optin.ok'));
  },
};

