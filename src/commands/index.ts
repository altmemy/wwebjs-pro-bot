import { CommandDef } from '../types';
import { helpCommand } from './help';
import { pingCommand } from './ping';
import { langCommand } from './lang';
import { broadcastCommand } from './broadcast';
import { optInCommand } from './optin';
import { optOutCommand } from './optout';
import { statsCommand } from './stats';
import { groupCommand } from './group';
import { autoReplyCommand } from './autoreply';

export class CommandRegistry {
  private commands = new Map<string, CommandDef>();

  constructor() {
    [
      helpCommand, 
      pingCommand, 
      langCommand, 
      optInCommand, 
      optOutCommand, 
      broadcastCommand, 
      statsCommand,
      groupCommand,
      autoReplyCommand
    ].forEach((cmd) => this.register(cmd));
  }

  register(cmd: CommandDef) {
    this.commands.set(cmd.name, cmd);
  }

  all(): CommandDef[] {
    return [...this.commands.values()];
  }

  get(name: string): CommandDef | undefined {
    return this.commands.get(name);
  }
}
