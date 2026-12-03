// cr: Abdul MD
// owner/badlein-haimiya-large — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-haimiya-large.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "abdul-large",
  "command": [
    "abdul-large",
    "setabdullarge",
    "gantiabdullarge"
  ],
  "category": "owner",
  "desc": "Preset: change karein Image Abdul MD.jpg, aur Abdul MD-v7 tak Abdul MD-v11.jpg sekaligus",
  "usage": ".abdul-large (reply/send karein Image)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/change karein-haimiya-large", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-large.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'abdul-large',
      alias: ['setabdullarge', 'gantiabdullarge'],
      category: 'owner',
      description: 'Preset: Badlein tasveer Abdul MD.jpg, aur Abdul MD-v7 tak Abdul MD-v11.jpg sekaligus',
      usage: '.abdul-large (reply/bhejein tasveer)',
      example: '.abdul-large',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      
      if (!isImage) {
          return m.reply(`🖼️ *Abdul MD ʟᴀʀɢᴇ ᴘʀᴇsᴇᴛ*\n\n> Bhejein/reply tasveer ke liye change kar raha hai Collection Photo bada (Abdul MD.jpg, haimiya-v8.jpg, haimiya-v10.jpg) sekaligus.\n> Make sure karein ratio tasveer ke mutabiq ke sath jo desired.`)
      }
      
      await m.react('🕕')
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              await m.react('❌')
              return m.reply(`❌ Nakaam downloading tasveer`)
          }
          
          const targetImages = [
              'Abdul MD.jpg',
              'haimiya-v8.jpg',
              'haimiya-v10.jpg'
          ]
          
          const assetsDir = path.join(process.cwd(), 'assets', 'images')
          if (!fs.existsSync(assetsDir)) {
              fs.mkdirSync(assetsDir, { recursive: true })
          }
          
          for (const imgName of targetImages) {
              const targetPath = path.join(assetsDir, imgName)
              fs.writeFileSync(targetPath, buffer)
          }
          
          await m.react('✅')
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer bundle *haimiya-large* kamyab change kiya ja sakta hai taur par massal.\n> Mencakup: ${targetImages.join(', ')}\n> Restart bot agar tasveer nahi seedha changed.`)
          
      } catch (error) {
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
