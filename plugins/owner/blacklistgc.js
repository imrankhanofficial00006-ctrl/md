// cr: Abdul MD
// owner/blacklistgc — ek file: metadata + code feature (gabungan se engine1/plugins/owner/blacklistgc.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "blacklistgc",
  "command": [
    "blacklistgc",
    "blgc",
    "unblacklistgc",
    "unblgc",
    "listblacklistgc",
    "listblgc"
  ],
  "category": "owner",
  "desc": "Blacklist Group khaas se use kar raha hai bot",
  "usage": ".blacklistgc <id/@link> | .unblacklistgc <id> | .listblgc",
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
module.exports = __hm.plugin("owner/blacklistgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/blacklistgc.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  
  const pluginConfig = {
      name: 'blacklistgc',
      alias: ['blgc', 'unblacklistgc', 'unblgc', 'listblacklistgc', 'listblgc'],
      category: 'owner',
      description: 'Blacklist group khaas se use kar raha hai bot',
      usage: '.blacklistgc <id/@link> | .unblacklistgc <id> | .listblgc',
      example: '.blacklistgc 1203xxxxxx@g.us',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const AI = {
      ok:   (msg) => `✨ *${msg}*\n\n> Ai khush sakta hai help karein aap~ 💖`,
      err:  (msg) => `💔 *Aduh~ Maujood hai jo ghalat ye!*\n\n> ${msg}\n\n> Mat Surrender ya, Ai Fixed yahan! ✨`,
      warn: (msg) => `🌸 *Hmm~ Perhatiin pehle ya!*\n\n> ${msg}`,
  }
  
  function resolveGcJid(input, db) {
      if (!input) return null
  
      // Agar ho chuka format JID group
      if (input.endsWith('@g.us')) return input
  
      // Agar number → koshish karein toh JID
      if (/^\d+$/.test(input)) return input + '@g.us'
  
      // Talash karein se index (number urut di listblgc)
      if (/^\d+$/.test(input)) {
          const groups = db.data.groups || {}
          const banned = Object.entries(groups)
              .filter(([, g]) => g.isBanned)
              .map(([jid]) => jid)
          const idx = parseInt(input) - 1
          return banned[idx] || null
      }
  
      return null
  }
  
  async function handler(m, { sock }) {
      const db  = getDatabase()
      const cmd = m.command.toLowerCase()
  
      const isAdd    = ['blacklistgc', 'blgc'].includes(cmd)
      const isDel    = ['unblacklistgc', 'unblgc'].includes(cmd)
      const isList   = ['listblacklistgc', 'listblgc'].includes(cmd)
  
      const groups = db.data.groups || {}
  
      // ── LIST ──────────────────────────────────────────────────────────────────
      if (isList) {
          const banned = Object.entries(groups)
              .filter(([, g]) => g.isBanned)
  
          if (banned.length === 0) {
              return m.reply(
                  `🚫 *ʟɪsᴛ ʙʟᴀᴄᴋʟɪsᴛ ɢʀᴜᴘ*\n\n` +
                  `> Abhi nahi maujood hai group jo di-blacklist~\n\n` +
                  `> Istemal karein \`${m.prefix}blacklistgc <id>\` ke liye add kar raha hai`
              )
          }
  
          let txt = `🚫 *ʟɪsᴛ ʙʟᴀᴄᴋʟɪsᴛ ɢʀᴜᴘ*\n\n`
          txt += `╭┈┈⬡「 ⛔ *ɢʀᴜᴘ* 」\n`
          banned.forEach(([jid, g], i) => {
              const name = g.name || 'Unknown Group'
              const since = g.blacklistedAt
                  ? new Date(g.blacklistedAt).toLocaleDateString('id-ID')
                  : '-'
              txt += `┃ ${i + 1}. *${name}*\n`
              txt += `┃    \`${jid}\`\n`
              txt += `┃ 📅 Jab se: ${since}\n`
          })
          txt += `╰┈┈⬡\n\n`
          txt += `> ᴛᴏᴛᴀʟ: \`${banned.length}\` group di-blacklist`
  
          return m.reply(txt)
      }
  
      // ── RESOLVE TARGET GC ─────────────────────────────────────────────────────
      const rawInput = m.args?.[0] || ''
  
      // Agar command executed se mein group aur baghair argumen → istemal karein group on
      let targetJid = null
      if (!rawInput && m.isGroup) {
          targetJid = m.chat
      } else {
          targetJid = resolveGcJid(rawInput, db)
      }
  
      if (!targetJid) {
          return m.reply(
              `🚫 *ʙʟᴀᴄᴋʟɪsᴛ ɢʀᴜᴘ*\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ ◦ \`${m.prefix}blacklistgc <id>\` — Blacklist group\n` +
              `┃ ◦ \`${m.prefix}blacklistgc\` (Group mein) — Blacklist group ye\n` +
              `┃ ◦ \`${m.prefix}unblacklistgc <id>\` — Delete karein blacklist\n` +
              `┃ ◦ \`${m.prefix}listblgc\` — Dekhein list\n` +
              `╰┈┈⬡\n\n` +
              `> _Format ID: \`120363xxxxxx@g.us\`_\n` +
              `> _Atau run karein mein mein group target baghair argumen~_ 🌸`
          )
      }
  
      const groupData = db.getGroup(targetJid) || {}
      const groupName = groupData.name || targetJid
  
      // ── BLACKLIST (BAN) ───────────────────────────────────────────────────────
      if (isAdd) {
          if (groupData.isBanned) {
              return m.reply(AI.warn(`Group *${groupName}* ho chuka mein-blacklist ye~\n\n> Istemal karein \`${m.prefix}unblacklistgc\` ke liye delete kar raha`))
          }
  
          db.setGroup(targetJid, {
              ...groupData,
              isBanned: true,
              blacklistedAt: Date.now()
          })
  
          m.react('🚫')
          return m.reply(
              `🚫 *ɢʀᴜᴘ ᴅɪʙʟᴀᴄᴋʟɪsᴛ* 🌸\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📛 ɴᴀᴍᴀ: *${groupName}*\n` +
              `┃ 🆔 ɪᴅ: \`${targetJid}\`\n` +
              `┃ 🚫 sᴛᴀᴛᴜs: *Blacklisted*\n` +
              `╰┈┈⬡\n\n` +
              `> _Grup ye nahi sakta hai istemal karein bot dobara~ 💖_\n` +
              `> _Gunakan \`${m.prefix}unblacklistgc\` ke liye membuka_`
          )
      }
  
      // ── UNBLACKLIST ───────────────────────────────────────────────────────────
      if (isDel) {
          if (!groupData.isBanned) {
              return m.reply(AI.warn(`Group *${groupName}* nahi maujood hai mein blacklist ye~`))
          }
  
          db.setGroup(targetJid, {
              ...groupData,
              isBanned: false,
              blacklistedAt: null
          })
  
          m.react('✅')
          return m.reply(
              `✅ *ʙʟᴀᴄᴋʟɪsᴛ ᴅɪʜᴀᴘᴜs* 🌸\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📛 ɴᴀᴍᴀ: *${groupName}*\n` +
              `┃ 🆔 ɪᴅ: \`${targetJid}\`\n` +
              `┃ 🟢 sᴛᴀᴛᴜs: *Normal*\n` +
              `╰┈┈⬡\n\n` +
              `> _Grup ye sakta hai istemal karein bot dobara~ 💕_`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
