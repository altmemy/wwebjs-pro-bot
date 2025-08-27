import { getDb } from './index';

export function runMigrations() {
  const db = getDb();
  
  // Create main users table with enhanced fields
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      number TEXT,
      pushname TEXT,
      broadcast_opt_in INTEGER DEFAULT 0,
      last_seen INTEGER,
      first_seen INTEGER,
      message_count INTEGER DEFAULT 0,
      is_business INTEGER DEFAULT 0,
      is_enterprise INTEGER DEFAULT 0,
      is_contact INTEGER DEFAULT 0,
      is_blocked INTEGER DEFAULT 0,
      profile_pic_url TEXT,
      about TEXT,
      country_code TEXT,
      formatted_number TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      updated_at INTEGER DEFAULT (strftime('%s', 'now') * 1000)
    );
    
    CREATE TABLE IF NOT EXISTS user_locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      address TEXT,
      timestamp INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    
    CREATE TABLE IF NOT EXISTS user_groups (
      user_id TEXT NOT NULL,
      group_id TEXT NOT NULL,
      group_name TEXT,
      joined_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      PRIMARY KEY (user_id, group_id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    
    CREATE TABLE IF NOT EXISTS message_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      message_type TEXT,
      date TEXT,
      count INTEGER DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, message_type, date)
    );
    
    CREATE TABLE IF NOT EXISTS user_activity (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      activity_type TEXT,
      activity_data TEXT,
      timestamp INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    
    CREATE INDEX IF NOT EXISTS idx_users_last_seen ON users(last_seen);
    CREATE INDEX IF NOT EXISTS idx_users_broadcast ON users(broadcast_opt_in);
    CREATE INDEX IF NOT EXISTS idx_locations_user ON user_locations(user_id);
    CREATE INDEX IF NOT EXISTS idx_groups_user ON user_groups(user_id);
    CREATE INDEX IF NOT EXISTS idx_stats_user ON message_stats(user_id);
    CREATE INDEX IF NOT EXISTS idx_activity_user ON user_activity(user_id);
    
    -- Group management tables
    CREATE TABLE IF NOT EXISTS group_settings (
      group_id TEXT PRIMARY KEY,
      group_name TEXT,
      auto_approve_joins INTEGER DEFAULT 0,
      require_location INTEGER DEFAULT 0,
      require_introduction INTEGER DEFAULT 0,
      join_welcome_message TEXT,
      rules TEXT,
      rules_language TEXT DEFAULT 'en',
      send_rules_on_join INTEGER DEFAULT 1,
      auto_reply_enabled INTEGER DEFAULT 0,
      auto_reply_message TEXT,
      auto_reply_delay INTEGER DEFAULT 0,
      kick_inactive_days INTEGER,
      warn_before_kick INTEGER DEFAULT 1,
      max_warnings INTEGER DEFAULT 3,
      anti_spam_enabled INTEGER DEFAULT 0,
      max_messages_per_minute INTEGER,
      delete_spam_messages INTEGER DEFAULT 0,
      allow_media INTEGER DEFAULT 1,
      allow_links INTEGER DEFAULT 1,
      allow_forwards INTEGER DEFAULT 1,
      quiet_hours_start TEXT,
      quiet_hours_end TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      updated_at INTEGER DEFAULT (strftime('%s', 'now') * 1000)
    );
    
    CREATE TABLE IF NOT EXISTS pending_join_requests (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      user_name TEXT,
      user_number TEXT,
      request_time INTEGER,
      has_provided_location INTEGER DEFAULT 0,
      has_provided_intro INTEGER DEFAULT 0,
      location_data TEXT,
      intro_message TEXT,
      status TEXT DEFAULT 'pending',
      FOREIGN KEY (group_id) REFERENCES group_settings(group_id)
    );
    
    CREATE TABLE IF NOT EXISTS member_warnings (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      reason TEXT,
      warned_by TEXT,
      timestamp INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      FOREIGN KEY (group_id) REFERENCES group_settings(group_id)
    );
    
    CREATE TABLE IF NOT EXISTS auto_reply_settings (
      id TEXT PRIMARY KEY,
      enabled INTEGER DEFAULT 0,
      reply_type TEXT, -- 'all', 'contacts', 'groups', 'private'
      message_template TEXT,
      active_hours_start TEXT,
      active_hours_end TEXT,
      exclude_groups TEXT, -- JSON array of group IDs
      exclude_contacts TEXT, -- JSON array of contact IDs
      reply_delay INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      updated_at INTEGER DEFAULT (strftime('%s', 'now') * 1000)
    );
    
    CREATE INDEX IF NOT EXISTS idx_group_settings ON group_settings(group_id);
    CREATE INDEX IF NOT EXISTS idx_pending_requests ON pending_join_requests(group_id, status);
    CREATE INDEX IF NOT EXISTS idx_warnings_group ON member_warnings(group_id, user_id);
  `);
  
  db.close();
}

