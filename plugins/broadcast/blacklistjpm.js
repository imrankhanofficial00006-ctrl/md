// cr: Abdul MD
// jpm/blacklistjpm — ek file: metadata + code feature (gabungan se engine1/plugins/jpm/blacklistjpm.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "blacklistjpm",
  "command": [
    "blacklistjpm",
    "bljpm",
    "jpmbl",
    "jpmblacklist",
    "listblacklistjpm"
  ],
  "category": "broadcast",
  "desc": "Blacklist Group se JPM ke sath interactive buttons",
  "usage": ".blacklistjpm",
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
module.exports = __hm.plugin("jpm/blacklistjpm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/blacklistjpm.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  const config = require("../../lib/ext/config.js")
  const fs = require("fs")
  const path = require('path')
  const pluginConfig = {
      name: 'blacklistjpm',
      alias: ['bljpm', 'jpmbl', 'jpmblacklist', 'listblacklistjpm'],
      category: 'broadcast',
      description: 'Blacklist group se JPM ke sath interactive buttons',
      usage: '.blacklistjpm',
      example: '.blacklistjpm',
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
      const args = m.text.split(' ') || []
      const action = args[0]
      let blacklist = db.setting('jpmBlacklist') || []
      
      if (action === 'add' && args.length > 1) {
          const jids = args.slice(1).join('').split(',').filter(j => j.includes('@g.us'))
          if (jids.length === 0) return m.reply(`❌ *Ehh~* Format JID group ghalat hai! (Zaroori hai mengandung @g.us)~ 🥺`)
          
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
          
          db.setting('jpmBlacklist', blacklist)
          m.react('🚫')
          
          return m.reply(
              `🚫 *ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ ᴋᴇ ʙʟᴀᴄᴋʟɪsᴛ*\n\n` +
              `> Kamyab added: \`${added}\` group\n` +
              `> Ho chuka maujood hai: \`${duplicate}\` group\n` +
              `> Total blacklist: \`${blacklist.length}\` group\n\n` +
              `_Grup-group ye nahi hoga received JPM dobara._`
          )
      }
      
      if (action === 'del' || action === 'remove' || action === 'hapus') {
          if (args.length > 1) {
              const jids = args.slice(1).join('').split(',').filter(j => j.includes('@g.us'))
              if (jids.length === 0) return m.reply(`❌ *Ehh~* Format JID group ghalat hai! (Zaroori hai mengandung @g.us)~ 🥺`)
              
              let removed = 0
              
              for (const targetGroup of jids) {
                  const index = blacklist.indexOf(targetGroup)
                  if (index !== -1) {
                      blacklist.splice(index, 1)
                      removed++
                  }
              }
              
              db.setting('jpmBlacklist', blacklist)
              m.react('✅')
              
              return m.reply(
                  `✅ *ᴅɪʜᴀᴘᴜs ᴅᴀʀɪ ʙʟᴀᴄᴋʟɪsᴛ*\n\n` +
                  `> Kamyabi se delete ho gaya: \`${removed}\` group\n` +
                  `> Remaining blacklist: \`${blacklist.length}\` group`
              )
          }
      }
      
      if (action === 'list') {
          if (blacklist.length === 0) {
              return m.reply(`📋 *ᴊᴘᴍ ʙʟᴀᴄᴋʟɪsᴛ*\n\n> Nahi maujood hai group jo di-blacklist`)
          }
          
          let listText = `📋 *ᴊᴘᴍ ʙʟᴀᴄᴋʟɪsᴛ*\n\n> Total: \`${blacklist.length}\` group\n\n`
          
          for (let i = 0; i < blacklist.length; i++) {
              const groupId = blacklist[i]
              try {
                  const meta = await sock.groupMetadata(groupId)
                  listText += `${i + 1}. ${meta.subject}\n`
              } catch (e) {
                  listText += `${i + 1}. Namaloom Group\n`
              }
          }
          
          return m.reply(listText)
      }
      
      return m.reply(
          `📢 *JPM BLACKLIST (List BLACK)*\n\n` +
          `Feature ye istemal hota hai ke liye mengecualikan group-group khaas agar nahi dikirimi paigham Broadcast JPM ki taraf se owner.\n\n` +
          `*USAGE COMMAND:*\n` +
          `• \`${m.prefix}blacklistjpm list\` — Dekhein sab list group yg diblacklist\n` +
          `• \`${m.prefix}blacklistjpm add <jid1>,<jid2>\` — Add karein group ke blacklist\n` +
          `• \`${m.prefix}blacklistjpm del <jid1>,<jid2>\` — Delete karein group se blacklist\n\n` +
          `*USAGE EXAMPLE:*\n` +
          `> \`${m.prefix}blacklistjpm add 1203631@g.us, 1203632@g.us\`\n\n` +
          `*Aadad-o-shumar Waqt Ye:*\n` +
          `> Group diblacklist: \`${blacklist.length}\` group`
      )
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
