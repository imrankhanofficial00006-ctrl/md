// cr: Abdul MD
// rpg/hitman — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/hitman.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kill",
  "command": [
    "bunuh",
    "hitman"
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
module.exports = __hm.plugin("rpg/hitman", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hitman.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "bunuh",
    alias: ["hitman"],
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
  
  async function handler(m, { sock }) {
      const conn = sock;
      let user = global.db.data.users[m.sender]
  
      if (!user.lastmisi) user.lastmisi = 0
      if (!user.bunuh) user.bunuh = 0
      if (!user.warn) user.warn = 0
      if (!user.exp) user.exp = 0
      if (!user.money) user.money = 0
  
      const cooldown = 3600000
      const now = Date.now()
      const sisa = cooldown - (now - user.lastmisi)
  
      conn.misi = conn.misi || {}
  
      if (m.sender in conn.misi)
          return m.reply('Abhi bhi maujood hai Mission jo abhi nahi khatam.')
  
      if (sisa > 0)
          return m.reply(`Intezar karein ${clockString(sisa)} dobara.`)
  
      conn.misi[m.sender] = true
      m.reply('🔍 Talash kar raha target...')
  
      setTimeout(() => {
          let uang = Math.floor(Math.random() * 10) * 100000
          let exp = Math.floor(Math.random() * 10) * 1000
  
          user.money += uang
          user.exp += exp
          user.bunuh += 1
          user.warn += 1
          user.lastmisi = Date.now()
  
          delete conn.misi[m.sender]
  
          m.reply(`Kamyab!\nMoney: Rp${toRupiah(uang)}\nExp: ${toRupiah(exp)}`)
      }, 27000)
  }
  
  handler.register = true
  
  function clockString(ms) {
      let h = Math.floor(ms / 3600000)
      let m = Math.floor(ms / 60000) % 60
      let s = Math.floor(ms / 1000) % 60
      return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
  }
  
  const toRupiah = n => parseInt(n).toLocaleString().replace(/,/g, ".")
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
