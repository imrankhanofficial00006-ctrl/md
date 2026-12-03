// cr: Abdul MD
// rpg/cooking — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/cooking.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "cooking",
  "command": [
    "cooking",
    "chef"
  ],
  "category": "rpg",
  "desc": "Cook Food ke liye Stamina aur HP",
  "usage": ".cooking <recipe>",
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
module.exports = __hm.plugin("rpg/cooking", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cooking.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "cooking",
    alias: ["chef"],
    category: "rpg",
    description: "Cook Food ke liye Stamina aur HP",
    usage: ".cooking <recipe>",
    example: ".cooking friedrice",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 1,
    isEnabled: true,
  };
  
  const RECIPES = {
    bread: { name: "🍞 Roti", materials: { wheat: 2 }, effect: { stamina: 10, health: 5 }, exp: 30 },
    friedrice: { name: "🍚 Nasi Goreng", materials: { rice: 2, egg: 1 }, effect: { stamina: 25, health: 15 }, exp: 60 },
    steak: { name: "🥩 Steak", materials: { meat: 2, herb: 1 }, effect: { stamina: 40, health: 30 }, exp: 100 },
    soup: { name: "🍲 Sup", materials: { carrot: 2, potato: 2, meat: 1 }, effect: { stamina: 35, health: 40 }, exp: 90 },
    sushi: { name: "🍣 Sushi", materials: { fish: 3, rice: 2 }, effect: { stamina: 30, health: 25 }, exp: 80 },
    cake: { name: "🍰 Kue", materials: { wheat: 3, egg: 2, strawberry: 2 }, effect: { stamina: 50, health: 20 }, exp: 120 },
    ramen: { name: "🍜 Ramen", materials: { wheat: 2, egg: 1, meat: 1, herb: 1 }, effect: { stamina: 45, health: 35 }, exp: 110 },
    pizza: { name: "🍕 Pizza", materials: { wheat: 3, tomato: 2, meat: 2 }, effect: { stamina: 60, health: 30 }, exp: 140 },
    smoothie: { name: "🥤 Smoothie", materials: { strawberry: 3, watermelon: 1 }, effect: { stamina: 30, mana: 20 }, exp: 70 },
    elixir_food: { name: "✨ Elixir Food", materials: { herb: 5, diamond: 1, gold: 2 }, effect: { stamina: 100, health: 100, mana: 50 }, exp: 300 },
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
    if (!user.rpg) user.rpg = {};
  
    const args = m.args || [];
    const recipeName = args[0]?.toLowerCase();
  
    if (!recipeName) {
      let txt = `Salam Master Chef! Chahte hain cook Recipe jo kahan ye? 👨‍🍳🍳\n\n`;
      txt += `*List Recipe Khufiya:*\n`;
  
      for (const [key, recipe] of Object.entries(RECIPES)) {
        const mats = Object.entries(recipe.materials)
          .map(([m, qty]) => `${qty}x ${m}`)
          .join(", ");
        const effects = Object.entries(recipe.effect)
          .map(([e, v]) => `+${v} ${e}`)
          .join(", ");
        txt += `\n*${recipe.name}*\n`;
        txt += `📦 Material: ${mats}\n`;
        txt += `💫 Effect: ${effects}\n`;
        txt += `👉 Type karein: \`.cooking ${key}\`\n`;
      }
  
      return m.reply(txt);
    }
  
    const recipe = RECIPES[recipeName];
    if (!recipe) {
      return m.reply(`Hayo, Recipe apaan wo? Nahi maujood hai mein Book menu bhai! 😂\nCheck karein list resepnya use \`.cooking\` ya!`);
    }
  
    const missingMaterials = [];
    for (const [material, needed] of Object.entries(recipe.materials)) {
      const have = user.inventory[material] || 0;
      if (have < needed) {
        missingMaterials.push(`• ${material}: ${have}/${needed}`);
      }
    }
  
    if (missingMaterials.length > 0) {
      return m.reply(`Eits, Material aap abhi nahi Complete banayein cook *${recipe.name}*! 😭\n\nJo kam:\n${missingMaterials.join("\n")}\n\nSearch karein bahannya pehle gih! 🛒🏃`);
    }
  
    await m.react("👨‍🍳");
    await m.reply(`Srengg... Srenggg... 🔥🍳\nDobara cook *${recipe.name}* ye, wanginya nyebar sekampung! 🤤`);
    await new Promise((r) => setTimeout(r, 3000));
  
    for (const [material, needed] of Object.entries(recipe.materials)) {
      user.inventory[material] -= needed;
      if (user.inventory[material] <= 0) delete user.inventory[material];
    }
  
    const userLevel = user.level || 1;
    const maxStamina = 100;
    const maxHealth = 100 + userLevel * 5;
    const maxMana = 50 + userLevel * 3;
  
    if (recipe.effect.stamina) {
      user.rpg.stamina = Math.min(maxStamina, (user.rpg.stamina ?? 100) + recipe.effect.stamina);
    }
    if (recipe.effect.health) {
      user.rpg.health = Math.min(maxHealth, (user.rpg.health || 100) + recipe.effect.health);
    }
    if (recipe.effect.mana) {
      user.rpg.mana = Math.min(maxMana, (user.rpg.mana || 50) + recipe.effect.mana);
    }
  
    await addExpWithLevelCheck(sock, m, db, user, recipe.exp);
    db.save();
  
    await m.react("✅");
  
    const effectTexts = Object.entries(recipe.effect)
      .map(([e, v]) => `• ${e.toUpperCase()}: +${v}`)
      .join("\n");
  
    return m.reply(
      `TADAA! DISH RIPE! 🍽️✨\n\n` +
        `Aap seedha melahap *${recipe.name}* jo Tasty bohot!\n` +
        `Effect jo aap mila:\n` +
        `${effectTexts}\n\n` +
        `📈 Bonus EXP Cook: *+${recipe.exp}*\n\n` +
        `Pait bhar gaya bohot lagta hai, Ready tempur dobara! 🔥`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
