import { Message } from 'whatsapp-web.js';

/**
 * Detect view-once media across wwebjs versions and shapes
 * View-once messages can be detected through various properties depending on WhatsApp Web version
 */
export function isViewOnceMessage(msg: Message): boolean {
  const anyMsg = msg as any;
  
  // Check multiple possible indicators for view-once messages
  return (
    // Direct type check
    anyMsg?.type === 'view_once' ||
    
    // Standard isViewOnce property
    anyMsg?.isViewOnce === true ||
    
    // Internal data structure checks
    anyMsg?._data?.isViewOnce === true ||
    anyMsg?._data?.isViewOnceV2 === true ||
    anyMsg?._data?.isViewOnceV2Extension === true ||
    
    // Ephemeral media (view-once is a type of ephemeral)
    (msg.isEphemeral && msg.hasMedia) ||
    
    // Some versions use ephemeralDuration
    (anyMsg?.ephemeralDuration === 0 && msg.hasMedia) ||
    (anyMsg?._data?.ephemeralDuration === 0 && msg.hasMedia)
  );
}

