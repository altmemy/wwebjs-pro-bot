import { Message } from 'whatsapp-web.js';
import { getTranslator } from '../i18n';
import { isViewOnceMessage } from '../utils/message';

const GREETINGS_EN = [/^hi\b/i, /^hello\b/i, /^hey\b/i];
const GREETINGS_AR = [/^مرحبا/i, /^اهلا/i, /^السلام\s?عليكم/i];

export async function autoRespond(msg: Message) {
  const { t, lang } = getTranslator(msg.from);
  const body = (msg.body || '').trim();

  // Handle view-once media explicitly when detectable
  const isViewOnce = isViewOnceMessage(msg);
  if (isViewOnce) {
    await msg.reply(t('auto.image_ack'));
    return;
  }

  // Greeting
  const isGreeting = (lang === 'ar'
    ? GREETINGS_AR.some((r) => r.test(body))
    : GREETINGS_EN.some((r) => r.test(body)))
    || /\bhelp\b/i.test(body);
  if (isGreeting) {
    await msg.reply(t('auto.greeting'));
    return;
  }

  // Acks by type
  switch (msg.type) {
    case 'chat':
      await msg.reply(t('auto.text_ack'));
      break;
    case 'image':
      await msg.reply(t('auto.image_ack'));
      break;
    case 'video':
      await msg.reply(t('auto.video_ack'));
      break;
    case 'audio':
    case 'ptt':
      await msg.reply(t('auto.audio_ack'));
      break;
    case 'document':
      await msg.reply(t('auto.doc_ack'));
      break;
    case 'sticker':
      await msg.reply(t('auto.sticker_ack'));
      break;
    case 'location':
      await msg.reply(t('auto.location_ack'));
      break;
    default:
      await msg.reply(t('auto.generic_ack'));
  }
}
