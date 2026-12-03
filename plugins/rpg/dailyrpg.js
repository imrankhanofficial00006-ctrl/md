// cr: Abdul MD
// rpg/dailyrpg — ek file: metadata + code feature (gabungan se engine1/plugins/rpg/dailyrpg.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "dailyrpg",
  "command": [
    "dailyrpg"
  ],
  "category": "rpg",
  "desc": "Klaim Daily Reward",
  "usage": ".dailyrpg",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/dailyrpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dailyrpg.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/levelHelper.js")
  const config = require("../../lib/ext/config.js")
  const path = require('path')
  const fs = require('fs')
  
  const pluginConfig = {
      name: 'dailyrpg',
      alias: [],
      category: 'rpg',
      description: 'Klaim Daily Reward',
      usage: '.dailyrpg',
      example: '.dailyrpg',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  let thumbRpg = null
  hsAsset.tryBuffer('images/vx-rpg').then(b => { if (b) thumbRpg = b }).catch(() => {})
  
  function getContextInfo(title = '🎁 *ᴅᴀɪʟʏ*', body = 'Daily Reward') {
      const saluranId = config.saluran?.id || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
      const saluranName = config.saluran?.name || config.bot?.name || 'Abdul MD'
      
      const contextInfo = {
          forwardingScore: 9999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
              newsletterJid: saluranId,
              newsletterName: saluranName,
              serverMessageId: 127
          }
      }
      
      
      return contextInfo
  }
  
  function msToTime(duration) {
      const hours = Math.floor((duration / (1000 * 60 * 60)) % 24)
      const minutes = Math.floor((duration / (1000 * 60)) % 60)
      const seconds = Math.floor((duration / 1000) % 60)
      return `${hours} jam ${minutes} minute ${seconds} second`
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const isPremium = config.isPremium?.(m.sender) || false
      
      if (!user.rpg) user.rpg = {}
      
      const COOLDOWN = 86400000
      const lastClaim = user.rpg.lastDaily || 0
      const now = Date.now()
      
      if (now - lastClaim < COOLDOWN) {
          const remaining = COOLDOWN - (now - lastClaim)
          return m.reply(
              `⏰ *sᴜᴅᴀʜ ᴋʟᴀɪᴍ*\n\n` +
              `> Aap ho chuka klaim Daily Reward din ye\n` +
              `> Wapis mein: *${msToTime(remaining)}*`
          )
      }
      
      const expReward = isPremium ? 5000 : 1000
      const moneyReward = isPremium ? 25000 : 5000
      const energiReward = isPremium ? 10 : 3
      
      user.rpg.lastDaily = now
      user.koin = (user.koin || 0) + moneyReward
      user.energi = (user.energi || 0) + energiReward
      
      const levelResult = await addExpWithLevelCheck(sock, m, db, user, expReward)
      db.save()
      
      await m.react('🎁')
      
      let txt = `🎁 *ᴅᴀɪʟʏ ʀᴇᴡᴀʀᴅ*\n\n`
      txt += `╭┈┈⬡「 🎊 *ʜᴀᴅɪᴀʜ* 」\n`
      txt += `┃ 💵 Paise: *+Rp ${moneyReward.toLocaleString('id-ID')}*\n`
      txt += `┃ 🚄 Exp: *+${expReward}*\n`
      txt += `┃ ⚡ Taqat: *+${energiReward}*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      txt += `> ${isPremium ? '✨ Premium Bonus!' : 'Upgrade ke Premium ke liye reward zyada!'}`
      
      await sock.sendMessage(m.chat, {
          text: txt,
          contextInfo: getContextInfo()
      }, { quoted: m })
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
