// cr: Abdul MD
// canvas/fakecall — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakecall.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakecallwa",
  "command": [
    "fakecallwa"
  ],
  "category": "image",
  "desc": "banayein Image fake call WhatsApp (Available Version Android aur iOS)",
  "usage": ".fakecall Name | Duration",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/fakecall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakecall.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: ['fakecall', 'fakecall-android', 'fakecall-ios'],
      alias: ['fakecallwa'],
      category: 'image',
      description: 'Bana raha tasveer fake call WhatsApp (Available Version Android aur iOS)',
      usage: '.fakecall naam | Duration',
      example: '.fakecall Abdul MD | 19:00',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const cmd = m.command.toLowerCase()
      const text = m.text
  
      if (!text || !text.includes('|')) {
          let helpText = `Salam! Lagta hai format jo aap daalein kam exact.\n\n`
          helpText += `Feature ye istemal hota hai ke liye bana raha tasveer panggilan Fake (Fake Call) seolah-olah koi shakhs ho raha meneleponmu directly.\n\n`
          helpText += `*List Command jo Available:*\n`
          helpText += `- *${m.prefix}fakecall* (Ke liye Display panggilan Android)\n`
          helpText += `- *${m.prefix}fakecall-ios* (Ke liye Display panggilan iPhone ya iOS)\n\n`
          helpText += `*Use karne ka tareeqa:*\n`
          helpText += `Type karein command followed ke sath *Naam* aur *Duration* jo dipisahkan ki taraf se Sign pipa (|).\n\n`
          helpText += `*Usage Example:*\n`
          helpText += `- *${m.prefix}fakecall Abdul MD | 03:33:33*\n`
          helpText += `- *${m.prefix}fakecall-ios Sayangku | 12:00:00*\n\n`
          helpText += `*Tips Izafi:*\n`
          helpText += `Aap sakta hai me-reply (reply kar raha hai) ek tasveer agar chahte hain use kar raha hai Photo wo ke taur par avatar Profile sang penelepon!`
          
          return m.reply(helpText)
      }
  
      const [nama, durasi] = text.split('|').map(s => s.trim())
  
      if (!nama) {
          return m.reply(`Sorry, naam penelepon nahi ijazat dikosongkan. Meherbani kar ke fill karein namanya pehle!`)
      }
  
      if (!durasi) {
          return m.reply(`Sorry, Duration panggilan nahi ijazat dikosongkan. Meherbani kar ke fill karein durasinya pehle!`)
      }
  
      await m.react('🕕')
  
      try {
          let bufferBase
          
          if (m.isImage) {
              try {
                  bufferBase = await m.download()
              } catch (err) {}
          } else if (m.quoted?.isImage) {
              try {
                  bufferBase = await m.quoted.download()
              } catch (err) {}
          }
  
          if (!bufferBase) {
              try {
                  const ppUrl = await sock.profilePictureUrl(m.sender, 'image')
                  const res = await axios.get(ppUrl, { responseType: 'arraybuffer' })
                  bufferBase = Buffer.from(res.data)
              } catch (err) {
                  const res = await axios.get('https://files.catbox.moe/nwvkbt.png', { responseType: 'arraybuffer' })
                  bufferBase = Buffer.from(res.data)
              }
          }
  
          const form = new FormData()
          form.append('avatarUrl', bufferBase, { filename: 'avatar.jpg', contentType: 'image/jpeg' })
          form.append('name', nama)
          form.append('duration', durasi)
  
          let endpoint = 'fakecall-android'
          if (cmd === 'fakecall-ios') {
              endpoint = 'fakecall-ios'
          }
  
          const apiUrl = `https://my.izuka-api.xyz/api/canvas/${endpoint}`
  
          const response = await axios.post(apiUrl, form, {
              headers: form.getHeaders(),
              responseType: 'arraybuffer'
          })
  
          await sock.sendMessage(m.chat, { image: Buffer.from(response.data) }, { quoted: m })
  
          await m.react('📞')
  
      } catch (err) {
          await m.react('☢')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
