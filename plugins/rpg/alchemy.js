// cr: Abdul MD
// rpg/alchemy — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/alchemy.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "alchemy",
  "command": [
    "alchemy",
    "potion",
    "brew",
    "ramuan"
  ],
  "category": "rpg",
  "desc": "banayein potion aur Potion se herba",
  "usage": ".alchemy <potion>",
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
module.exports = __hm.plugin("rpg/alchemy", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/alchemy.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "alchemy",
    alias: ["potion", "brew", "ramuan"],
    category: "rpg",
    description: "Banayein potion aur Potion se herba",
    usage: ".alchemy <potion>",
    example: ".alchemy healthpotion",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 1,
    isEnabled: true,
  };
  
  const POTIONS = {
    healthpotion: {
      name: "❤️ Health Potion",
      materials: { herb: 3 },
      effect: "Pulihkan 50 HP",
      exp: 80,
      result: "healthpotion",
    },
    manapotion: {
      name: "💙 Mana Potion",
      materials: { herb: 2, flower: 1 },
      effect: "Pulihkan 50 Kahan",
      exp: 90,
      result: "manapotion",
    },
    staminapotion: {
      name: "⚡ Stamina Potion",
      materials: { herb: 2, mushroom: 1 },
      effect: "Pulihkan 30 Stamina",
      exp: 100,
      result: "staminapotion",
    },
    strengthpotion: {
      name: "💪 Strength Potion",
      materials: { herb: 3, dragonscale: 1 },
      effect: "+20 ATK (5 minute)",
      exp: 200,
      result: "strengthpotion",
    },
    defensepotion: {
      name: "🛡️ Defense Potion",
      materials: { herb: 3, iron: 2 },
      effect: "+15 DEF (5 minute)",
      exp: 180,
      result: "defensepotion",
    },
    luckpotion: {
      name: "🍀 Luck Potion",
      materials: { herb: 5, diamond: 1 },
      effect: "+30% Drop Rate (10 minute)",
      exp: 300,
      result: "luckpotion",
    },
    exppotion: {
      name: "✨ EXP Potion",
      materials: { herb: 4, gold: 2 },
      effect: "+50% EXP (15 minute)",
      exp: 250,
      result: "exppotion",
    },
    antidote: {
      name: "💊 Antidote",
      materials: { herb: 2 },
      effect: "Heal Poison",
      exp: 50,
      result: "antidote",
    },
    elixir: {
      name: "🧪 Elixir",
      materials: { herb: 10, diamond: 2, gold: 5 },
      effect: "Pulihkan tamam stats",
      exp: 500,
      result: "elixir",
    },
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
    if (!user.rpg) user.rpg = {};
  
    const args = m.args || [];
    const potionName = args[0]?.toLowerCase();
  
    if (!potionName) {
      let txt = `Salam Alchemist! Chahte hain ngeracik Potion kya din ye? 🧙‍♂️🧪\n\n`;
      txt += `*List Book Recipe Potion:*\n`;
  
      for (const [key, pot] of Object.entries(POTIONS)) {
        const mats = Object.entries(pot.materials)
          .map(([m, qty]) => `${qty}x ${m}`)
          .join(", ");
        txt += `\n*${pot.name}*\n`;
        txt += `📦 Material: ${mats}\n`;
        txt += `💫 Effect: ${pot.effect}\n`;
        txt += `👉 Type karein: \`.alchemy ${key}\`\n`;
      }
      txt += `\n💡 *Tips:* Material herba sakta hai aap dapetin se \`.garden\` ya \`.dungeon\`! 🌱`;
  
      return m.reply(txt);
    }
  
    const potion = POTIONS[potionName];
    if (!potion) {
      return m.reply(`Waduh, wo racikan dangerous bhai! Resepnya nahi maujood hai mein Book! 😂\nCheck karein list jo sahi use \`.alchemy\` ya!`);
    }
  
    const missingMaterials = [];
    for (const [material, needed] of Object.entries(potion.materials)) {
      const have = user.inventory[material] || 0;
      if (have < needed) {
        missingMaterials.push(`• ${material}: ${have}/${needed}`);
      }
    }
  
    if (missingMaterials.length > 0) {
      return m.reply(`Eits, bahannya abhi nahi sirf banayein ngeracik *${potion.name}* ye! 😭\n\nKekurangannya:\n${missingMaterials.join("\n")}\n\nKumpulin herba pehle ! 🏃💨`);
    }
  
    await m.react("🧪");
    await m.reply(`Blubuk blubuk... BZZZZ! 🧪✨\nMencampur Material Chemistry ke liye meracik *${potion.name}*... Awas meledak! 💥`);
    await new Promise((r) => setTimeout(r, 3000));
  
    for (const [material, needed] of Object.entries(potion.materials)) {
      user.inventory[material] -= needed;
      if (user.inventory[material] <= 0) delete user.inventory[material];
    }
  
    user.inventory[potion.result] = (user.inventory[potion.result] || 0) + 1;
  
    await addExpWithLevelCheck(sock, m, db, user, potion.exp);
    db.save();
  
    await m.react("✅");
    return m.reply(
      `CLLINGGG!! POTION Kamyab Banaya gaya! 🎉🧪\n\n` +
        `Aap kamyab meracik:\n` +
        `📦 Item: *${potion.name}*\n` +
        `💫 Effect: *${potion.effect}*\n` +
        `📈 EXP Alchemy: *+${potion.exp}*\n\n` +
        `Mat drunk sekaligus agar nahi chahte hain sick Stomach! 😂`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
