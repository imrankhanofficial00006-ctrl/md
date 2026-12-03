// cr: Abdul MD
// owner/delmedia — ek file: metadata + code feature (gabungan se engine1/plugins/owner/delmedia.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "delmedia",
  "command": [
    "delmedia",
    "hapusmedia",
    "deletemedia",
    "delasset"
  ],
  "category": "owner",
  "desc": "delete karein override URL aset (back ke URL mein config.js)",
  "usage": ".delmedia <grup> <nama-aset>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/delmedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delmedia.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  
  const pluginConfig = {
      name: 'delmedia',
      alias: ['hapusmedia', 'deletemedia', 'delasset'],
      category: 'owner',
      description: 'Delete karein override URL aset (back ke URL mein config.js)',
      usage: '.delmedia <group> <naam-aset>',
      example: '.delmedia images vx-newpose',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const AI = {
      warn: (msg) => `🌸 *Hmm~ Perhatiin pehle ya!*\n\n> ${msg}`,
  }
  
  function getGroups() {
      return hsAsset.groups().filter(g => g !== 'shuffle')
  }
  
  async function handler(m, { sock }) {
      const groups = getGroups()
      const [groupArg, nameArg] = m.args
      const group = groupArg ? groupArg.toLowerCase() : null
  
      if (!group) {
          return m.reply(
              `📁 *ᴅᴇʟ ᴍᴇᴅɪᴀ*\n\n` +
              `Format: \`${m.prefix}delmedia <group> <naam-aset>\`\n\n` +
              `*Group Available:*\n${groups.map(c => `> \`${c}\``).join('\n')}\n\n` +
              `> _Ketik \`${m.prefix}delmedia <group>\` sirf banayein dekhein list aset-~ 🌸_`
          )
      }
  
      if (!groups.includes(group)) {
          return m.reply(AI.warn(`Group \`${group}\` nahi maujood hai ye~\n\nGroup Available:\n${groups.map(c => `> \`${c}\``).join('\n')}`))
      }
  
      const entries = hsAsset.list(group).map(e => ({ name: e.key.slice(group.length + 1), key: e.key, url: e.url }))
  
      if (!nameArg) {
          if (!entries.length) return m.reply(AI.warn(`Group \`${group}\` abhi bhi khali ye~`))
          const listText = entries.map(e => `┃ ${e.url ? '✅' : '⬜'} \`${e.name}\``).join('\n')
          return m.reply(
              `📁 *ɪsɪ config.assets.${group}* (${entries.length} key)\n\n` +
              `╭┈┈⬡\n${listText}\n╰┈┈⬡\n\n` +
              `> _Pilih ghalat ek phir \`${m.prefix}delmedia ${group} <naam-aset>\` ya~ 🌸_`
          )
      }
  
      const name = nameArg.replace(/\.[a-zA-Z0-9]{2,5}$/, '')
      const key = `${group}/${name}`
      const overrides = hsAsset.list(group).find(e => e.key === key)
      if (!overrides) {
          return m.reply(AI.warn(`Aset \`${key}\` nahi mila~ Check karein dobara namanya ya`))
      }
  
      try {
          const before = overrides.url
          hsAsset.setUrl(key, '')
          const after = hsAsset.url(key)
  
          m.react('🗑️')
          await m.reply(
              `✅ *ᴏᴠᴇʀʀɪᴅᴇ ᴅɪʜᴀᴘᴜs* 🌸\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📝 ᴋᴇʏ: \`${key}\`\n` +
              `┃ 🔗 ᴜʀʟ ʟᴀᴍᴀ: ${before || '-'}\n` +
              `┃ 🔗 ᴜʀʟ sᴇᴋᴀʀᴀɴɢ: ${after || '(kosong)'}\n` +
              `╰┈┈⬡\n\n` +
              (after
                  ? `> _Balik istemal karein URL se config.js ya~ 💕_`
                  : `> _Kalau chahte hain dikosongin permanen, delete karein bhi URL-nya di config.js → assets.${group}~ 💕_`)
          )
      } catch (error) {
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
