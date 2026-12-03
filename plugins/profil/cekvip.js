// cr: Abdul MD
// user/cekvip — ek file: metadata + code feature (gabungan se engine8/plugins/user/cekvip.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "cekvip",
  "command": [
    "cekvip",
    "checkvip",
    "vipinfo",
    "statusvip"
  ],
  "category": "profil",
  "desc": "check karein status VIP user",
  "usage": ".cekvip [@user]",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/cekvip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekvip.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  
  function isVipActive(user) {
    if (!user?.isVip) return false;
    if (!user.vipExpired || user.vipExpired === -1) return true;
    return Date.now() < user.vipExpired;
  }
  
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
  
  function extractTarget(m) {
    if (m.quoted?.sender) return m.quoted.sender;
    if (m.mentionedJid?.length) return m.mentionedJid[0];
    const numArg = m.args?.find(a => /^[0-9]{8,15}$/.test(a));
    if (numArg) return numArg + "@s.whatsapp.net";
    return null;
  }
  
  const pluginConfig = {
    name: "cekvip",
    alias: ["checkvip", "vipinfo", "statusvip"],
    category: "profil",
    description: "Check karein status VIP user",
    usage: ".cekvip [@user]",
    example: ".cekvip",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const targetJid = extractTarget(m) || m.sender;
    const isSelf = targetJid === m.sender;
    const user = db.getUser(targetJid);
  
    if (!user || !isVipActive(user)) {
      return m.reply(
        `💎 *Check karein VIP*\n\n` +
        `╭┈┈「 INFO 」\n` +
        `┃ 👤 User   : @${targetJid.split("@")[0]}\n` +
        `┃ ❌ Status : Nahi hai VIP\n` +
        `╰┈┈┈┈┈┈┈┈`,
        { mentions: [targetJid] }
      );
    }
  
    return m.reply(
      `💎 *Check karein VIP*\n\n` +
      `╭┈┈「 VIP INFO 」\n` +
      `┃ 👤 User    : @${targetJid.split("@")[0]}\n` +
      `┃ ✅ Status  : On\n` +
      `┃ ⏳ Expired : ${formatExpired(user.vipExpired)}\n` +
      `╰┈┈┈┈┈┈┈┈`,
      { mentions: [targetJid] }
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
