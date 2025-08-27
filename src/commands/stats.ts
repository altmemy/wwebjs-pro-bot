import { CommandDef } from '../types';
import { UserRepo } from '../repositories/userRepo';
import { config } from '../config';

export const statsCommand: CommandDef = {
  name: 'stats',
  descriptionKey: 'commands.stats.description',
  usage: '/stats',
  async execute(ctx) {
    const contact = await ctx.message.getContact();
    const userId = contact.id._serialized;
    
    // Check if sender is admin or self
    const isAdmin = config.admins.includes(userId) || ctx.message.fromMe;
    
    if (!isAdmin) {
      await ctx.message.reply(ctx.t('errors.admin_only'));
      return;
    }
    
    const targetId = ctx.message.hasQuotedMsg 
      ? (await (await ctx.message.getQuotedMessage()).getContact()).id._serialized
      : userId;
    
    const user = UserRepo.get(targetId);
    if (!user) {
      await ctx.message.reply('User not found in database');
      return;
    }
    
    const locations = UserRepo.getUserLocations(targetId, 5);
    const groups = UserRepo.getUserGroups(targetId);
    const recentActivity = UserRepo.getRecentActivity(targetId, 10);
    const messageStats = UserRepo.getUserStats(targetId);
    
    let response = `📊 *User Stats*\n\n`;
    response += `👤 *Profile:*\n`;
    response += `• Name: ${user.name || 'Unknown'}\n`;
    response += `• Push Name: ${user.pushname || 'None'}\n`;
    response += `• Number: ${user.formatted_number || user.number || 'Unknown'}\n`;
    response += `• About: ${user.about || 'No status'}\n`;
    response += `• Business: ${user.is_business ? 'Yes' : 'No'}\n`;
    response += `• Contact: ${user.is_contact ? 'Yes' : 'No'}\n`;
    response += `• Messages: ${user.message_count}\n`;
    response += `• First Seen: ${user.first_seen ? new Date(user.first_seen).toLocaleString() : 'Unknown'}\n`;
    response += `• Last Seen: ${user.last_seen ? new Date(user.last_seen).toLocaleString() : 'Unknown'}\n\n`;
    
    if (locations.length > 0) {
      response += `📍 *Recent Locations (${locations.length}):*\n`;
      locations.forEach((loc, i) => {
        response += `${i + 1}. ${loc.address || `${loc.latitude}, ${loc.longitude}`}\n`;
        response += `   ${new Date(loc.timestamp).toLocaleString()}\n`;
      });
      response += `\n`;
    }
    
    if (groups.length > 0) {
      response += `👥 *Groups (${groups.length}):*\n`;
      groups.slice(0, 5).forEach(group => {
        response += `• ${group.group_name || group.group_id}\n`;
      });
      response += `\n`;
    }
    
    if (messageStats.length > 0) {
      response += `📈 *Message Types:*\n`;
      const typeCounts: Record<string, number> = {};
      messageStats.forEach(stat => {
        typeCounts[stat.message_type] = (typeCounts[stat.message_type] || 0) + stat.count;
      });
      Object.entries(typeCounts).forEach(([type, count]) => {
        response += `• ${type}: ${count}\n`;
      });
      response += `\n`;
    }
    
    if (recentActivity.length > 0) {
      response += `⚡ *Recent Activity:*\n`;
      recentActivity.slice(0, 5).forEach(activity => {
        response += `• ${activity.activity_type} - ${new Date(activity.timestamp).toLocaleString()}\n`;
      });
    }
    
    await ctx.message.reply(response);
  },
};