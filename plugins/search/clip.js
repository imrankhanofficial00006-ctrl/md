// cr: Abdul MD
// talash/clip — ek file: metadata + code feature (gabungan se engine7/plugins/talash/clip.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "clip",
  "command": [
    "clip"
  ],
  "category": "search",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/clip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clip.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const { generateWAMessageContent } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
    name: "clip",
    alias: [],
    category: "search",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
      // Validasi agar user nahi entering Word key
      if (!text) return m.reply(`Istemal karein format: *${usedPrefix + command} <talash>* \n\nMisaal: \n.clip genshin edit \n.clip anime  \n.clip luffy gear 5`)
  
      try {
          // Reaction load ho raha hai
          await conn.sendMessage(m.chat, { react: { text: '⌛', key: m.key } })
  
          // Query dinamis ki bunyad par input user + izafi keyword agar hasilnya accha (HD/Edit)
          const query = `${text} edit trend high quality`
          
          const params = new URLSearchParams()
          params.append('keywords', query)
          params.append('count', '20')
          params.append('cursor', '0')
          params.append('web', '1')
          params.append('hd', '1')
  
          const response = await axios({
              url: "https://tikwm.com/api/feed/search",
              method: "POST",
              headers: {
                  "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                  "Cookie": "current_language=en",
                  "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36"
              },
              data: params
          })
  
          const res = response.data
          
          if (!res.data || !res.data.videos || res.data.videos.length === 0) {
              await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
              return m.reply(`❌ Klip ke liye "${text}" nahi mila.`)
          }
  
          // Chunein video Random se nateeja talash
          let selected = res.data.videos[Math.floor(Math.random() * res.data.videos.length)]
          let videoUrl = 'https://tikwm.com' + selected.play
  
          // 1. Bhejein paigham info talash
          await conn.sendMessage(m.chat, { 
              text: `🎬 *CLIP Talash*\n\n🔎 *Query:* ${text}\n📌 *Title:* ${selected.title || 'Result'}\n✨ *Ke paas hai Yusha*` 
          }, { quoted: m })
  
          // 2. Generate PTV (Video Round)
          let msg = await generateWAMessageContent({
              video: { url: videoUrl }
          }, {
              upload: conn.waUploadToServer
          })
  
          // 3. Bhejein via relayMessage ke taur par ptvMessage
          await conn.relayMessage(m.chat, {
              ptvMessage: msg.videoMessage
          }, {
              quoted: m
          })
          
          await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  
      } catch (err) {
          console.error(err)
          await conn.sendMessage(m.chat, { react: { text: '❗', key: m.key } })
          m.reply("Error: Koi error aa gaya hai waqt talash kar raha klip.")
      }
  }
  
  handler.register = true
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
