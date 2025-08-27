import path from 'path';
import { Client, LocalAuth, Message, GroupNotification } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { config } from './config';
import { logger } from './logger';
import { initI18n } from './i18n';
import { CommandRegistry } from './commands';
import { routeMessage } from './router/messageRouter';
import { runMigrations } from './db/migrations';
import { GroupManager } from './services/groupManager';
import { AutoReplyManager } from './services/autoReplyManager';
import { setGroupManager } from './commands/group';
import { setAutoReplyManager } from './commands/autoreply';

async function main() {
  logger.info({ bot: config.botName }, 'Starting bot');
  await initI18n();
  runMigrations();

  const client = new Client({
    authStrategy: new LocalAuth({
      clientId: config.clientId,
      dataPath: path.resolve(process.cwd(), 'storage', '.wwebjs_auth'),
    }),
    // Use local cache for web version to maintain session
    webVersionCache: { 
      type: 'local',
      path: path.resolve(process.cwd(), 'storage', '.wwebjs_cache'),
    },
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu'
      ],
      executablePath: config.puppeteerExecutablePath,
    },
  });

  const registry = new CommandRegistry();
  
  // Initialize managers
  const groupManager = new GroupManager(client);
  const autoReplyManager = new AutoReplyManager(client);
  
  // Set managers for commands
  setGroupManager(groupManager);
  setAutoReplyManager(autoReplyManager);

  client.on('qr', (qr) => {
    logger.info('Scan the QR code to authenticate');
    qrcode.generate(qr, { small: true });
  });

  client.on('authenticated', () => {
    logger.info('Client authenticated successfully');
  });

  client.on('ready', () => {
    logger.info('Client is ready');
    const info = client.info;
    logger.info({
      phoneNumber: info?.wid?.user,
      platform: info?.platform,
      pushname: info?.pushname
    }, 'WhatsApp connection established');
  });

  client.on('auth_failure', (msg) => {
    logger.error({ error: msg }, 'Authentication failure - will need to scan QR again');
  });

  client.on('disconnected', (reason) => {
    logger.warn({ reason }, 'Client disconnected');
    // Log specific disconnect reasons
    if (reason === 'LOGOUT' || reason === 'CONFLICT') {
      logger.info('Session invalidated - will need to re-authenticate');
    }
  });

  client.on('message', async (msg: Message) => {
    try {
      // Check for auto-reply first
      if (await autoReplyManager.shouldReply(msg)) {
        await autoReplyManager.sendAutoReply(msg);
      }
      
      // Process location for pending join requests
      if (msg.location) {
        await groupManager.processLocation(msg);
      }
      
      // Check for spam
      const isSpam = await groupManager.checkSpam(msg);
      if (isSpam) {
        logger.warn(`Spam detected from ${msg.from}`);
        // Handle spam as needed
      }
      
      // Normal message routing
      await routeMessage(client, msg, registry, groupManager, autoReplyManager);
    } catch (err) {
      logger.error({ err }, 'Error handling message');
    }
  });
  
  // Handle group notifications (member join/leave)
  client.on('group_join', async (notification: GroupNotification) => {
    try {
      logger.info(`New member joined group ${notification.chatId}`);
      const chat = await notification.getChat();
      if (chat.isGroup) {
        // Handle join request with group manager
        // Note: This is simplified - you may need to adjust based on actual API
        logger.info('Group join notification received');
      }
    } catch (err) {
      logger.error('Error handling group join: ' + String(err));
    }
  });
  
  client.on('group_leave', async (notification: GroupNotification) => {
    try {
      logger.info(`Member left group ${notification.chatId}`);
    } catch (err) {
      logger.error('Error handling group leave: ' + String(err));
    }
  });

  await client.initialize();
}

main().catch((err) => {
  logger.error({ err }, 'Fatal error');
  process.exit(1);
});
