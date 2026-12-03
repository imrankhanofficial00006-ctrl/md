// cr: Abdul MD
// main/gbbot — ek file: metadata + code feature (gabungan se engine7/plugins/main/gbbot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gbbot",
  "command": [
    "gbbot",
    "botgb",
    "officialgb",
    "grupbot",
    "gcbot",
    "setgbbot"
  ],
  "category": "info",
  "desc": "Show kar raha hai aur setting link Group Official Bot",
  "usage": ".gbbot / .setgbbot <link>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/gbbot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gbbot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const dbFile = path.join(process.cwd(), "database", "gbbot.json");
  
  function readDb() {
    try {
      if (fs.existsSync(dbFile)) {
        return JSON.parse(fs.readFileSync(dbFile, "utf-8"));
      }
    } catch (e) {}
    return { link: "" };
  }
  
  function writeDb(data) {
    try {
      const dir = path.dirname(dbFile);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
    } catch (e) {}
  }
  
  const pluginConfig = {
    name: "gbbot",
    alias: ["botgb", "officialgb", "grupbot", "gcbot", "setgbbot"],
    category: "info",
    description: "Show kar raha hai aur setting link Group Official Bot",
    usage: ".gbbot / .setgbbot <link>",
    example: ".setgbbot https://chat.whatsapp.com/xxxxxxxxxxxxxxxxxxxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, isOwner }) {
    const fullText = (m.text || m.body || "").trim();
    const prefix = m.prefix || ".";
  
    // Mode Settings Link Sirf Owner (.setgbbot <link>)
    if (/^[\/.!#]?setgbbot/i.test(m.command || fullText)) {
      const checkOwner = m.isOwner || isOwner;
      if (!checkOwner) {
        await m.react("❌");
        return m.reply("❌ Command ye *sirf ke liye Bot Owner*!");
      }
  
      const newLink = fullText.replace(/^[\/.!#]?setgbbot\s*/i, "").trim();
      if (!newLink || !newLink.includes("chat.whatsapp.com")) {
        return m.reply(`❌ Link daalein group WhatsApp jo valid!\nMisaal: \`${prefix}setgbbot https://whatsapp.com/channel/xxxxxxxxxxxx\``);
      }
  
      writeDb({ link: newLink });
      await m.react("✅");
      return m.reply(`✅ Link *gbbot* kamyab updated!\n🔗 Link Naya: ${newLink}`);
    }
  
    // --- MODE Dikhayein Ke liye Sab USER (.gbbot) ---
    await m.react("🌐");
  
    try {
      const db = readDb();
      const groupLink = db.link || "https://whatsapp.com/channel/xxxxxxxxxxxx";
      const pushName = m.pushName || "Kak";
  
      let caption = `╭───〔 🌐 *OFFICIAL COMMUNITY* 〕───\n`;
      caption += `├ 🤖 *Bot Name:* Tendou deluxe\n`;
      caption += `├ 📌 *Status:* Chalu hai & Official\n`;
      caption += `╰─────────────────────────\n\n`;
      caption += `Salam Bhai *@${m.sender.split("@")[0]}* 👋\n\n`;
      caption += `Group sirf bot tendou deluxe\n\n`;
      caption += `🔗 *Group Link:*\n${groupLink}\n\n`;
      caption += `⚠️ *Note:* Ke liye jo chahte hain join lekin nahi Pay karein, toh nahi hoga main acc`;
  
      await m.react("✅");
  
      return await sock.sendMessage(m.chat, {
        text: caption.trim(),
        mentions: [m.sender]
      }, { quoted: m });
  
    } catch (error) {
      console.error("[GBBot Error]:", error?.message);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
