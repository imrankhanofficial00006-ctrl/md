// cr: Abdul MD
// group/deltoxic — ek file: metadata + code feature (gabungan se engine3/plugins/group/deltoxic.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "deltoxic",
  "command": [
    "deltoxic",
    "hapustoxic",
    "remtoxic",
    "removetoxic"
  ],
  "category": "group",
  "desc": "delete karein Word toxic se List",
  "usage": ".deltoxic <kata>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/deltoxic", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/deltoxic.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'deltoxic',
      alias: ['hapustoxic', 'remtoxic', 'removetoxic'],
      category: 'group',
      description: 'Delete karein Word toxic se list',
      usage: '.deltoxic <kata>',
      example: '.deltoxic kata_kasar',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const word = m.args.join(' ').trim().toLowerCase()
      
      if (!word) {
          return m.reply(
              `🗑️ *ᴅᴇʟ ᴛᴏxɪᴄ*\n\n` +
              `> Istemal karein: \`.deltoxic <kata>\`\n\n` +
              `\`Misaal: ${m.prefix}deltoxic katakasar\``
          )
      }
      
      const groupData = db.getGroup(m.chat) || {}
      const toxicWords = groupData.toxicWords || []
      
      const index = toxicWords.indexOf(word)
      
      if (index === -1) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Word \`${word}\` nahi maujood hai di list`)
      }
      
      toxicWords.splice(index, 1)
      db.setGroup(m.chat, { toxicWords })
      
      m.react('✅')
      
      await m.reply(
          `✅ *ᴋᴀᴛᴀ ᴛᴏxɪᴄ ᴅɪʜᴀᴘᴜs*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ 📝 ᴋᴀᴛᴀ: \`${word}\`\n` +
          `┃ 📊 sɪsᴀ: \`${toxicWords.length}\` Word\n` +
          `╰┈┈⬡`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
