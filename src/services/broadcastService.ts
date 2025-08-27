import { Client } from 'whatsapp-web.js';
import { UserRepo } from '../repositories/userRepo';
import { logger } from '../logger';

export async function sendBroadcast(client: Client, text: string) {
  const users = UserRepo.listOptedIn();
  logger.info({ count: users.length }, 'Broadcast start');
  let sent = 0;
  for (const u of users) {
    try {
      await client.sendMessage(u.id, text);
      sent++;
      await new Promise((r) => setTimeout(r, 300));
    } catch (err) {
      logger.warn({ err, to: u.id }, 'Broadcast send failed');
    }
  }
  logger.info({ sent, total: users.length }, 'Broadcast done');
  return { sent, total: users.length };
}

