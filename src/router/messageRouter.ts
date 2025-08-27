import { Client, Message, Location, GroupChat } from 'whatsapp-web.js';
import { config } from '../config';
import { CommandRegistry } from '../commands';
import { getTranslator } from '../i18n';
import { autoRespond } from '../services/autoResponder';
import { UserRepo } from '../repositories/userRepo';
import { logger } from '../logger';
import { isViewOnceMessage } from '../utils/message';

async function logFullMessageDetails(client: Client, message: Message) {
  try {
    const contact = await message.getContact();
    const chat = await message.getChat();
    
    // Comprehensive logging
    console.log('\n' + '='.repeat(80));
    console.log('📨 NEW MESSAGE RECEIVED');
    console.log('='.repeat(80));
    
    // Message Details
    console.log('\n📋 MESSAGE DETAILS:');
    console.log('  ID:', message.id);
    console.log('  Type:', message.type);
    console.log('  From:', message.from);
    console.log('  To:', message.to);
    console.log('  Author:', message.author);
    console.log('  Body:', message.body);
    console.log('  Is Forwarded:', message.isForwarded);
    console.log('  Is Status:', message.isStatus);
    console.log('  Is Starred:', message.isStarred);
    console.log('  From Me:', message.fromMe);
    console.log('  Has Media:', message.hasMedia);
    console.log('  Is Ephemeral:', message.isEphemeral);
    console.log('  Has Quoted Message:', message.hasQuotedMsg);
    console.log('  Duration (if audio/video):', message.duration);
    console.log('  Timestamp:', new Date(message.timestamp * 1000).toISOString());
    console.log('  ACK Status:', message.ack);
    console.log('  Is Group Message:', chat.isGroup);
    
    // View Once Message Detection
    // Note: isViewOnce is for sending, isEphemeral is for received messages
    // View-once media are ephemeral messages with media
    const isViewOnceMsg = message.isEphemeral && message.hasMedia;
                          
    if (isViewOnceMsg) {
      console.log('\n⚠️ VIEW ONCE MESSAGE DETECTED:');
      console.log('  This is a view-once message (photo/video)');
      console.log('  Has Media:', message.hasMedia);
      console.log('  Type:', message.type);
      
      // Try to download the media before it disappears
      if (message.hasMedia) {
        try {
          const media = await message.downloadMedia();
          console.log('  Media Downloaded Successfully!');
          console.log('    Mimetype:', media?.mimetype);
          console.log('    Filename:', media?.filename);
          console.log('    Size:', media?.filesize);
          console.log('    Data available:', !!media?.data);
        } catch (err) {
          console.log('  Failed to download view-once media:', err);
        }
      }
    }
    
    // Location Details (if location message)
    if (message.location) {
      console.log('\n📍 LOCATION DATA:');
      console.log('  Raw Location Object:', JSON.stringify(message.location, null, 2));
      console.log('  Latitude:', message.location.latitude);
      console.log('  Longitude:', message.location.longitude);
      console.log('  Description:', message.location.description);
      console.log('  Address:', message.location.address);
      console.log('  Name:', message.location.name);
      console.log('  URL:', message.location.url);
    }
    
    // Contact/User Details
    console.log('\n👤 USER DETAILS:');
    console.log('  Contact ID:', contact.id._serialized);
    console.log('  Contact Number:', contact.number);
    console.log('  Contact Name:', contact.name);
    console.log('  Push Name:', contact.pushname);
    console.log('  Short Name:', contact.shortName);
    console.log('  Is Business:', contact.isBusiness);
    console.log('  Is Enterprise:', contact.isEnterprise);
    console.log('  Is Group:', contact.isGroup);
    console.log('  Is User:', contact.isUser);
    console.log('  Is Me:', contact.isMe);
    console.log('  Is My Contact:', contact.isMyContact);
    console.log('  Is WA Contact:', contact.isWAContact);
    console.log('  Is Blocked:', contact.isBlocked);
    
    // Chat Details
    console.log('\n💬 CHAT DETAILS:');
    console.log('  Chat ID:', chat.id._serialized);
    console.log('  Chat Name:', chat.name);
    console.log('  Is Group:', chat.isGroup);
    console.log('  Is Read Only:', chat.isReadOnly);
    console.log('  Is Muted:', chat.isMuted);
    console.log('  Unread Count:', chat.unreadCount);
    
    // Group Details (if group)
    if (chat.isGroup) {
      const groupChat = chat as GroupChat;
      const participants = await groupChat.participants;
      console.log('\n👥 GROUP INFO:');
      console.log('  Group Name:', groupChat.name);
      console.log('  Group Description:', groupChat.description);
      console.log('  Participant Count:', participants.length);
      console.log('  Created At:', groupChat.createdAt);
      console.log('  Owner:', groupChat.owner);
    }
    
    // Check ephemeral properties (view-once is a type of ephemeral)
    console.log('\n🔎 EPHEMERAL/VIEW-ONCE DETECTION:');
    console.log('  message.isEphemeral:', message.isEphemeral);
    console.log('  message.hasMedia:', message.hasMedia);
    console.log('  Is View-Once (ephemeral + media):', message.isEphemeral && message.hasMedia);
    console.log('  message._data?.isEphemeral:', (message as any)._data?.isEphemeral);
    console.log('  message._data?.ephemeralDuration:', (message as any)._data?.ephemeralDuration);
    
    // Raw Message Object (for debugging)
    console.log('\n🔍 RAW MESSAGE OBJECT:');
    console.log(JSON.stringify(message, (key, value) => {
      if (typeof value === 'bigint') return value.toString();
      if (typeof value === 'function') return '[Function]';
      if (value instanceof Buffer) return '[Buffer]';
      return value;
    }, 2));
    
    // Also log the internal _data object which might have more properties
    console.log('\n🔍 RAW MESSAGE._DATA OBJECT:');
    console.log(JSON.stringify((message as any)._data, null, 2));
    
    console.log('\n' + '='.repeat(80) + '\n');
    
  } catch (err) {
    console.error('Error logging message details:', err);
  }
}

async function trackUser(client: Client, message: Message) {
  try {
    const contact = await message.getContact();
    const chat = await message.getChat();
    const id = contact.id._serialized; // e.g., 123@c.us
    
    // Get extended contact information
    let profilePicUrl: string | undefined;
    let about: string | undefined;
    
    try {
      profilePicUrl = await client.getProfilePicUrl(contact.id._serialized);
    } catch (err) {
      // Profile pic might not be available
    }
    
    try {
      const aboutText = await contact.getAbout();
      about = aboutText || undefined;
    } catch (err) {
      // About might not be available
    }
    
    // Get formatted number and country code
    let countryCode: string | undefined;
    let formattedNumber: string | undefined;
    
    try {
      countryCode = await contact.getCountryCode();
      formattedNumber = await contact.getFormattedNumber();
    } catch (err) {
      // These might not be available
    }
    
    // Update user information
    UserRepo.upsert({
      id,
      name: contact.name || undefined,
      number: contact.number || undefined,
      pushname: contact.pushname || undefined,
      is_business: contact.isBusiness ? 1 : 0,
      is_enterprise: contact.isEnterprise ? 1 : 0,
      is_contact: contact.isMyContact ? 1 : 0,
      is_blocked: contact.isBlocked ? 1 : 0,
      profile_pic_url: profilePicUrl,
      about: about,
      country_code: countryCode,
      formatted_number: formattedNumber
    });
    
    // Track message statistics
    const messageType = message.type || 'text';
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    UserRepo.updateMessageStats({
      user_id: id,
      message_type: messageType,
      date: today,
      count: 1
    });
    
    // Track location if message contains location
    if (message.type === 'location' && message.location) {
      logger.info(`Location message detected for user ${id}`);
      console.log('📍 PROCESSING LOCATION FOR STORAGE:');
      console.log('  Type of latitude:', typeof message.location.latitude);
      console.log('  Type of longitude:', typeof message.location.longitude);
      
      try {
        const loc = message.location;
        // The Location object should have number properties based on docs
        // But we'll handle both cases to be safe
        let lat: number;
        let lng: number;
        
        if (typeof loc.latitude === 'number' && typeof loc.longitude === 'number') {
          lat = loc.latitude;
          lng = loc.longitude;
        } else {
          // If they're strings (shouldn't be according to docs, but just in case)
          lat = parseFloat(String(loc.latitude));
          lng = parseFloat(String(loc.longitude));
        }
        
        console.log('  Parsed latitude:', lat);
        console.log('  Parsed longitude:', lng);
        
        if (!isNaN(lat) && !isNaN(lng)) {
          UserRepo.saveLocation({
            user_id: id,
            latitude: lat,
            longitude: lng,
            address: loc.address || loc.description || loc.name || undefined,
            timestamp: Date.now()
          });
          
          UserRepo.logActivity({
            user_id: id,
            activity_type: 'location_shared',
            activity_data: JSON.stringify({
              lat: lat,
              lng: lng,
              address: loc.address,
              description: loc.description,
              name: loc.name,
              url: loc.url
            }),
            timestamp: Date.now()
          });
          
          logger.info(`Location saved successfully for user ${id}: ${lat}, ${lng}`);
          console.log('✅ Location saved to database');
        } else {
          logger.warn(`Invalid location coordinates for user ${id}: ${lat}, ${lng}`);
          console.log('❌ Invalid coordinates, not saved');
        }
      } catch (locErr) {
        logger.error('Error processing location: ' + String(locErr));
        console.error('❌ Error processing location:', locErr);
      }
    }
    
    // Track group membership if message is from a group
    if (chat.isGroup) {
      const groupChat = chat as GroupChat;
      UserRepo.saveGroup({
        user_id: id,
        group_id: chat.id._serialized,
        group_name: chat.name,
        joined_at: Date.now()
      });
    }
    
    // Log activity based on message type
    let activityType = 'message_sent';
    let activityData: any = { type: messageType };
    
    if (message.hasMedia) {
      activityType = 'media_shared';
      const media = await message.downloadMedia();
      activityData = {
        mimetype: media?.mimetype,
        filename: media?.filename,
        filesize: media?.filesize
      };
    } else if (message.type === 'ptt') {
      activityType = 'voice_message';
      activityData = { duration: message.duration };
    } else if (message.type === 'document') {
      activityType = 'document_shared';
    }
    
    UserRepo.logActivity({
      user_id: id,
      activity_type: activityType,
      activity_data: JSON.stringify(activityData),
      timestamp: Date.now()
    });
    
  } catch (err) {
    logger.error('Error tracking user: ' + String(err));
  }
}

export async function routeMessage(client: Client, message: Message, registry: CommandRegistry, groupManager?: any, autoReplyManager?: any) {
  // Log full message details to console
  await logFullMessageDetails(client, message);
  
  // Robust view-once detection across wwebjs versions
  const isViewOnce = isViewOnceMessage(message);
  
  // Special handling for view-once messages
  if (isViewOnce) {
    console.log('\n🔒 HANDLING VIEW-ONCE MESSAGE');
    console.log('  Message is ephemeral (disappearing):', message.isEphemeral);
    console.log('  Message has media:', message.hasMedia);
    console.log('  Message type:', message.type);
    console.log('  detectedByHelper(isViewOnce):', isViewOnce);
    
    // For view-once messages with media, we need to handle them differently
    // because the body might be empty or just contain a caption
    if (message.hasMedia) {
      try {
        // Download the media immediately before it disappears
        const media = await message.downloadMedia();
        console.log('✅ View-once media captured successfully');
        
        // Log the view-once activity
        const contact = await message.getContact();
        UserRepo.logActivity({
          user_id: contact.id._serialized,
          activity_type: 'view_once_received',
          activity_data: JSON.stringify({
            mimetype: media?.mimetype,
            size: media?.filesize,
            hasData: !!media?.data
          }),
          timestamp: Date.now()
        });
        
        // If there's a caption, it might contain a command
        const caption = message.body || '';
        if (caption && caption.trim().startsWith(config.prefix)) {
          console.log('📝 View-once message contains a command in caption:', caption);
          // Continue to process the command below
        } else {
          // Auto-respond to view-once media
          await message.reply('View-once media received! 📸');
        }
      } catch (err) {
        console.error('Failed to handle view-once message:', err);
      }
    }
  }
  
  // Track user data
  await trackUser(client, message);

  const body = (message.body || '').trim();
  if (body.startsWith(config.prefix)) {
    const { t, lang } = getTranslator(message.from);
    const [rawName] = body.slice(config.prefix.length).split(/\s+/);
    const name = (rawName || '').toLowerCase();
    const cmd = registry.get(name);
    if (!cmd) {
      await message.reply(t('errors.unknown_command', { cmd: name }));
      return;
    }
    
    // Log command usage
    const contact = await message.getContact();
    UserRepo.logActivity({
      user_id: contact.id._serialized,
      activity_type: 'command_executed',
      activity_data: JSON.stringify({ command: name }),
      timestamp: Date.now()
    });
    
    await cmd.execute({ client, message, prefix: config.prefix, lang, t });
    return;
  }

  // Not a command: auto-responder by type
  await autoRespond(message);
}
