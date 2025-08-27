import { CommandDef } from '../types';
import { AutoReplyManager } from '../services/autoReplyManager';
import { config } from '../config';

let autoReplyManager: AutoReplyManager | null = null;

export const setAutoReplyManager = (manager: AutoReplyManager) => {
  autoReplyManager = manager;
};

export const autoReplyCommand: CommandDef = {
  name: 'autoreply',
  descriptionKey: 'commands.autoreply.description',
  usage: '/autoreply <action> [params]',
  async execute(ctx) {
    if (!autoReplyManager) {
      await ctx.message.reply('Auto-reply system not initialized');
      return;
    }
    
    const contact = await ctx.message.getContact();
    const userId = contact.id._serialized;
    
    // Check if admin or message from self
    const isAdmin = config.admins.includes(userId) || ctx.message.fromMe;
    if (!isAdmin) {
      await ctx.message.reply('⛔ Admin only command');
      return;
    }
    
    const args = ctx.message.body.split(/\s+/).slice(1);
    const action = args[0]?.toLowerCase();
    
    switch (action) {
      case 'on':
      case 'enable':
        autoReplyManager.saveConfig({ enabled: true });
        await ctx.message.reply('✅ Auto-reply enabled');
        break;
        
      case 'off':
      case 'disable':
        autoReplyManager.saveConfig({ enabled: false });
        autoReplyManager.clearQueue();
        await ctx.message.reply('❌ Auto-reply disabled');
        break;
        
      case 'status':
        const status = autoReplyManager.getStatus();
        await ctx.message.reply(status);
        break;
        
      case 'message':
      case 'template':
        await handleTemplate(ctx, autoReplyManager, args.slice(1));
        break;
        
      case 'type':
        await handleType(ctx, autoReplyManager, args[1]);
        break;
        
      case 'delay':
        await handleDelay(ctx, autoReplyManager, args[1]);
        break;
        
      case 'hours':
        await handleActiveHours(ctx, autoReplyManager, args.slice(1));
        break;
        
      case 'exclude':
        await handleExclude(ctx, autoReplyManager, args.slice(1));
        break;
        
      case 'include':
        await handleInclude(ctx, autoReplyManager, args.slice(1));
        break;
        
      case 'test':
        await handleTest(ctx, autoReplyManager);
        break;
        
      default:
        await ctx.message.reply(getAutoReplyHelp());
    }
  },
};

async function handleTemplate(ctx: any, manager: AutoReplyManager, args: string[]) {
  if (args.length === 0) {
    await ctx.message.reply('Please provide a message template');
    return;
  }
  
  const template = args.join(' ');
  manager.saveConfig({ messageTemplate: template });
  await ctx.message.reply('✅ Auto-reply message updated');
}

async function handleType(ctx: any, manager: AutoReplyManager, type: string) {
  const validTypes = ['all', 'contacts', 'groups', 'private'];
  
  if (!validTypes.includes(type)) {
    await ctx.message.reply(`Invalid type. Use: ${validTypes.join(', ')}`);
    return;
  }
  
  manager.saveConfig({ replyType: type as any });
  await ctx.message.reply(`✅ Auto-reply type set to: ${type}`);
}

async function handleDelay(ctx: any, manager: AutoReplyManager, delayStr: string) {
  const delay = parseInt(delayStr);
  
  if (isNaN(delay) || delay < 0 || delay > 300) {
    await ctx.message.reply('Please provide a delay between 0 and 300 seconds');
    return;
  }
  
  manager.saveConfig({ replyDelay: delay });
  await ctx.message.reply(`✅ Auto-reply delay set to: ${delay} seconds`);
}

async function handleActiveHours(ctx: any, manager: AutoReplyManager, args: string[]) {
  if (args.length === 0) {
    manager.saveConfig({ activeHoursStart: undefined, activeHoursEnd: undefined });
    await ctx.message.reply('✅ Active hours restriction removed');
    return;
  }
  
  if (args.length !== 2) {
    await ctx.message.reply('Usage: /autoreply hours HH:MM HH:MM (start and end time)');
    return;
  }
  
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;
  
  if (!timeRegex.test(args[0]) || !timeRegex.test(args[1])) {
    await ctx.message.reply('Invalid time format. Use HH:MM (e.g., 09:00 17:00)');
    return;
  }
  
  manager.saveConfig({ 
    activeHoursStart: args[0],
    activeHoursEnd: args[1]
  });
  
  await ctx.message.reply(`✅ Active hours set: ${args[0]} - ${args[1]}`);
}

async function handleExclude(ctx: any, manager: AutoReplyManager, args: string[]) {
  if (args.length === 0) {
    await ctx.message.reply('Usage: /autoreply exclude <group|contact>');
    return;
  }
  
  const chat = await ctx.message.getChat();
  const chatId = chat.id._serialized;
  const type = chat.isGroup ? 'group' : 'contact';
  
  const config = manager.saveConfig({});
  
  if (type === 'group') {
    if (!config.excludeGroups.includes(chatId)) {
      config.excludeGroups.push(chatId);
      manager.saveConfig({ excludeGroups: config.excludeGroups });
      await ctx.message.reply('✅ This group excluded from auto-reply');
    } else {
      await ctx.message.reply('This group is already excluded');
    }
  } else {
    if (!config.excludeContacts.includes(chatId)) {
      config.excludeContacts.push(chatId);
      manager.saveConfig({ excludeContacts: config.excludeContacts });
      await ctx.message.reply('✅ This contact excluded from auto-reply');
    } else {
      await ctx.message.reply('This contact is already excluded');
    }
  }
}

async function handleInclude(ctx: any, manager: AutoReplyManager, args: string[]) {
  const chat = await ctx.message.getChat();
  const chatId = chat.id._serialized;
  const type = chat.isGroup ? 'group' : 'contact';
  
  const config = manager.saveConfig({});
  
  if (type === 'group') {
    const index = config.excludeGroups.indexOf(chatId);
    if (index > -1) {
      config.excludeGroups.splice(index, 1);
      manager.saveConfig({ excludeGroups: config.excludeGroups });
      await ctx.message.reply('✅ This group included in auto-reply');
    } else {
      await ctx.message.reply('This group is not excluded');
    }
  } else {
    const index = config.excludeContacts.indexOf(chatId);
    if (index > -1) {
      config.excludeContacts.splice(index, 1);
      manager.saveConfig({ excludeContacts: config.excludeContacts });
      await ctx.message.reply('✅ This contact included in auto-reply');
    } else {
      await ctx.message.reply('This contact is not excluded');
    }
  }
}

async function handleTest(ctx: any, manager: AutoReplyManager) {
  const config = manager.saveConfig({});
  
  if (!config.messageTemplate) {
    await ctx.message.reply('No auto-reply message set. Use /autoreply message <text>');
    return;
  }
  
  const contact = await ctx.message.getContact();
  let testMessage = config.messageTemplate;
  testMessage = testMessage.replace('{name}', contact.pushname || 'Friend');
  testMessage = testMessage.replace('{time}', new Date().toLocaleTimeString());
  testMessage = testMessage.replace('{date}', new Date().toLocaleDateString());
  
  await ctx.message.reply(`📝 Test Auto-Reply:\n\n${testMessage}`);
}

function getAutoReplyHelp(): string {
  return `🤖 *Auto-Reply Commands*

/autoreply on - Enable auto-reply
/autoreply off - Disable auto-reply
/autoreply status - View current settings
/autoreply message <text> - Set reply message
/autoreply type <all|contacts|groups|private> - Set reply type
/autoreply delay <seconds> - Set reply delay (0-300)
/autoreply hours HH:MM HH:MM - Set active hours
/autoreply hours - Remove active hours restriction
/autoreply exclude - Exclude current chat
/autoreply include - Include current chat
/autoreply test - Test the reply message

*Template Variables:*
{name} - Contact name
{time} - Current time
{date} - Current date

*Example:*
/autoreply message Hello {name}! I'm currently away and will respond as soon as possible.`;
}