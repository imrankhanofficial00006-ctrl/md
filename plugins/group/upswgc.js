// cr: Abdul MD
// group/upswgc — ek file: metadata + code feature (gabungan se engine1/plugins/group/upswgc.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "upswgc",
  "command": [
    "swgcadmin",
    "grupstory"
  ],
  "category": "group",
  "desc": "Post Story Group (border Green) sirf ke liye Admin Group mein ye",
  "usage": ".upswgc <teks> ya reply media",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/upswgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/upswgc.js'
  const module = { exports: {} }; const exports = module.exports;
  const { generateWAMessageContent, generateWAMessageFromContent } = require("../../lib/baileys-compat.js")
  const crypto = require('crypto')
  
  const pluginConfig = {
      name: 'upswgc',
      alias: ['swgcadmin', 'grupstory'],
      category: 'group', // Category tabdeel kiya gaya Group mein
      description: 'Post Story Group (border Green) sirf ke liye Admin Group mein ye',
      usage: '.upswgc <text> ya reply media',
      example: '.upswgc Salam warga Group!',
      isOwner: false,
      isAdmin: true,   // Sirf admin jo sakta hai eksekusi
      isPremium: false,
      isGroup: true,    // Mandatory mein mein group
      isPrivate: false,
      cooldown: 10,
      isEnabled: true
  }
  
  /**
 * Function internal send karne ke liye status Group (V2)
 */
  async function sendGroupStatus(sock, jid, content) {
      const inside = await generateWAMessageContent(content, {
          upload: sock.waUploadToServer
      })
      const messageSecret = crypto.randomBytes(32)
      const m = generateWAMessageFromContent(jid, {
          messageContextInfo: {
              messageSecret
          },
          groupStatusMessageV2: {
              message: {
                  ...inside,
                  messageContextInfo: {
                      messageSecret
                  }
              }
          }
      }, {})
      await sock.relayMessage(jid, m.message, {
          messageId: m.key.id
      })
      return m
  }
  
  async function handler(m, { sock }) {
      const text = m.text || ''
      let content = {}
  
      // 1. Check karein agar reply media (Tasveer/Video)
      if (m.quoted && (m.quoted.isImage || m.quoted.isVideo)) {
          try {
              const buffer = await m.quoted.download()
              const mediaType = m.quoted.isImage ? 'image' : 'video'
              content[mediaType] = buffer
              content.caption = text || ''
          } catch (e) {
              return m.reply(`❌ *Gomen ne~* Nakaam fetch kar raha hai media se Reply: ${e.message} 🥺`)
          }
      } 
      // 2. Check karein agar bhejein media seedha ke sath caption
      else if (m.isImage || m.isVideo) {
          try {
              const buffer = await m.download()
              const mediaType = m.isImage ? 'image' : 'video'
              content[mediaType] = buffer
              content.caption = text || ''
          } catch (e) {
              return m.reply(`❌ *Gomen ne~* Nakaam downloading media: ${e.message} 🥺`)
          }
      } 
      // 3. Agar sirf text
      else if (text && text.trim()) {
          content = { 
              text: text,
              font: 0,
              backgroundColor: '#128C7E' 
          }
      } 
      // 4. Agar nahi maujood hai input bilkul
      else {
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}upswgc text\`\n` +
              `> Reply tasveer/video + \`${m.prefix}upswgc\`\n` +
              `> Tasveer bhejein/video + caption \`${m.prefix}upswgc\``
          )
      }
  
      try {
          await m.react('⏳')
          
          // Bhejein seedha ke m.chat (ID group jagah command diketik)
          await sendGroupStatus(sock, m.chat, content)
          
          await m.react('✅')
          await m.reply(`✅ *Kamyab!* Status group ho chuka updated ki taraf se admin.`)
          
      } catch (error) {
          await m.react('❌')
          await m.reply(
              `❌ *ꜰᴀɪʟᴇᴅ*\n\n` +
              `> Koi error aa gaya hai waqt memposting status.\n` +
              `> _${error.message}_`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
