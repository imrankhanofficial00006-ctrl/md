// cr: Abdul MD
// tools/qwa — ek file: metadata + code feature (gabungan se engine3/plugins/tools/qwa.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "qwa",
  "command": [
    "qwa",
    "quotewa",
    "fakeqwa"
  ],
  "category": "tools",
  "desc": "banayein Image quote WhatsApp",
  "usage": ".qwa [Text]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/qwa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/qwa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { serialize } = require("../../lib/ext/src/lib/haimiya-serialize.js");
  const { parsePhoneNumber } = require("awesome-phonenumber");
  
  const pluginConfig = {
      name: 'qwa',
      alias: ['quotewa', 'fakeqwa'],
      category: 'tools',
      description: 'Bana raha tasveer quote WhatsApp',
      usage: '.qwa [text]',
      example: '.qwa Salam World',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  }
  
  async function getPp(sock, jid) {
      try {
          const url = await sock.profilePictureUrl(jid, 'image')
          return url
      } catch {
          return 'https://files.catbox.moe/ios0gb.jfif'
      }
  }
  
  async function handler(m, { sock }) {
      try {
          let mainMsg = m
          let quoteMsg = null
          let textToQuote = m.args.join(' ')
  
          if (m.quoted && !textToQuote) {
              mainMsg = m.quoted
              textToQuote = mainMsg.body || ''
              
              if (sock.store && sock.store.loadMessage && mainMsg.id) {
                  const originalMainMsg = await sock.store.loadMessage(m.chat, mainMsg.id)
                  if (originalMainMsg) {
                      const serializedOriginal = await serialize(sock, originalMainMsg)
                      if (serializedOriginal && serializedOriginal.quoted) {
                          quoteMsg = serializedOriginal.quoted
                      }
                  }
              }
          } else if (m.quoted && textToQuote) {
              mainMsg = m
              quoteMsg = m.quoted
          }
  
          if (!textToQuote && !mainMsg.isMedia) {
              return m.reply(`❌ *FORMAT Ghalat*\n\nSend karein command \`.qwa <text>\` ya reply paigham shakhs doosra ke sath \`.qwa\`.`)
          }
          await m.react('🕕')
          const msgTime = mainMsg.messageTimestamp ? new Date(mainMsg.messageTimestamp * 1000) : new Date()
          const timeStr = `${String(msgTime.getHours()).padStart(2, '0')}.${String(msgTime.getMinutes()).padStart(2, '0')}`
          let mainImage = null
          if (mainMsg.isMedia) {
              try {
                  const buffer = await mainMsg.download()
                  if (buffer) {
                      mainImage = await uploadImage(buffer)
                  }
              } catch (err) { globalThis.__haimiyaCatch?.(err);
                  console.error("Nakaam download/upload media bunyadi:", err)
              }
          }
  
          let quotedImage = null
          if (quoteMsg && quoteMsg.isMedia) {
              try {
                  const buffer = await quoteMsg.download()
                  if (buffer) {
                      quotedImage = await uploadImage(buffer)
                  }
              } catch (err) { globalThis.__haimiyaCatch?.(err);
                  console.error("Nakaam download/upload media quoted:", err)
              }
          }
  
          const formatNumber = (numStr) => {
              try {
                  const cleanNum = numStr.split('@')[0]
                  const pn = parsePhoneNumber("+" + cleanNum)
                  if (pn && pn.valid && pn.number && pn.number.international) {
                      return pn.number.international.replace(/-/g, ' ')
                  }
              } catch (e) { globalThis.__haimiyaCatch?.(e);}
              return "+" + numStr.split('@')[0]
          }
  
          const payload = {
              sender_name:  `~ ${mainMsg.pushName}` || "~ User",
              sender_number: formatNumber(mainMsg.sender),
              sender_avatar: await getPp(sock, mainMsg.sender),
              message: textToQuote,
              time: timeStr,
              background: false
          }
  
          if (mainImage) payload.sender_image = mainImage
  
          if (quoteMsg) {
              payload.quoted = {
                  name: `~ ${quoteMsg.pushName}` || "~ User",
                  number: formatNumber(quoteMsg.sender),
                  message: quoteMsg.body || ""
              }
              if (quotedImage) payload.quoted.image = quotedImage
          }
          const res = await axios.post('https://qwa.eeq.my.id/api/generate', payload, {
              headers: { 'Content-Type': 'application/json' },
              responseType: 'arraybuffer'
          })
          await sock.sendMessage(m.chat, {
              image: Buffer.from(res.data),
              caption: `✅ Kamyab bana raha quote WhatsApp!`
          }, { quoted: m })
  
          await m.react('✅')
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          console.error("Error QWA:", error)
          await m.react('❌')
          m.reply(`❌ *Nakaam Bana raha QUOTE*\n\n> Koi error aa gaya hai ya API ho raha bermasalah.`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
