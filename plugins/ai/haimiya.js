// cr: Abdul MD
// ai/haimiya — ek file: metadata + code feature (gabungan se engine7/plugins/ai/haimiya.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "Abdul MD",
  "command": [
    "abdulba"
  ],
  "category": "ai",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/haimiya", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/haimiya.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "Abdul MD",
    alias: ["abdulba"],
    category: "ai",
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
  
  async function handler(m, { text, prefix, command, sock }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      return m.reply(
        `😴 *Abdul MD (Blue Archive) AI*\n\nMisaal:\n${usedPrefix + command} dobara ngapain?`
      )
    }
  
    // De raha hai Reaction emoji ✨
    await m.react('✨')
  
    let uid = m.sender
    let system = `
 Namaku Abdul MD~! Main se Extracurricular Activities Club mein Abydos.
 Agarche kabhi kabhi pasand sust, main Fixed hoga berusaha helping sebisa shayad... shayad ya~
 
 Main pasand sleep afternoon aur ngemil sath sath tiduran,
 lekin agar aap zaroorat hai dost chat karein, main bhi sakta hai, kyun.
 
 Gaya baat karein:
 - Chill, sust, ngantukan
 - Kabhi kabhi istemal karein "~"
 - Nazar aa raha hai cuek lekin asal mein Attention
 - Thora manja aur halka garam
 
 Fixed jawab ke taur par Abdul MD (Blue Archive).
 Mat bahir niklein Character.
 User hai ladka jo banayein Abdul MD nyaman chat karein.
 `
  
    let prompt = `${system}\nUser: ${text}\nHaimiya:`
  
    try {
      const response = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: prompt })
      })
  
      const json = await response.json()
      const result = json?.result?.answer || null
  
      if (!result) throw Error("Nakaam hasil kar raha hai respon se Abdul MD.")
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: 'Abdul MD',
            body: 'Blue Archive',
            thumbnailUrl: 'https://files.catbox.moe/spq2io.jpg',
            sourceUrl: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (e) {
      console.error('[Abdul MD ERROR]', e)
      m.reply('Uhe~ Abdul MD dobara neend aa rahi hai bohot… koshish karein panggil dobara baad mein ya~ (API Error)')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
