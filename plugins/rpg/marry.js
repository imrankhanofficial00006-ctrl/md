// cr: Abdul MD
// rpg/marry — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/marry.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "marry",
  "command": [
    "marry",
    "nikah",
    "wedding"
  ],
  "category": "rpg",
  "desc": "Menikahi player doosra",
  "usage": ".marry @user",
  "owner": false,
  "group": true,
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
module.exports = __hm.plugin("rpg/marry", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/marry.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "marry",
    alias: ["nikah", "wedding", "propose"],
    category: "rpg",
    description: "Menikahi player doosra",
    usage: ".marry @user",
    example: ".marry @user",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 60,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    const target = m.mentionedJid?.[0] || m.quoted?.sender;
  
    if (!target) {
      let txt = `💒 *Note SIPIL RPG* 💒\n\n`;
      txt += `Chahte hain melamar ayang? Tag orangnya yahan!\n\n`;
      txt += `*Method Melamar:*\n`;
      txt += `👉 \`${m.prefix}marry @user\`\n\n`;
      txt += `*Requirement:* \n`;
      txt += `💍 Fee Marriage: *Rp 50.000*\n`;
      txt += `(Make sure karein doi abhi nahi ke paas hai Partner ya!)`;
      return m.reply(txt);
    }
  
    if (target === m.sender) {
      return m.reply(`Aduh kasihan bohot jomblo kronis... Period chahte hain Marriage sama diri khud? Talash karein Soulmate sana! 😭💔`);
    }
  
    const partner = db.getUser(target) || db.setUser(target);
    if (!partner.rpg) partner.rpg = {};
  
    if (user.rpg.spouse) {
      return m.reply(`HEH! Lu na ho chuka ke paas hai Partner si @${user.rpg.spouse.split("@")[0]}!\nChahte hain poligami? Server par ye nahi ijazat! Divorce pehle gih sana istemal karein \`.divorce\` 😡🔪`, { mentions: [user.rpg.spouse] });
    }
  
    if (partner.rpg.spouse) {
      return m.reply(`Sick nahi berdarah... 🥀\n@${target.split("@")[0]} pata chala ho chuka Marriage sama shakhs doosra!\nLangkahmu terhenti di *friendzone*...`, { mentions: [target] });
    }
  
    const marriageCost = 50000;
    if ((user.koin || 0) < marriageCost) {
      return m.reply(`Astaga... Poor kyun nekat chahte hain Marriage? 🤦‍♂️\nFee KUA aur katering *Rp 50.000*, lekin Money lu sirf *Rp ${(user.koin || 0).toLocaleString("id-ID")}*.\nWork sakht pehle bang!`);
    }
  
    user.koin -= marriageCost;
    user.rpg.spouse = target;
    user.rpg.marriedAt = Date.now();
    partner.rpg.spouse = m.sender;
    partner.rpg.marriedAt = Date.now();
  
    db.save();
  
    await m.react("💍");
  
    let txt = `💒 *ANNOUNCEMENT WEDDING!!* 💒\n\n`;
    txt += `Segenap penghuni server mengucapkan Mubarak ko:\n\n`;
    txt += `👨‍💼/👰 @${m.sender.split("@")[0]}\n`;
    txt += `           💖 ke sath 💖\n`;
    txt += `👨‍💼/👰 @${target.split("@")[0]}\n\n`;
    txt += `🎉 *Wo OFFICIAL BAN GAYA PARTNER!* 🎉\n\n`;
    txt += `💍 Fee Resepsi: *Rp -${marriageCost.toLocaleString("id-ID")}*\n\n`;
    txt += `> _"Umeed hai langgeng pahunch gaya end hayat server ye!" - Pendeta Bot_ 🥺💕`;
  
    await m.reply(txt, { mentions: [m.sender, target] });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
