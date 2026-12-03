// cr: Abdul MD
// owner/otakatik — ek file: metadata + code feature (gabungan se engine1/plugins/owner/otakatik.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "otakatik",
  "command": [
    "otakatik",
    "wip",
    "tinker"
  ],
  "category": "owner",
  "desc": "Tandain/lepas plugin ke taur par",
  "usage": ".otakatik <name/alias plugin>",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/otakatik", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/otakatik.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ‎✧ Name    : otakatik
  ‎✧ Category: owner
  **/
  
  const config = require("../../lib/ext/config.js")
  const underDevStore = require("../../lib/ext/src/lib/underDevStore.js")
  const { getPlugin } = require("../../lib/ext/src/lib/plugins.js")
  
  const pluginConfig = {
      name: 'otakatik',
      alias: ['wip', 'tinker'],
      category: 'owner',
      description: 'Tandain/lepas plugin ke taur par "abhi bhi Brain-atik" (auto-rejected ke liye user normal)',
      usage: '.otakatik <name/alias plugin>',
      example: '.otakatik ytmp4',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      isAdmin: false,
      isBotAdmin: false,
      cooldown: 0,
      limit: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
  
      // Baghair argumen -> tampilin list jo dobara ditandain + file- har ek
      if (!text) {
          const list = underDevStore.getList()
  
          if (list.length === 0) {
              return m.reply(
                  `╭┈┈⬡「 🔧 ᴅᴀғᴛᴀʀ ᴏᴛᴀᴋ-ᴀᴛɪᴋ 」\n` +
                  `┃ Khali, nahi maujood hai plugin\n` +
                  `┃ jo dobara ditandain~\n` +
                  `╰┈┈┈┈┈┈┈┈⬡\n\n` +
                  `> ${m.prefix}otakatik <name/alias plugin>`
              )
          }
  
          const lines = list.map(name => {
              const p = getPlugin(name)
              const fileName = p?.filePath ? p.filePath.split('/').pop() : 'File nahi mili'
              return `┃ • ${name}  →  ${fileName}`
          })
  
          return m.reply(
              `╭┈┈⬡「 🔧 ᴅᴀғᴛᴀʀ ᴏᴛᴀᴋ-ᴀᴛɪᴋ 」\n` +
              lines.join('\n') + `\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `> Dobara type karein ghalat ek command\n` +
              `> upar banayein ngelepas se list`
          )
      }
  
      // Resolve use getPlugin() ASLI se lib/plugins.js, toh alias
      // automatic ke-mapping ke plugin & primary name jo sahi
      const plugin = getPlugin(text)
  
      if (!plugin) {
          await m.react('❌')
          return m.reply(
              `❌ *ɢᴀ ᴋᴇᴛᴇᴍᴜ~*\n\n` +
              `> Nahi maujood hai plugin ke sath name/alias\n` +
              `> "${text}"`
          )
      }
  
      const primaryName = plugin.config.name
      const fileName = plugin.filePath ? plugin.filePath.split('/').pop() : '(File nahi mili)'
      const already = underDevStore.isMarked(primaryName)
  
      // Hamesha tunjukin command asli + naam file jo ke-resolve, taake
      // owner sakta hai mastiin ye plugin jo dimaksud (important agar jo
      // diketik abhi thori der pehle sirf alias, nahi hai primary name)
      if (already) {
          underDevStore.remove(primaryName)
          await m.react('✅')
          return m.reply(
              `✅ *ʙᴇʀʜᴀsɪʟ ᴅɪʟᴇᴘᴀs~* 🎤\n\n` +
              `> Aap type karein : ${text}\n` +
              `> Command    : ${primaryName}\n` +
              `> File       : ${fileName}\n\n` +
              `> Ho chuka nahi ditandain Brain-atik\n` +
              `> dobara, sakta hai dipake normal`
          )
      } else {
          underDevStore.add(primaryName)
          await m.react('🚧')
          return m.reply(
              `🚧 *ʙᴇʀʜᴀsɪʟ ᴅɪᴛᴀɴᴅᴀɪ~* 🎤\n\n` +
              `> Aap type karein : ${text}\n` +
              `> Command    : ${primaryName}\n` +
              `> File       : ${fileName}\n\n` +
              `> User normal bakal auto-rejected\n` +
              `> agar nyoba use ye`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
