// cr: Abdul MD
// owner/setThumbnail — ek file: metadata + code feature (gabungan se engine2/plugins/owner/setThumbnail.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "setthumbnail"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature setthumbnail (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setThumbnail", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setThumbnail.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  // plugins/owner/setthumbnail.js
  // Set Thumbnail Bot
  // Owner Only
  
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const THUMB_PATH = './lib/ext/media/thumbnail.jpg'
  
  let handler = async (m, { isOwner }) => {
    if (!isOwner) return m.reply('❌ Sirf Owner!')
  
    const quoted = m.quoted
  
    if (!quoted) {
      return m.reply(
        '🖼️ Reply Image jo chahte hain banaya gaya thumbnail!\n\n' +
        'Contoh:\n' +
        '.setthumbnail'
      )
    }
  
    try {
      const mime = quoted.mimetype || quoted.msg?.mimetype || ''
  
      if (!mime.startsWith('image/')) {
        return m.reply(
          '❌ Jo aap reply nahi Image!\n\n' +
          '📸 Reply Image phir type karein *.setthumbnail*'
        )
      }
  
      await m.reply('⏳ Save kar raha hai thumbnail...')
  
      const buffer = await quoted.download()
  
      if (!buffer || !buffer.length) {
        throw new Error('Download karne mein nakami hui tasveer.')
      }
  
      const dir = path.dirname(THUMB_PATH)
  
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
  
      // Timpa thumbnail purana
      fs.writeFileSync(THUMB_PATH, buffer)
  
      await m.reply(
        '✅ Thumbnail Success! Change ho gaya!\n\n' +
        '🖼️ File: `./lib/ext/media/thumbnail.jpg`'
      )
  
    } catch (e) {
      console.error('SET THUMBNAIL ERROR:', e)
  
      await m.reply(
        `❌ Nakaam change kar raha hai thumbnail!\n\n${e?.message || e}`
      )
    }
  }
  
  handler.help = ['setthumbnail']
  handler.tags = ['owner']
  handler.command = /^setthumbnail$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
