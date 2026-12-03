// cr: Abdul MD
// group/groupstats — ek file: metadata + code feature (gabungan se engine7/plugins/group/groupstats.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "groupstats",
  "command": [
    "groupstats",
    "statsgrup",
    "statsgroup"
  ],
  "category": "group",
  "desc": "Show kar raha hai Stats Basic Group is waqt",
  "usage": ".groupstats",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/groupstats", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/groupstats.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "groupstats",
    alias: ["statsgrup", "statsgroup"],
    category: "group",
    description: "Show kar raha hai aadad-o-shumar Basic group waqt ye",
    usage: ".groupstats",
    example: ".groupstats",
    isOwner: false, isPremium: false, isGroup: true, isPrivate: false,
    cooldown: 5, energi: 0, isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    if (!m.isGroup) return m.reply("❌ Command ye sirf sakta hai istemal hota hai Group mein.");
    const meta = await sock.groupMetadata(m.chat);
    const participants = meta.participants || [];
    const admins = participants.filter(p => p.admin === "admin" || p.admin === "superadmin");
    const owner = participants.find(p => p.admin === "superadmin");
    const members = participants.length - admins.length;
  
    return m.reply(
      `📊 *Aadad-o-shumar Group*\n\n` +
      `👥 Total member: *${participants.length}*\n` +
      `⭐ Admin: *${admins.length}*\n` +
      `👤 Member: *${members}*\n` +
      `👑 Owner group: *${owner ? "@" + (owner.id || owner.jid).split("@")[0] : "-"}*\n` +
      `🔗 ID: \`${m.chat}\``,
      { mentions: owner ? [owner.id || owner.jid] : [] }
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
