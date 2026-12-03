// cr: Abdul MD
// user/referal — ek file: metadata + code feature (gabungan se engine7/plugins/user/referal.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "referal",
  "command": ["referal", "refer"],
  "category": "profil",
  "desc": "System code referral ke liye hasil kar raha hai EXP",
  "usage": ".referal [code]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/referal", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/referal.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
    name: "referal",
    alias: ["referral", "refer", "ref"],
    category: "profil",
    description: "System code referral ke liye hasil kar raha hai EXP",
    usage: ".referal [code]",
    example: ".referal ya .referal ABC123XYZ",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const XP_FIRST = 2500;
  const XP_OWNER = 15000;
  const BONUS = {
    5: 40000,
    10: 100000,
    20: 250000,
    50: 1000000,
    100: 10000000,
  };
  
  function makeCode() {
    return crypto.randomBytes(6).toString("hex").toUpperCase();
  }
  
  function getBotNumber(sock) {
    return String(sock?.user?.id || "")
      .split(":")[0]
      .replace(/[^0-9]/g, "");
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender) || db.setUser(m.sender);
    if (!user) return m.reply("❌ Data user nahi sakta hai banaya gaya.");
  
    user.refCode ??= makeCode();
    user.refCount ??= 0;
    user.refUsed ??= false;
    db.setUser(m.sender, user);
  
    const code = String(m.args?.[0] || "").trim();
  
    if (code) {
      if (user.refUsed) {
        return m.reply("❌ Aap ho chuka kabhi use kar raha hai code referral.");
      }
  
      const cleanCode = code.toUpperCase();
      const entries = Object.entries(db.data.users || {});
      const ownerEntry = entries.find(
        ([, u]) => String(u?.refCode || "").toUpperCase() === cleanCode,
      );
  
      if (!ownerEntry) {
        return m.reply("❌ Code referral ghalat hai.");
      }
  
      const [ownerJid, owner] = ownerEntry;
      const senderJid = String(m.sender).replace(/@.+/g, "");
      if (ownerJid === senderJid) {
        return m.reply("❌ Aap nahi sakta hai use karta hai code referral ka khud.");
      }
  
      const ownerUser = db.getUser(ownerJid) || db.setUser(ownerJid);
      if (!ownerUser) return m.reply("❌ Data owner referral nahi mila.");
  
      ownerUser.refCount = Number(ownerUser.refCount || 0) + 1;
      const bonus = BONUS[ownerUser.refCount] || 0;
  
      db.updateExp(ownerJid, XP_OWNER + bonus);
      db.updateExp(m.sender, XP_FIRST);
  
      user.refUsed = true;
      db.setUser(m.sender, user);
      db.save();
  
      return m.reply(
        `🎉 *Referral kamyab istemal hota hai!*\n\n` +
        `👤 Aap: +${XP_FIRST.toLocaleString("id-ID")} EXP\n` +
        `👑 Owner code: +${(XP_OWNER + bonus).toLocaleString("id-ID")} EXP\n\n` +
        `Total referral owner: *${ownerUser.refCount}*`,
      );
    }
  
    const botNumber = getBotNumber(sock);
    const link = botNumber
      ? `https://wa.me/${botNumber}?text=${encodeURIComponent(
          `${m.prefix}referal ${user.refCode}`,
        )}`
      : null;
  
    return m.reply(
      `🎁 *REFERRAL Abdul MD*\n\n` +
        `Code aap: *${user.refCode}*\n` +
        `Ho chuka istemal hota hai: *${user.refCount} shakhs*\n\n` +
        `💎 Reward user naya: *+${XP_FIRST.toLocaleString("id-ID")} EXP*\n` +
        `👑 Reward owner code: *+${XP_OWNER.toLocaleString("id-ID")} EXP*` +
        (link ? `\n\n🔗 Link referral:\n${link}` : ""),
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
