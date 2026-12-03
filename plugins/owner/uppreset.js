// cr: Abdul MD
// owner/uppreset — ek file: metadata + code feature (gabungan se engine7/plugins/owner/uppreset.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "uppreset",
  "command": [
    "uppreset",
    "uploadpreset",
    "sendpreset"
  ],
  "category": "owner",
  "desc": "Upload preset ke channel",
  "usage": ".uppreset link5mb | linkxml | caption",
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
module.exports = __hm.plugin("owner/uppreset", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/uppreset.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const CHANNEL_ID = config.saluran?.id
  
  const pluginConfig = {
  name: "uppreset",
  alias: ["uploadpreset","sendpreset"],
  category: "owner",
  description: "Upload preset ke channel",
  usage: ".uppreset link5mb | linkxml | caption",
  example: ".uppreset https://5mb.link | https://xml.link | preset jj anime",
  isOwner: true,
  cooldown: 5,
  isEnabled: true
  }
  
  async function handler(m,{ sock }){
  
  if(!m.text) return
  
  const text = m.text.split("|").map(v => v.trim())
  
  const link5mb = text[0]
  const linkxml = text[1]
  const captionUser = text[2] || "Preset naya"
  
  if(!link5mb || !linkxml){
  return m.reply(
  `╭━━〔 *❤️ Abdul MD PRESET UPLOADER* 〕━━⬣
  ┃
  ┃ *Format :*
  ┃
  ┃ .uppreset link5mb | xml | caption
 ┃
 ┃ *Example :*
 ┃ .uppreset https://5mb.link | https://xml.link | preset jj anime
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`
  )
  }
  
  m.react("⏳")
  
  try{
  
  const time = new Date().toLocaleTimeString()
  
  const caption =
  `╭━━〔 *❤️ Abdul MD PRESET STORE* 〕━━⬣
  ┃
  ┃ ✨ *${captionUser}*
  ┃
  ┃ 📦 *Link 5MB*
  ┃ ${link5mb}
  ┃
  ┃ 📂 *Link XML*
  ┃ ${linkxml}
  ┃
  ┃ 👑 *Uploader*
  ┃ ${m.pushName}
  ┃
  ┃ ⏰ *Waqt*
  ┃ ${time}
  ┃
  ┃ 💌 *Ara Ara Darling~*
  ┃ *Preset naya ho chuka rilis ❤️*
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`
  
  await sock.sendMessage(
  CHANNEL_ID,
  { text: caption }
  )
  
  m.react("✅")
  
  return m.reply(
  `╭━━〔 *❤️ Abdul MD SYSTEM* 〕━━⬣
  ┃
  ┃ ✅ *Preset kamyab bheja gaya*
  ┃
  ┃ 📡 *Ho chuka dakhil hon ke channel*
  ┃
  ┃ 👑 *Uploader*
  ┃ ${m.pushName}
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`
  )
  
  }catch(e){
  
  console.log(e)
  
  m.react("❌")
  
  return m.reply(
  `╭━━〔 *❌ ERROR SYSTEM* 〕━━⬣
  ┃
  ┃ ${e.message}
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`
  )
  
  }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
