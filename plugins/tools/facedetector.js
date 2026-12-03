// cr: Abdul MD
// tools/facedetector — ek file: metadata + code feature (gabungan se engine7/plugins/tools/facedetector.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "facedetector",
  "command": [
    "facedetector",
    "facedetect",
    "detectface",
    "deteksiwajah"
  ],
  "category": "tools",
  "desc": "Mendeteksi Face par Image",
  "usage": ".facedetector (reply Image)",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/facedetector", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/facedetector.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'facedetector',
      alias: ['facedetect', 'detectface', 'deteksiwajah'],
      category: 'tools',
      description: 'Mendeteksi Face par tasveer',
      usage: '.facedetector (reply tasveer)',
      example: '.facedetector',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function uploadToTmpfiles(buffer) {
      const formData = new FormData()
      formData.append('file', buffer, { filename: 'image.jpg' })
      
      const res = await axios.post('https://tmpfiles.org/api/v1/upload', formData, {
          headers: formData.getHeaders(),
          timeout: 60000
      })
      
      if (res.data?.data?.url) {
          return res.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
      }
      throw new Error('Upload nakaam')
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      
      if (!isImage) {
          return m.reply(
              `👁️ *ꜰᴀᴄᴇ ᴅᴇᴛᴇᴄᴛᴏʀ*\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ ◦ Reply tasveer ke sath \`${m.prefix}facedetector\`\n` +
              `┃ ◦ Tasveer bhejein ke sath caption \`${m.prefix}facedetector\`\n` +
              `╰┈┈⬡`
          )
      }
      
      m.react('👁️')
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer || buffer.length === 0) {
              throw new Error('Nakaam download tasveer')
          }
          
          const imageUrl = await uploadToTmpfiles(buffer)
          const apiKey = config.APIkey?.lolhuman
          
          if (!apiKey) {
              throw new Error('API Key nahi mila di config')
          }
          
          const apiUrl = `https://api.lolhuman.xyz/api/facedetect?apikey=${apiKey}&img=${encodeURIComponent(imageUrl)}`
          
          const response = await axios.get(apiUrl, {
              responseType: 'arraybuffer',
              timeout: 60000
          })
          
          await sock.sendMessage(m.chat, {
              image: Buffer.from(response.data),
              caption: `👁️ *ꜰᴀᴄᴇ ᴅᴇᴛᴇᴄᴛᴏʀ*\n\n> Face kamyab dideteksi!`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
