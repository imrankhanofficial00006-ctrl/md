// cr: Abdul MD
// rpg/crime — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/crime.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "crime",
  "command": [
    "crime",
    "curi"
  ],
  "category": "rpg",
  "desc": "Kar raha hai crime membobol ATM (risk ooncha)",
  "usage": ".crime",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 300,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/crime", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/crime.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "crime",
    alias: ["curi", "jahat"],
    category: "rpg",
    description: "Kar raha hai crime membobol ATM (risk ooncha)",
    usage: ".crime",
    example: ".crime",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 300,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    await m.react("💣");
    await m.reply("Installing Tool peretas mein ATM seberang Road... 💣💻");
    await new Promise((r) => setTimeout(r, 2500));
  
    const successRate = 0.5;
    const isSuccess = Math.random() < successRate;
  
    if (isSuccess) {
      const stolen = Math.floor(Math.random() * 15000) + 5000;
      const expGain = Math.floor(stolen / 20);
  
      user.koin = (user.koin || 0) + stolen;
      await addExpWithLevelCheck(sock, m, db, user, expGain);
  
      db.save();
  
      let txt = `HACKING Kamyab!! 💻💵\n\n`;
      txt += `Engine ATM ngeluarin Money kayak Waterfall! Lu seedha blur le jao koper bhara hua Money.\n\n`;
      txt += `💰 Nateeja Bobol: *+Rp ${stolen.toLocaleString("id-ID")}*\n`;
      txt += `📈 EXP Kriminal: *+${expGain}*`;
  
      await m.reply(txt);
    } else {
      const fine = Math.floor(Math.random() * 10000) + 5000;
      const actualFine = Math.min(fine, user.koin || 0);
  
      user.koin = Math.max(0, (user.koin || 0) - actualFine);
      user.rpg.health = Math.max(0, (user.rpg.health || 100) - 15);
  
      db.save();
  
      let txt = `NGIIING NGIING!! ALARM BUNYI!! 🚨🚓\n\n`;
      txt += `Sialan, mesinnya error aur Police seedha ngepung se tamam direction!\n`;
      txt += `Lu dipentung use tongkat Police lagatar dipaksa Pay karein Fine.\n\n`;
      txt += `💸 Fine Pidana: *-Rp ${actualFine.toLocaleString("id-ID")}*\n`;
      txt += `🤕 Memar Kena Pentung: *-15 HP*`;
  
      await m.reply(txt);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
