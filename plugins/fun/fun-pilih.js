// cr: Abdul MD
// fun/fun-chunein — ek file: metadata + code feature (gabungan se engine2/plugins/fun/fun-chunein.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fakepilih"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature fakepilih (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/fun-pilih", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fun-pilih.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text }) => {
      if (!text) {
          return m.reply(
              "Example:\n.fakepilih Messi,Ronaldo"
          )
      }
  
      let [teks1, teks2] = text.split(",")
  
      if (!teks1 || !teks2) {
          return m.reply(
              "Format galat!\nExample:\n.fakepilih Messi,Ronaldo"
          )
      }
  
      try {
          await m.reply("⏳ Bana raha tasveer...")
  
          const url = `https://api.synoxcloud.biz.id/canvas/drakehotline?teks1=${encodeURIComponent(teks1.trim())}&teks2=${encodeURIComponent(teks2.trim())}`
  
          await conn.sendMessage(m.chat, {
              image: { url },
              caption: "✅ Fake Chunein Kamyab"
          }, { quoted: m })
  
      } catch (e) {
          console.error(e)
          m.reply(`❌ Error: ${e.message}`)
      }
  }
  
  handler.help = ["fakepilih <teks1,teks2>"]
  handler.tags = ["fun"]
  handler.command = /^fakepilih$/i
  
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
