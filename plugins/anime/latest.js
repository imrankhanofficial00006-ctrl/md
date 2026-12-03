// cr: Abdul MD
// anime/latest — ek file: metadata + code feature (gabungan se engine7/plugins/anime/latest.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "animelatest",
  "command": [
    "animelatest",
    "latestanime"
  ],
  "category": "anime",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/latest", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/latest.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "animelatest",
    alias: ["latestanime"],
    category: "anime",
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
  
  async function handler(m, { sock }) {
      const conn = sock;
    try {
      const res = await fetch('https://api.sansekai.my.id/api/anime/latest')
      const data = await res.json()
  
      if (!data.length) throw 'Anime nahi mila.'
  
      let teks = `🎌 *ANIME LATEST*\n\n`
  
      data.forEach((anime, i) => {
        teks += `*${i + 1}. ${anime.judul}*\n`
        teks += `📺 Episode : ${anime.lastch}\n`
        teks += `🕒 Update  : ${anime.lastup}\n`
        teks += `🔗 Link    : https://sansekai.my.id/anime/${anime.url}\n\n`
      })
  
      await conn.sendFile(
        m.chat,
        data[0].cover,
        'anime.jpg',
        teks,
        m
      )
  
    } catch (e) {
      m.reply('❌ Nakaam fetch kar raha hai data anime Latest')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
