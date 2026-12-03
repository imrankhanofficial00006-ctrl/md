// cr: Abdul MD
// info/main-sosmed — ek file: metadata + code feature (gabungan se engine2/plugins/info/main-sosmed.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "socialmedia",
    "socmed"
  ],
  "category": "info",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature socialmedia (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/main-sosmed", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/main-sosmed.js'
  const __hmExports = {};
  const { sendSocialMedia } = require("../../lib/ext/lib/sosial.js");
  
  const handler = async (m, { conn }) => {
      await sendSocialMedia(conn, m.chat, m)
  }
  
  handler.help = ['sosmed']
  handler.tags = ['main']
  handler.command = /^(sosmed|socialmedia|socmed)$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
