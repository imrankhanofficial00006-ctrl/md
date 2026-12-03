// cr: Abdul MD
// owner/addjpg — ek file: metadata + code feature (gabungan se engine7/plugins/owner/addjpg.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addjpg",
  "command": [
    "addjpg",
    "addimage",
    "tambahjpg",
    "setjpg"
  ],
  "category": "owner",
  "desc": "add karein Image naya folder mein assets/images",
  "usage": ".addjpg <nama_file.jpg> (reply Image)",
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
module.exports = __hm.plugin("owner/addjpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addjpg.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'addjpg',
      alias: ['addimage', 'tambahjpg', 'setjpg'],
      category: 'owner',
      description: 'Add karein tasveer naya folder mein assets/images',
      usage: '.addjpg <nama_file.jpg> (reply tasveer)',
      example: '.addjpg Abdul MD.jpg',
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
      
      if (!fileName || !fileName.toLowerCase().endsWith('.jpg')) {
          return m.reply(`❌ Istemal karein: .addjpg <nama_file.jpg>\nMisaal: .addjpg Abdul MD.jpg`)
      }
      
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      
      if (!isImage) {
          return m.reply(`🖼️ Reply tasveer jo chahte hain shamil kiya gaya.`)
      }
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              return m.reply(`❌ Nakaam downloading tasveer`)
          }
          
          const targetPath = path.join(process.cwd(), 'assets', 'images', fileName)
          const dir = path.dirname(targetPath)
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
          
          fs.writeFileSync(targetPath, buffer)
          
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n> Tasveer ho chuka Saved ke taur par assets/images/${fileName}\n> Restart bot ke liye dekh raha hai Change agar zaroorat hai.`)
          
      } catch (err) {
          m.reply(`❌ *ᴇʀʀᴏʀ*\n> ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
