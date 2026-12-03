// cr: Abdul MD
// tools/tools-upvidey — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-upvidey.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "upvidey"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature upvidey (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-upvidey", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-upvidey.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { uploadVidey } = require("../../lib/ext/lib/scrape/videy.js");
  const fs = __hmDef(require("fs"));
  
  let handler = async (m, { conn }) => {
    if (!m.quoted) throw 'Reply video ya audio'
  
    const mime = m.quoted.mimetype || ''
    if (!/video|audio/.test(mime)) throw 'Reply file video/audio'
  
    await m.react('✨')
  
    const buffer = await m.quoted.download()
    const filePath = `./tmp_${Date.now()}.mp4`
  
    fs.writeFileSync(filePath, buffer)
  
    await m.react('🎸')
  
    const res = await uploadVidey(filePath)
  
    fs.unlinkSync(filePath)
  
    if (!res?.link) throw 'Upload Failed'
  
    await m.react('🌿')
  
    m.reply(`🎸 Upload Complete
  
  🔗 ${res.link}`)
  }
  
  handler.help = ['upvidey']
  handler.tags = ['tools']
  handler.command = /^upvidey$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
