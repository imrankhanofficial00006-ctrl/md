// cr: Abdul MD
// owner/addmp3 — ek file: metadata + code feature (gabungan se engine7/plugins/owner/addmp3.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addmp3",
  "command": [
    "addmp3",
    "addaudio",
    "tambahmp3",
    "setmp3",
    "addmusik"
  ],
  "category": "owner",
  "desc": "add karein file MP3/Audio folder mein assets/audio",
  "usage": ".addmp3 <nama_file.mp3> (reply audio)",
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
module.exports = __hm.plugin("owner/addmp3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addmp3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'addmp3',
      alias: ['addaudio', 'tambahmp3', 'setmp3', 'addmusik'],
      category: 'owner',
      description: 'Add karein file MP3/Audio folder mein assets/audio',
      usage: '.addmp3 <nama_file.mp3> (reply audio)',
      example: '.addmp3 Abdul MD.mp3',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const fileName = args[0]?.trim()
      
      const validExtensions = ['.mp3', '.m4a', '.ogg', '.wav', '.aac', '.flac']
      const isValidExt = validExtensions.some(ext => fileName?.toLowerCase().endsWith(ext))
      
      if (!fileName || !isValidExt) {
          return m.reply(
              `💕 *ᴀᴅᴅ ᴍᴘ3* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}addmp3 <nama_file.mp3>\n` +
              `┃ (sath sath reply audio)\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}addmp3 Abdul MD.mp3\n` +
              `┃\n` +
              `┃ ✦ *Ekstensi jo supported*\n` +
              `┃   ${validExtensions.join(', ')}\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣\n\n` +
              `💗 *Abdul MD:* Bhejein audionya darling~`
          )
      }
      
      const isAudio = m.isAudio || (m.quoted && m.quoted.type === 'audioMessage')
      
      if (!isAudio) {
          return m.reply(
              `💔 *ᴇʀʀᴏʀ*\n\n` +
              `> Reply audio/awaz note jo chahte hain shamil kiya gaya darling~ 🥺`
          )
      }
      
      m.react('💕')
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              return m.reply(
                  `💔 *ɢᴀɢᴀʟ*\n\n` +
                  `> Audio nahi sakta hai mein download darling~ 🥺`
              )
          }
          
          const targetPath = path.join(process.cwd(), 'assets', 'audio', fileName)
          const dir = path.dirname(targetPath)
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
          
          fs.writeFileSync(targetPath, buffer)
          
          const fileSizeMB = (buffer.length / (1024 * 1024)).toFixed(2)
          
          m.react('✅')
          
          return m.reply(
              `💕 *ᴀᴅᴅ ᴍᴘ3* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
              `┃\n` +
              `┃ 📁 *ʟᴏᴋᴀꜱɪ*: assets/audio/${fileName}\n` +
              `┃ 📦 *ᴜᴋᴜʀᴀɴ*: ${fileSizeMB} MB\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Audio ho chuka Saved darling~\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
          
      } catch (err) {
          console.error('[AddMP3] Error:', err)
          m.react('💔')
          return m.reply(
              `💔 *ᴇʀʀᴏʀ*\n\n` +
              `> ${err.message}\n\n` +
              `> Koshish karein dobara ya darling~ 🥺`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
