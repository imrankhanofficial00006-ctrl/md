// cr: Abdul MD
// owner/sistemdaftar — ek file: metadata + code feature (gabungan se engine3/plugins/owner/sistemdaftar.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "sistemdaftar",
  "command": [
    "sistemdaftar",
    "regmode",
    "wajibdaftar",
    "togglereg"
  ],
  "category": "owner",
  "desc": "Kelola System mandatory List aur Stats pendaftaran",
  "usage": ".sistemdaftar <on/off/stats>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/sistemdaftar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sistemdaftar.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  
  function getRegistrationContextInfo() {
    const saluranId = config.saluran?.id || "120363424132521336@newsletter";
    const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  
    return {
      forwardingScore: 9999,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: saluranId,
        newsletterName: saluranName,
        serverMessageId: 127,
      },
    };
  }
  
  function toDateKey(value) {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  
  function getRegistrationStats(db) {
    const users = Object.values(db.getAllUsers() || {});
    const todayKey = toDateKey(new Date());
  
    return {
      totalRegistered: users.filter((user) => user?.isRegistered).length,
      registeredToday: users.filter(
        (user) =>
          toDateKey(user?.lastRegisteredAt || user?.registeredAt) === todayKey,
      ).length,
      unregisteredToday: users.filter(
        (user) => toDateKey(user?.unregisteredAt) === todayKey,
      ).length,
      activeSessions: Object.keys(global.registrationSessions || {}).length,
    };
  }
  
  const pluginConfig = {
    name: "sistemdaftar",
    alias: ["regmode", "wajibdaftar", "togglereg"],
    category: "owner",
    description: "Kelola System mandatory list aur aadad-o-shumar pendaftaran",
    usage: ".sistemdaftar <on/off/stats>",
    example: ".sistemdaftar stats",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
  
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const args = m.text?.trim() || "";
    const normalizedArgs = args.toLowerCase();
  
    const currentStatus =
      db.setting("registrationRequired") ?? config.registration?.enabled ?? false;
    const stats = getRegistrationStats(db);
  
    if (!normalizedArgs) {
      return m.reply(
        `⚙️ *sɪsᴛᴇᴍ ᴅᴀꜰᴛᴀʀ*\n\n` +
          `Status: ${currentStatus ? "✅ ON (Mandatory List)" : "❌ OFF"}\n\n` +
          `*Statistik:*\n` +
          `> Total registered: *${stats.totalRegistered}*\n` +
          `> Register din ye: *${stats.registeredToday}*\n` +
          `> Unreg din ye: *${stats.unregisteredToday}*\n` +
          `> Session on: *${stats.activeSessions}*\n\n` +
          `*Usage:*\n` +
          `> \`${m.prefix}sistemdaftar on\` - Wajibkan list\n` +
          `> \`${m.prefix}sistemdaftar off\` - Band karein mandatory list\n` +
          `> \`${m.prefix}sistemdaftar stats\` - Dekhein aadad-o-shumar\n\n` +
          `> Agar ON, user zaroori hai \`${m.prefix}list\` pehle istemal karein command`,
      );
    }
  
    if (normalizedArgs === "stats") {
      await sock.sendMessage(
        m.chat,
        {
          text:
            `📊 *sᴛᴀᴛɪsᴛɪᴋ ᴅᴀꜰᴛᴀʀ*\n\n` +
            `Status System: ${currentStatus ? "✅ ON (Mandatory List)" : "❌ OFF"}\n\n` +
            `╭┈┈⬡「 📈 *sᴛᴀᴛs* 」\n` +
            `┃ Total registered: *${stats.totalRegistered}*\n` +
            `┃ Register din ye: *${stats.registeredToday}*\n` +
            `┃ Unreg din ye: *${stats.unregisteredToday}*\n` +
            `┃ Session on: *${stats.activeSessions}*\n` +
            `╰┈┈┈┈┈┈┈┈⬡`,
          contextInfo: getRegistrationContextInfo(),
        },
        { quoted: m },
      );
  
      await m.react("📊");
      return;
    }
  
    if (
      normalizedArgs === "on" ||
      normalizedArgs === "1" ||
      normalizedArgs === "true"
    ) {
      db.setting("registrationRequired", true);
      await db.save();
  
      await sock.sendMessage(
        m.chat,
        {
          text:
            `✅ *sɪsᴛᴇᴍ ᴅᴀꜰᴛᴀʀ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ!*\n\n` +
            `User abhi mandatory list pehle use kar raha hai command!\n\n` +
            `> Command: \`${m.prefix}daftar\``,
          contextInfo: getRegistrationContextInfo(),
        },
        { quoted: m },
      );
  
      await m.react("✅");
      return;
    }
  
    if (
      normalizedArgs === "off" ||
      normalizedArgs === "0" ||
      normalizedArgs === "false"
    ) {
      db.setting("registrationRequired", false);
      await db.save();
  
      await sock.sendMessage(
        m.chat,
        {
          text:
            `❌ *sɪsᴛᴇᴍ ᴅᴀꜰᴛᴀʀ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ!*\n\n` +
            `User zaroorat nahi list ke liye use kar raha hai command.`,
          contextInfo: getRegistrationContextInfo(),
        },
        { quoted: m },
      );
  
      await m.react("❌");
      return;
    }
  
    return m.reply(
      `❌ Option ghalat hai!\n\n> Istemal karein: \`on\`, \`off\`, ya \`stats\``,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
