// cr: Abdul MD
// anime/anime-random — ek file: metadata + code feature (gabungan se engine2/plugins/anime/anime-random.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "animerandom"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature animerandom (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/anime-random", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anime-random.js'
  const __hmExports = {};
  
  let handler = async (m, { conn }) => {
    try {
      let res = await fetch('https://lance-frank-asta.onrender.com/api/anime-random')
      let data = await res.json()
  
      if (!data.status) throw `❌ Nakaam lein data anime.`
  
      let info = data.random
      let caption = `🎌 *Anime Random*
  
  🆔 ID: ${info.ID}
  👤 Naam: ${info.name}
  🎬 Movie: ${info.movie}`
  
      await conn.sendFile(m.chat, info.imgAnime, 'anime.jpg', caption, m)
    } catch (e) {
      console.error(e)
      throw `❌ Error fetch kar raha hai data Anime!`
    }
  }
  
  handler.help = ['animerandom']
  handler.tags = ['anime']
  handler.command = /^animerandom$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
