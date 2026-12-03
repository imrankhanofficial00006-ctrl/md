// cr: Abdul MD
// owner/setkoin — ek file: metadata + code feature (gabungan se engine1/plugins/owner/setkoin.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "setkoin",
  "command": [
    "setkoin",
    "setexp",
    "setxp",
    "setcoin",
    "resetkoin",
    "resetexp"
  ],
  "category": "owner",
  "desc": "Set Coins/exp user ke score khaas seedha",
  "usage": ".setkoin <jumlah> @user | .setexp <jumlah> @user | .resetkoin @user | .resetexp @user",
  "owner": true,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setkoin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setkoin.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  
  const pluginConfig = {
      name: 'setkoin',
      alias: ['setexp', 'setxp', 'setcoin', 'resetkoin', 'resetexp'],
      category: 'owner',
      description: 'Set Coins/exp user ke score khaas seedha',
      usage: '.setkoin <jumlah> @user | .setexp <jumlah> @user | .resetkoin @user | .resetexp @user',
      example: '.setkoin 50000 @user',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const MAX_KOIN = 9000000000000 // 9T
  const MAX_EXP  = 9000000000    // 9B
  
  function formatKoin(num) {
      if (num >= 1000000000000) return (num / 1000000000000).toFixed(2) + 'T'
      if (num >= 1000000000)    return (num / 1000000000).toFixed(2) + 'B'
      if (num >= 1000000)       return (num / 1000000).toFixed(2) + 'M'
      if (num >= 1000)          return (num / 1000).toFixed(2) + 'K'
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  
  function formatExp(num) {
      if (num >= 1000000000) return (num / 1000000000).toFixed(2) + 'B'
      if (num >= 1000000)    return (num / 1000000).toFixed(2) + 'M'
      if (num >= 1000)       return (num / 1000).toFixed(2) + 'K'
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  
  function extractTarget(m) {
      if (m.quoted) return m.quoted.sender
      if (m.mentionedJid?.length) return m.mentionedJid[0]
      const numArg = m.args?.find(a => /^\d{8,15}$/.test(a.replace(/[^0-9]/g, '')))
      if (numArg) {
          let num = numArg.replace(/[^0-9]/g, '')
          if (num.startsWith('0')) num = '62' + num.slice(1)
          return num + '@s.whatsapp.net'
      }
      return null
  }
  
  async function handler(m, { sock }) {
      const db  = getDatabase()
      const cmd = m.command.toLowerCase()
  
      const isKoin     = ['setkoin', 'setcoin'].includes(cmd)
      const isExp      = ['setexp', 'setxp'].includes(cmd)
      const isResetK   = cmd === 'resetkoin'
      const isResetE   = cmd === 'resetexp'
  
      const targetJid = extractTarget(m) || m.sender
  
      // ── RESET COINS → 0 ───────────────────────────────────────────────────────
      if (isResetK) {
          const user = db.getUser(targetJid)
          if (!user) return m.reply(`❌ *Gomen ne~* ✦\n\n> User abhi nahi Registered database mein~ 🥺`, { mentions: [targetJid] })
  
          const oldKoin = user.koin || 0
          db.setUser(targetJid, { koin: 0 })
  
          m.react('✅')
          return m.reply(
              `✅ *ᴋᴏɪɴ ᴅɪʀᴇsᴇᴛ*\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 👤 ᴜsᴇʀ: @${targetJid.split('@')[0]}\n` +
              `┃ 💰 sᴇʙᴇʟᴜᴍ: *${formatKoin(oldKoin)}*\n` +
              `┃ 💰 sᴇᴋᴀʀᴀɴɢ: *0*\n` +
              `╰┈┈⬡`,
              { mentions: [targetJid] }
          )
      }
  
      // ── RESET EXP → 0 ────────────────────────────────────────────────────────
      if (isResetE) {
          const user = db.getUser(targetJid)
          if (!user) return m.reply(`❌ *Gomen ne~* ✦\n\n> User abhi nahi Registered database mein~ 🥺`, { mentions: [targetJid] })
  
          const oldExp = user.exp || 0
          db.setUser(targetJid, { exp: 0 })
  
          m.react('✅')
          return m.reply(
              `✅ *ᴇxᴘ ᴅɪʀᴇsᴇᴛ*\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 👤 ᴜsᴇʀ: @${targetJid.split('@')[0]}\n` +
              `┃ 🆙 sᴇʙᴇʟᴜᴍ: *${formatExp(oldExp)}*\n` +
              `┃ 🆙 sᴇᴋᴀʀᴀɴɢ: *0*\n` +
              `╰┈┈⬡`,
              { mentions: [targetJid] }
          )
      }
  
      // ── PARSING AMOUNT ────────────────────────────────────────────────────────
      const numArg = m.args?.find(a => /^\d+$/.test(a))
      const amount = parseInt(numArg) || 0
  
      if (amount <= 0) {
          return m.reply(
              `${isKoin ? '💰' : '🆙'} *sᴇᴛ ${isKoin ? 'ᴋᴏɪɴ' : 'ᴇxᴘ'}*\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ ◦ \`${m.prefix}setkoin <jml> @user\` — Set Coins\n` +
              `┃ ◦ \`${m.prefix}setexp <jml> @user\` — Set exp\n` +
              `┃ ◦ \`${m.prefix}resetkoin @user\` — Reset Coins ke 0\n` +
              `┃ ◦ \`${m.prefix}resetexp @user\` — Reset exp ke 0\n` +
              `╰┈┈⬡\n\n` +
              `> _Target: reply / @mention / number / khali = diri sendiri_\n` +
              `> _\`Misaal: ${m.prefix}${cmd} 50000 @user\`_`
          )
      }
  
      const user = db.getUser(targetJid) || db.setUser(targetJid)
  
      // ── SET COINS ──────────────────────────────────────────────────────────────
      if (isKoin) {
          const finalAmount = Math.min(amount, MAX_KOIN)
          const oldKoin = user.koin || 0
          db.setUser(targetJid, { koin: finalAmount })
  
          m.react('✅')
          return m.reply(
              `✅ *ᴋᴏɪɴ ᴅɪsᴇᴛ*\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 👤 ᴜsᴇʀ: @${targetJid.split('@')[0]}\n` +
              `┃ 💰 sᴇʙᴇʟᴜᴍ: *${formatKoin(oldKoin)}*\n` +
              `┃ 💰 sᴇᴋᴀʀᴀɴɢ: *${formatKoin(finalAmount)}*\n` +
              `${finalAmount < amount ? '┃ ⚠️ ᴅɪᴄᴀᴘ: *9T (max)*\n' : ''}` +
              `╰┈┈⬡`,
              { mentions: [targetJid] }
          )
      }
  
      // ── SET EXP ───────────────────────────────────────────────────────────────
      if (isExp) {
          const finalAmount = Math.min(amount, MAX_EXP)
          const oldExp = user.exp || 0
          db.setUser(targetJid, { exp: finalAmount })
  
          m.react('✅')
          return m.reply(
              `✅ *ᴇxᴘ ᴅɪsᴇᴛ*\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 👤 ᴜsᴇʀ: @${targetJid.split('@')[0]}\n` +
              `┃ 🆙 sᴇʙᴇʟᴜᴍ: *${formatExp(oldExp)}*\n` +
              `┃ 🆙 sᴇᴋᴀʀᴀɴɢ: *${formatExp(finalAmount)}*\n` +
              `${finalAmount < amount ? '┃ ⚠️ ᴅɪᴄᴀᴘ: *9B (max)*\n' : ''}` +
              `╰┈┈⬡`,
              { mentions: [targetJid] }
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
