// cr: Abdul MD
// jpm/blautojpm — ek file: metadata + code feature (gabungan se engine1/plugins/jpm/blautojpm.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "blautojpm",
  "command": [
    "blautojpm",
    "blacklistautojpm",
    "autojpmbl",
    "listblautojpm"
  ],
  "category": "broadcast",
  "desc": "Blacklist Group se Auto JPM",
  "usage": ".blautojpm <add/del/list>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/jpm").split('\\').join('/')
module.exports = __hm.plugin("jpm/blautojpm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/blautojpm.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'blautojpm',
      alias: ['blacklistautojpm', 'autojpmbl', 'listblautojpm'],
      category: 'broadcast',
      description: 'Blacklist group se Auto JPM',
      usage: '.blautojpm <add/del/list>',
      example: '.blautojpm add',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      const action = m.command.includes('list') ? 'list' : (args[0] || '').toLowerCase()
      
      let blacklist = db.setting('autoJpmBlacklist') || []
      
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
      
      if (!action || action === 'list') {
          if (blacklist.length === 0) {
              return m.reply(
                  `📋 *ʙʟᴀᴄᴋʟɪsᴛ ᴀᴜᴛᴏ ᴊᴘᴍ*\n\n` +
                  `> Abhi nahi maujood hai group jo di-blacklist\n\n` +
                  `*ᴜsᴀɢᴇ:*\n` +
                  `> \`${m.prefix}blautojpm add\` - Blacklist group ye\n` +
                  `> \`${m.prefix}blautojpm del\` - Delete karein se blacklist`
              )
          }
          
          let txt = `📋 *ʙʟᴀᴄᴋʟɪsᴛ ᴀᴜᴛᴏ ᴊᴘᴍ*\n\n`
          txt += `> Total: *${blacklist.length}* group\n\n`
          
          const isThisBlacklisted = blacklist.includes(m.chat)
          txt += `> Group ye: *${isThisBlacklisted ? '✅ Blacklisted' : '❌ Nahi'}*\n\n`
          txt += `*ᴜsᴀɢᴇ:*\n`
          txt += `> \`${m.prefix}blautojpm add\` - Blacklist group ye\n`
          txt += `> \`${m.prefix}blautojpm del\` - Delete karein se blacklist`
          
          return m.reply(txt)
      }
      
      if (action === 'add') {
          const jids = args.length > 1 ? args.slice(1).join('').split(',').filter(j => j.includes('@g.us')) : [m.chat]
          if (jids.length === 0 || !jids[0].includes('@g.us')) {
              return m.reply(`❌ *Ehh~* Format JID group ghalat hai ya bot nahi di mein group~ 🥺`)
          }
  
          let added = 0
          let duplicate = 0
          
          for (const targetGroup of jids) {
              if (!blacklist.includes(targetGroup)) {
                  blacklist.push(targetGroup)
                  added++
              } else {
                  duplicate++
              }
          }
          db.setting('autoJpmBlacklist', blacklist)
          await db.save()
          
          m.react('✅')
          return m.reply(
              `✅ *ʙʟᴀᴄᴋʟɪsᴛ ᴀᴜᴛᴏ ᴊᴘᴍ*\n\n` +
              `> Kamyab added: \`${added}\` group\n` +
              `> Ho chuka maujood hai: \`${duplicate}\` group\n` +
              `> Total blacklist: \`${blacklist.length}\` group\n\n` +
              `_Grup-group ye nahi hoga received Auto JPM dobara._`
          )
      }
      
      if (action === 'del' || action === 'remove' || action === 'hapus') {
          const jids = args.length > 1 ? args.slice(1).join('').split(',').filter(j => j.includes('@g.us')) : [m.chat]
          if (jids.length === 0 || !jids[0].includes('@g.us')) {
              return m.reply(`❌ *Ehh~* Format JID group ghalat hai ya bot nahi di mein group~ 🥺`)
          }
  
          let removed = 0
          
          for (const targetGroup of jids) {
              const index = blacklist.indexOf(targetGroup)
              if (index !== -1) {
                  blacklist.splice(index, 1)
                  removed++
              }
          }
          
          db.setting('autoJpmBlacklist', blacklist)
          await db.save()
          
          m.react('✅')
          return m.reply(
              `✅ *ᴜɴʙʟᴀᴄᴋʟɪsᴛ ᴀᴜᴛᴏ ᴊᴘᴍ*\n\n` +
              `> Kamyabi se delete ho gaya: \`${removed}\` group\n` +
              `> Remaining blacklist: \`${blacklist.length}\` group\n\n` +
              `_Grup-group ye hoga received Auto JPM dobara._`
          )
      }
      
      return m.reply(`❌ *Ehh~* Action ghalat hai. Istemal karein: \`add\`, \`del\`, ya \`list\``)
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
