// cr: Abdul MD
// rpg/beg — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/beg.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "beg",
  "command": [
    "beg",
    "ngemis",
    "minta"
  ],
  "category": "rpg",
  "desc": "Mengemis ke liye hasil kar raha hai Money receh",
  "usage": ".beg",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/beg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/beg.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  const pluginConfig = {
    name: "beg",
    alias: ["ngemis", "minta"],
    category: "rpg",
    description: "Mengemis ke liye hasil kar raha hai paise receh",
    usage: ".beg",
    example: ".beg",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    await m.reply("🙏 *sᴇᴅᴀɴɢ ᴍᴇɴɢᴇᴍɪs...*");
    await new Promise((r) => setTimeout(r, 2000));
  
    const responses = [
      { success: true, money: 500, exp: 10, msg: "Ek dermawan memberikanmu paise!" },
      { success: true, money: 1000, exp: 20, msg: "Aap sakta hai tips se shakhs accha!" },
      { success: true, money: 2000, exp: 50, msg: "WOW! Maujood hai sultan jo kasihan!" },
      { success: false, money: 0, exp: 0, msg: "Nahi maujood hai jo peduli..." },
      { success: false, money: 0, exp: 0, msg: "Shakhs-shakhs mengabaikanmu..." },
      { success: true, money: 100, exp: 5, msg: "Sakta hai receh se kantong shakhs!" },
      { success: false, money: -500, exp: 0, msg: "Aap balke robbed pengemis doosra!" },
    ];
  
    const result = responses[Math.floor(Math.random() * responses.length)];
  
    if (result.money > 0) {
      user.koin = (user.koin || 0) + result.money;
      if (result.exp > 0) {
        await addExpWithLevelCheck(sock, m, db, user, result.exp);
      }
    } else if (result.money < 0) {
      user.koin = Math.max(0, (user.koin || 0) + result.money);
    }
  
    db.save();
  
    let txt = "";
    if (result.success && result.money > 0) {
      txt = `🙏 *ɴɢᴇᴍɪs sᴜᴋsᴇs*\n\n> ${result.msg}\n> 💰 Sakta hai: *+Rp ${result.money.toLocaleString("id-ID")}*`;
      if (result.exp > 0) txt += `\n> 🚄 Exp: *+${result.exp}*`;
    } else if (result.money < 0) {
      txt = `😭 *ɴɢᴇᴍɪs ɢᴀɢᴀʟ*\n\n> ${result.msg}\n> 💸 Lost: *Rp ${Math.abs(result.money).toLocaleString("id-ID")}*`;
    } else {
      txt = `😢 *ɴɢᴇᴍɪs ɢᴀɢᴀʟ*\n\n> ${result.msg}`;
    }
  
    await m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
