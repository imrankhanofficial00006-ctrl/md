// cr: Abdul MD
// owner/addvip — ek file: metadata + code feature (gabungan se engine8/plugins/owner/addvip.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "addvip",
  "command": [
    "addvip",
    "setvip",
    "gibbvip"
  ],
  "category": "owner",
  "desc": "add karein VIP ke user",
  "usage": ".addvip @user [Duration]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addvip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addvip.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  
  function formatExpired(ts) {
    if (!ts || ts === -1) return "♾️ Permanen";
    const sisa = ts - Date.now();
    if (sisa <= 0) return "❌ Expired";
    const d = Math.floor(sisa / (1000 * 60 * 60 * 24));
    const h = Math.floor((sisa % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const min = Math.floor((sisa % (1000 * 60 * 60)) / (1000 * 60));
    if (d > 0) return `${d}h ${h}j dobara`;
    if (h > 0) return `${h}j ${min}m dobara`;
    return `${min}m dobara`;
  }
  
  function parseDuration(str) {
    if (!str) return -1;
    const match = str.match(/^(\d+)(d|h|m|bulan|hari|jam|menit)$/i);
    if (!match) return null;
    const val = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    const ms = {
      d: 864e5, hari: 864e5,
      h: 36e5, jam: 36e5,
      m: 6e4, menit: 6e4,
      bulan: 864e5 * 30,
    }[unit];
    return ms ? val * ms : null;
  }
  
  function extractTarget(m) {
    if (m.quoted?.sender) return m.quoted.sender;
    if (m.mentionedJid?.length) return m.mentionedJid[0];
    const numArg = m.args?.find(a => /^[0-9]{8,15}$/.test(a));
    if (numArg) return numArg + "@s.whatsapp.net";
    return null;
  }
  
  const pluginConfig = {
    name: "addvip",
    alias: ["setvip", "gibbvip"],
    category: "owner",
    description: "Add karein VIP ke user",
    usage: ".addvip @user [Duration]",
    example: ".addvip @user 30d",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const targetJid = extractTarget(m);
  
    if (!targetJid) {
      return m.reply(
        `❌ *Kaun jo chahte hain mein-VIP?*\n\n` +
        `Istemal ka tareeqa:\n` +
        `> \`${m.prefix}addvip @user\` — permanen\n` +
        `> \`${m.prefix}addvip @user 30d\` — 30 din\n` +
        `> \`${m.prefix}addvip @user 7hari\` — 7 din\n` +
        `> \`${m.prefix}addvip @user 12jam\` — 12 ghanta`
      );
    }
  
    const durasiArg = m.args?.find(a => /^\d+(d|h|m|hari|jam|menit|bulan)$/i.test(a));
    const durasiMs = parseDuration(durasiArg);
  
    if (durasiMs === null) {
      return m.reply(`❌ Format Duration ghalat hai.\nMisaal: \`30d\`, \`7hari\`, \`12jam\`, \`30menit\``);
    }
  
    const vipExpired = durasiMs === -1 ? -1 : Date.now() + durasiMs;
    const user = db.getUser(targetJid) || db.setUser(targetJid);
  
    db.setUser(targetJid, {
      ...user,
      isVip: true,
      vipExpired,
      energi: -1,
    });
    db.save();
  
    await m.react("💎");
    return m.reply(
      `💎 *VIP Kamyab Shamil kiya gaya*\n\n` +
      `╭┈┈「 INFO 」\n` +
      `┃ 👤 User    : @${targetJid.split("@")[0]}\n` +
      `┃ ⏳ Duration : ${durasiArg || "Permanen"}\n` +
      `┃ 📅 Expired : ${formatExpired(vipExpired)}\n` +
      `╰┈┈┈┈┈┈┈┈`,
      { mentions: [targetJid] }
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
