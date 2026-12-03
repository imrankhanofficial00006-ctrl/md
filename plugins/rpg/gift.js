// cr: Abdul MD
// rpg/gift — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/gift.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "gift",
  "command": [
    "gift",
    "kasih",
    "hadiah"
  ],
  "category": "rpg",
  "desc": "Dein Reward ke Partner ke liye upgrading love",
  "usage": ".gift <item> <jumlah>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/gift", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gift.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "gift",
    alias: ["kasih", "hadiah"],
    category: "rpg",
    description: "Dein Reward ke Partner ke liye upgrading love",
    usage: ".gift <item> <jumlah>",
    example: ".gift diamond 1",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    if (!user.rpg.spouse) {
      return m.reply(`❌ *ʙᴇʟᴜᴍ ᴍᴇɴɪᴋᴀʜ*\n\n` + `> Aap abhi nahi Married!\n` + `> Marriage pehle ke sath \`.marry @user\``);
    }
  
    const args = m.args || [];
    const itemKey = args[0]?.toLowerCase();
    const amount = parseInt(args[1]) || 1;
  
    if (!itemKey) {
      return m.reply(
        `🎁 *ɢɪꜰᴛ*\n\n` +
          `*📋 *ᴜsᴀɢᴇ:*
  \n` +
          `> > Chunein item ke liye given\n` +
          `> > \`.gift diamond 1\`\n` +
          ``,
      );
    }
  
    user.inventory = user.inventory || {};
  
    if ((user.inventory[itemKey] || 0) < amount) {
      return m.reply(`❌ *ɪᴛᴇᴍ ᴛɪᴅᴀᴋ ᴄᴜᴋᴜᴘ*\n\n` + `> Item *${itemKey}* aap: ${user.inventory[itemKey] || 0}\n` + `> Zaroorat hai: ${amount}`);
    }
  
    const spouseJid = user.rpg.spouse;
    const partner = db.getUser(spouseJid);
  
    if (!partner) {
      return m.reply(`❌ *ᴘᴀsᴀɴɢᴀɴ ɴᴏᴛ ꜰᴏᴜɴᴅ*\n\n> Partner nahi mila database mein!`);
    }
  
    partner.inventory = partner.inventory || {};
  
    user.inventory[itemKey] -= amount;
    partner.inventory[itemKey] = (partner.inventory[itemKey] || 0) + amount;
  
    user.rpg.love = (user.rpg.love || 0) + amount * 10;
    if (partner.rpg) partner.rpg.love = (partner.rpg.love || 0) + amount * 10;
  
    db.save();
  
    let txt = `🎁 *ɢɪꜰᴛ sᴜᴋsᴇs*\n\n`;
    txt += `> 💝 Aap de raha hai ${amount}x ${itemKey}\n`;
    txt += `> 👤 Ke liye: @${spouseJid.split("@")[0]}\n`;
    txt += `> 💕 Love: +${amount * 10}\n\n`;
    txt += `> _So sweet! 💖_`;
  
    await m.reply(txt, { mentions: [spouseJid] });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
