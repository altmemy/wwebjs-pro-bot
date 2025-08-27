export interface GroupSettings {
  groupId: string;
  groupName?: string;
  
  // Join request settings
  autoApproveJoins: boolean;
  requireLocation: boolean;
  requireIntroduction: boolean;
  joinWelcomeMessage?: string;
  
  // Group rules
  rules?: string;
  rulesLanguage?: 'en' | 'ar';
  sendRulesOnJoin: boolean;
  
  // Auto-reply settings
  autoReplyEnabled: boolean;
  autoReplyMessage?: string;
  autoReplyDelay?: number; // in seconds
  
  // Member management
  kickInactiveDays?: number;
  warnBeforeKick: boolean;
  maxWarnings: number;
  
  // Anti-spam settings
  antiSpamEnabled: boolean;
  maxMessagesPerMinute?: number;
  deleteSpamMessages: boolean;
  
  // Media settings
  allowMedia: boolean;
  allowLinks: boolean;
  allowForwards: boolean;
  
  // Schedule settings
  quietHoursStart?: string; // HH:MM format
  quietHoursEnd?: string;
  
  createdAt: number;
  updatedAt: number;
}

export interface PendingJoinRequest {
  id: string;
  groupId: string;
  userId: string;
  userName?: string;
  userNumber: string;
  requestTime: number;
  hasProvidedLocation: boolean;
  hasProvidedIntro: boolean;
  locationData?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  introMessage?: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
}

export interface MemberWarning {
  id: string;
  groupId: string;
  userId: string;
  reason: string;
  warnedBy: string;
  timestamp: number;
}

export interface GroupStats {
  groupId: string;
  totalMembers: number;
  activeMembers: number;
  messagesPerDay: number;
  mostActiveHour: number;
  topContributors: Array<{
    userId: string;
    userName?: string;
    messageCount: number;
  }>;
  lastUpdated: number;
}