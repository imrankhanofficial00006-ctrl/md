// cr: Abdul MD
// rpg/sellall — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/sellall.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "sellall",
  "command": [
    "sellall",
    "jualsemua",
    "quicksell"
  ],
  "category": "rpg",
  "desc": "Sell karein tamam item jo sell ho sakta hai sekaligus",
  "usage": ".sellall",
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
module.exports = __hm.plugin("rpg/sellall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sellall.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "sellall",
    alias: ["jualsemua", "quicksell"],
    category: "rpg",
    description: "Bechein sab item jo sakta hai sold sekaligus",
    usage: ".sellall",
    example: ".sellall",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 0,
    isEnabled: true,
  };
  
  const SELL_PRICES = {
    rock: 20,
    coal: 50,
    iron: 200,
    gold: 1000,
    diamond: 5000,
    emerald: 10000,
    trash: 10,
    fish: 100,
    prawn: 200,
    octopus: 500,
    shark: 2000,
    whale: 10000,
    wood: 30,
    stick: 15,
    apple: 50,
    rubber: 100,
    rabbit: 150,
    deer: 300,
    boar: 500,
    bear: 1000,
    lion: 2000,
    dragon: 10000,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
  
    let totalEarned = 0;
    let soldItems = [];
  
    for (const [item, price] of Object.entries(SELL_PRICES)) {
      const qty = user.inventory[item] || 0;
      if (qty > 0) {
        const earned = qty * price;
        totalEarned += earned;
        soldItems.push({ item, qty, earned });
        user.inventory[item] = 0;
      }
    }
  
    if (soldItems.length === 0) {
      return m.reply(`❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ɪᴛᴇᴍ*\n\n> Nahi maujood hai item jo sakta hai sold!`);
    }
  
    user.koin = (user.koin || 0) + totalEarned;
  
    db.save();
  
    let txt = `💰 *sᴇʟʟ ᴀʟʟ sᴜᴋsᴇs*\n\n`;
    txt += `*📦 *ɪᴛᴇᴍ ᴛᴇʀᴊᴜᴀʟ:*
  \n`;
    for (const s of soldItems.slice(0, 10)) {
      txt += `> ${s.item}: ${s.qty}x = Rp ${s.earned.toLocaleString("id-ID")}\n`;
    }
    if (soldItems.length > 10) {
      txt += `> ... aur ${soldItems.length - 10} item baqi\n`;
    }
    txt += `\n\n`;
    txt += `> 💵 Total: *Rp ${totalEarned.toLocaleString("id-ID")}*`;
  
    await m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
