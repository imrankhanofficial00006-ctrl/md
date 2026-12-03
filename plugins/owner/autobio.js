// cr: Abdul MD
// owner/autobio — ek file: metadata + code feature (gabungan se engine7/plugins/owner/autobio.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autobio",
  "command": [
    "autobio",
    "autostatus"
  ],
  "category": "owner",
  "desc": "Setting Update bio WhatsApp bot taur par automatic",
  "usage": ".autobio on/off\\n.autobio <teks>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autobio", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autobio.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
    name: "autobio",
    alias: ["autostatus"],
    category: "owner",
    description: "Setting Update bio WhatsApp bot taur par automatic",
    usage: ".autobio on/off\n.autobio <teks>",
    example: ".autobio on\n.autobio Bot by Owner | 🕒 {clock} | ⏳ {runtime}",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock, db }) {
    const arg = m.text?.trim();
    
    if (!arg) {
      const status = db.setting("autobio_status") || false;
      const text = db.setting("autobio_text") || "Bot Active | 🕒 {clock} | ⏳ {runtime}";
      const intervalMs = db.setting("autobio_interval") || 60000;
      
      return m.reply(
        `📝 *AUTO BIO SETTINGS*\n\n` +
        `> Status: *${status ? "Active ✅" : "Inactive ❌"}*\n` +
        `> Interval: *${intervalMs / 1000} second*\n` +
        `> Text Bio: ${text}\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}autobio on/off* — Menyalakan/OFF kar raha hai feature\n` +
        `- *${m.prefix}autobio ganti_setiap <waqt>* — Setting interval. Misaal: \`.autobio ganti_setiap 30 second\` ya \`1 ghanta\`\n` +
        `- *${m.prefix}autobio <text>* — Setting text bio\n\n` +
        `*PLACEHOLDER AVAILABLE:*\n` +
        `- \`{clock}\` — Show kar raha hai ghanta waqt ye\n` +
        `- \`{runtime}\` — Show kar raha hai purana bot menyala\n` +
        `- \`{botname}\` — Show kar raha hai naam bot se config\n` +
        `- \`{version}\` — Show kar raha hai Version bot`
      );
    }
  
    const option = arg.toLowerCase();
    
    if (option === "on") {
      db.setting("autobio_status", true);
      await m.react("✅");
      try {
        const { startAutoBioChecker } = await Promise.resolve().then(() => __hmNs(require("../../lib/ext/src/lib/haimiya-scheduler.js")));
        startAutoBioChecker(sock);
      } catch (e) {}
      return m.reply(`✅ *AUTO BIO ENABLED*\n\nBio WhatsApp bot abhi hoga updated khud-ba-khud har minute.`);
    }
    
    if (option === "off") {
      db.setting("autobio_status", false);
      await m.react("❌");
      return m.reply(`❌ *AUTO BIO DISABLED*\n\nBio WhatsApp bot nahi hoga mein-update dobara.`);
    }
  
    if (option.startsWith("ganti_setiap")) {
      const timeStr = arg.replace(/ganti_setiap/i, "").trim().toLowerCase();
      if (!timeStr) {
        return m.reply("❌ *Format Galat*\n\nExample: `.autobio ganti_setiap 30 second` ya `1 ghanta`");
      }
  
      let ms = 0;
      const value = parseInt(timeStr);
      if (isNaN(value)) {
        return m.reply("❌ *Format Galat*\n\nEnter karein Number jo valid. Example: `.autobio ganti_setiap 30 second`");
      }
  
      if (timeStr.includes("d") || timeStr.includes("detik")) ms = value * 1000;
      else if (timeStr.includes("m") || timeStr.includes("menit")) ms = value * 60000;
      else if (timeStr.includes("j") || timeStr.includes("jam")) ms = value * 3600000;
      else ms = value * 60000; // default to minutes
  
      if (ms < 10000) {
        return m.reply("❌ *Failed*\n\nInterval Min hai 10 second agar nahi terkena spam se server WhatsApp.");
      }
  
      db.setting("autobio_interval", ms);
      await m.react("✅");
      
      // Restart scheduler
      try {
        const { startAutoBioChecker } = await Promise.resolve().then(() => __hmNs(require("../../lib/ext/src/lib/haimiya-scheduler.js")));
        startAutoBioChecker(sock);
      } catch (e) {}
  
      return m.reply(`✅ *Interval Tabdeel kiya gaya*\n\nBio hoga mein-update automatic har *${value} ${timeStr.replace(/[0-9\s]/g, "")}* (ya ${ms / 1000} second).`);
    }
  
    db.setting("autobio_text", arg);
    await m.react("✅");
    
    // Restart scheduler to apply new text immediately
    try {
      const { startAutoBioChecker } = await Promise.resolve().then(() => __hmNs(require("../../lib/ext/src/lib/haimiya-scheduler.js")));
      startAutoBioChecker(sock);
    } catch (e) {}
    
    return m.reply(
      `✅ *Text BIO Tabdeel kiya gaya*\n\n` +
      `Format autobio jo naya ho chuka save hota hai:\n` +
      `> ${arg}`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
