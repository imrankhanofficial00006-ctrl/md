// cr: Abdul MD
// owner/addmp4 — ek file: metadata + code feature (gabungan se engine7/plugins/owner/addmp4.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addmp4",
  "command": [
    "addmp4",
    "addvideo",
    "tambahmp4",
    "setmp4",
    "addvid"
  ],
  "category": "owner",
  "desc": "add karein video naya folder mein assets/video",
  "usage": ".addmp4 <nama_file.mp4> (reply video)",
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
module.exports = __hm.plugin("owner/addmp4", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addmp4.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'addmp4',
      alias: ['addvideo', 'tambahmp4', 'setmp4', 'addvid'],
      category: 'owner',
      description: 'Add karein video naya folder mein assets/video',
      usage: '.addmp4 <nama_file.mp4> (reply video)',
      example: '.addmp4 opening.mp4',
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
      
      // Check karein ekstensi file (sakta hai .mp4, .mkv, .mov, .avi, .webm)
      const validExtensions = ['.mp4', '.mkv', '.mov', '.avi', '.webm', '.m4v']
      const isValidExt = validExtensions.some(ext => fileName?.toLowerCase().endsWith(ext))
      
      if (!fileName || !isValidExt) {
          return m.reply(`❌ Istemal karein: .addmp4 <nama_file.mp4>\nMisaal: .addmp4 opening.mp4\n\n📌 *Ekstensi jo supported:* ${validExtensions.join(', ')}`)
      }
      
      const isVideo = m.isVideo || (m.quoted && m.quoted.type === 'videoMessage')
      
      if (!isVideo) {
          return m.reply(`🎥 Reply video jo chahte hain shamil kiya gaya.`)
      }
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              return m.reply(`❌ Nakaam downloading video`)
          }
          
          const targetPath = path.join(process.cwd(), 'assets', 'video', fileName)
          const dir = path.dirname(targetPath)
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
          
          fs.writeFileSync(targetPath, buffer)
          
          // Hasil karein Size file
          const fileSizeMB = (buffer.length / (1024 * 1024)).toFixed(2)
          
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n> Video ho chuka Saved ke taur par assets/video/${fileName}\n> 📦 Size: ${fileSizeMB} MB\n> Restart bot ke liye dekh raha hai Change agar zaroorat hai.`)
          
      } catch (err) {
          m.reply(`❌ *ᴇʀʀᴏʀ*\n> ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
