// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
const config = __hmDef(require("../../config.e7.js"));
const timeHelper = __hmNs(require("./haimiya-time.js"));
/**
 * @typedef {Object} DashboardData
 * @property {string} userName - Name user
 * @property {string} userStatus - Status user (Owner/Premium/Free)
 * @property {string} mode - Mode bot (Public/Self)
 * @property {number} totalUsers - Total User bot
 * @property {number} userLimit - Limit user
 */

/**
 * @typedef {Object} BotInfoData
 * @property {string} botName - Name bot
 * @property {string} developer - Name developer
 * @property {string} version - Version bot
 * @property {string} uptime - Uptime bot
 * @property {number} totalFeatures - Total Features
 * @property {string} mode - Mode bot
 * @property {string} platform - Platform bot
 */

/**
 * @typedef {Object} UserProfileData
 * @property {string} name - Name user
 * @property {string} number - Number user
 * @property {string} status - Status (Owner/Premium/Free)
 * @property {number} limit - Limit Remaining
 * @property {string} registeredAt - Date registrasi
 */

/**
 * @typedef {Object} MenuCategory
 * @property {string} name - Name Category
 * @property {string} emoji - Emoji Category
 * @property {string} description - Description Category
 * @property {string[]} commands - Array command mein Category
 */

/**
 * Character ke liye styling menu
 * @constant
 */
const CHARS = {
  cornerTopLeft: "╭",
  cornerTopRight: "╮",
  cornerBottomLeft: "╰",
  cornerBottomRight: "╯",
  horizontal: "─",
  vertical: "│",
  arrow: "➣",
  bullet: "◦",
  star: "✦",
  diamond: "◇",
  dot: "•",
  check: "",
  cross: "✗",
  line: "━",
};

/**
 * Emoji ke liye berbagai Needs
 * @constant
 */
const EMOJIS = {
  dashboard: "📊",
  info: "ℹ️",
  user: "👤",
  bot: "🤖",
  owner: "👑",
  premium: "💎",
  free: "🆓",
  public: "🌐",
  self: "🔒",
  commands: "🖥️",
  utilities: "🔧",
  fun: "🎮",
  group: "👥",
  time: "⏰",
  uptime: "⏱️",
  version: "📌",
  speed: "⚡",
  limit: "📊",
  status: "📋",
  mode: "🔄",
  name: "📝",
  number: "📱",
  developer: "👨‍💻",
  total: "📈",
  tip: "💡",
  warning: "⚠️",
  success: "✅",
  error: "❌",
  loading: "🕕",
};

/**
 * Format uptime ban gaya string jo asaan read kiya gaya
 * @param {number} ms - Uptime mein milliseconds
 * @returns {string} Formatted uptime string
 * @example
 * formatUptime(3661000); // "1h 1m 1s"
 * formatUptime(86400000); // "1d 0h 0m"
 */
function formatUptime(ms) {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);

  return parts.join(" ");
}

/**
 * Format Date ke format local Indonesia
 * @param {Date|number|string} date - Date ke liye diformat
 * @returns {string} Formatted date string
 * @example
 * formatDate(new Date()); // "17/12/2024, 12:30:45"
 */
function formatDate(date) {
  return timeHelper.fromTimestamp(date, "DD/MM/YYYY HH:mm:ss");
}

/**
 * Format Phone Number ke format jo zyada readable
 * @param {string} number - Phone Number
 * @returns {string} Formatted number
 * @example
 * formatNumber('6281234567890'); // '62 812-3456-7890'
 */
function formatNumber(number) {
  if (!number) return "";
  const cleaned = number.replace(/[^0-9]/g, "");
  if (cleaned.length < 10) return cleaned;

  if (cleaned.startsWith("62")) {
    const withoutCode = cleaned.slice(2);
    const formatted = withoutCode.replace(/(\d{3})(\d{4})(\d+)/, "$1-$2-$3");
    return `62 ${formatted}`;
  }

  return cleaned;
}

/**
 * Format Size file ke format jo readable
 * @param {number} bytes - Size mein bytes
 * @returns {string} Formatted size string
 * @example
 * formatFileSize(1024); // "1.00 KB"
 * formatFileSize(1048576); // "1.00 MB"
 */
function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Ke liye Line horizontal
 * @param {number} length - Lamba Line
 * @param {string} [char='─'] - Character ke liye Line
 * @returns {string} String Line
 */
function createLine(length = 20, char = CHARS.horizontal) {
  return char.repeat(length);
}

/**
 * Ke liye header box
 * @param {string} title - Title header
 * @param {number} [width=20] - Chauda box
 * @returns {string} Header string
 * @example
 * createHeader('DASHBOARD');
 * // "╭─「 DASHBOARD 」─────╮"
 */
function createHeader(title, width = 20) {
  const titlePart = `${CHARS.horizontal}「 ${title} 」`;
  const remainingWidth = Math.max(0, width - titlePart.length - 2);
  return `${CHARS.cornerTopLeft}${titlePart}${createLine(remainingWidth)}${CHARS.cornerTopRight}`;
}

/**
 * Ke liye footer box
 * @param {number} [width=20] - Chauda box
 * @returns {string} Footer string
 * @example
 * createFooter(); // "╰────────────────────╯"
 */
function createFooter(width = 20) {
  return `${CHARS.cornerBottomLeft}${createLine(width)}${CHARS.cornerBottomRight}`;
}

/**
 * Ke liye Row body ke sath bullet
 * @param {string} text - Text ke liye Row
 * @param {string} [prefix='│'] - Prefix Row
 * @param {string} [bullet='◦'] - Character bullet
 * @returns {string} Formatted body line
 */
function createBodyLine(text, prefix = CHARS.vertical, bullet = CHARS.bullet) {
  return `${prefix} ${bullet} ${text}`;
}

/**
 * Ke liye Row ke sath arrow
 * @param {string} label - Label
 * @param {string} value - Score
 * @returns {string} Formatted line ke sath arrow
 * @example
 * createArrowLine('Name', 'Abdul MD'); // "│ ➣ Naam: Abdul MD"
 */
function createArrowLine(label, value) {
  return `${CHARS.vertical} ${CHARS.arrow} ${label}: ${value}`;
}

/**
 * Ke liye dashboard info
 * @param {DashboardData} data - Data ke liye dashboard
 * @returns {string} Formatted dashboard string
 */
function createDashboard(data) {
  const {
    userName = "User",
    userStatus = "Free User",
    mode = "Public",
    totalUsers = 0,
    userLimit = 25,
  } = data;

  const lines = [
    `${CHARS.cornerTopLeft}${CHARS.horizontal}「 ${EMOJIS.dashboard} DASHBOARD 」${CHARS.horizontal}`,
    `${CHARS.vertical}`,
    createArrowLine("Name", userName),
    createArrowLine("Status User", userStatus),
    createArrowLine("Mode", mode),
    createArrowLine("User", totalUsers.toString()),
    createArrowLine("Limit", userLimit.toString()),
    `${CHARS.vertical}`,
    `${CHARS.cornerBottomLeft}${createLine(24)}`,
  ];

  return lines.join("\n");
}

/**
 * Ke liye Bot Info
 * @param {BotInfoData} data - Data Bot Info
 * @returns {string} Formatted bot info string
 */
function createBotInfo(data) {
  const {
    botName = config.bot?.name || "Abdul MD",
    developer = config.owner?.name || "Owner",
    version = config.bot?.version || "1.0.0",
    uptime = "0s",
    totalFeatures = 0,
    mode = config.mode || "public",
    platform = "Node.js",
  } = data;

  const lines = [
    `${CHARS.horizontal} *Maloomat Bot* ${CHARS.horizontal}`,
    ``,
    `${CHARS.dot} Naam-Bot : ${botName} 🌿`,
    `${CHARS.dot} Developer : ${developer}`,
    `${CHARS.dot} Mode : ${mode.charAt(0).toUpperCase() + mode.slice(1)}`,
    `${CHARS.dot} Version : ${version}`,
    `${CHARS.dot} Uptime : ${uptime}`,
    `${CHARS.dot} Total-Feature : ${totalFeatures}`,
    `${CHARS.dot} Platform : ${platform}`,
    ``,
  ];

  return lines.join("\n");
}

/**
 * Ke liye user profile
 * @param {UserProfileData} data - Data user profile
 * @returns {string} Formatted user profile string
 */
function createUserProfile(data) {
  const {
    name = "User",
    number = "",
    status = "Free",
    limit = 25,
    registeredAt = "",
  } = data;

  const statusEmoji =
    status === "Owner"
      ? EMOJIS.owner
      : status === "Premium"
        ? EMOJIS.premium
        : EMOJIS.free;

  const lines = [
    `【 USER PROFILE 】`,
    `${EMOJIS.name} Naam   : ${name}`,
    `${EMOJIS.number} Number  : ${formatNumber(number)}`,
    `${statusEmoji} Status : ${status}`,
    `${EMOJIS.limit} Limit  : ${limit}`,
    ``,
  ];

  if (registeredAt) {
    lines.splice(5, 0, `${EMOJIS.time} List : ${registeredAt}`);
  }

  return lines.join("\n");
}

/**
 * Ke liye Bot Status
 * @param {Object} data - Data Bot Status
 * @returns {string} Formatted bot status string
 */
function createBotStatus(data) {
  const {
    botName = config.bot?.name || "Abdul MD",
    uptime = "0s",
    mode = "Public",
    totalCommands = 0,
    totalUsers = 0,
    speed = "0.00s",
  } = data;

  const lines = [
    `【 BOT STATUS 】`,
    `${EMOJIS.bot} Bot      : ${botName}`,
    `${EMOJIS.uptime} Uptime   : ${uptime}`,
    `${EMOJIS.mode} Mode     : ${mode}`,
    `${EMOJIS.commands} Commands : ${totalCommands} Feature`,
    `${EMOJIS.user} User : ${totalUsers} users`,
    `${EMOJIS.speed} Speed    : ${speed}`,
    ``,
  ];

  return lines.join("\n");
}

/**
 * Ke liye Category menu
 * @param {MenuCategory} category - Data Category
 * @param {string} prefix - Prefix command
 * @returns {string} Formatted category menu
 */
function createCategoryMenu(category, prefix = config.command?.prefix || ".") {
  const { name, emoji, description = "", commands = [] } = category;

  if (commands.length === 0) {
    return "";
  }

  const header = `${emoji} *${name}*`;
  const commandList = commands
    .map((cmd) => `${CHARS.vertical} ${prefix}${cmd}`)
    .join("\n");
  const footer = `${CHARS.cornerBottomLeft}${createLine(15)}`;

  return `${header}\n${commandList}\n${footer}`;
}

/**
 * Ke liye Category menu ke sath sub-description
 * @param {Object} data - Data Category menu
 * @returns {string} Formatted category section
 */
function createCategorySection(data) {
  const { emoji, title, command, description, prefix = "." } = data;

  const lines = [
    `${emoji} *${title}*`,
    `  Ketik: ${prefix}${command}`,
    `  ${CHARS.vertical} ( ${description} )`,
    ``,
  ];

  return lines.join("\n");
}

/**
 * Ke liye main menu Complete
 * @param {Object} data - Data ke liye main menu
 * @returns {string} Formatted main menu string
 */
function createMainMenu(data) {
  const {
    greeting = "",
    userName = "User",
    userStatus = "Free User",
    categories = [],
    botInfo = {},
    prefix = config.command?.prefix || ".",
  } = data;

  const parts = [];

  if (greeting) {
    parts.push(greeting);
    parts.push("");
  }

  parts.push(createDashboard({ userName, userStatus, ...data }));
  parts.push("");

  parts.push(createBotInfo(botInfo));
  parts.push("");

  for (const category of categories) {
    parts.push(
      createCategorySection({
        ...category,
        prefix,
      }),
    );
  }

  parts.push(`${EMOJIS.tip} *Tips:* Agar aap nahi pata hai Method use kar raha hai Bot`);
  parts.push(`Aap sakta hai Ask Owner ko`);
  parts.push(`${CHARS.vertical} Mode: ${data.mode || "Public"}`);

  return parts.join("\n");
}

/**
 * Ke liye command list ke liye Category khaas
 * @param {string} categoryName - Name Category
 * @param {string[]} commands - Array command
 * @param {string} prefix - Prefix command
 * @returns {string} Formatted command list
 */
function createCommandList(categoryName, commands, prefix = ".") {
  const emoji = config.categoryEmojis?.[categoryName.toLowerCase()] || "📋";

  const lines = [
    `${CHARS.cornerTopLeft}${CHARS.horizontal}❏ ${emoji} *${categoryName.toUpperCase()}*`,
    "",
  ];

  for (const cmd of commands) {
    lines.push(`${CHARS.vertical} ${prefix}${cmd}`);
  }

  lines.push("");
  lines.push(`${CHARS.cornerBottomLeft}${createLine(20)}`);

  return lines.join("\n");
}

/**
 * Ke liye Message wait/loading
 * @param {string} [message='Thora intezar karein...'] - Message loading
 * @returns {string} Formatted wait message
 */
function createWaitMessage(message = "Thora intezar karein...") {
  return `${EMOJIS.loading} *${message}*`;
}

/**
 * Ke liye Message Success
 * @param {string} [message='Success!'] - Message Success
 * @returns {string} Formatted success message
 */
function createSuccessMessage(message = "Berhasil!") {
  return `${EMOJIS.success} *${message}*`;
}

/**
 * Ke liye Message error
 * @param {string} [message='Error aa gaya hai!'] - Message error
 * @returns {string} Formatted error message
 */
function createErrorMessage(message = "Error aa gaya hai!") {
  return `${EMOJIS.error} *${message}*`;
}

/**
 * Ke liye Message warning
 * @param {string} message - Message warning
 * @returns {string} Formatted warning message
 */
function createWarningMessage(message) {
  return `${EMOJIS.warning} *${message}*`;
}

/**
 * Hasil kar raha hai greeting ki bunyad par Time
 * @returns {string} Greeting message
 * @example
 * getTimeGreeting(); // "Subah Bakhair" (agar morning din)
 */
function getTimeGreeting() {
  const hour = timeHelper.getHour();

  if (hour >= 4 && hour < 10) return "Subah Bakhair 🌅";
  if (hour >= 10 && hour < 15) return "Good Afternoon ☀️";
  if (hour >= 15 && hour < 18) return "Good Evening 🌇";
  return "Shab Bakhair 🌙";
}

/**
 * Capitalize har Word mein string
 * @param {string} str - String ke liye mein-capitalize
 * @returns {string} Capitalized string
 * @example
 * capitalize('hello world'); // "Hello World"
 */
function capitalize(str) {
  if (!str) return "";
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Truncate text agar bohot lamba hai
 * @param {string} text - Text ke liye mein-truncate
 * @param {number} maxLength - Lamba Max
 * @param {string} [suffix='...'] - Suffix agar mein-truncate
 * @returns {string} Truncated text
 */
function truncate(text, maxLength, suffix = "...") {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength - suffix.length) + suffix;
}


Object.defineProperty(__hmExports, "CHARS", { enumerable: true, get: () => CHARS });
Object.defineProperty(__hmExports, "EMOJIS", { enumerable: true, get: () => EMOJIS });
Object.defineProperty(__hmExports, "formatUptime", { enumerable: true, get: () => formatUptime });
Object.defineProperty(__hmExports, "formatDate", { enumerable: true, get: () => formatDate });
Object.defineProperty(__hmExports, "formatNumber", { enumerable: true, get: () => formatNumber });
Object.defineProperty(__hmExports, "formatFileSize", { enumerable: true, get: () => formatFileSize });
Object.defineProperty(__hmExports, "createLine", { enumerable: true, get: () => createLine });
Object.defineProperty(__hmExports, "createHeader", { enumerable: true, get: () => createHeader });
Object.defineProperty(__hmExports, "createFooter", { enumerable: true, get: () => createFooter });
Object.defineProperty(__hmExports, "createBodyLine", { enumerable: true, get: () => createBodyLine });
Object.defineProperty(__hmExports, "createArrowLine", { enumerable: true, get: () => createArrowLine });
Object.defineProperty(__hmExports, "createDashboard", { enumerable: true, get: () => createDashboard });
Object.defineProperty(__hmExports, "createBotInfo", { enumerable: true, get: () => createBotInfo });
Object.defineProperty(__hmExports, "createUserProfile", { enumerable: true, get: () => createUserProfile });
Object.defineProperty(__hmExports, "createBotStatus", { enumerable: true, get: () => createBotStatus });
Object.defineProperty(__hmExports, "createCategoryMenu", { enumerable: true, get: () => createCategoryMenu });
Object.defineProperty(__hmExports, "createCategorySection", { enumerable: true, get: () => createCategorySection });
Object.defineProperty(__hmExports, "createMainMenu", { enumerable: true, get: () => createMainMenu });
Object.defineProperty(__hmExports, "createCommandList", { enumerable: true, get: () => createCommandList });
Object.defineProperty(__hmExports, "createWaitMessage", { enumerable: true, get: () => createWaitMessage });
Object.defineProperty(__hmExports, "createSuccessMessage", { enumerable: true, get: () => createSuccessMessage });
Object.defineProperty(__hmExports, "createErrorMessage", { enumerable: true, get: () => createErrorMessage });
Object.defineProperty(__hmExports, "createWarningMessage", { enumerable: true, get: () => createWarningMessage });
Object.defineProperty(__hmExports, "getTimeGreeting", { enumerable: true, get: () => getTimeGreeting });
Object.defineProperty(__hmExports, "capitalize", { enumerable: true, get: () => capitalize });
Object.defineProperty(__hmExports, "truncate", { enumerable: true, get: () => truncate });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
