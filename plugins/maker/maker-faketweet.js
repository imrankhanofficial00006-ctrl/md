// cr: Abdul MD
// maker/maker-faketweet — ek file: metadata + code feature (gabungan se engine2/plugins/maker/maker-faketweet.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "faketweet"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature faketweet (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/maker-faketweet", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/maker-faketweet.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`Istemal ki misaal:
  ${usedPrefix + command} name|username|comment|verified
  
  Misaal:
  ${usedPrefix + command} hilman|anu|Salam hilman|true`)
      }
  
      let [name, username, comment, verified] = text.split('|')
  
      if (!name || !username || !comment) {
          return m.reply(`Format ghalat hai!
  ${usedPrefix + command} name|username|comment|verified`)
      }
  
      verified = (verified || 'false').trim().toLowerCase()
  
      const avatar = await conn.profilePictureUrl(m.sender, 'image')
          .catch(() => `${global.APIs.deline}/Eu3BVf3K4x.jpg`)
  
      const url = `${global.APIs.deline}/maker/faketweet?name=${encodeURIComponent(name.trim())}&username=${encodeURIComponent(username.trim())}&comment=${encodeURIComponent(comment.trim())}&avatar=${encodeURIComponent(avatar)}&verified=${verified}`
  
      try {
          const { data } = await axios.get(url, { responseType: 'arraybuffer' })
          await conn.sendFile(m.chat, data, 'faketweet.jpg', '', m)
      } catch (e) {
          console.error(e)
          m.reply('Nakaam bana raha fake tweet.')
      }
  }
  
  handler.help = ['faketweet <name>|<username>|<comment>|<verified>']
  handler.tags = ['maker']
  handler.command = /^faketweet$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
