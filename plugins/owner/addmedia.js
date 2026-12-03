// cr: Abdul MD
// owner/addmedia — ek file: metadata + code feature (gabungan se engine1/plugins/owner/addmedia.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "addmedia",
  "command": [
    "addmedia",
    "tambahmedia",
    "uploadmedia",
    "addasset"
  ],
  "category": "owner",
  "desc": "add karein/change karein aset (URL) mein config.assets ke zariye reply/bhejein media ya link",
  "usage": ".addmedia <grup> <nama-aset> [url]",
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
module.exports = __hm.plugin("owner/addmedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addmedia.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { uploadToCatbox } = require("../../lib/ext/src/lib/uploader.js")
  
  const pluginConfig = {
      name: 'addmedia',
      alias: ['tambahmedia', 'uploadmedia', 'addasset'],
      category: 'owner',
      description: 'Add karein/badlein aset (URL) mein config.assets ke zariye reply/bhejein media ya link',
      usage: '.addmedia <group> <naam-aset> [url]',
      example: '.addmedia images vx-newpose',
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
  
  // naam aset = naam key mein config (baghair ekstensi); sirf Letter/number/_/-
  function sanitizeName(name) {
      const clean = String(name || '').trim().replace(/\.[a-zA-Z0-9]{2,5}$/, '')
      if (!/^[a-zA-Z0-9_\-]+$/.test(clean)) return null
      return clean
  }
  
  function detectMedia(m) {
      const src = m.quoted?.isMedia ? m.quoted : (m.isMedia ? m : null)
      if (!src) return null
      if (src.isImage) return { emoji: '🖼️', source: src }
      if (src.isVideo) return { emoji: '🎬', source: src }
      if (src.isAudio) return { emoji: '🎵', source: src }
      if (src.isSticker) return { emoji: '🌟', source: src }
      if (src.isDocument) return { emoji: '📄', source: src }
      return null
  }
  
  async function handler(m, { sock }) {
      const groups = getGroups()
      const [groupArg, nameArg, urlArg] = m.args
      const media = detectMedia(m)
      const hasUrl = /^https?:\/\//i.test(urlArg || '')
  
      if (!groupArg || !nameArg || (!media && !hasUrl)) {
          return m.reply(
              `🌸 *ᴀᴅᴅ ᴍᴇᴅɪᴀ*\n\n` +
              `Reply/bhejein media, ya sertakan link, phir:\n` +
              `\`${m.prefix}addmedia <group> <naam-aset>\`\n` +
              `\`${m.prefix}addmedia <group> <naam-aset> https://...\`\n\n` +
              `*Misaal:*\n> \`${m.prefix}addmedia images vx-newpose\`\n\n` +
              `*Group Available:*\n${groups.map(c => `> \`${c}\``).join('\n')}\n\n` +
              `> _Media mein-upload ke hosting, jo save hota hai sirf URL- (database/main/assetUrls.json)~ 💖_`
          )
      }
  
      const group = groupArg.toLowerCase()
      if (!groups.includes(group)) {
          return m.reply(AI.warn(`Group \`${group}\` nahi maujood hai ye~\n\nGroup Available:\n${groups.map(c => `> \`${c}\``).join('\n')}`))
      }
  
      const name = sanitizeName(nameArg)
      if (!name) {
          return m.reply(AI.warn('Naam aset- kam valid~ Istemal karein Letter/number/_/- sirf ya (baghair spasi)'))
      }
  
      const key = `${group}/${name}`
      try {
          let finalUrl = hasUrl ? urlArg : null
          if (!finalUrl) {
              const buffer = await media.source.download()
              if (!buffer || !buffer.length) {
                  return m.reply(AI.warn('Nakaam download media-, koshish karein bhejein repeat ya~'))
              }
              finalUrl = await uploadToCatbox(buffer, name)
          }
  
          const isOverwrite = hsAsset.has(key)
          hsAsset.setUrl(key, finalUrl)
  
          m.react(media?.emoji || '🔗')
          await m.reply(
              `✅ *ᴀsᴇᴛ ᴅɪsɪᴍᴘᴀɴ* 🌸\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📁 ɢʀᴜᴘ: \`${group}\`\n` +
              `┃ 📝 ᴋᴇʏ: \`${key}\`\n` +
              `┃ 🔗 ᴜʀʟ: ${finalUrl}\n` +
              `┃ 🗂️ sᴛᴀᴛᴜs: *${isOverwrite ? 'Menimpa URL purana' : 'URL naya'}*\n` +
              `╰┈┈⬡\n\n` +
              `> _Udah Ai upload ya~ 💖_\n> ${finalUrl}`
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
