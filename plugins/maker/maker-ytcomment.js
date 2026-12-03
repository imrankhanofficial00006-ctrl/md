// cr: Abdul MD
// maker/maker-ytcomment — ek file: metadata + code feature (gabungan se engine2/plugins/maker/maker-ytcomment.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ytcomment"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ytcomment (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/maker-ytcomment", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/maker-ytcomment.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`Istemal ki misaal:
  ${usedPrefix + command} username|Comment
 
 Misaal:
 ${usedPrefix + command} Abdul MD|Salam hilman`)
      }
  
      let [username, komentar] = text.split('|')
  
      if (!username || !komentar) {
          return m.reply(`Format ghalat hai!
  ${usedPrefix + command} username|komentar`)
      }
  
      const avatar = await conn.profilePictureUrl(m.sender, 'image')
          .catch(() => `${global.APIs.deline}/Eu3BVf3K4x.jpg`)
  
      const url = `${global.APIs.deline}/maker/ytcomment?text=${encodeURIComponent(komentar.trim())}&username=${encodeURIComponent(username.trim())}&avatar=${encodeURIComponent(avatar)}`
  
      try {
          const { data } = await axios.get(url, { responseType: 'arraybuffer' })
          await conn.sendFile(m.chat, data, 'ytcomment.jpg', '', m)
      } catch (e) {
          console.error(e)
          m.reply('Nakaam bana raha YouTube comment.')
      }
  }
  
  handler.help = ['ytcomment <username>|<komentar>']
  handler.tags = ['maker']
  handler.command = /^ytcomment$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
