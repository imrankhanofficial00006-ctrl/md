// cr: Abdul MD
// main/hargabot — ek file: metadata + code feature (gabungan se engine7/plugins/main/hargabot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hargabot",
  "command": [
    "hargabot",
    "sethargabot"
  ],
  "category": "info",
  "desc": "Show kar raha hai aur setting List Price Rent bot",
  "usage": ".hargabot / .sethargabot <teks>",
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
module.exports = __hm.plugin("main/hargabot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hargabot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const dbFile = path.join(process.cwd(), "database", "hargabot.json");
  
  function readDb() {
    try {
      if (fs.existsSync(dbFile)) {
        return JSON.parse(fs.readFileSync(dbFile, "utf-8"));
      }
    } catch (e) {}
    return { text: "" };
  }
  
  function writeDb(data) {
    try {
      const dir = path.dirname(dbFile);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
    } catch (e) {}
  }
  
  const pluginConfig = {
    name: "hargabot",
    alias: ["sethargabot"],
    category: "info",
    description: "Show kar raha hai aur setting list qeemat Rent bot",
    usage: ".hargabot / .sethargabot <text>",
    example: ".sethargabot 1 Day = 1k",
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
  
    // Check karein agar command-nya sethargabot
    if (/^[\/.!#]?sethargabot/i.test(m.command || fullText)) {
      // Proteksi sirf Owner
      const checkOwner = m.isOwner || isOwner;
      if (!checkOwner) {
        await m.react("❌");
        return m.reply("❌ Command ye *sirf ke liye Bot Owner*!");
      }
  
      const newText = fullText.replace(/^[\/.!#]?sethargabot\s*/i, "").trim();
      if (!newText) {
        return m.reply(`❌ Text likheinnya bhi!\nMisaal: \`${prefix}sethargabot ⭐ Qeemat LIST ⭐\n1 Din -> Rp1.000\``);
      }
  
      writeDb({ text: newText });
      await m.react("✅");
      return m.reply(`✅ List qeemat ke liye *hargabot* kamyab tabdeel kiya gaya!`);
    }
  
    // --- MEMBER NORMAL & Owner Sakta hai ACCESS Ke sath COMMAND .hargabot ---
    await m.react("⭐");
  
    try {
      const db = readDb();
      let caption = db.text;
  
      if (!caption) {
        caption = 
          `⭐ *Qeemat LIST RENT BOT ANITA* ⭐\n\n` +
          `*1 Din* ➔ *Rp1.000* ✨\n` +
          `*5 Din* ➔ *Rp2.000* ✨\n` +
          `*10 Din* ➔ *Rp3.000* ✨\n` +
          `*Permanen* ➔ *Rp5.000* ✨\n` +
          `*Permanen* ➔ *Rp10.000 FREE PREMIUM BOT* ✨\n\n` +
          `📌 *Minat? Chat .owner ya!*\n` +
          `Shukriya ho chuka use kar raha hai Abdul MD ❤️`;
      }
  
      await m.react("✅");
      return await sock.sendMessage(m.chat, {
        text: caption.trim()
      }, { quoted: m });
  
    } catch (error) {
      console.error("[Hargabot Error]:", error?.message);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
