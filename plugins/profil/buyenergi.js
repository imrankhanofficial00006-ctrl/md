// cr: Abdul MD
// user/buyenergi — ek file: metadata + code feature (gabungan se engine3/plugins/user/buyenergi.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "buyenergi",
  "command": [
    "buyenergi",
    "belienergi",
    "purchaseenergi",
    "buyenergy"
  ],
  "category": "profil",
  "desc": "Buy karein Energy ke sath Coins (1 Energy = 100 Coins)",
  "usage": ".buyenergi <jumlah>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/buyenergi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/buyenergi.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'buyenergi',
      alias: ['belienergi', 'purchaseenergi', 'buyenergy'],
      category: 'profil',
      description: 'Khareedein taqat ke sath Coins (1 taqat = 100 Coins)',
      usage: '.buyenergi <jumlah>',
      example: '.buyenergi 10',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const PRICE_PER_ENERGI = 100
  
  function formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const amount = parseInt(m.args[0]) || 0
      
      if (amount <= 0) {
          const user = db.getUser(m.sender) || db.setUser(m.sender)
          
          return m.reply(
              `🛒 *ʙᴜʏ ᴇɴᴇʀɢɪ*\n\n` +
              `╭┈┈⬡「 💰 *ɪɴꜰᴏ* 」\n` +
              `┃ 💵 ʜᴀʀɢᴀ: *${PRICE_PER_ENERGI}* Coins/taqat\n` +
              `┃ 💰 ᴋᴏɪɴ ᴋᴀᴍᴜ: *${formatNumber(user.koin || 0)}*\n` +
              `╰┈┈⬡\n\n` +
              `> Istemal karein: \`.buyenergi <jumlah>\`\n\n` +
              `\`Misaal: ${m.prefix}buyenergi 10\``
          )
      }
      
      const totalPrice = amount * PRICE_PER_ENERGI
      const user = db.getUser(m.sender) || db.setUser(m.sender)
      
      if ((user.koin || 0) < totalPrice) {
          return m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Coins nahi sirf!\n` +
              `> Zaroorat hai: *${formatNumber(totalPrice)}*\n` +
              `> Aap ke paas hai: *${formatNumber(user.koin || 0)}*`
          )
      }
      
      db.updateKoin(m.sender, -totalPrice)
      
      if (user.energi === -1) {
          m.react('✅')
          return m.reply(
              `✅ *ᴘᴇᴍʙᴇʟɪᴀɴ ʙᴇʀʜᴀsɪʟ*\n\n` +
              `> Lekin aap ho chuka ke paas hai unlimited taqat!\n` +
              `> Coins returned.`
          )
      }
      
      const newEnergi = db.updateEnergi(m.sender, amount)
      const newKoin = db.getUser(m.sender).koin
      
      m.react('✅')
      
      await m.reply(
          `✅ *ᴘᴇᴍʙᴇʟɪᴀɴ ʙᴇʀʜᴀsɪʟ*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ ⚡ ᴇɴᴇʀɢɪ: *+${formatNumber(amount)}*\n` +
          `┃ 💵 ʜᴀʀɢᴀ: *-${formatNumber(totalPrice)}* Coins\n` +
          `╰┈┈⬡\n\n` +
          `╭┈┈⬡「 💰 *sᴀʟᴅᴏ* 」\n` +
          `┃ ⚡ ᴇɴᴇʀɢɪ: *${formatNumber(newEnergi)}*\n` +
          `┃ 💰 ᴋᴏɪɴ: *${formatNumber(newKoin)}*\n` +
          `╰┈┈⬡`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
