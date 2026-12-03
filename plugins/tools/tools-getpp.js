// cr: Abdul MD
// tools/tools-getpp — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-getpp.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ppwa"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ppwa (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-getpp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-getpp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /*
 get pp wa 
 Source scrape: https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
  */
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return m.reply(
      `*❌ Number likhein!*\n\nMisaal:\n${usedPrefix + command} 628xxxx`
    )
  
    let nomor = text.replace(/[^0-9]/g, '')
    if (isNaN(nomor)) return m.reply("*❌ Number ghalat hai!*")
  
    try {
      let { data } = await axios.get("https://wa-api.b-cdn.net/wa-dp/", {
        headers: {
          'accept': '*/*',
          'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
          'origin': 'https://snaplytics.io',
          'referer': 'https://snaplytics.io/',
          'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36',
        },
        params: { phone: nomor }
      })
  
      if (data?.profilePicture) {
        await conn.sendFile(
          m.chat,
          data.profilePicture,
          "pp.jpg",
          `✅ Profile Photo (via API): ${nomor}`,
          m
        )
        return
      }
  
      let jid = nomor + "@s.whatsapp.net"
      let pp = await conn.profilePictureUrl(jid, 'image').catch(_ => null)
  
      if (pp) {
        await conn.sendFile(
          m.chat,
          pp,
          "pp.jpg",
          `✅ Profile Photo (via WhatsApp): ${nomor}`,
          m
        )
      } else {
        m.reply("❌ Number nahi ke paas hai Profile Photo / nahi Registered mein WhatsApp.")
      }
  
    } catch (e) {
      console.error(e)
      m.reply("❌ Koi error aa gaya hai waqt lein Profile Photo.")
    }
  }
  
  handler.help = ['ppwa <nomor>']
  handler.tags = ['tools']
  handler.command = /^ppwa$/i
  handler.limit = false
  handler.premium = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
