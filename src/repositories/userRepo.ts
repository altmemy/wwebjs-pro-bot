import { getDb } from '../db';
import { User, UserLocation, UserGroup, MessageStat, UserActivity } from '../types';

export class UserRepo {
  static upsert(user: Partial<User> & { id: string }) {
    const db = getDb();
    const now = Date.now();
    
    // Check if user exists for first_seen
    const existing = db.prepare('SELECT id, first_seen, message_count FROM users WHERE id = ?').get(user.id) as User | undefined;
    
    const stmt = db.prepare(`
      INSERT INTO users (
        id, name, number, pushname, last_seen, first_seen, message_count,
        is_business, is_enterprise, is_contact, is_blocked,
        profile_pic_url, about, country_code, formatted_number,
        created_at, updated_at
      )
      VALUES (
        @id, @name, @number, @pushname, @last_seen, @first_seen, @message_count,
        @is_business, @is_enterprise, @is_contact, @is_blocked,
        @profile_pic_url, @about, @country_code, @formatted_number,
        @created_at, @updated_at
      )
      ON CONFLICT(id) DO UPDATE SET
        name = COALESCE(excluded.name, name),
        number = COALESCE(excluded.number, number),
        pushname = COALESCE(excluded.pushname, pushname),
        last_seen = excluded.last_seen,
        message_count = excluded.message_count,
        is_business = COALESCE(excluded.is_business, is_business),
        is_enterprise = COALESCE(excluded.is_enterprise, is_enterprise),
        is_contact = COALESCE(excluded.is_contact, is_contact),
        is_blocked = COALESCE(excluded.is_blocked, is_blocked),
        profile_pic_url = COALESCE(excluded.profile_pic_url, profile_pic_url),
        about = COALESCE(excluded.about, about),
        country_code = COALESCE(excluded.country_code, country_code),
        formatted_number = COALESCE(excluded.formatted_number, formatted_number),
        updated_at = excluded.updated_at
    `);
    
    stmt.run({
      id: user.id,
      name: user.name || null,
      number: user.number || null,
      pushname: user.pushname || null,
      last_seen: now,
      first_seen: existing?.first_seen || now,
      message_count: (existing?.message_count || 0) + 1,
      is_business: user.is_business || 0,
      is_enterprise: user.is_enterprise || 0,
      is_contact: user.is_contact || 0,
      is_blocked: user.is_blocked || 0,
      profile_pic_url: user.profile_pic_url || null,
      about: user.about || null,
      country_code: user.country_code || null,
      formatted_number: user.formatted_number || null,
      created_at: existing ? undefined : now,
      updated_at: now
    });
    
    db.close();
  }

  static setOpt(userId: string, optIn: boolean) {
    const db = getDb();
    const stmt = db.prepare('UPDATE users SET broadcast_opt_in = ?, updated_at = ? WHERE id = ?');
    stmt.run(optIn ? 1 : 0, Date.now(), userId);
    db.close();
  }

  static get(userId: string): User | undefined {
    const db = getDb();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as User | undefined;
    db.close();
    return row;
  }

  static listOptedIn(): User[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM users WHERE broadcast_opt_in = 1').all() as User[];
    db.close();
    return rows;
  }

  static saveLocation(location: UserLocation) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO user_locations (user_id, latitude, longitude, address, timestamp)
      VALUES (@user_id, @latitude, @longitude, @address, @timestamp)
    `);
    stmt.run({
      user_id: location.user_id,
      latitude: location.latitude,
      longitude: location.longitude,
      address: location.address || null,
      timestamp: location.timestamp || Date.now()
    });
    db.close();
  }

  static saveGroup(group: UserGroup) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO user_groups (user_id, group_id, group_name, joined_at)
      VALUES (@user_id, @group_id, @group_name, @joined_at)
    `);
    stmt.run({
      user_id: group.user_id,
      group_id: group.group_id,
      group_name: group.group_name || null,
      joined_at: group.joined_at || Date.now()
    });
    db.close();
  }

  static updateMessageStats(stat: MessageStat) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO message_stats (user_id, message_type, date, count)
      VALUES (@user_id, @message_type, @date, 1)
      ON CONFLICT(user_id, message_type, date) DO UPDATE SET
        count = count + 1
    `);
    stmt.run({
      user_id: stat.user_id,
      message_type: stat.message_type,
      date: stat.date
    });
    db.close();
  }

  static logActivity(activity: UserActivity) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO user_activity (user_id, activity_type, activity_data, timestamp)
      VALUES (@user_id, @activity_type, @activity_data, @timestamp)
    `);
    stmt.run({
      user_id: activity.user_id,
      activity_type: activity.activity_type,
      activity_data: activity.activity_data || null,
      timestamp: activity.timestamp || Date.now()
    });
    db.close();
  }

  static getUserGroups(userId: string): UserGroup[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM user_groups WHERE user_id = ?').all(userId) as UserGroup[];
    db.close();
    return rows;
  }

  static getUserLocations(userId: string, limit: number = 10): UserLocation[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM user_locations WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?')
      .all(userId, limit) as UserLocation[];
    db.close();
    return rows;
  }

  static getUserStats(userId: string): MessageStat[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM message_stats WHERE user_id = ? ORDER BY date DESC')
      .all(userId) as MessageStat[];
    db.close();
    return rows;
  }

  static getRecentActivity(userId: string, limit: number = 50): UserActivity[] {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM user_activity WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?')
      .all(userId, limit) as UserActivity[];
    db.close();
    return rows;
  }

  static getActiveUsers(hoursAgo: number = 24): User[] {
    const db = getDb();
    const timestamp = Date.now() - (hoursAgo * 60 * 60 * 1000);
    const rows = db.prepare('SELECT * FROM users WHERE last_seen > ? ORDER BY last_seen DESC')
      .all(timestamp) as User[];
    db.close();
    return rows;
  }
}