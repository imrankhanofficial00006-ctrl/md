// cr: Abdul MD
// anime/animequotes — ek file: metadata + code feature (gabungan se engine2/plugins/anime/animequotes.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "animequotes"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature animequotes (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/animequotes", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/animequotes.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  async function animequote() {
    try {
      const page = Math.floor(Math.random() * 184)
      const { data } = await axios.get('https://otakotaku.com/quote/feed/' + page)
      const $ = cheerio.load(data)
  
      const kotodamaLinks = $('div.kotodama-list').map((i, el) => {
        return $(el).find('a.kuroi').attr('href')
      }).get()
  
      const results = await Promise.all(kotodamaLinks.map(async (url) => {
        const { data: quote } = await axios.get(url)
        const $q = cheerio.load(quote)
  
        return {
          char: $q('.char-info .tebal a[href*="/character/"]').text().trim(),
          from_anime: $q('.char-info a[href*="/anime/"]').text().trim(),
          episode: $q('.char-info span.meta').text().trim().replace('- ', ''),
          quote: $q('.post-content blockquote p').text().trim()
        }
      }))
  
      return results
    } catch (error) {
      throw new Error(error.message)
    }
  }
  
  let handler = async (m, { conn }) => {
    try {
      let data = await animequote()
      let res = data[Math.floor(Math.random() * data.length)]
  
      let txt = `╔═══ ❖ • ✦ • ❖ ═══╗
 🌸 *ANIME QUOTES* 🌸
 ╚═══ ❖ • ✦ • ❖ ═══╝
 
 👤 *Character* : ${res.char || '-'}
  🎬 *Anime* : ${res.from_anime || '-'}
  📺 *Episode* : ${res.episode || '-'}
  
  💭 ❝ ${res.quote || '-'} ❞`
  
      await conn.reply(m.chat, txt, m)
    } catch (e) {
      await conn.reply(m.chat, '⚠️ Failed! Fetch nahi ho saka quote anime, dobara try karein ya~', m)
    }
  }
  
  handler.help = ['animequotes']
  handler.tags = ['anime']
  handler.command = /^animequotes$/i
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
