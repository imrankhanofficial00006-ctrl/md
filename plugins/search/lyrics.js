// cr: Abdul MD
// talash/lyrics — ek file: metadata + code feature (gabungan se engine3/plugins/talash/lyrics.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Lyrics",
  "command": [
    "lyric"
  ],
  "category": "search",
  "desc": "search karein Lyrics Music",
  "usage": ".lirik <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/lyrics", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/lyrics.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  async function fetchLyrics(judul) {
    try {
      const res = await axios.get(`https://api.nexray.eu.cc/search/lyrics?q=${encodeURIComponent(judul)}`)
      if (res.data && res.data.status && res.data.result) {
        return res.data.result
      }
      return null
    } catch (error) {
      return null
    }
  }
  
  const pluginConfig = {
      name: 'lirik',
      alias: ['lyric', 'lyrics', 'liriklagu'],
      category: 'search',
      description: 'Talash karein Lyrics gana',
      usage: '.lirik <query>',
      example: '.lirik sempurna',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const query = m.text?.trim()
      
      if (!query) {
          return m.reply(
              `Hai bhai! ✨ Bhool gaya masukin unwan lagunya ya? 😅\n\n` +
              `Koshish karein type karein perintahnya aise: *${m.prefix}Lyrics sempurna andra and the backbone* 🎶\n\n` +
              `Chalein, masukin judulnya taake hum sakta hai gaana bareng! 🎤🔥`
          )
      }
      
      m.react('🔍')
      
      try {
          const data = await fetchLyrics(query)
          
          if (!data || !data.lyrics || !data.lyrics.plain_lyrics) {
              m.react('❌')
              return m.reply(`Waduh, Sorry bohot bhai 🥺 Lyrics gana *${query}* nahi mila ye database mein. Koshish karein istemal karein Word key ya unwan jo zyada spesifik ya! 💔`)
          }
          
          const title = data.title || query
          const artist = data.artist || data.lyrics.artist_name || 'Nahi known'
          const lyricsText = data.lyrics.plain_lyrics
          
          const texts = `Mila ye liriknya! 🎉\n\n` +
                        `🎵 *Unwan:* ${title}\n` +
                        `🎤 *Artist:* ${artist}\n\n` +
                        `Ye wo Lyrics lengkapnya banayein aap:\n\n` +
                        `${lyricsText}\n\n` +
                        `Mubarak gaa raha hai ria, bhai! 🎧💖`
                        
          if (data.thumbnail && data.thumbnail !== '-') {
              await sock.sendMessage(m.chat, {
                  image: { url: data.thumbnail },
                  caption: texts
              }, { quoted: m })
          } else {
              await m.reply(texts)
          }
          
          m.react('✅')
          
      } catch (error) {
          m.react('☢')
          m.reply(`Yah, server liriknya dobara ngambek ye bhai 😭 Baad mein dobara koshish karein ya! 🛠️✨`)
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
