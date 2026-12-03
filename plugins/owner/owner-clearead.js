// cr: Abdul MD
// owner/owner-clearead — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-clearead.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "clearead"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature clearead (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-clearead", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-clearead.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  let handler = async (m, { conn }) => {
    let total = 0
  
    for (let file of fs.readdirSync('./plugins')) {
      if (!file.endsWith('.js')) continue
  
      let filePath = path.join('./plugins', file)
      let text = fs.readFileSync(filePath, 'utf8')
  
      if (text.includes('externalAdReplyOffOffOffOff')) {
        text = text.replaceAll(
          'externalAdReplyOffOffOffOff',
          'externalAdReplyOffOffOffOffOff'
        )
  
        fs.writeFileSync(filePath, text)
        total++
      }
    }
  
    conn.reply(m.chat, `✅ ${total} file kamyab di off karein`, m)
  }
  
  handler.help = ['clearead']
  handler.tags = ['owner']
  handler.command = /^clearead$/i
  handler.rowner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
