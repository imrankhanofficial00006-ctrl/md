// cr: Abdul MD
// rpg/adventure — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/adventure.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "adventure",
  "command": [
    "adv",
    "petualangan"
  ],
  "category": "rpg",
  "desc": "Berpetualang ke liye mila Exp aur Reward",
  "usage": ".adventure",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 120,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/adventure", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/adventure.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "adventure",
    alias: ["adv", "petualangan"],
    category: "rpg",
    description: "Berpetualang ke liye mila Exp aur Reward",
    usage: ".adventure",
    example: ".adventure",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 120,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    user.rpg.health = user.rpg.health || 100;
  
    if (user.rpg.health < 30) {
      return m.reply(`Aduh bhai, HP aap sekarat ye! 😭💔\n\nMin zaroorat hai *30 HP* banayein berpetualang taake nahi Dead mein Road.\nAbhi HP aap sirf Remaining *${user.rpg.health} HP*. Chalein nge-heal pehle! 💉✨`);
    }
  
    const locations = ["🌲 Hutan Gelap", "🏔️ Mountain Es Abadi", "🏜️ Field Sand Death", "🌋 Volcano", "🏰 Castle Boodha Berhantu", "🌊 Pantai Misterius"];
    const location = locations[Math.floor(Math.random() * locations.length)];
  
    await m.react("🗺️");
    await m.reply(`Mengepak Backpack aur menyalakan obor... Memasuki *${location}*... ⚔️🗺️\nDhyaan se ya bhai, auranya lumayan mencekam!`);
    await new Promise((r) => setTimeout(r, 2500));
  
    const isWin = Math.random() < 0.6;
  
    if (isWin) {
      const expGain = Math.floor(Math.random() * 2000) + 500;
      const moneyGain = Math.floor(Math.random() * 10000) + 2000;
  
      user.koin = (user.koin || 0) + moneyGain;
      const levelResult = await addExpWithLevelCheck(sock, m, db, user, expGain);
  
      db.save();
  
      let txt = `🗡️ *ADVENTURE Kamyab!!* 🗡️\n\n`;
      txt += `📍 Location: *${location}*\n\n`;
      txt += `Wah hebat bhai! Aap kamyab ngalahin monster penjaga aur nemuin Chest Treasure!\n`;
      txt += `💰 Coins: *+Rp ${moneyGain.toLocaleString("id-ID")}*\n`;
      txt += `📈 EXP: *+${expGain.toLocaleString("id-ID")}*\n\n`;
      txt += `Wapis ke sath Mubarak! Aage barhein petualang dobara baad mein ya bhai! 🚀✨`;
  
      await m.reply(txt);
    } else {
      const healthLoss = Math.floor(Math.random() * 30) + 10;
      user.rpg.health = Math.max(0, user.rpg.health - healthLoss);
  
      let msg = `☠️ *DISERGAP MONSTER!!* ☠️\n\n`;
      msg += `📍 Location: *${location}*\n\n`;
      msg += `Aduh bhai! Step aap ketahuan, sekelompok monster nyerang bertubi-tubi!\n`;
      msg += `❤️ HP Kam ho gaya: *-${healthLoss} HP* (Remaining: ${user.rpg.health})\n\n`;
  
      if (user.rpg.health <= 0) {
        user.rpg.health = 0;
        user.exp = Math.floor((user.exp || 0) / 2);
        msg += `💀 *Aap DEAD!*\nYaampun bhai... Aap killed mein jagah. EXP aap kena penalti 50% ye. 💔🥀`;
      } else {
        msg += `Profit aap abhi bhi sempet blur bhai! Mending rest pehle banayein ngeheal ya! 🏃💨`;
      }
  
      db.save();
      await m.reply(msg);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
