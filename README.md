# WhatsApp Web.js Pro Bot 🚀

<div align="center">
  
<img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp">
<img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">

<br/><br/>

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen?style=flat-square)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=flat-square)](https://www.typescriptlang.org/)
[![WhatsApp Web.js](https://img.shields.io/badge/whatsapp--web.js-1.26.0-green?style=flat-square)](https://wwebjs.dev/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)

<br/>

### 🏆 **Enterprise-Grade WhatsApp Bot Solution**
*Advanced group management • Smart auto-reply • Comprehensive analytics • Multi-language support*

<br/>

[**Features**](#-features) • 
[**Quick Start**](#-quick-start) • 
[**Commands**](#-commands) • 
[**Documentation**](#-architecture) • 
[**Support**](#-author)

</div>

---

## ✨ **Features**

### 🎯 **Core Functionality**
<table>
<tr>
<td width="50%">

**🤖 Advanced Command System**  
Extensible framework with custom prefix support

**🌍 Multi-Language Support**  
Full i18n (English & Arabic) with per-chat preferences

**🔐 Session Persistence**  
LocalAuth for seamless reconnection

</td>
<td width="50%">

**📊 User Analytics Dashboard**  
Track activity, locations, groups & statistics

**📢 Smart Broadcasting**  
Opt-in/out system with intelligent rate limiting

**📝 Professional Logging**  
Structured logs with Pino & correlation IDs

</td>
</tr>
</table>

### 👥 **Professional Group Management**
<table>
<tr>
<td width="33%">

#### 🎫 **Access Control**
- ✅ Auto-approval system
- 📍 Location verification
- 💬 Introduction requirements

</td>
<td width="33%">

#### 🛡️ **Protection Systems**
- ⚠️ Warning management
- 🚫 Anti-spam protection
- 🔕 Quiet hours enforcement

</td>
<td width="33%">

#### 📈 **Analytics & Rules**
- 📋 Automated rule distribution
- 📊 Detailed group statistics
- 👁️ Member activity tracking

</td>
</tr>
</table>

### 🔄 **Smart Auto-Reply System**
<table>
<tr>
<td width="50%">

#### ⚙️ **Configuration**
- 🎯 Trigger customization (all/contacts/groups/private)
- 📝 Dynamic templates with variables
- ⏰ Active hours scheduling
- 🚫 Smart exclusion lists

</td>
<td width="50%">

#### 🧠 **Intelligence**
- ⏱️ Natural reply delays
- 🛡️ Anti-spam protection
- 📊 Response analytics
- 🔄 Context awareness

</td>
</tr>
</table>

### 📡 **Enhanced Data Collection**
<table>
<tr>
<td>

👤 **User Profiles** - Complete identity management  
📍 **Location Tracking** - Geographic data storage  
👁️ **Activity Monitoring** - Last seen patterns  

</td>
<td>

🏷️ **Group Analysis** - Membership tracking  
💬 **Message Analytics** - Interaction statistics  
🔍 **Media Detection** - View-once & media tracking  

</td>
</tr>
</table>

---

## 📋 **Requirements**

<table>
<tr>
<th>Component</th>
<th>Requirement</th>
<th>Recommended</th>
</tr>
<tr>
<td>🟢 Node.js</td>
<td>v18.0+</td>
<td>v20 LTS</td>
</tr>
<tr>
<td>📦 Package Manager</td>
<td>npm / yarn</td>
<td>npm v10+</td>
</tr>
<tr>
<td>💾 Database</td>
<td>SQLite3</td>
<td>Latest</td>
</tr>
<tr>
<td>📱 WhatsApp</td>
<td>Active account</td>
<td>Business account</td>
</tr>
<tr>
<td>🌐 Browser</td>
<td>Chromium-based</td>
<td>Chrome/Edge</td>
</tr>
</table>

---

## 🚀 **Quick Start**

### **1️⃣ Clone Repository**

```bash
# Clone the repository
git clone https://github.com/altmemy/wwebjs-pro-bot.git

# Navigate to directory
cd wwebjs-pro-bot

# Install dependencies
npm install
```

### **2️⃣ Configure Environment**

```bash
# Create environment file
cp .env.example .env
```

<details>
<summary><b>📝 Configuration Example (Click to expand)</b></summary>

```env
# ═══════════════════════════════════════════
# 🤖 BOT CONFIGURATION
# ═══════════════════════════════════════════
BOT_NAME=Pro WhatsApp Bot
CMD_PREFIX=/
DEFAULT_LANG=en
WWEBJS_CLIENT_ID=bot
LOG_LEVEL=info

# ═══════════════════════════════════════════
# 👑 ADMIN CONFIGURATION
# ═══════════════════════════════════════════
# Comma-separated JIDs or phone numbers
ADMINS=1234567890,9876543210@c.us

# ═══════════════════════════════════════════
# 🌐 OPTIONAL: SYSTEM CHROME
# ═══════════════════════════════════════════
# PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable
```

</details>

### **3️⃣ Initialize Database**

```bash
# Database auto-migrates on first run
npm run dev
```

> 📌 **Tables created automatically:**
> - `users` - User profiles & statistics
> - `group_settings` - Group configurations
> - `pending_join_requests` - Approval queue
> - `member_warnings` - Warning system
> - `auto_reply_settings` - Auto-reply config

### **4️⃣ Start the Bot**

<table>
<tr>
<td width="50%">

#### 🔧 **Development Mode**
```bash
npm run dev
```
*Hot-reload enabled*

</td>
<td width="50%">

#### 🏭 **Production Mode**
```bash
npm run build
npm start
```
*Optimized performance*

</td>
</tr>
</table>

### **5️⃣ Authenticate**

```
📱 WhatsApp → Settings → Linked Devices → Link a Device
📷 Scan the QR code displayed in terminal
✅ Session saved to storage/.wwebjs_auth
```

---

## 📱 **Commands**

### 🌐 **General Commands**

| Command | Description | Access | Example |
|---------|------------|--------|---------|
| `/help` | 📚 Display available commands | Everyone | `/help` |
| `/ping` | 🏓 Check bot status | Everyone | `/ping` |
| `/lang` | 🌍 Change language | Everyone | `/lang ar` |
| `/optin` | ✅ Subscribe to broadcasts | Everyone | `/optin` |
| `/optout` | ❌ Unsubscribe from broadcasts | Everyone | `/optout` |
| `/stats` | 📊 View statistics | Admin | `/stats` |

### 👑 **Admin Commands**

| Command | Description | Example |
|---------|------------|---------|
| `/broadcast` | 📢 Send to all subscribers | `/broadcast Hello everyone!` |
| `/group` | 👥 Manage group settings | `/group status 123456789@g.us` |
| `/autoreply` | 🔄 Configure auto-replies | `/autoreply enable` |

### 🛠️ **Group Management** *(Admin Only)*

<details>
<summary><b>⚙️ Group Configuration Commands (Click to expand)</b></summary>

```bash
# 📊 View Settings
/group status <groupId>

# 🎫 Join Requirements
/group autoapprove <groupId> [on|off]
/group requirelocation <groupId> [on|off]
/group requireintro <groupId> [on|off]

# 📋 Rules Management
/group rules <groupId> <rules text>
/group sendrules <groupId> [on|off]

# 👋 Welcome Configuration
/group welcome <groupId> <message>

# 🛡️ Protection Settings
/group antispam <groupId> [on|off]
/group maxmessages <groupId> <number>

# ⚠️ Warning System
/group maxwarnings <groupId> <number>
/group warn <groupId> <userId> <reason>

# 📎 Media Restrictions
/group allowmedia <groupId> [on|off]
/group allowlinks <groupId> [on|off]
/group allowforwards <groupId> [on|off]
```

</details>

### 🔄 **Auto-Reply Configuration** *(Admin Only)*

<details>
<summary><b>🤖 Auto-Reply Commands (Click to expand)</b></summary>

```bash
# 📊 View Status
/autoreply status

# 🔌 Enable/Disable
/autoreply enable
/autoreply disable

# 🎯 Reply Type
/autoreply type [all|contacts|groups|private]

# 📝 Message Template
/autoreply message <template>
# Available variables: {name}, {time}, {date}

# ⏰ Active Hours (24h format)
/autoreply hours <start> <end>
# Example: /autoreply hours 09:00 17:00

# ⏱️ Reply Delay
/autoreply delay <seconds>

# 🚫 Exclusions
/autoreply exclude group <groupId>
/autoreply exclude contact <contactId>
/autoreply include group <groupId>
/autoreply include contact <contactId>
```

</details>

---

## 🏗️ **Architecture**

```
📦 wwebjs-pro-bot/
│
├── 📂 src/
│   ├── 📄 index.ts              # Application bootstrap
│   ├── ⚙️ config.ts             # Environment config
│   ├── 📝 logger.ts             # Structured logging
│   │
│   ├── 📂 types/                # TypeScript definitions
│   │   ├── index.ts
│   │   └── group.ts
│   │
│   ├── 🌍 i18n/                 # Internationalization
│   │   └── index.ts
│   │
│   ├── 🔀 router/               # Message routing
│   │   └── messageRouter.ts
│   │
│   ├── 💻 commands/             # Command handlers
│   │   ├── index.ts
│   │   ├── help.ts
│   │   ├── ping.ts
│   │   ├── lang.ts
│   │   ├── optin.ts
│   │   ├── optout.ts
│   │   ├── broadcast.ts
│   │   ├── stats.ts
│   │   ├── group.ts
│   │   └── autoreply.ts
│   │
│   ├── 🔧 services/             # Business logic
│   │   ├── languageService.ts
│   │   ├── autoResponder.ts
│   │   ├── broadcastService.ts
│   │   ├── groupManager.ts
│   │   └── autoReplyManager.ts
│   │
│   ├── 💾 db/                   # Database layer
│   │   ├── index.ts
│   │   └── migrations.ts
│   │
│   └── 📊 repositories/         # Data access
│       └── userRepo.ts
│
├── 🌐 locales/                  # Translations
│   ├── en/common.json
│   └── ar/common.json
│
└── 💿 storage/                  # Persistent data
    ├── .wwebjs_auth/
    ├── .wwebjs_cache/
    ├── bot.db
    └── lang-prefs.json
```

---

## 🔧 **Development Guide**

### 🆕 **Adding New Commands**

#### **Step 1: Create Handler** 
`src/commands/mycommand.ts`

```typescript
import { CommandDef } from '../types';

export const myCommand: CommandDef = {
  name: 'mycommand',
  descriptionKey: 'commands.mycommand.description',
  usage: '/mycommand <arg>',
  adminOnly: false,
  
  async execute(ctx) {
    const { message, t, client, user } = ctx;
    
    // ✨ Command logic
    const args = message.body.split(' ').slice(1);
    
    // 👤 Access user data
    if (user) {
      logger.info(`Command from ${user.name}`);
    }
    
    // 💬 Send reply
    await message.reply(t('commands.mycommand.response'));
  },
};
```

#### **Step 2: Register Command**
`src/commands/index.ts`

```typescript
import { myCommand } from './mycommand';

// In constructor
this.register(myCommand);
```

#### **Step 3: Add Translations**

<table>
<tr>
<th>🇬🇧 English (en/common.json)</th>
<th>🇸🇦 Arabic (ar/common.json)</th>
</tr>
<tr>
<td>

```json
{
  "commands": {
    "mycommand": {
      "description": "My command description",
      "response": "Command executed!"
    }
  }
}
```

</td>
<td>

```json
{
  "commands": {
    "mycommand": {
      "description": "وصف الأمر",
      "response": "تم تنفيذ الأمر!"
    }
  }
}
```

</td>
</tr>
</table>

### 💾 **Extending Database Schema**

<details>
<summary><b>📊 Database Extension Example (Click to expand)</b></summary>

#### **1. Add Migration**
```typescript
// src/db/migrations.ts
export function runMigrations() {
  const db = getDb();
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS my_table (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      data TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(jid)
    )
  `);
  
  db.close();
}
```

#### **2. Create Repository**
```typescript
// src/repositories/myRepo.ts
import { getDb } from '../db';

export class MyRepo {
  static create(data: MyData) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO my_table (user_id, data, created_at)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(data.userId, data.data, Date.now());
    db.close();
    return result;
  }
  
  static findByUser(userId: string) {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM my_table WHERE user_id = ?')
      .all(userId);
    db.close();
    return rows;
  }
}
```

</details>

### 🔌 **Working with Services**

```typescript
// 🔨 Create service
export class MyService {
  private client: Client;
  
  constructor(client: Client) {
    this.client = client;
  }
  
  async processData(message: Message) {
    const chat = await message.getChat();
    const contact = await message.getContact();
    
    return {
      chatId: chat.id._serialized,
      userName: contact.pushname
    };
  }
}

// ✨ Use in handler
const myService = new MyService(client);
const result = await myService.processData(message);
```

### 📨 **Message Type Detection**

```typescript
client.on('message', async (message: Message) => {
  // 🖼️ Media detection
  if (message.hasMedia) {
    const media = await message.downloadMedia();
    logger.info(`Media: ${media.mimetype}`);
  }
  
  // 📍 Location detection
  if (message.location) {
    logger.info(`Location: ${message.location.latitude}, ${message.location.longitude}`);
  }
  
  // 👁️ Ephemeral detection
  if (message.isEphemeral) {
    logger.info('View-once detected');
  }
  
  // 💬 Type checking
  switch(message.type) {
    case 'chat': // Text
    case 'image': // Image
    case 'video': // Video
    case 'document': // Document
  }
});
```

---

## 🔍 **API Reference**

### 📦 **CommandContext**

```typescript
interface CommandContext {
  message: Message;              // WhatsApp message
  client: Client;               // WhatsApp client
  user?: User;                  // Database user
  lang: string;                 // Current language
  t: TFunction;                 // Translation function
  isAdmin: boolean;             // Admin status
  groupManager?: GroupManager;  // Group service
  autoReplyManager?: AutoReplyManager; // Auto-reply service
}
```

### 👤 **User Object**

```typescript
interface User {
  jid: string;                  // WhatsApp JID
  number: string;               // Phone number
  name?: string;                // Display name
  pushname?: string;            // WhatsApp name
  profilePic?: string;          // Avatar URL
  isSubscribed: boolean;        // Broadcast status
  firstSeenAt: number;          // First interaction
  lastSeenAt: number;           // Last interaction
  messageCount: number;         // Total messages
  groups?: string[];            // Group memberships
  lastLocation?: {              // Location data
    latitude: number;
    longitude: number;
    address?: string;
  };
}
```

### 👥 **GroupSettings**

```typescript
interface GroupSettings {
  groupId: string;
  groupName?: string;
  autoApproveJoins: boolean;
  requireLocation: boolean;
  requireIntroduction: boolean;
  joinWelcomeMessage?: string;
  rules?: string;
  sendRulesOnJoin: boolean;
  maxWarnings: number;
  antiSpamEnabled: boolean;
  maxMessagesPerMinute?: number;
  allowMedia: boolean;
  allowLinks: boolean;
  allowForwards: boolean;
}
```

---

## 🚦 **Testing**

<table>
<tr>
<td width="25%">

### 🧪 **Unit Tests**
```bash
npm test
```

</td>
<td width="25%">

### 🔍 **Linting**
```bash
npm run lint
npm run lint:fix
```

</td>
<td width="25%">

### 📝 **Type Check**
```bash
npm run typecheck
```

</td>
<td width="25%">

### 🏗️ **Build**
```bash
npm run build
```

</td>
</tr>
</table>

### 💡 **Development Tips**

| Tip | Description |
|-----|-------------|
| 🎯 **TypeScript Strict** | Enable strict mode for better type safety |
| 🏛️ **Repository Pattern** | Separate data access from business logic |
| 🔧 **Service Layer** | Keep commands thin, services rich |
| 🛡️ **Error Handling** | Always wrap async operations in try-catch |
| 📝 **Strategic Logging** | Use structured logs with correlation IDs |
| 🧪 **Edge Cases** | Test network failures & rate limits |
| ⏱️ **Rate Limits** | Add delays in bulk operations |

---

## 🛠️ **Troubleshooting**

### ❗ **Common Issues**

<details>
<summary><b>📱 QR Code Not Showing</b></summary>

```bash
# Check terminal width
# Ensure LOG_LEVEL != 'error'
# Restart with:
npm run dev
```

</details>

<details>
<summary><b>🔄 Authentication Loop</b></summary>

```bash
# Clear session data
rm -rf storage/.wwebjs_auth
rm -rf storage/.wwebjs_cache

# Ensure stable internet
# Check WhatsApp Web accessibility
```

</details>

<details>
<summary><b>💾 Database Errors</b></summary>

```bash
# Reset database (WARNING: Data loss!)
rm storage/bot.db
npm run dev  # Auto-recreates with migrations
```

</details>

<details>
<summary><b>🌐 Puppeteer Issues</b></summary>

```bash
# Option 1: Use system Chrome
export PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable

# Option 2: Install dependencies (Ubuntu/Debian)
sudo apt-get install -y \
  libnss3 libatk-bridge2.0-0 libdrm2 \
  libxkbcommon0 libgbm1 libasound2
```

</details>

<details>
<summary><b>📦 TypeScript Errors</b></summary>

```bash
# Clean rebuild
rm -rf dist/
npm run build
```

</details>

### ⚡ **Performance Optimization**

| Optimization | Implementation |
|--------------|----------------|
| 🗄️ **Indexes** | Add database indexes for frequent queries |
| 📦 **Batching** | Process messages in batches |
| 💾 **Caching** | Cache frequently accessed data |
| 🔄 **Pooling** | Reuse database connections |
| 🚀 **Lazy Load** | Load services on demand |

---

## 📈 **Monitoring**

### 🏥 **Health Checks**

```typescript
app.get('/health', (req, res) => {
  res.json({
    status: client.info ? 'ready' : 'connecting',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: pkg.version
  });
});
```

### 📊 **Key Metrics**

- ⏱️ Message processing time
- 🎯 Command execution duration
- 💾 Database query performance
- 🧠 Memory usage trends
- ❌ Error rates by type
- 👥 User engagement metrics

---

## 🔐 **Security Best Practices**

| Practice | Description |
|----------|-------------|
| 🔑 **Environment Variables** | Never commit `.env` files |
| 🧹 **Input Validation** | Sanitize all user inputs |
| 🚦 **Rate Limiting** | Prevent abuse with limits |
| 👮 **Access Control** | Verify admin privileges |
| 🔒 **Data Encryption** | Encrypt sensitive data |
| 📦 **Dependencies** | Regular security updates |
| 📝 **Audit Logging** | Log all admin actions |
| 💾 **Backup Strategy** | Automated backups |

---

## 👨‍💻 **Author**

<div align="center">

### **Altememy**

<a href="https://x.com/altmemy199">
  <img src="https://img.shields.io/badge/X-000000?style=for-the-badge&logo=x&logoColor=white" alt="X (Twitter)">
</a>

**🚀 Available for custom bot development & consulting**  
**📧 Contact via X for project inquiries**

</div>

---

## 📜 **License**

This project is licensed under a **Custom Attribution License** - See [LICENSE](LICENSE) file for details.

### **License Terms:**

| Permission | Status |
|------------|--------|
| ✅ Use, modify, distribute | **Allowed** |
| ✅ Commercial use | **Allowed** |
| ✅ Private use | **Allowed** |
| ❌ Reselling as-is | **Not Allowed** |
| ℹ️ Attribution | **Required** |

### **Contributing**

- 📝 Follow existing code style
- 🧪 Add tests for new features
- 📚 Update documentation
- ✅ Pass TypeScript compilation
- 🔍 Run linter before commit

---

## ⚖️ **Legal & Compliance**

### 📱 **WhatsApp Terms of Service**

| Requirement | Description |
|-------------|-------------|
| ✅ **Consent** | Obtain explicit user consent |
| 🔄 **Opt-out** | Provide clear unsubscribe options |
| ⏱️ **Rate Limits** | Respect WhatsApp limits |
| ⚖️ **Legal Use** | No illegal activities |

### 🛡️ **Data Protection**

| Compliance | Implementation |
|------------|----------------|
| 🇪🇺 **GDPR** | Implement for EU operations |
| 📤 **Data Export** | Provide export capabilities |
| 📝 **Retention Policy** | Document data policies |
| 🔒 **Security** | Secure user data properly |

### ⚠️ **Disclaimer**

> This bot is not officially affiliated with WhatsApp or Meta. Use at your own risk and ensure compliance with all applicable laws and WhatsApp's Terms of Service.

---

<div align="center">

<br/>

## **Built with ❤️ using [whatsapp-web.js](https://wwebjs.dev/)**

### **Created by [Altememy](https://x.com/altmemy199)**

<br/>

<img src="https://img.shields.io/badge/Made%20with-Love-red?style=for-the-badge&logo=heart" alt="Made with Love">

</div>