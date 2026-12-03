// cr: Abdul MD
// maker/maker-hitamkan — ek file: metadata + code feature (gabungan se engine2/plugins/maker/maker-hitamkan.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": ["tofigura", "tofigurav2", "tofigurav3", "tofunk", "tojepang", "tokacamata", "tokamboja", "tolego", "toliquor", "tomaid", "topeci", "topiramida", "toputih", "toreal", "toroblox", "toroh", "totato", "totua", "tounderground", "toviking"],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tofunk (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/maker-hitamkan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/maker-hitamkan.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
 * to Black wagera
 * -----------------------------
 * Type : Plugins ESM
 * creator : Abdul MD
 Api : https://api-faa.my.id
   */
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  async function uguu(buffer) {
    try {
      const form = new FormData()
      form.append("files[]", buffer, "image.jpg")
  
      const { data } = await axios.post(
        "https://uguu.se/upload",
        form,
        { headers: form.getHeaders() }
      )
  
      return data?.files?.[0]?.url || null
    } catch {
      return null
    }
  }
  
  let handler = async (m, { conn, command }) => {
    try {
      await m.react("✨")
  
      let q = m.quoted ? m.quoted : m
      let mime = q.mimetype || q.msg?.mimetype || ""
  
      if (!mime.startsWith("image/")) {
        let list = handler.help.map(v => `.${v}`).join("\n")
        return m.reply(
  `✨ *AI IMAGE CONVERTER*
 
 Reply tasveer ke sath caption ghalat ek command neeche diye gaye:
 
 ${list}`
        )
      }
  
      let buffer = await q.download()
      if (!buffer) return m.reply("❌ Nakaam fetch kar raha hai tasveer")
  
      let imageUrl = await uguu(buffer)
      if (!imageUrl) return m.reply("❌ Upload tasveer nakaam")
  
      let apiUrl = `https://api-faa.my.id/faa/${command}?url=${encodeURIComponent(imageUrl)}`
      let res = await fetch(apiUrl)
  
      if (!res.ok) return m.reply("❌ API error")
  
      let result = Buffer.from(await res.arrayBuffer())
      await conn.sendFile(m.chat, result, `${command}.jpg`, "", m)
  
    } catch {
      m.reply("❌ Koi error aa gaya hai!")
    }
  }
  
  handler.help = [
    'tobotak','tochibi','tofunk',
    'tofigura','tofigurav2','tofigurav3','toghibli','tohijab',
    'tojapanese','tojepang','tokacamata','tokamboja','tolego',
    'toliquor','tomaid','tomirror','tomoai','tomonyet',
    'topacar','topeci','topiramida','toputih','toreal',
    'toroblox','toroh','totato','totua','toviking',
    'tozombie','tounderground','tohitam'
  ]
  
  handler.tags = ['maker']
  
  handler.command = /^(tobotak|tochibi|tofunk|tofigura|tofigurav2|tofigurav3|toghibli|tohijab|tojapanese|tojepang|tokacamata|tokamboja|tolego|toliquor|tomaid|tomirror|tomoai|tomonyet|topacar|topeci|topiramida|toputih|toreal|toroblox|toroh|totato|totua|toviking|tozombie|tounderground|tohitam)$/i
  
  handler.limit = true
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
