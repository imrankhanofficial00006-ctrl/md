// cr: Abdul MD
// rpg/divorce — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/divorce.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "divorce",
  "command": [
    "divorce",
    "pisah"
  ],
  "category": "rpg",
  "desc": "Bercerai se Partner",
  "usage": ".divorce",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/divorce", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/divorce.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "divorce",
    alias: ["cerai", "pisah"],
    category: "rpg",
    description: "Bercerai se Partner",
    usage: ".divorce",
    example: ".divorce",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    if (!user.rpg.spouse) {
      return m.reply(`Halu level ooncha... Marriage sirf abhi nahi Period ho chuka chahte hain Divorce? 😂💔\nSearch karein Partner pehle gih use \`.marry @user\``);
    }
  
    const spouseJid = user.rpg.spouse;
    const partner = db.getUser(spouseJid);
  
    const divorceCost = 25000;
    if ((user.koin || 0) < divorceCost) {
      return m.reply(`Aduh, Fee Lawyer banayein Divorce Expensive bos! 😭\nZaroorat hai *Rp 25.000* banayein Signature Letter Divorce, Money lu sirf *Rp ${(user.koin || 0).toLocaleString("id-ID")}*.\nTahan pehle sirf berantemnya!`);
    }
  
    user.koin -= divorceCost;
    user.rpg.spouse = null;
    user.rpg.marriedAt = null;
  
    if (partner && partner.rpg) {
      partner.rpg.spouse = null;
      partner.rpg.marriedAt = null;
    }
  
    db.save();
  
    await m.react("💔");
  
    let txt = `⛈️ *SIDANG PERCERAIAN Khatam* ⛈️\n\n`;
    txt += `Hammer ho chuka diketuk. Ke sath bhaari Heart, connection darmiyan:\n`;
    txt += `💔 @${m.sender.split("@")[0]}\n`;
    txt += `         -- PUTUS Ke sath --\n`;
    txt += `💔 @${spouseJid.split("@")[0]}\n\n`;
    txt += `😭 *OFFICIAL ENDED! ABHI AAP SAB Wapis JOMBLO!* 😭\n\n`;
    txt += `💸 Fee Lawyer/Sidang: *Rp -${divorceCost.toLocaleString("id-ID")}*\n\n`;
    txt += `> _"Ho chuka ho chuka... nangisnya mein pojokan sirf. Life zaroori hai go on..." - Judge Bot_ 🥀🚬`;
  
    await m.reply(txt, { mentions: [m.sender, spouseJid] });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
