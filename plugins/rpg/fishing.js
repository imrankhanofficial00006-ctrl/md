// cr: Abdul MD
// rpg/fishing — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/fishing.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fishing",
  "command": [
    "rpgfish"
  ],
  "category": "rpg",
  "desc": "Memancing ke liye hasil kar raha hai Fish (RPG)",
  "usage": ".fishing",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/fishing", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fishing.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "fishing",
    alias: ["rpgfish", "mancing"],
    category: "rpg",
    description: "Memancing ke liye hasil kar raha hai Fish (RPG)",
    usage: ".fishing",
    example: ".fishing",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
  
    const staminaCost = 15;
    user.rpg.stamina = user.rpg.stamina || 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Aduh bhai, Stamina aap abis ye! 😭⚡\n\nKe liye mancing zaroorat hai *${staminaCost} Stamina*, lekin ke paas hai aap Remaining *${user.rpg.stamina}*.\nRest pehle gih taake seger dobara! 🛌💤`);
    }
  
    user.rpg.stamina -= staminaCost;
  
    await m.react("🎣");
    await m.reply(`Melempar kail ke air jo sukoon... 🌊🎣\nSssttt, mat noisy taake ikannya eat Bait! 🤫👀`);
    await new Promise((r) => setTimeout(r, 4000));
  
    const drops = [
      { item: "trash", chance: 20, name: "🗑️ Sampah", exp: 10 },
      { item: "fish", chance: 50, name: "🐟 Ikan", exp: 100 },
      { item: "prawn", chance: 30, name: "🦐 Udang", exp: 150 },
      { item: "octopus", chance: 15, name: "🐙 Gurita", exp: 300 },
      { item: "shark", chance: 5, name: "🦈 Hiu", exp: 800 },
      { item: "whale", chance: 1, name: "🐳 Paus", exp: 2000 },
    ];
  
    const rand = Math.random() * 100;
    let caught = drops[0];
  
    for (const drop of drops.sort((a, b) => a.chance - b.chance)) {
      if (rand <= drop.chance) {
        caught = drop;
        break;
      }
    }
  
    const qty = 1;
    user.inventory[caught.item] = (user.inventory[caught.item] || 0) + qty;
  
    const expReward = caught.exp;
    const levelResult = await addExpWithLevelCheck(sock, m, db, user, expReward);
  
    db.save();
  
    await m.react("✅");
  
    let txt = `HAPPP! Kailnya withdrawn! 🎣💦\n\nWah, aap kamyab dapetin:\n`;
    if (caught.item === "trash") {
      txt += `> ${caught.name} 🤢\nYahh dapetnya Trash bhai... Lumayan lah mila *+${expReward} EXP* EXP buang Trash par tempatnya! 😂\n\n`;
    } else {
      txt += `> *${caught.name}* 🎉✨\nMazedar bohot! Aap bhi mila *+${expReward} EXP* ye!\n\n`;
    }
    
    txt += `⚡ Stamina used: *-${staminaCost}*\n`;
    txt += `\nFish/sampahnya ho chuka dakhil hon ke Bag (\`.inv\`) ya! Mat bhool gaya mancing dobara baad mein! 💖🌊`;
  
    await m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
