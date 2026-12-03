// cr: Abdul MD
// owner/reactevent — ek file: metadata + code feature (gabungan se engine1/plugins/owner/reactevent.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "reactevent",
  "command": [
    "reactevent",
    "revent"
  ],
  "category": "owner",
  "desc": "Set karein auto react banayein event Group (member enter karein/exit/change karein Description)",
  "usage": ".reactevent <on|off|add|del|list> [emoji]",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/reactevent", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/reactevent.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ✧ Name    : reactevent
  ✧ Category: owner
  **/
  
  const config = require("../../lib/ext/config.js")
  const { getConf, saveConf, getGlobalConf, saveGlobalConf, setAllGroups } = require("../../lib/ext/src/lib/reactevent.js")
  
  const pluginConfig = {
      name: 'reactevent',
      alias: ['revent'],
      category: 'owner',
      description: 'Set karein auto react banayein event group (member dakhil hon/bahir niklein/badlein tafseel)',
      usage: '.reactevent <on|off|add|del|list> [emoji]',
      example: '.reactevent add 🍒',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const [sub, ...rest] = (m.text?.trim().split(/\s+/) || [])
      const [emoji] = rest
      const jid = m.chat
      const conf = getConf(jid)
  
      if (!sub) {
          const gconf = getGlobalConf()
          const effectiveOn = gconf.enabled && conf.enabled
  
          return m.reply(
              `📦 *ʀᴇᴀᴄᴛᴇᴠᴇɴᴛ* 🎤\n\n` +
              `> Status group: ${conf.enabled ? 'ON ✅' : 'OFF ❌'}\n` +
              `> Master switch global: ${gconf.enabled ? 'ON ✅' : 'OFF ❌'}\n` +
              `> Efektif: ${effectiveOn ? 'ON ✅' : `OFF ❌ ${!gconf.enabled ? '(global dobara Dead total)' : '(is Group mein-OFF-in)'}`}\n` +
              `> Emoji: ${conf.emojis.join(' ')}\n\n` +
              `*ᴘᴇʀɪɴᴛᴀʜ:*\n` +
              `> ${m.prefix}reactevent on\n` +
              `> ${m.prefix}reactevent off\n` +
              `> ${m.prefix}reactevent add <emoji>\n` +
              `> ${m.prefix}reactevent del <emoji>\n` +
              `> ${m.prefix}reactevent list\n` +
              `> ${m.prefix}reactevent global <on|off|add|del|list>`
          )
      }
  
      switch (sub.toLowerCase()) {
          case 'on':
              conf.enabled = true
              saveConf(jid, conf)
              return m.reply('✅ Auto react event dinyalain Group mein ye~')
  
          case 'off':
              conf.enabled = false
              saveConf(jid, conf)
              return m.reply('❌ Auto react event dimatiin Group mein ye~')
  
          case 'add':
              if (!emoji) return m.reply(`> ${m.prefix}reactevent add <emoji>`)
              if (conf.emojis.includes(emoji)) return m.reply('> Emoji wo ho chuka maujood hai mein list~')
              conf.emojis.push(emoji)
              saveConf(jid, conf)
              return m.reply(`✅ Emoji ${emoji} ditambahin ke list~`)
  
          case 'del': {
              if (!emoji) return m.reply(`> ${m.prefix}reactevent del <emoji>`)
              const idx = conf.emojis.indexOf(emoji)
              if (idx === -1) return m.reply('> Emoji wo nahi maujood hai mein list~')
              if (conf.emojis.length <= 1) return m.reply('> Min 1 emoji zaroori hai maujood hai, nahi sakta hai delete kiya gaya~')
              conf.emojis.splice(idx, 1)
              saveConf(jid, conf)
              return m.reply(`✅ Emoji ${emoji} delete kiya gaya se list~`)
          }
  
          case 'list':
              return m.reply(`> Emoji list: ${conf.emojis.join(' ')}`)
  
          default:
              return m.reply(`> Command nahi known. Use: on / off / add / del / list`)
          case 'global': {
              const gsub = (rest[0] || '').toLowerCase()
              const gemoji = rest[1]
              const gconf = getGlobalConf()
  
              switch (gsub) {
                  case 'on':
      setAllGroups(true)
      return m.reply('🌐✅ Sab group mein-ON-in~ Chahte hain matiin group khaas? `.reactevent off` Group mein wo.')
  
  case 'off':
      setAllGroups(false)
      return m.reply('🌐❌ Sab group mein-OFF-in~ Chahte hain nyalain group khaas? `.reactevent on` Group mein wo.')
  
                  case 'add':
                      if (!gemoji) return m.reply(`> ${m.prefix}reactevent global add <emoji>`)
                      if (gconf.emojis.includes(gemoji)) return m.reply('> Emoji wo ho chuka maujood hai mein list global~')
                      gconf.emojis.push(gemoji)
                      saveGlobalConf(gconf)
                      return m.reply(`✅ Emoji ${gemoji} ditambahin ke list global~`)
  
                  case 'del': {
                      if (!gemoji) return m.reply(`> ${m.prefix}reactevent global del <emoji>`)
                      const idx = gconf.emojis.indexOf(gemoji)
                      if (idx === -1) return m.reply('> Emoji wo nahi maujood hai mein list global~')
                      if (gconf.emojis.length <= 1) return m.reply('> Min 1 emoji zaroori hai maujood hai, nahi sakta hai delete kiya gaya~')
                      gconf.emojis.splice(idx, 1)
                      saveGlobalConf(gconf)
                      return m.reply(`✅ Emoji ${gemoji} delete kiya gaya se list global~`)
                  }
  
                  case 'list':
                      return m.reply(
                          `🌐 *ʀᴇᴀᴄᴛᴇᴠᴇɴᴛ ɢʟᴏʙᴀʟ*\n\n` +
                          `> Status: ${gconf.enabled ? 'ON ✅' : 'OFF ❌'}\n` +
                          `> Emoji: ${gconf.emojis.join(' ')}`
                      )
  
                  default:
                      return m.reply(
                          `🌐 *ʀᴇᴀᴄᴛᴇᴠᴇɴᴛ ɢʟᴏʙᴀʟ*\n\n` +
                          `> Status: ${gconf.enabled ? 'ON ✅' : 'OFF ❌'}\n` +
                          `> Emoji: ${gconf.emojis.join(' ')}\n\n` +
                          `*ᴘᴇʀɪɴᴛᴀʜ:*\n` +
                          `> ${m.prefix}reactevent global on\n` +
                          `> ${m.prefix}reactevent global off\n` +
                          `> ${m.prefix}reactevent global add <emoji>\n` +
                          `> ${m.prefix}reactevent global del <emoji>\n` +
                          `> ${m.prefix}reactevent global list`
                      )
              }
          }
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
