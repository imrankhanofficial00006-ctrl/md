// cr: Abdul MD
// owner/owner-cekidgc — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-cekidgc.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekidgrup"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekidgrup (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-cekidgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-cekidgc.js'
  const __hmExports = {};
  let handler = async (m) => {
    if (!m.isGroup) throw 'Ye Feature sirf use ho sakta hai Group mein!'
  
    let id = m.chat
    m.reply(`🆔 *ID Group:*\n${id}`)
  }
  
  handler.help = ['cekidgc']
  handler.tags = ['owner']
  handler.command = /^cekid(gc|grup)?$/i
  handler.owner = true
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
