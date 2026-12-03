// cr: Abdul MD
// rpg/pointxp — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/pointxp.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "expoint",
  "command": [
    "expoint"
  ],
  "category": "rpg",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/pointxp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pointxp.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "expoint",
    alias: [],
    category: "rpg",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, args }) {
      const conn = sock;
    let user = global.db.data.users[m.sender];
    if (!user) throw "Data User nahi mila. Make sure karein Aap Registered!";
  
    // Check karein argumen
    if (!args[0]) return m.reply("Use karein format: `.expoint [type]|[Amount]`\nExample: `.expoint kahan|1`");
    const [type, jumlahStr] = args[0].split('|');
    if (!type || !jumlahStr) return m.reply("Format ghalat hai. Istemal karein format `.expoint [type]|[Amount]`.");
  
    let jumlah = parseInt(jumlahStr);
    if (isNaN(jumlah) || jumlah <= 0) return m.reply("Amount zaroori hai berupa number positif.");
  
    // List Type Points jo sakta hai bought
    const validTypes = ['mana', 'health', 'stamina'];
    if (!validTypes.includes(type)) return m.reply(`Type ghalat hai. Chunein ghalat ek: ${validTypes.join(', ')}`);
  
    // Qeemat per Points (tabdeel karein ke mutabiq Needs)
    const pricePerPoint = 100; // Qeemat per Points
    const totalCost = jumlah * pricePerPoint;
  
    // Check karein kya user rakhta hai sirf paise
    if (user.money < totalCost) {
      return m.reply(`Paise aap nahi sirf! Aap zaroorat hai Rp ${new Intl.NumberFormat('id-ID').format(totalCost)} ke liye buying ${jumlah} ${type}.`);
    }
  
    // Process Purchase
    user.money -= totalCost;
    user[type] = (user[type] || 0) + jumlah;
  
    // Reply kamyab
    m.reply(`Purchase kamyab! Aap buying ${jumlah} ${type} seharga Rp ${new Intl.NumberFormat('id-ID').format(totalCost)}.\nBalance Remaining: Rp ${new Intl.NumberFormat('id-ID').format(user.money)}.`);
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
