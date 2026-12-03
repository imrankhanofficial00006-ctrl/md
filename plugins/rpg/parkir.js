// cr: Abdul MD
// rpg/parkir — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/parkir.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "parkir",
  "command": [
    "parkir",
    "kangparkir",
    "markir"
  ],
  "category": "rpg",
  "desc": "Toh Worker parkir minimarket, waspada satpol PP!",
  "usage": ".parkir",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 120,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/parkir", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/parkir.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "parkir",
    alias: ["kangparkir", "markir"],
    category: "rpg",
    description: "Toh Worker parkir minimarket, waspada satpol PP!",
    usage: ".parkir",
    example: ".parkir",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 120,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    
    const staminaCost = 12;
    user.rpg.stamina = user.rpg.stamina ?? 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Foot pegel kebanyakan stand! 😫\n\nMarkir zaroorat hai *${staminaCost} Stamina*, Remaining Stamina aap *${user.rpg.stamina}*. Rest pehle mein pos! 🏚️`);
    }
  
    user.rpg.stamina -= staminaCost;
    await m.react("🅿️");
    await m.reply(`Priiiit! Lagatar, lagatar, bales left dikit! 🏁\nStart karein narik Money parkir mein minimarket... 💰`);
    await new Promise(r => setTimeout(r, 3000));
  
    const gacha = Math.random();
  
    if (gacha < 0.1) {
      const denda = Math.floor(Math.random() * 5000) + 1000;
      user.koin = Math.max(0, (user.koin || 0) - denda);
      await m.react("🚨");
      return m.reply(`WADUH Maujood hai RAZIA SATPOL PP! 🚓💨\n\nAap run terbirit-birit aur Money recehanmu fall senilai *Rp ${denda.toLocaleString("id-ID")}*!\n⚡ Stamina: -${staminaCost}\n\nApes bohot din ye! 😭`);
    } else if (gacha > 0.9) {
      const jackpot = Math.floor(Math.random() * 50000) + 20000;
      user.koin = (user.koin || 0) + jackpot;
      const expGain = Math.floor(jackpot / 20);
      await addExpWithLevelCheck(sock, m, db, user, expGain);
      await m.react("🤑");
      return m.reply(`JACKPOT! Maujood hai CAR SPORT SULTAN! 🏎️✨\n\nPas chahte hain bahir niklein, Glass Car down aur sultan dein Fraction 100k!\n💵 Pendapatan: *+Rp ${jackpot.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nAlhamdulillah rejeki bacha soleh! 🙏`);
    }
  
    const earning = Math.floor(Math.random() * 8000) + 2000;
    user.koin = (user.koin || 0) + earning;
    const expGain = Math.floor(earning / 20);
    await addExpWithLevelCheck(sock, m, db, user, expGain);
  
    await m.react("✅");
    m.reply(`Nateeja MARKIR Din Ye! 🅿️✨\n\n💵 Pendapatan: *+Rp ${earning.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nReceh ke liye receh purana-purana toh Hill! 💪`);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
