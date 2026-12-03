// cr: Abdul MD
// tools/textidentify — ek file: metadata + code feature (gabungan se engine1/plugins/tools/textidentify.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "textidentify",
  "command": [
    "textidentify",
    "scantext",
    "identifytext"
  ],
  "category": "tools",
  "desc": "Fetch kar raha hai/read karta hai Text se Image (OCR)",
  "usage": ".textidentify (reply/send karein Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/textidentify", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/textidentify.js'
  const module = { exports: {} }; const exports = module.exports;
  const { downloadMediaMessage } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'textidentify',
      alias: ['scantext', 'identifytext'],
      category: 'tools',
      description: 'Fetch kar raha hai/read karta hai text se tasveer (OCR)',
      usage: '.textidentify (reply/bhejein tasveer)',
      example: '.textidentify',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          const isImage = m.type === 'imageMessage'
          const isQuotedImage = m.quoted?.type === 'imageMessage'
  
          if (!isImage && !isQuotedImage) {
              return await m.reply(
                  '📸 *TEXT IDENTIFY*\n\n' +
                  'Send ya reply karein Image jo mengandung Text, phir use karein ye Command!\n\n' +
                  '> Example: Send karein Image + caption `.textidentify`\n' +
                  '> Ya: Reply Image phir type karein `.textidentify`'
              )
          }
  
          await m.reply('🔍 *Ho raha read karta hai Text se Image...*\n> Meherbani kar ke thora intezar karein~')
  
          // Download tasveer istemal karein downloadMediaMessage se vx
          const msg = isQuotedImage ? m.quoted : m
          const buffer = await downloadMediaMessage(msg, 'buffer', {})
  
          if (!buffer || buffer.length === 0) {
              return await m.reply('❌ *Gomen ne~* ✦\n\n> Nahi kar sakte downloading Image. Dobara try karein~ 🥺')
          }
  
          // Import Tesseract.js v7 (ESM via dynamic import)
          const { createWorker } = await import('tesseract.js')
  
          const worker = await createWorker('eng+ind')
          const { data: { text, confidence } } = await worker.recognize(buffer)
          await worker.terminate()
  
          const hasil = text?.trim()
  
          if (!hasil) {
              return await m.reply(
                  '❌ *Maujood nahi hai Text Detected*\n\n' +
                  '> Make sure karein Image clear aur teksnya terbaca!'
              )
          }
  
          const akurasi = confidence ? `${Math.round(confidence)}%` : 'N/A'
  
          await m.reply(
              `📝 *TEXT IDENTIFY*\n` +
              `━━━━━━━━━━━━━━━\n` +
              `${hasil}\n` +
              `━━━━━━━━━━━━━━━\n` +
              `> 🎯 Akurasi: ${akurasi}`
          )
  
      } catch (error) {
          console.error('TextIdentify Plugin Error:', error)
          await m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
