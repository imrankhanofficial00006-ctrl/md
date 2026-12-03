// cr: Abdul MD
// group/upsw — ek file: metadata + code feature (gabungan se engine7/plugins/group/upsw.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "upsw",
  "command": [
    "upsw",
    "upstory",
    "storygc"
  ],
  "category": "group",
  "desc": "Upload story ke liye Group (border Green)",
  "usage": ".upsw <teks> / reply media",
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
module.exports = __hm.plugin("group/upsw", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/upsw.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { generateWAMessageContent, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  const crypto = __hmDef(require("crypto"));
  const pluginConfig = {
      name: 'upsw',
      alias: ['upstory','storygc'],
      category: 'group',
      description: 'Upload story ke liye group (border Green)',
      usage: '.upsw <text> / reply media',
      example: '.upsw Salam tamam',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function sendGroupStatus(sock, jid, content) {
  
      const inside = await generateWAMessageContent(content, {
          upload: sock.waUploadToServer
      })
  
      const messageSecret = crypto.randomBytes(32)
  
      const msg = generateWAMessageFromContent(jid, {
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
  
      await sock.relayMessage(jid, msg.message, {
          messageId: msg.key.id
      })
  }
  
  async function handler(m, { sock }) {
  
      if (!m.isGroup) {
          return m.reply("❌ Feature ye sirf sakta hai istemal hota hai Group mein.")
      }
  
      const text = m.text || ''
      let content = {}
  
      try {
  
          if (m.quoted && (m.quoted.isImage || m.quoted.isVideo)) {
  
              const buffer = await m.quoted.download()
  
              if (m.quoted.isImage) {
                  content = {
                      image: buffer,
                      caption: text || ''
                  }
              }
  
              if (m.quoted.isVideo) {
                  content = {
                      video: buffer,
                      caption: text || ''
                  }
              }
  
          }
  
          else if (m.isImage || m.isVideo) {
  
              const buffer = await m.download()
  
              if (m.isImage) {
                  content = {
                      image: buffer,
                      caption: text || ''
                  }
              }
  
              if (m.isVideo) {
                  content = {
                      video: buffer,
                      caption: text || ''
                  }
              }
  
          }
  
          else if (text) {
  
              content = {
                  text: text,
                  font: 0,
                  backgroundColor: "#FF2E63"
              }
  
          }
  
          else {
  
              return m.reply(
  `╭━━━〔 💗 Abdul MD GROUP STORY 💗 〕━━⬣
 ┃
 ┃ Darling bhejein koi cheez ~
 ┃
 ┃ Method istemal karein :
 ┃
 ┃ .upsw text
  ┃ reply tasveer .upsw
  ┃ reply video .upsw
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`)
          }
  
          await sendGroupStatus(sock, m.chat, content)
  
          await m.reply(
  `╭━━━〔 💗 Abdul MD STORY 💗 〕━━⬣
 ┃
 ┃ 📡 Story group kamyab dipost~
 ┃
 ┃ Abhi icon group
 ┃ ke paas hai border Green 😳
 ┃
 ╰━━━━━━━━━━━━━━━━⬣`)
  
      } catch (err) {
  
          console.log(err)
  
          m.reply(
  `╭━━━〔 ❌ ERROR 〕━━⬣
  ┃
  ┃ Nakaam upload story
  ┃ koshish karein dobara ya darling
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`)
      }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
