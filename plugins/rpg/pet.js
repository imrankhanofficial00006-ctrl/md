// cr: Abdul MD
// rpg/pet — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/pet.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pet",
  "command": [
    "pet",
    "mypet",
    "hewanku",
    "peliharaan"
  ],
  "category": "rpg",
  "desc": "Kelola pet/Animal Pet",
  "usage": ".pet <feed/train/status>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/pet", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pet.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "pet",
    alias: ["mypet", "hewanku", "peliharaan"],
    category: "rpg",
    description: "Kelola pet/Animal Pet",
    usage: ".pet <feed/train/status>",
    example: ".pet status",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  const PET_TYPES = {
    cat: { name: "🐱 Kucing", baseStats: { attack: 5, defense: 3, luck: 5 }, evolve: "lion" },
    dog: { name: "🐕 Anjing", baseStats: { attack: 8, defense: 5, luck: 2 }, evolve: "wolf" },
    bird: { name: "🐦 Burung", baseStats: { attack: 4, defense: 2, luck: 8 }, evolve: "phoenix" },
    fish: { name: "🐟 Ikan", baseStats: { attack: 2, defense: 2, luck: 10 }, evolve: "dragon" },
    rabbit: { name: "🐰 Kelinci", baseStats: { attack: 3, defense: 4, luck: 6 }, evolve: "thunderbunny" },
    lion: { name: "🦁 Singa", baseStats: { attack: 15, defense: 10, luck: 8 }, evolve: null },
    wolf: { name: "🐺 Serigala", baseStats: { attack: 18, defense: 12, luck: 5 }, evolve: null },
    phoenix: { name: "🔥 Phoenix", baseStats: { attack: 12, defense: 8, luck: 15 }, evolve: null },
    dragon: { name: "🐉 Naga", baseStats: { attack: 20, defense: 15, luck: 12 }, evolve: null },
    thunderbunny: { name: "⚡ Thunder Bunny", baseStats: { attack: 10, defense: 12, luck: 18 }, evolve: null },
  };
  
  const FOOD_ITEMS = {
    bread: { name: "🍞 Roti", hunger: 10, exp: 5 },
    fish: { name: "🐟 Ikan", hunger: 20, exp: 10 },
    meat: { name: "🍖 Daging", hunger: 30, exp: 15 },
    fruit: { name: "🍎 Buah", hunger: 15, exp: 8 },
    premium_food: { name: "⭐ Premium Food", hunger: 50, exp: 30 },
  };
  
  function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
  
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
  
    if (!user.rpg.pet) {
      return m.reply(
        `Aap abhi nahi ke paas hai Animal Pet bhai! 😭\nUdas bohot bertualang akela...\n\n` +
          `*Method dapetin dost:* \n` +
          `🛒 Khareedein di \`${m.prefix}petshop\`\n` +
          `💕 Sakta hai se \`${m.prefix}breeding\`\n` +
          `🗡️ Drop rare se boss!`
      );
    }
  
    const pet = user.rpg.pet;
    const petInfo = PET_TYPES[pet.type];
  
    if (!action || !["feed", "train", "status", "rename", "evolve"].includes(action)) {
      const maxHunger = 100;
      const hungerStatus = pet.hunger >= 70 ? "😊 Khush & Pait bhar gaya" : pet.hunger >= 40 ? "😐 Normal Sirf" : "😰 Keroncongan Bohot bura!";
  
      let txt = `🐾 *Book Identity Pet* 🐾\n\n`;
      txt += `*Profile Si ${pet.name}:*\n`;
      txt += `• Spesies: *${petInfo.name}*\n`;
      txt += `• Level: *${pet.level || 1}*\n`;
      txt += `• EXP: *${pet.exp || 0} / ${(pet.level || 1) * 100}*\n`;
      txt += `• Stomach: *${pet.hunger}/${maxHunger}* (${hungerStatus})\n\n`;
  
      txt += `*Power Fisik:*\n`;
      txt += `⚔️ Attack: *${pet.stats?.attack || petInfo.baseStats.attack}*\n`;
      txt += `🛡️ Defense: *${pet.stats?.defense || petInfo.baseStats.defense}*\n`;
      txt += `🍀 Luck: *${pet.stats?.luck || petInfo.baseStats.luck}*\n\n`;
  
      txt += `*Interaksi:*\n`;
      txt += `👉 \`${m.prefix}pet feed <makanan>\` - Dein eat\n`;
      txt += `👉 \`${m.prefix}pet train\` - Latih taake strong\n`;
      txt += `👉 \`${m.prefix}pet rename <nama_baru>\` - Badlein naam\n`;
      if (petInfo.evolve) {
        txt += `👉 \`${m.prefix}pet evolve\` - Berevolusi (Agar sirf Requirement)\n`;
      }
  
      return m.reply(txt);
    }
  
    if (action === "feed") {
      const foodKey = args[1]?.toLowerCase();
  
      if (!foodKey) {
        let txt = `Si ${pet.name} dobara ngeliatin aap sath sath jilat Lip... 🤤\nChahte hain dikasih eat kya ye?\n\n`;
        txt += `*List Food mein Tasmu:*\n`;
        for (const [key, food] of Object.entries(FOOD_ITEMS)) {
          const have = user.inventory[key] || 0;
          txt += `\n*${food.name}* (Ke paas hai: ${have}x)\n`;
          txt += `🍖 Pait bhar gaya: +${food.hunger} | ✨ EXP: +${food.exp}\n`;
          txt += `👉 Dein eat: \`.pet feed ${key}\`\n`;
        }
        return m.reply(txt);
      }
  
      const food = FOOD_ITEMS[foodKey];
      if (!food) {
        return m.reply(`Waduh, mat dein Food ajeeb-ajeeb bhai! Kasihan baad mein sick Stomach 😂❌`);
      }
  
      if ((user.inventory[foodKey] || 0) < 1) {
        return m.reply(`Aap nahi ke paas hai *${food.name}* mein tasmu! Belanja pehle sana! 🛒🏃`);
      }
  
      if (pet.hunger >= 100) {
        return m.reply(`Stomach si ${pet.name} ho chuka kepenuhan bhai! Mat disiksa disuruh eat lagatar! 🤢`);
      }
  
      user.inventory[foodKey]--;
      if (user.inventory[foodKey] <= 0) delete user.inventory[foodKey];
  
      pet.hunger = Math.min(100, pet.hunger + food.hunger);
      pet.exp = (pet.exp || 0) + food.exp;
  
      let levelUpMsg = "";
      const expNeeded = (pet.level || 1) * 100;
      if (pet.exp >= expNeeded) {
        pet.level = (pet.level || 1) + 1;
        pet.exp -= expNeeded;
        pet.stats = pet.stats || { ...petInfo.baseStats };
        pet.stats.attack += 2;
        pet.stats.defense += 1;
        pet.stats.luck += 1;
        levelUpMsg = `\n🎉 *WOHOO! Si ${pet.name} LEVEL UP toh Level ${pet.level}!* 🎉`;
      }
  
      db.save();
  
      return m.reply(
        `Nyam... nyam... nyam! 🤤🍖\n\n` +
          `Si *${pet.name}* lahap bohot eat *${food.name}* jo aap dein!\n` +
          `🍖 Perutnya keisi *+${food.hunger}* (${pet.hunger}/100)\n` +
          `✨ Mila EXP *+${food.exp}*` +
          levelUpMsg
      );
    }
  
    if (action === "train") {
      if (pet.hunger < 20) {
        return m.reply(`Tega sahi nyuruh practice pas dobara kelaparan! 😭\nSi ${pet.name} perutnya keroncongan wo, dein eat pehle!`);
      }
  
      pet.hunger = Math.max(0, pet.hunger - 15);
      const expGain = 20 + Math.floor(Math.random() * 20);
      pet.exp = (pet.exp || 0) + expGain;
  
      let levelUpMsg = "";
      const expNeeded = (pet.level || 1) * 100;
      if (pet.exp >= expNeeded) {
        pet.level = (pet.level || 1) + 1;
        pet.exp -= expNeeded;
        pet.stats = pet.stats || { ...petInfo.baseStats };
        pet.stats.attack += 2;
        pet.stats.defense += 1;
        pet.stats.luck += 1;
        levelUpMsg = `\n🎉 *ZABARDAST! Si ${pet.name} LEVEL UP toh Level ${pet.level}!* 🎉`;
      }
  
      db.save();
  
      let txt = `Hup! Hup! Hiyah!! 🏃‍♂️💨\n\n`;
      txt += `Si *${pet.name}* practice fisik sakht din ye!\n`;
      txt += `✨ EXP Badh gaya: *+${expGain}*\n`;
      txt += `😰 Taste Bhook lagi hai: *-15*\n`;
      txt += levelUpMsg;
  
      return m.reply(txt);
    }
  
    if (action === "rename") {
      const newName = args.slice(1).join(" ");
      if (!newName || newName.length < 2 || newName.length > 15) {
        return m.reply(`Naam apaan wo bhai? Mat ajeeb-ajeeb ah, dein jo sahi (2-15 Character)! 😂`);
      }
  
      const oldName = pet.name;
      pet.name = newName;
      db.save();
  
      return m.reply(`Sipp! Akte kelahirannya ho chuka tabdeel kiya gaya.\nAbhi panggil wo *${newName}*! (Pehle wala: ${oldName}) ✨`);
    }
  
    if (action === "evolve") {
      if (!petInfo.evolve) {
        return m.reply(`Limit keturunan si ${pet.name} sirf pahunch gaya sini bhai, wo ho chuka mein Shape sempurnanya! 🌟`);
      }
  
      if ((pet.level || 1) < 10) {
        return m.reply(`Sabar kak, si ${pet.name} abhi bhi ciut! Min *Level 10* naya sakta hai berevolusi (Abhi naya level ${pet.level || 1}). 🐣`);
      }
  
      const evolvedPet = PET_TYPES[petInfo.evolve];
      pet.type = petInfo.evolve;
      pet.stats = { ...evolvedPet.baseStats };
      pet.level = 1;
      pet.exp = 0;
  
      db.save();
  
      return m.reply(
        `CLLINGGG!! ✨🌟\n\n` +
          `Si *${pet.name}* achanak bercahaya roshan bohot!\n` +
          `Wah, wo ho chuka *berevolusi* toh *${evolvedPet.name}* jo gagah!\n\n` +
          `Status barunya nge-reset ke start lekin toh door zyada strong lho! Check karein use \`.pet status\` ya! 😎🔥`
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
