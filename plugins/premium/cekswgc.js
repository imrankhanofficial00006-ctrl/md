// cr: Abdul MD
// premium/cekswgc — ek file: metadata + code feature (gabungan se engine2/plugins/premium/cekswgc.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekswgc"
  ],
  "category": "premium",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekswgc (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/cekswgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekswgc.js'
  const __hmExports = {};
  let handler = async (m) => {
    console.log(
      JSON.stringify(m.message, null, 2)
    )
  
    m.reply('Paigham kamyab dilog ke console.')
  }
  
  handler.command = /^cekswgc$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
