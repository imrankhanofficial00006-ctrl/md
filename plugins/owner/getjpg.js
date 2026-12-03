// cr: Abdul MD
// owner/getjpg — ek file: metadata + code feature (gabungan se engine7/plugins/owner/getjpg.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "getjpg",
  "command": [
    "getjpg",
    "lihatjpg",
    "showjpg"
  ],
  "category": "owner",
  "desc": "Lein Image se folder assets/images",
  "usage": ".getjpg <nama_file.jpg>",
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
module.exports = __hm.plugin("owner/getjpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/getjpg.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'getjpg',
      alias: ['lihatjpg', 'showjpg'],
      category: 'owner',
      description: 'Lein tasveer se folder assets/images',
      usage: '.getjpg <nama_file.jpg>',
      example: '.getjpg Abdul MD.jpg',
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
  
      if (!fileName) {
          return m.reply(`❌ Istemal karein:\n.getjpg <nama_file.jpg>\nMisaal: .getjpg Abdul MD.jpg`)
      }
  
      const filePath = path.join(process.cwd(), 'assets', 'images', fileName)
  
      if (!fs.existsSync(filePath)) {
          return m.reply(`❌ File nahi mila!\n> Check karein naam file aur make sure karein ho chuka Saved mein assets/images`)
      }
  
      try {
          const buffer = fs.readFileSync(filePath)
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption: `📸 *Abdul MD Gallery*\n\n> File: ${fileName}`,
          }, { quoted: m })
  
      } catch (err) {
          m.reply(`❌ *Error*: ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
