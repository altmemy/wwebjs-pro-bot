import { CommandDef } from '../types';
import { GroupManager } from '../services/groupManager';
import { config } from '../config';

let groupManager: GroupManager | null = null;

export const setGroupManager = (manager: GroupManager) => {
  groupManager = manager;
};

export const groupCommand: CommandDef = {
  name: 'group',
  descriptionKey: 'commands.group.description',
  usage: '/group <action> [params]',
  async execute(ctx) {
    if (!groupManager) {
      await ctx.message.reply('Group management not initialized');
      return;
    }
    
    const contact = await ctx.message.getContact();
    const userId = contact.id._serialized;
    const chat = await ctx.message.getChat();
    
    // Check if admin
    const isAdmin = config.admins.includes(userId) || ctx.message.fromMe;
    if (!isAdmin) {
      await ctx.message.reply('⛔ Admin only command');
      return;
    }
    
    const args = ctx.message.body.split(/\s+/).slice(1);
    const action = args[0]?.toLowerCase();
    
    if (!chat.isGroup && action !== 'list') {
      await ctx.message.reply('This command must be used in a group chat');
      return;
    }
    
    const groupId = chat.id._serialized;
    
    switch (action) {
      case 'settings':
        await handleSettings(ctx, groupManager, groupId, args.slice(1));
        break;
        
      case 'rules':
        await handleRules(ctx, groupManager, groupId, args.slice(1));
        break;
        
      case 'autoapprove':
        await handleAutoApprove(ctx, groupManager, groupId, args[1]);
        break;
        
      case 'location':
        await handleLocationRequirement(ctx, groupManager, groupId, args[1]);
        break;
        
      case 'intro':
        await handleIntroRequirement(ctx, groupManager, groupId, args[1]);
        break;
        
      case 'welcome':
        await handleWelcomeMessage(ctx, groupManager, groupId, args.slice(1));
        break;
        
      case 'stats':
        const stats = await groupManager.getGroupStats(groupId);
        await ctx.message.reply(stats);
        break;
        
      case 'warn':
        await handleWarn(ctx, groupManager, groupId, args.slice(1));
        break;
        
      case 'antispam':
        await handleAntiSpam(ctx, groupManager, groupId, args[1]);
        break;
        
      case 'list':
        await handleListGroups(ctx, groupManager);
        break;
        
      default:
        await ctx.message.reply(getGroupHelp());
    }
  },
};

async function handleSettings(ctx: any, manager: GroupManager, groupId: string, args: string[]) {
  const settings = manager.getSettings(groupId);
  
  if (args.length === 0) {
    // Show current settings
    let msg = '⚙️ *Group Settings*\n\n';
    msg += `✅ Auto-Approve: ${settings?.autoApproveJoins ? 'On' : 'Off'}\n`;
    msg += `📍 Location Required: ${settings?.requireLocation ? 'On' : 'Off'}\n`;
    msg += `📝 Introduction Required: ${settings?.requireIntroduction ? 'On' : 'Off'}\n`;
    msg += `📋 Send Rules on Join: ${settings?.sendRulesOnJoin ? 'On' : 'Off'}\n`;
    msg += `🤖 Auto-Reply: ${settings?.autoReplyEnabled ? 'On' : 'Off'}\n`;
    msg += `🚫 Anti-Spam: ${settings?.antiSpamEnabled ? 'On' : 'Off'}\n`;
    msg += `⚠️ Max Warnings: ${settings?.maxWarnings || 3}\n`;
    msg += `📸 Allow Media: ${settings?.allowMedia ? 'Yes' : 'No'}\n`;
    msg += `🔗 Allow Links: ${settings?.allowLinks ? 'Yes' : 'No'}\n`;
    msg += `↪️ Allow Forwards: ${settings?.allowForwards ? 'Yes' : 'No'}\n`;
    
    await ctx.message.reply(msg);
  }
}

async function handleRules(ctx: any, manager: GroupManager, groupId: string, args: string[]) {
  if (args.length === 0) {
    const settings = manager.getSettings(groupId);
    if (settings?.rules) {
      await ctx.message.reply(`📋 *Group Rules:*\n\n${settings.rules}`);
    } else {
      await ctx.message.reply('No rules set for this group');
    }
  } else {
    const rules = args.join(' ');
    manager.saveSettings(groupId, { rules });
    await ctx.message.reply('✅ Group rules updated');
  }
}

async function handleAutoApprove(ctx: any, manager: GroupManager, groupId: string, value: string) {
  const enabled = value === 'on' || value === 'true' || value === '1';
  manager.saveSettings(groupId, { autoApproveJoins: enabled });
  await ctx.message.reply(`✅ Auto-approve ${enabled ? 'enabled' : 'disabled'}`);
}

async function handleLocationRequirement(ctx: any, manager: GroupManager, groupId: string, value: string) {
  const enabled = value === 'on' || value === 'true' || value === '1';
  manager.saveSettings(groupId, { requireLocation: enabled });
  await ctx.message.reply(`📍 Location requirement ${enabled ? 'enabled' : 'disabled'}`);
}

async function handleIntroRequirement(ctx: any, manager: GroupManager, groupId: string, value: string) {
  const enabled = value === 'on' || value === 'true' || value === '1';
  manager.saveSettings(groupId, { requireIntroduction: enabled });
  await ctx.message.reply(`📝 Introduction requirement ${enabled ? 'enabled' : 'disabled'}`);
}

async function handleWelcomeMessage(ctx: any, manager: GroupManager, groupId: string, args: string[]) {
  if (args.length === 0) {
    const settings = manager.getSettings(groupId);
    if (settings?.joinWelcomeMessage) {
      await ctx.message.reply(`Current welcome message:\n${settings.joinWelcomeMessage}`);
    } else {
      await ctx.message.reply('No welcome message set');
    }
  } else {
    const message = args.join(' ');
    manager.saveSettings(groupId, { joinWelcomeMessage: message });
    await ctx.message.reply('✅ Welcome message updated');
  }
}

async function handleWarn(ctx: any, manager: GroupManager, groupId: string, args: string[]) {
  if (args.length < 2) {
    await ctx.message.reply('Usage: /group warn @user <reason>');
    return;
  }
  
  const mentions = await ctx.message.getMentions();
  if (mentions.length === 0) {
    await ctx.message.reply('Please mention the user to warn');
    return;
  }
  
  const userToWarn = mentions[0];
  const reason = args.slice(1).join(' ');
  const warnedBy = (await ctx.message.getContact()).id._serialized;
  
  await manager.addWarning(groupId, userToWarn.id._serialized, reason, warnedBy);
}

async function handleAntiSpam(ctx: any, manager: GroupManager, groupId: string, value: string) {
  const enabled = value === 'on' || value === 'true' || value === '1';
  manager.saveSettings(groupId, { antiSpamEnabled: enabled });
  await ctx.message.reply(`🚫 Anti-spam ${enabled ? 'enabled' : 'disabled'}`);
}

async function handleListGroups(ctx: any, manager: GroupManager) {
  const chats = await ctx.client.getChats();
  const groups = chats.filter((c: any) => c.isGroup);
  
  let msg = '📋 *Managed Groups:*\n\n';
  for (const group of groups) {
    const settings = manager.getSettings(group.id._serialized);
    const icon = settings ? '✅' : '❌';
    msg += `${icon} ${group.name}\n`;
  }
  
  await ctx.message.reply(msg);
}

function getGroupHelp(): string {
  return `🎛️ *Group Management Commands*

/group settings - View settings
/group rules [text] - Set/view rules
/group autoapprove on/off - Toggle auto-approve
/group location on/off - Require location
/group intro on/off - Require introduction
/group welcome [message] - Set welcome message
/group stats - View group statistics
/group warn @user <reason> - Warn a member
/group antispam on/off - Toggle anti-spam
/group list - List all groups

Use {name} in welcome message for member name`;
}