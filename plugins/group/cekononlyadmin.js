// cr: Abdul MD
// group/cekononlyadmin — ek file: metadata + code feature (gabungan se engine7/plugins/group/cekononlyadmin.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cekonlyadmin",
  "command": [
    "cekonlyadmin",
    "onlyadminstatus",
    "statusadminonly"
  ],
  "category": "group",
  "desc": "check karein status mode onlyadmin Group mein",
  "usage": ".cekonlyadmin",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/cekononlyadmin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekononlyadmin.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'cekonlyadmin',
      alias: ['onlyadminstatus', 'statusadminonly'],
      category: 'group',
      description: 'Check karein status mode onlyadmin Group mein',
      usage: '.cekonlyadmin',
      example: '.cekonlyadmin',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { db }) {
      const groupData = db.getGroup(m.chat) || {}
      const isEnabled = groupData.onlyAdmin === true
      
      const status = isEnabled ? '🟢 *ACTIVE*' : '🔴 *INACTIVE*'
      const deskripsi = isEnabled 
          ? 'Sirf Group Admin jo sakta use kar raha hai bot'
          : 'Tamam Group Member sakta use kar raha hai bot'
      
      m.reply(
  `╭───〔 Abdul MD 𝗦𝗧𝗔𝗧𝗨𝗦 〕───⬣
  │
  │ ✦ *Mode OnlyAdmin*
  │
  │  ${status}
  │
  │ ${deskripsi}
 │
 │ ✦ *Tabdeel kiya gaya ki taraf se*
 │ Sirf Bot Owner
 │
 ╰──────────────────⬣`
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
