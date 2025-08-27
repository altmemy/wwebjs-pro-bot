import { Client, GroupChat, GroupParticipant, Message, Contact } from 'whatsapp-web.js';
import { GroupSettings, PendingJoinRequest, MemberWarning } from '../types/group';
import { logger } from '../logger';
import { getDb } from '../db';
import { UserRepo } from '../repositories/userRepo';

export class GroupManager {
  private client: Client;
  private settings: Map<string, GroupSettings> = new Map();
  private pendingRequests: Map<string, PendingJoinRequest[]> = new Map();
  private warnings: Map<string, MemberWarning[]> = new Map();
  
  constructor(client: Client) {
    this.client = client;
    this.loadSettings();
  }
  
  // Load settings from database
  private loadSettings() {
    try {
      const db = getDb();
      const rows = db.prepare('SELECT * FROM group_settings').all() as GroupSettings[];
      rows.forEach(row => {
        this.settings.set(row.groupId, row);
      });
      db.close();
      logger.info(`Loaded settings for ${this.settings.size} groups`);
    } catch (err) {
      logger.error('Error loading group settings: ' + String(err));
    }
  }
  
  // Save settings to database
  saveSettings(groupId: string, settings: Partial<GroupSettings>) {
    const db = getDb();
    const existing = this.settings.get(groupId);
    const now = Date.now();
    
    const fullSettings: GroupSettings = {
      groupId,
      autoApproveJoins: false,
      requireLocation: false,
      requireIntroduction: false,
      sendRulesOnJoin: true,
      autoReplyEnabled: false,
      warnBeforeKick: true,
      maxWarnings: 3,
      antiSpamEnabled: false,
      deleteSpamMessages: false,
      allowMedia: true,
      allowLinks: true,
      allowForwards: true,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      ...existing,
      ...settings
    };
    
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO group_settings (
        group_id, group_name, auto_approve_joins, require_location, 
        require_introduction, join_welcome_message, rules, rules_language,
        send_rules_on_join, auto_reply_enabled, auto_reply_message, 
        auto_reply_delay, kick_inactive_days, warn_before_kick, max_warnings,
        anti_spam_enabled, max_messages_per_minute, delete_spam_messages,
        allow_media, allow_links, allow_forwards, quiet_hours_start,
        quiet_hours_end, created_at, updated_at
      ) VALUES (
        @groupId, @groupName, @autoApproveJoins, @requireLocation,
        @requireIntroduction, @joinWelcomeMessage, @rules, @rulesLanguage,
        @sendRulesOnJoin, @autoReplyEnabled, @autoReplyMessage,
        @autoReplyDelay, @kickInactiveDays, @warnBeforeKick, @maxWarnings,
        @antiSpamEnabled, @maxMessagesPerMinute, @deleteSpamMessages,
        @allowMedia, @allowLinks, @allowForwards, @quietHoursStart,
        @quietHoursEnd, @createdAt, @updatedAt
      )
    `);
    
    stmt.run({
      ...fullSettings,
      autoApproveJoins: fullSettings.autoApproveJoins ? 1 : 0,
      requireLocation: fullSettings.requireLocation ? 1 : 0,
      requireIntroduction: fullSettings.requireIntroduction ? 1 : 0,
      sendRulesOnJoin: fullSettings.sendRulesOnJoin ? 1 : 0,
      autoReplyEnabled: fullSettings.autoReplyEnabled ? 1 : 0,
      warnBeforeKick: fullSettings.warnBeforeKick ? 1 : 0,
      antiSpamEnabled: fullSettings.antiSpamEnabled ? 1 : 0,
      deleteSpamMessages: fullSettings.deleteSpamMessages ? 1 : 0,
      allowMedia: fullSettings.allowMedia ? 1 : 0,
      allowLinks: fullSettings.allowLinks ? 1 : 0,
      allowForwards: fullSettings.allowForwards ? 1 : 0
    });
    
    db.close();
    this.settings.set(groupId, fullSettings);
    return fullSettings;
  }
  
  // Get settings for a group
  getSettings(groupId: string): GroupSettings | undefined {
    return this.settings.get(groupId);
  }
  
  // Handle new member join request
  async handleJoinRequest(groupId: string, participant: GroupParticipant) {
    const settings = this.settings.get(groupId);
    if (!settings) return;
    
    const userId = participant.id._serialized;
    const contact = await this.client.getContactById(userId);
    
    const request: PendingJoinRequest = {
      id: `${groupId}_${userId}_${Date.now()}`,
      groupId,
      userId,
      userName: contact.pushname || contact.name,
      userNumber: contact.number || userId,
      requestTime: Date.now(),
      hasProvidedLocation: false,
      hasProvidedIntro: false,
      status: 'pending'
    };
    
    // Store pending request
    if (!this.pendingRequests.has(groupId)) {
      this.pendingRequests.set(groupId, []);
    }
    this.pendingRequests.get(groupId)?.push(request);
    
    // Auto-approve if enabled
    if (settings.autoApproveJoins && !settings.requireLocation && !settings.requireIntroduction) {
      await this.approveJoinRequest(request.id);
      return;
    }
    
    // Send requirements message
    const chat = await this.client.getChatById(groupId) as GroupChat;
    let requirementsMsg = `Welcome @${contact.number}!\n\n`;
    
    if (settings.requireLocation) {
      requirementsMsg += '📍 Please share your location to join this group.\n';
    }
    
    if (settings.requireIntroduction) {
      requirementsMsg += '📝 Please introduce yourself to join this group.\n';
    }
    
    requirementsMsg += '\nYou have 5 minutes to complete the requirements.';
    
    await chat.sendMessage(requirementsMsg);
    
    // Set timeout to expire request
    setTimeout(() => {
      const req = this.pendingRequests.get(groupId)?.find(r => r.id === request.id);
      if (req && req.status === 'pending') {
        req.status = 'expired';
        this.removeParticipant(groupId, userId, 'Requirements not completed in time');
      }
    }, 5 * 60 * 1000); // 5 minutes
  }
  
  // Process location from pending member
  async processLocation(message: Message) {
    if (!message.location || !message.fromMe) return;
    
    const chat = await message.getChat();
    if (!chat.isGroup) return;
    
    const groupId = chat.id._serialized;
    const userId = message.from;
    const pendingList = this.pendingRequests.get(groupId);
    
    if (!pendingList) return;
    
    const request = pendingList.find(r => r.userId === userId && r.status === 'pending');
    if (!request) return;
    
    // Update request with location
    request.hasProvidedLocation = true;
    request.locationData = {
      latitude: typeof message.location.latitude === 'number' ? message.location.latitude : parseFloat(String(message.location.latitude)),
      longitude: typeof message.location.longitude === 'number' ? message.location.longitude : parseFloat(String(message.location.longitude)),
      address: message.location.description
    };
    
    // Check if all requirements met
    await this.checkRequirements(request);
  }
  
  // Check if all requirements are met
  private async checkRequirements(request: PendingJoinRequest) {
    const settings = this.settings.get(request.groupId);
    if (!settings) return;
    
    const locationOk = !settings.requireLocation || request.hasProvidedLocation;
    const introOk = !settings.requireIntroduction || request.hasProvidedIntro;
    
    if (locationOk && introOk) {
      await this.approveJoinRequest(request.id);
    }
  }
  
  // Approve join request
  async approveJoinRequest(requestId: string) {
    const request = Array.from(this.pendingRequests.values())
      .flat()
      .find(r => r.id === requestId);
      
    if (!request) return;
    
    request.status = 'approved';
    
    const settings = this.settings.get(request.groupId);
    const chat = await this.client.getChatById(request.groupId) as GroupChat;
    const contact = await this.client.getContactById(request.userId);
    
    // Send welcome message
    if (settings?.joinWelcomeMessage) {
      await chat.sendMessage(settings.joinWelcomeMessage.replace('{name}', contact.pushname || 'Member'));
    }
    
    // Send rules if enabled
    if (settings?.sendRulesOnJoin && settings.rules) {
      await chat.sendMessage(`📋 *Group Rules:*\n\n${settings.rules}`);
    }
    
    logger.info(`Approved join request for ${request.userName} in group ${request.groupId}`);
  }
  
  // Remove participant from group
  async removeParticipant(groupId: string, userId: string, reason?: string) {
    try {
      const chat = await this.client.getChatById(groupId) as GroupChat;
      await chat.removeParticipants([userId]);
      
      if (reason) {
        await chat.sendMessage(`User removed: ${reason}`);
      }
      
      logger.info(`Removed ${userId} from ${groupId}: ${reason}`);
    } catch (err) {
      logger.error('Error removing participant: ' + String(err));
    }
  }
  
  // Add warning to member
  async addWarning(groupId: string, userId: string, reason: string, warnedBy: string) {
    const warning: MemberWarning = {
      id: `${Date.now()}`,
      groupId,
      userId,
      reason,
      warnedBy,
      timestamp: Date.now()
    };
    
    if (!this.warnings.has(groupId)) {
      this.warnings.set(groupId, []);
    }
    
    this.warnings.get(groupId)?.push(warning);
    
    const settings = this.settings.get(groupId);
    const userWarnings = this.warnings.get(groupId)?.filter(w => w.userId === userId) || [];
    
    if (settings && userWarnings.length >= settings.maxWarnings) {
      await this.removeParticipant(groupId, userId, `Exceeded maximum warnings (${settings.maxWarnings})`);
    } else {
      const chat = await this.client.getChatById(groupId) as GroupChat;
      const contact = await this.client.getContactById(userId);
      await chat.sendMessage(
        `⚠️ Warning ${userWarnings.length}/${settings?.maxWarnings || 3} for @${contact.number}: ${reason}`
      );
    }
  }
  
  // Check for spam
  async checkSpam(message: Message): Promise<boolean> {
    const chat = await message.getChat();
    if (!chat.isGroup) return false;
    
    const settings = this.settings.get(chat.id._serialized);
    if (!settings?.antiSpamEnabled || !settings.maxMessagesPerMinute) return false;
    
    // Implement spam detection logic here
    // This is a placeholder - you'd want to track message frequency
    
    return false;
  }
  
  // Get group statistics
  async getGroupStats(groupId: string): Promise<string> {
    const chat = await this.client.getChatById(groupId) as GroupChat;
    const participants = await chat.participants;
    const settings = this.settings.get(groupId);
    
    let stats = `📊 *Group Statistics*\n\n`;
    stats += `👥 Total Members: ${participants.length}\n`;
    stats += `⚙️ Auto-Approve: ${settings?.autoApproveJoins ? 'Yes' : 'No'}\n`;
    stats += `📍 Location Required: ${settings?.requireLocation ? 'Yes' : 'No'}\n`;
    stats += `📝 Introduction Required: ${settings?.requireIntroduction ? 'Yes' : 'No'}\n`;
    stats += `🤖 Auto-Reply: ${settings?.autoReplyEnabled ? 'Yes' : 'No'}\n`;
    stats += `🚫 Anti-Spam: ${settings?.antiSpamEnabled ? 'Yes' : 'No'}\n`;
    
    const pendingCount = this.pendingRequests.get(groupId)?.filter(r => r.status === 'pending').length || 0;
    stats += `\n⏳ Pending Requests: ${pendingCount}`;
    
    return stats;
  }
}