// cr: Abdul MD
// fun/putus — ek file: metadata + code feature (gabungan se engine3/plugins/fun/putus.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "putus",
  "command": [
    "breakup",
    "cerai"
  ],
  "category": "fun",
  "desc": "Memutuskan connection ke sath Partner",
  "usage": ".putus",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/putus", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/putus.js'
  const __hmExports = {};
  /**
   * Putus - End relationship
   */
  
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'putus',
      alias: ['breakup', 'cerai'],
      category: 'fun',
      description: 'Memutuskan connection ke sath Partner',
      usage: '.putus',
      example: '.putus',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      let senderData = db.getUser(m.sender) || {}
      if (!senderData.fun) senderData.fun = {}
      if (!senderData.fun.pasangan) {
          await m.react('❌')
          return m.reply(
              `❌ *Aap nahi maujood hai Partner wehh*\n\n` +
              `Talash karein pehle ke sath \`${m.prefix}shoot @tag\``
          )
      }
      const exPartner = senderData.fun.pasangan
      let exData = db.getUser(exPartner) || {}
      delete senderData.fun.pasangan
      if (exData.fun?.pasangan === m.sender) {
          delete exData.fun.pasangan
          db.setUser(exPartner, exData)
      }
      db.setUser(m.sender, senderData)
      await m.react('💔')
      await m.reply(
          `💔 *PUTUS!*\n\n` +
          `@${m.sender.split('@')[0]} aur @${exPartner.split('@')[0]} Official putus !!\n\n` +
          `Umeed hai mila jo zyada accha! 🙏`,
          { mentions: [m.sender, exPartner] }
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
