// cr: Abdul MD
// rpg/breeding — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/breeding.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "breeding",
  "command": [
    "breeding",
    "breed",
    "kawin",
    "petbreed"
  ],
  "category": "rpg",
  "desc": "Breeding pets ke liye mila pet naya",
  "usage": ".breeding @user",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3600,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/breeding", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/breeding.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "breeding",
    alias: ["breed", "kawin", "petbreed"],
    category: "rpg",
    description: "Breeding pets ke liye mila pet naya",
    usage: ".breeding @user",
    example: ".breeding @user",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3600,
    energi: 3,
    isEnabled: true,
  };
  
  const BREEDING_RESULTS = {
    "cat+cat": ["cat", "cat", "lion"],
    "dog+dog": ["dog", "dog", "wolf"],
    "cat+dog": ["cat", "dog", "rabbit"],
    "bird+bird": ["bird", "bird", "phoenix"],
    "fish+fish": ["fish", "fish", "dragon"],
    "rabbit+rabbit": ["rabbit", "rabbit", "thunderbunny"],
    "cat+bird": ["cat", "bird", "phoenix"],
    "dog+rabbit": ["dog", "rabbit", "wolf"],
    default: ["cat", "dog", "bird", "fish", "rabbit"],
  };
  
  const PET_NAMES = {
    cat: "🐱 Cat",
    dog: "🐕 Dog",
    bird: "🐦 Bird",
    fish: "🐟 Fish",
    rabbit: "🐰 Rabbit",
    lion: "🦁 Lion",
    wolf: "🐺 Wolf",
    phoenix: "🔥 Phoenix",
    dragon: "🐉 Dragon",
    thunderbunny: "⚡ Thunder Bunny",
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    const mentioned = m.mentionedJid?.[0] || m.quoted?.sender;
  
    if (!mentioned) {
      return m.reply(
        `💕 *Peternakan & Kawin Silang* 💕\n\n` +
          `System ye ngebolehin Pet aap kawin sama Pet player doosra!\nKaun pata mila keturunan langka! ✨\n\n` +
          `*Method Pemakaian:*\n` +
          `👉 \`${m.prefix}breeding @user_target\`\n\n` +
          `*Requirement:* \n` +
          `1. Aap & Target koi baat nahi ke paas hai pet\n` +
          `2. Doosra pet Min Level 5\n` +
          `3. Fee persalinan: *Rp 3.000*`
      );
    }
  
    if (mentioned === m.sender) {
      return m.reply(`Hayo, chahte hain kawin sama diri khud? Nahi sakta hai ! Tag temanmu! 😂❌`);
    }
  
    if (!user.rpg.pet) {
      return m.reply(`Aap sirf abhi nahi ke paas hai Pet bhai! Khareedein pehle sana mein \`${m.prefix}petshop\` 😭`);
    }
  
    const partner = db.getUser(mentioned);
    if (!partner?.rpg?.pet) {
      return m.reply(`Target jo aap tag pata chala nahi ke paas hai Pet! Kasihan pet aap dicuekin. 💔`);
    }
  
    const myPet = user.rpg.pet;
    const partnerPet = partner.rpg.pet;
  
    if ((myPet.level || 1) < 5) {
      return m.reply(`Pet aap abhi bhi bohot zyada bocil banayein kawin! Min *Level 5* bhai (Abhi Level ${myPet.level || 1}). 🐣`);
    }
  
    if ((partnerPet.level || 1) < 5) {
      return m.reply(`Pet pasanganmu abhi bhi bohot chota hai banayein dikawinin! Min *Level 5* bhai (Abhi Level ${partnerPet.level || 1}). 🐣`);
    }
  
    const breedingCost = 3000;
    if ((user.koin || 0) < breedingCost) {
      return m.reply(`Paise aap nahi sirf banayein Pay karein Doctor Animal bhai! Zaroorat hai Rp ${breedingCost.toLocaleString()}. 😭`);
    }
  
    user.koin -= breedingCost;
  
    await m.react("💕");
    await m.reply(`Cieee, ${PET_NAMES[myPet.type]} aap sama ${PET_NAMES[partnerPet.type]} temenmu dobara berduaan ye... 💕✨\nWait karein bentar ya, dokternya dobara meriksa persalinan!`);
    await new Promise((r) => setTimeout(r, 4000));
  
    const breedKey = [myPet.type, partnerPet.type].sort().join("+");
    const possibleResults = BREEDING_RESULTS[breedKey] || BREEDING_RESULTS["default"];
    const resultPetType = possibleResults[Math.floor(Math.random() * possibleResults.length)];
  
    const isRare = ["lion", "wolf", "phoenix", "dragon", "thunderbunny"].includes(resultPetType);
  
    if (!user.rpg.petStorage) user.rpg.petStorage = [];
  
    const newPet = {
      type: resultPetType,
      name: PET_NAMES[resultPetType]?.split(" ")[1] || "Baby",
      level: 1,
      exp: 0,
      hunger: 100,
      stats: null,
      birthDate: Date.now(),
    };
  
    user.rpg.petStorage.push(newPet);
  
    const expReward = isRare ? 500 : 200;
    await addExpWithLevelCheck(sock, m, db, user, expReward);
    db.save();
  
    await m.react(isRare ? "🎉" : "✅");
  
    let txt = `AWWW!! Maujood hai BIRTH Naya! 🍼✨\n\n`;
    if (isRare) {
      txt += `🎉 *LUCKY!! KETURUNAN LANGKA!!* 🎉\n`;
    }
    
    txt += `Mubarak! Aap kamyab menetaskan baby:\n`;
    txt += `🐣 Spesies: *${PET_NAMES[resultPetType]}*\n\n`;
    
    txt += `Sakta hai EXP *+${expReward}*\n`;
    txt += `Fee Bersalin: *Rp -${breedingCost.toLocaleString()}*\n\n`;
    
    txt += `*(Baby peliharaanmu save hota hai ke mein Pet Storage. Total simpananmu: ${user.rpg.petStorage.length} ekor)*`;
  
    return m.reply(txt, { mentions: [m.sender, mentioned] });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
