import { Client, Message } from 'whatsapp-web.js';
import { logger } from '../logger';
import { getDb } from '../db';

export interface AutoReplyConfig {
  id: string;
  enabled: boolean;
  replyType: 'all' | 'contacts' | 'groups' | 'private';
  messageTemplate: string;
  activeHoursStart?: string; // HH:MM format
  activeHoursEnd?: string;
  excludeGroups: string[];
  excludeContacts: string[];
  replyDelay: number; // seconds
  variables?: Record<string, string>;
}

export class AutoReplyManager {
  private client: Client;
  private config: AutoReplyConfig | null = null;
  private recentReplies: Map<string, number> = new Map(); // Track recent replies to avoid spam
  private replyQueue: Map<string, NodeJS.Timeout> = new Map();
  
  constructor(client: Client) {
    this.client = client;
    this.loadConfig();
  }
  
  private loadConfig() {
    try {
      const db = getDb();
      const row = db.prepare('SELECT * FROM auto_reply_settings WHERE id = ?').get('main') as any;
      
      if (row) {
        this.config = {
          id: row.id,
          enabled: row.enabled === 1,
          replyType: row.reply_type || 'all',
          messageTemplate: row.message_template || '',
          activeHoursStart: row.active_hours_start,
          activeHoursEnd: row.active_hours_end,
          excludeGroups: row.exclude_groups ? JSON.parse(row.exclude_groups) : [],
          excludeContacts: row.exclude_contacts ? JSON.parse(row.exclude_contacts) : [],
          replyDelay: row.reply_delay || 0
        };
      }
      
      db.close();
      logger.info('Auto-reply configuration loaded');
    } catch (err) {
      logger.error('Error loading auto-reply config: ' + String(err));
    }
  }
  
  saveConfig(config: Partial<AutoReplyConfig>) {
    const db = getDb();
    const now = Date.now();
    
    this.config = {
      id: 'main',
      enabled: false,
      replyType: 'all',
      messageTemplate: '',
      excludeGroups: [],
      excludeContacts: [],
      replyDelay: 0,
      ...this.config,
      ...config
    };
    
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO auto_reply_settings (
        id, enabled, reply_type, message_template,
        active_hours_start, active_hours_end,
        exclude_groups, exclude_contacts, reply_delay,
        created_at, updated_at
      ) VALUES (
        @id, @enabled, @replyType, @messageTemplate,
        @activeHoursStart, @activeHoursEnd,
        @excludeGroups, @excludeContacts, @replyDelay,
        @createdAt, @updatedAt
      )
    `);
    
    stmt.run({
      id: this.config.id,
      enabled: this.config.enabled ? 1 : 0,
      replyType: this.config.replyType,
      messageTemplate: this.config.messageTemplate,
      activeHoursStart: this.config.activeHoursStart || null,
      activeHoursEnd: this.config.activeHoursEnd || null,
      excludeGroups: JSON.stringify(this.config.excludeGroups),
      excludeContacts: JSON.stringify(this.config.excludeContacts),
      replyDelay: this.config.replyDelay,
      createdAt: now,
      updatedAt: now
    });
    
    db.close();
    logger.info('Auto-reply configuration saved');
    return this.config;
  }
  
  async shouldReply(message: Message): Promise<boolean> {
    if (!this.config?.enabled) return false;
    if (message.fromMe) return false;
    if (message.hasMedia && message.type !== 'image' && message.type !== 'document') return false;
    
    const chat = await message.getChat();
    const chatId = chat.id._serialized;
    
    // Check if in excluded list
    if (chat.isGroup && this.config.excludeGroups.includes(chatId)) return false;
    if (!chat.isGroup && this.config.excludeContacts.includes(chatId)) return false;
    
    // Check reply type
    if (this.config.replyType === 'groups' && !chat.isGroup) return false;
    if (this.config.replyType === 'private' && chat.isGroup) return false;
    if (this.config.replyType === 'contacts') {
      const contact = await message.getContact();
      if (!contact.isMyContact) return false;
    }
    
    // Check active hours
    if (this.config.activeHoursStart && this.config.activeHoursEnd) {
      if (!this.isWithinActiveHours()) return false;
    }
    
    // Check if we recently replied to this chat (avoid spam)
    const lastReply = this.recentReplies.get(chatId);
    if (lastReply) {
      const timeSinceReply = Date.now() - lastReply;
      if (timeSinceReply < 60000) return false; // Don't reply more than once per minute
    }
    
    return true;
  }
  
  private isWithinActiveHours(): boolean {
    if (!this.config?.activeHoursStart || !this.config.activeHoursEnd) return true;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMin] = this.config.activeHoursStart.split(':').map(Number);
    const [endHour, endMin] = this.config.activeHoursEnd.split(':').map(Number);
    
    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;
    
    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime;
    } else {
      // Handles overnight hours (e.g., 22:00 to 06:00)
      return currentTime >= startTime || currentTime <= endTime;
    }
  }
  
  async sendAutoReply(message: Message) {
    if (!this.config?.messageTemplate) return;
    
    const chat = await message.getChat();
    const chatId = chat.id._serialized;
    const contact = await message.getContact();
    
    // Cancel any pending reply for this chat
    if (this.replyQueue.has(chatId)) {
      clearTimeout(this.replyQueue.get(chatId)!);
    }
    
    // Process template variables
    let replyMessage = this.config.messageTemplate;
    replyMessage = replyMessage.replace('{name}', contact.pushname || contact.name || 'Friend');
    replyMessage = replyMessage.replace('{time}', new Date().toLocaleTimeString());
    replyMessage = replyMessage.replace('{date}', new Date().toLocaleDateString());
    
    // Add custom variables if any
    if (this.config.variables) {
      for (const [key, value] of Object.entries(this.config.variables)) {
        replyMessage = replyMessage.replace(`{${key}}`, value);
      }
    }
    
    // Schedule the reply
    const delay = (this.config.replyDelay || 0) * 1000;
    
    const timeout = setTimeout(async () => {
      try {
        await chat.sendMessage(replyMessage);
        this.recentReplies.set(chatId, Date.now());
        this.replyQueue.delete(chatId);
        
        logger.info(`Auto-reply sent to ${chatId}`);
        
        // Clean up old recent replies after 5 minutes
        setTimeout(() => {
          this.recentReplies.delete(chatId);
        }, 5 * 60 * 1000);
      } catch (err) {
        logger.error('Error sending auto-reply: ' + String(err));
      }
    }, delay);
    
    this.replyQueue.set(chatId, timeout);
  }
  
  getStatus(): string {
    if (!this.config) return 'Auto-reply not configured';
    
    let status = `🤖 *Auto-Reply Status*\n\n`;
    status += `Status: ${this.config.enabled ? '✅ Enabled' : '❌ Disabled'}\n`;
    status += `Type: ${this.config.replyType}\n`;
    status += `Delay: ${this.config.replyDelay}s\n`;
    
    if (this.config.activeHoursStart && this.config.activeHoursEnd) {
      status += `Active Hours: ${this.config.activeHoursStart} - ${this.config.activeHoursEnd}\n`;
      status += `Currently: ${this.isWithinActiveHours() ? '🟢 Active' : '🔴 Inactive'}\n`;
    }
    
    status += `\nExcluded Groups: ${this.config.excludeGroups.length}\n`;
    status += `Excluded Contacts: ${this.config.excludeContacts.length}\n`;
    
    if (this.config.messageTemplate) {
      status += `\n📝 Template:\n${this.config.messageTemplate}`;
    }
    
    return status;
  }
  
  clearQueue() {
    for (const timeout of this.replyQueue.values()) {
      clearTimeout(timeout);
    }
    this.replyQueue.clear();
    this.recentReplies.clear();
  }
}