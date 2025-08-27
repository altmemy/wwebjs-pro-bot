import { Client, Message } from 'whatsapp-web.js';

export type LanguageCode = 'en' | 'ar';

export interface CommandContext {
  client: Client;
  message: Message;
  prefix: string;
  lang: LanguageCode;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export interface CommandDef {
  name: string;
  descriptionKey: string; // i18n key
  usage?: string;
  execute: (ctx: CommandContext) => Promise<void> | void;
}

export interface User {
  id: string;
  name?: string;
  number?: string;
  pushname?: string;
  broadcast_opt_in: number;
  last_seen?: number;
  first_seen?: number;
  message_count: number;
  is_business: number;
  is_enterprise: number;
  is_contact: number;
  is_blocked: number;
  profile_pic_url?: string;
  about?: string;
  country_code?: string;
  formatted_number?: string;
  created_at: number;
  updated_at: number;
}

export interface UserLocation {
  id?: number;
  user_id: string;
  latitude: number;
  longitude: number;
  address?: string;
  timestamp: number;
}

export interface UserGroup {
  user_id: string;
  group_id: string;
  group_name?: string;
  joined_at: number;
}

export interface MessageStat {
  id?: number;
  user_id: string;
  message_type: string;
  date: string;
  count: number;
}

export interface UserActivity {
  id?: number;
  user_id: string;
  activity_type: string;
  activity_data?: string;
  timestamp: number;
}

