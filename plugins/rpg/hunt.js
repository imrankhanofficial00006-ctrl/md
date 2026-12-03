// cr: Abdul MD
// rpg/hunt — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/hunt.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "hunt",
  "command": [
    "hunting"
  ],
  "category": "rpg",
  "desc": "Berburu Animal ke liye hasil kar raha hai Meat aur Leather",
  "usage": ".hunt",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 90,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/hunt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hunt.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "hunt",
    alias: ["berburu", "hunting"],
    category: "rpg",
    description: "Berburu Animal ke liye hasil kar raha hai Meat aur Leather",
    usage: ".hunt",
    example: ".hunt",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 90,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
  
    const staminaCost = 25;
    user.rpg.stamina = user.rpg.stamina || 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`⚡ Aduh bhai, Stamina aap khatam!\n\nZaroorat hai *${staminaCost} Stamina* banayein gaya berburu.\nStamina aap Remaining: *${user.rpg.stamina}*`);
    }
  
    user.rpg.stamina -= staminaCost;
  
    await m.reply("🏹 _Mengendap-endap mein back semak belukar... Menyiapkan bacha Bow..._ 🌿🤫");
    await new Promise((r) => setTimeout(r, 2500));
  
    const animals = [
      { name: "🐰 Kelinci Hutan", item: "rabbit", chance: 50, exp: 100 },
      { name: "🦌 Rusa Jantan", item: "deer", chance: 30, exp: 200 },
      { name: "🐗 Babi Hutan Liar", item: "boar", chance: 20, exp: 300 },
      { name: "🐻 Beruang Madu", item: "bear", chance: 10, exp: 500 },
      { name: "🦁 Singa Padang Rumput", item: "lion", chance: 5, exp: 800 },
      { name: "🐉 Anak Naga Kuno", item: "dragon", chance: 1, exp: 2000 },
    ];
  
    const rand = Math.random() * 100;
    let caught = null;
  
    for (const animal of animals.sort((a, b) => a.chance - b.chance)) {
      if (rand <= animal.chance) {
        caught = animal;
        break;
      }
    }
  
    if (!caught) {
      caught = animals.find((a) => a.item === "rabbit");
    }
  
    user.inventory[caught.item] = (user.inventory[caught.item] || 0) + 1;
    const levelResult = await addExpWithLevelCheck(sock, m, db, user, caught.exp);
  
    db.save();
  
    let txt = `🏹 *TANGKAPAN Kamyab!* 🏹\n\n`;
    txt += `Wah jago bohot bidikannya bhai! Aap kamyab shooting:\n`;
    txt += `🎯 *${caught.name}* (+1)\n\n`;
    txt += `*Nateeja Perburuan:*\n`;
    txt += `✨ EXP Badh gaya: *+${caught.exp}*\n`;
    txt += `⚡ Stamina Used: *-${staminaCost}*`;
  
    await m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
