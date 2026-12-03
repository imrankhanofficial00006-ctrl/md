// cr: Abdul MD
// owner/prefix — ek file: metadata + code feature (gabungan se engine1/plugins/owner/prefix.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "prefix",
  "command": [
    "addprefix",
    "gantiprefix",
    "listprefix",
    "resetprefix"
  ],
  "category": "owner",
  "desc": "Manajemen prefix bot",
  "usage": ".addprefix <prefix1> <prefix2>...",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/prefix", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/prefix.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  const config = require("../../lib/ext/config.js")
  
  const PREF_DB_PATH = path.join(process.cwd(), 'database', 'prefix.json')
  
  function loadPrefixes() {
      try {
          if (fs.existsSync(PREF_DB_PATH)) {
              return JSON.parse(fs.readFileSync(PREF_DB_PATH, 'utf8'))
          }
      } catch {}
      return { prefixes: [], noprefix: false }
  }
  
  function savePrefixes(data) {
      const dir = path.dirname(PREF_DB_PATH)
      if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(PREF_DB_PATH, JSON.stringify(data, null, 2), 'utf8')
  }
  
  function getAllPrefixes() {
      const dbPrefixes = loadPrefixes().prefixes || []
      const configPrefix = config.command?.prefix || '.'
      const combined = [configPrefix, ...dbPrefixes]
      return [...new Set(combined)]
  }
  
  function isNoPrefix() {
      const data = loadPrefixes()
      return data.noprefix === true
  }
  
  const pluginConfig = {
      name: 'prefix',
      alias: ['addprefix', 'gantiprefix', 'setprefix', 'delprefix', 'listprefix', 'resetprefix'],
      category: 'owner',
      description: 'Manajemen prefix bot',
      usage: '.addprefix <prefix1> <prefix2>...',
      example: '.addprefix ! # $',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const cmd = m.command?.toLowerCase()
      const args = m.args || []
      
      const data = loadPrefixes()
      if (!data.prefixes) data.prefixes = []
      if (data.noprefix === undefined) data.noprefix = false
      
      switch (cmd) {
          case 'addprefix': {
              if (args.length === 0) {
                  return m.reply(
                      `✏️ *ᴀᴅᴅ ᴘʀᴇғɪx*\n\n` +
                      `> Add karein prefix naya ke liye bot\n\n` +
                      `*Format:*\n` +
                      `> \`${m.prefix}addprefix <prefix1> <prefix2> ...\`\n\n` +
                      `*Contoh:*\n` +
                      `> \`${m.prefix}addprefix ! # $ 😚\`\n\n` +
                      `*Special:*\n` +
                      `> \`${m.prefix}addprefix <noprefix>\` - Baghair prefix`
                  )
              }
              
              if (args.includes('<noprefix>') || args.includes('noprefix')) {
                  data.noprefix = true
                  savePrefixes(data)
                  return m.reply(
                      `✅ *ɴᴏᴘʀᴇғɪx ᴅɪᴀᴋᴛɪғᴋᴀɴ*\n\n` +
                      `> Bot abhi sakta hai executed baghair prefix\n` +
                      `> Type karein seedha naam command (Example: \`menu\`)`
                  )
              }
              
              const newPrefixes = args.filter(p => {
                  if (!p || p.length > 10) return false
                  if (data.prefixes.includes(p)) return false
                  return true
              })
              
              if (newPrefixes.length === 0) {
                  return m.reply(`❌ *Ehh~* Nahi maujood hai prefix naya jo valid~ 🥺`)
              }
              
              data.prefixes = [...new Set([...data.prefixes, ...newPrefixes])]
              savePrefixes(data)
              
              m.reply(
                  `✅ *ᴘʀᴇғɪx ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ*\n\n` +
                  `> Added: \`${newPrefixes.join('` `')}\`\n\n` +
                  `*Sab prefix on:*\n` +
                  `> \`${getAllPrefixes().join('` `')}\`` +
                  `${data.noprefix ? '\n> + *noprefix* Active' : ''}`
              )
              break
          }
          
          case 'setprefix':
          case 'gantiprefix': {
              if (args.length === 0) {
                  return m.reply(
                      `🔄 *ɢᴀɴᴛɪ/sᴇᴛ ᴘʀᴇғɪx*\n\n` +
                      `> Badlein sab prefix ke sath jo naya\n\n` +
                      `*Format:*\n` +
                      `> \`${m.prefix}${cmd} <prefix1> <prefix2> ...\`\n\n` +
                      `*Contoh:*\n` +
                      `> \`${m.prefix}${cmd} ! G #\`\n\n` +
                      `*Special:*\n` +
                      `> \`${m.prefix}${cmd} <noprefix>\` - Baghair prefix sirf\n` +
                      `> \`${m.prefix}${cmd} . <noprefix>\` - Prefix . + noprefix\n\n` +
                      `⚠️ Ye hoga delete kar raha sab prefix purana database mein!`
                  )
              }
              
              const hasNoprefix = args.includes('<noprefix>') || args.includes('noprefix')
              const newPrefixes = args.filter(p => {
                  if (!p || p.length > 10) return false
                  if (p === '<noprefix>' || p === 'noprefix') return false
                  return true
              })
              
              data.prefixes = [...new Set(newPrefixes)]
              data.noprefix = hasNoprefix
              savePrefixes(data)
              
              let replyText = `✅ *ᴘʀᴇғɪx ᴅɪɢᴀɴᴛɪ*\n\n`
              
              if (newPrefixes.length > 0) {
                  replyText += `> New prefixes: \`${newPrefixes.join('` `')}\`\n`
              }
              
              if (hasNoprefix) {
                  replyText += `> *Noprefix: On* (sakta hai type karein command seedha)\n`
              }
              
              replyText += `\n*Sab prefix on:*\n`
              replyText += `> \`${getAllPrefixes().join('` `')}\``
              if (data.noprefix) replyText += `\n> + *noprefix* on`
              
              m.reply(replyText)
              break
          }
          
          case 'delprefix': {
              if (args.length === 0) {
                  return m.reply(
                      `🗑️ *ᴅᴇʟᴇᴛᴇ ᴘʀᴇғɪx*\n\n` +
                      `> Delete karein prefix se database\n\n` +
                      `*Format:*\n` +
                      `> \`${m.prefix}delprefix <prefix1> <prefix2> ...\`\n\n` +
                      `*Contoh:*\n` +
                      `> \`${m.prefix}delprefix ! $\`\n` +
                      `> \`${m.prefix}delprefix <noprefix>\` - Off karein noprefix`
                  )
              }
              
              if (args.includes('<noprefix>') || args.includes('noprefix')) {
                  data.noprefix = false
                  savePrefixes(data)
                  return m.reply(`✅ *ɴᴏᴘʀᴇғɪx ᴅɪɴᴏɴᴀᴋᴛɪғᴋᴀɴ*`)
              }
              
              const toDelete = args
              const deleted = []
              
              data.prefixes = data.prefixes.filter(p => {
                  if (toDelete.includes(p)) {
                      deleted.push(p)
                      return false
                  }
                  return true
              })
              
              savePrefixes(data)
              
              m.reply(
                  `✅ *ᴘʀᴇғɪx ᴅɪʜᴀᴘᴜs*\n\n` +
                  `> Deleted: \`${deleted.length > 0 ? deleted.join('` `') : 'None'}\`\n\n` +
                  `*Sab prefix on:*\n` +
                  `> \`${getAllPrefixes().join('` `')}\`` +
                  `${data.noprefix ? '\n> + *noprefix* Active' : ''}`
              )
              break
          }
          
          case 'listprefix': {
              const all = getAllPrefixes()
              const configPref = config.command?.prefix || '.'
              
              let text = `📋 *ʟɪsᴛ ᴘʀᴇғɪx*\n\n`
              text += `╭┈┈⬡「 ⚙️ *ᴄᴏɴғɪɢ* 」\n`
              text += `┃ Default: \`${configPref}\`\n`
              text += `┃ Noprefix: ${data.noprefix ? '✅ Active' : '❌ Inactive'}\n`
              text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
              
              if (data.prefixes.length > 0) {
                  text += `╭┈┈⬡「 📁 *ᴅᴀᴛᴀʙᴀsᴇ* 」\n`
                  data.prefixes.forEach((p, i) => {
                      text += `┃ ${i + 1}. \`${p}\`\n`
                  })
                  text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
              }
              
              text += `*Total prefix on:* ${all.length}`
              if (data.noprefix) text += ` + noprefix`
              text += `\n> \`${all.join('` `')}\``
              
              m.reply(text)
              break
          }
          
          case 'resetprefix': {
              data.prefixes = []
              data.noprefix = false
              savePrefixes(data)
              
              m.reply(
                  `✅ *ᴘʀᴇғɪx ᴅɪʀᴇsᴇᴛ*\n\n` +
                  `> Sab prefix database mein delete kiya gaya!\n` +
                  `> Noprefix disabled!\n` +
                  `> Sirf Remaining prefix se config.js\n\n` +
                  `*Prefix on:* \`${config.command?.prefix || '.'}\``
              )
              break
          }
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler,
      getAllPrefixes,
      loadPrefixes,
      savePrefixes,
      isNoPrefix
  }
  return module.exports
})
